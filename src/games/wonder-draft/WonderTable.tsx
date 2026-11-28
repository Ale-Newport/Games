/**
 * The Wonder Draft table: a menu (cities, opponents or everyone here, new game, resume, watch the
 * AI, record), the ring of cities with the passing direction, the hand with build, wonder-stage
 * and sell buttons (and what each costs in trade), the city in view (wonder and cards by type),
 * every city's state, the last pick revealed, the log and the final score by category. With
 * everyone on one device, each hand stays hidden until its player asks to see it.
 */
import { Bot, Eye, Lightbulb, Play, RotateCcw, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLatest } from '../../core/game-engine/hooks';
import { Rng, randomSeed } from '../../core/game-engine/random';
import type { GameServices } from '../../core/game-engine/types';
import { createTranslator, type Translator } from '../../core/i18n';
import { useKeyboard } from '../../core/input/keyboard';
import shared from '../shared/sudoku/SudokuGame.module.css';
import { decide, type Style } from './ai';
import {
  act,
  card,
  currentPlayer,
  isLegal,
  isValidDraft,
  newDraft,
  pricing,
  production,
  scoreAll,
  shields,
  type Action,
  type Draft,
  type LogEntry,
  type Mode,
  type Paid,
} from './engine';
import { STRINGS } from './i18n';
import { RingView } from './RingView';
import { SOUNDS } from './sounds';
import styles from './WonderDraft.module.css';
import {
  ALL_CARDS,
  BOARDS,
  PASS_LEFT,
  RESOURCES,
  TYPES,
  type CardDef,
  type Cost,
  type Effect,
  type Res,
} from './world';

type Level = 'apprentice' | 'master' | 'humans';
type GameMode = 'menu' | 'play' | 'watch';
const LEVELS: Level[] = ['apprentice', 'master', 'humans'];
const MODES: Mode[] = ['build', 'stage', 'sell'];
const CATEGORIES = ['military', 'coins', 'wonder', 'civic', 'trade', 'guild', 'science'] as const;
interface Tally {
  played: number;
  won: number;
  best: number;
}
interface Saved {
  state: Draft | null;
  level: Level;
  record: Tally;
}
const EMPTY: Tally = { played: 0, won: 0, best: 0 };
const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    LEVELS.includes(s.level) &&
    (s.state === null || isValidDraft(s.state)) &&
    typeof s.record?.played === 'number'
  );
};

export function WonderTable({ services }: { services: GameServices }) {
  const { locale } = services;
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const slot = useMemo(
    () => services.saveSlot<Saved>({ schema: 1, validate: isSaved }),
    [services],
  );
  const asked = Number(services.launchParams.deal);
  const fixedSeed = Number.isInteger(asked) && asked > 0 ? asked : null;
  const [mode, setMode] = useState<GameMode>(
    services.launchParams.mode === 'watch' ? 'watch' : 'menu',
  );
  const [level, setLevel] = useState<Level>('master');
  const [count, setCount] = useState(3);
  const [saved, setSaved] = useState<Saved>({ state: null, level: 'master', record: EMPTY });
  const [state, setState] = useState<Draft | null>(null);
  const [look, setLook] = useState<number | null>(null);
  const [hint, setHint] = useState<Action | null>(null);
  const [revealed, setRevealed] = useState<number | null>(null);
  const stateRef = useLatest(state);
  const savedRef = useLatest(saved);
  const rngRef = useMemo(() => ({ rng: new Rng(randomSeed()) }), []);

  useEffect(() => {
    let alive = true;
    void slot.load().then((d) => {
      if (alive && d) {
        setSaved(d);
        setLevel(d.level);
      }
    });
    return () => {
      alive = false;
    };
  }, [slot]);

  const persist = (patch: Partial<Saved>) => {
    const n = { ...savedRef.current, ...patch };
    savedRef.current = n;
    setSaved(n);
    void slot.save(n);
  };

  const isHuman = (p: number) => mode === 'play' && (level === 'humans' || p === 0);
  const isYou = (p: number) => mode === 'play' && level !== 'humans' && p === 0;
  const seat = (p: number) => t('seat.name', { n: p + 1 });
  const name = (p: number) => (isYou(p) ? t('you') : seat(p));
  const who = (p: number) => (isYou(p) ? `${seat(p)} (${t('you.short')})` : seat(p));
  const g = state;

  const start = (next: Draft, m: GameMode, lv: Level) => {
    setState(next);
    stateRef.current = next;
    setMode(m);
    setLevel(lv);
    setHint(null);
    setLook(null);
    setRevealed(null);
    if (m === 'play') persist({ state: next, level: lv });
  };
  const fresh = (m: GameMode, lv: Level, n: number) =>
    start(newDraft(n, fixedSeed ?? randomSeed() >>> 0), m, lv);

  useEffect(() => {
    if (mode !== 'watch' || state) return;
    const id = window.setTimeout(() => fresh('watch', 'master', 4), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const commit = (next: Draft) => {
    const before = stateRef.current;
    if (!before) return;
    const svc = servicesRef.current;
    stateRef.current = next;
    setState(next);
    setHint(null);
    setRevealed(null);
    const added = next.log.slice(before.log.length);
    if (added.some((e) => e.k === 'war')) svc.playSound(SOUNDS.war);
    else if (added.some((e) => e.k === 'reveal')) svc.playSound(SOUNDS.reveal);
    else svc.playSound(SOUNDS.pick);
    if (mode === 'play' && level !== 'humans') {
      const me = next.cities[0]!;
      if (me.stages >= 3) svc.unlockAchievement('wonder');
      if (me.tokens.filter((x) => x > 0).length >= 6) svc.unlockAchievement('warlord');
    }
    if (next.phase === 'over') {
      if (mode === 'play') {
        const won = next.winners.includes(0);
        svc.playSound(level === 'humans' || won ? SOUNDS.win : SOUNDS.lose);
        if (level !== 'humans') {
          const sc = next.scores![0]!;
          svc.recordResult({
            outcome: won ? 'win' : 'loss',
            score: sc.total,
            mode: `${level}-${next.players}`,
          });
          if (won) {
            svc.unlockAchievement('first-win');
            if (level === 'master') svc.unlockAchievement('master-win');
          }
          if (sc.science >= 20) svc.unlockAchievement('scholar');
          const rec = savedRef.current.record;
          persist({
            state: null,
            record: {
              played: rec.played + 1,
              won: rec.won + (won ? 1 : 0),
              best: Math.max(rec.best, sc.total),
            },
          });
        } else persist({ state: null });
      }
    } else if (mode === 'play') persist({ state: next });
  };

  const doAction = (a: Action) => {
    const cur = stateRef.current;
    if (!cur || !isLegal(cur, a)) return false;
    commit(act(cur, a));
    return true;
  };

  const p = g ? currentPlayer(g) : -1;
  const humanTurn = !!g && g.phase !== 'over' && p >= 0 && isHuman(p);
  const gated = humanTurn && level === 'humans' && revealed !== p;
  const myMove = humanTurn && !gated;

  useEffect(() => {
    if (!g || mode === 'menu' || g.phase === 'over' || isHuman(currentPlayer(g))) return;
    const q = currentPlayer(g);
    const style: Style = mode === 'watch' ? (q === 0 ? 'master' : 'apprentice') : (level as Style);
    const id = window.setTimeout(() => {
      const cur = stateRef.current;
      if (cur && cur.phase !== 'over') doAction(decide(cur, style, rngRef.rng));
    }, 380);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, mode]);

  const showHint = () => {
    if (!g || !myMove) return;
    servicesRef.current.playSound(SOUNDS.hint);
    setHint(decide(g, 'master', new Rng(g.age * 977 + g.pick * 31 + p)));
  };

  useKeyboard((e) => {
    if (mode === 'menu' || !g || !myMove) return false;
    const k = e.key.toLowerCase();
    const n = Number(k);
    if (Number.isInteger(n) && n >= 1 && n <= 7) doAction({ mode: 'build', hand: n - 1 });
    else if (k === 'h') showHint();
    else return false;
    return true;
  });

  const toMenu = () => {
    const cur = stateRef.current;
    if (mode === 'play' && cur && cur.phase !== 'over') persist({ state: cur, level });
    setMode('menu');
    setState(null);
  };

  if (mode === 'menu' || !g)
    return (
      <Menu
        t={t}
        saved={saved}
        level={level}
        count={count}
        setLevel={setLevel}
        setCount={setCount}
        onStart={() => fresh('play', level, count)}
        onWatch={() => fresh('watch', 'master', 4)}
        onResume={() => saved.state && start(saved.state, 'play', saved.level)}
      />
    );

  // ---- Text helpers -------------------------------------------------------------------------
  const resName = (r: Res) => t(`res.${r}`);
  const costText = (c: Cost) => {
    const parts = RESOURCES.filter((r) => c[r]).map((r) => `${c[r]} ${resName(r)}`);
    if (c.coins) parts.push(t('cost.coins', { n: c.coins }));
    return parts.join(' + ') || t('cost.free');
  };
  const typeName = (ty: string) => (ty === 'stage' ? t('type.stage') : t(`type.${ty}`));
  const effectText = (e: Effect) => {
    const parts: string[] = [];
    if (e.produce) {
      const what = e.produce.res
        .map((r) =>
          e.produce!.n && e.produce!.n > 1 ? `${e.produce!.n} ${resName(r)}` : resName(r),
        )
        .join(t('eff.or'));
      parts.push(t('eff.produce', { res: what }) + (e.produce.tradable ? '' : ` ${t('eff.own')}`));
    }
    if (e.points) parts.push(t('eff.points', { n: e.points }));
    if (e.shields) parts.push(t('eff.shields', { n: e.shields }));
    if (e.science) parts.push(t('eff.science', { sym: t(`sym.${e.science}`) }));
    if (e.anySymbol) parts.push(t('eff.any'));
    if (e.coins) parts.push(t('eff.coins', { n: e.coins }));
    if (e.discount)
      parts.push(
        t('eff.discount', {
          kind: t(`eff.kind.${e.discount.kind}`),
          side: t(`eff.side.${e.discount.side}`),
        }),
      );
    if (e.coinsPer)
      parts.push(
        t('eff.coinsPer', {
          n: e.coinsPer.n,
          type: typeName(e.coinsPer.type),
          who: t(`who.${e.coinsPer.who}`),
        }),
      );
    if (e.pointsPer)
      parts.push(
        t('eff.pointsPer', {
          n: e.pointsPer.n,
          types: e.pointsPer.types.map(typeName).join(' / '),
          who: t(`who.${e.pointsPer.who}`),
        }),
      );
    return parts.join(' · ');
  };
  const cardName = (i: number) => card(i).name[locale];
  const chainText = (d: CardDef) =>
    d.chain
      ? t('cost.chain', {
          cards: d.chain.map((id) => ALL_CARDS.find((c) => c.id === id)!.name[locale]).join(' / '),
        })
      : '';
  const payText = (pd: Paid) =>
    [pd.left ? t('pay.left', { n: pd.left }) : '', pd.right ? t('pay.right', { n: pd.right }) : '']
      .filter(Boolean)
      .join(', ');
  const describe = (a: Action) => t(`act.${a.mode}`, { card: cardName(g.hands[p]![a.hand]!) });

  let prompt: string;
  if (g.phase === 'over') {
    const sc = g.scores!;
    const best = Math.max(...sc.map((s) => s.total));
    prompt =
      g.winners.length > 1
        ? t('prompt.tie', { n: best, who: g.winners.map(name).join(', ') })
        : t(isYou(g.winners[0]!) ? 'prompt.over.you' : 'prompt.over', {
            who: name(g.winners[0]!),
            n: best,
          });
  } else if (gated) prompt = t('prompt.pass', { who: name(p) });
  else if (myMove) prompt = t('prompt.pick', { who: name(p) });
  else prompt = t('prompt.wait', { who: name(p) });

  // Whose hand is on show: the player choosing here, else yours against the computer.
  const handSeat = myMove ? p : mode === 'play' && level !== 'humans' ? 0 : -1;
  const home = handSeat >= 0 ? handSeat : Math.max(0, p);
  const shown = look ?? home;
  const sc = g.cities[shown]!;
  const board = BOARDS[sc.board]!;
  const live = g.scores ?? scoreAll(g);
  const lastReveal = [...g.log].reverse().find((e) => e.k === 'reveal');
  const isHint = (a: Action) => !!hint && hint.mode === a.mode && hint.hand === a.hand;

  const btnFor = (k: number, m: Mode) => {
    const a: Action = { mode: m, hand: k };
    const pr = myMove ? pricing(g, p, a) : null;
    let label: string;
    if (m === 'sell') label = t('btn.sell');
    else if (m === 'build')
      label = pr?.free
        ? t('btn.buildFree')
        : pr && payText(pr.paid)
          ? t('btn.buildPay', { pay: payText(pr.paid) })
          : t('btn.build');
    else
      label =
        pr && payText(pr.paid) ? t('btn.stagePay', { pay: payText(pr.paid) }) : t('btn.stage');
    return (
      <button
        key={m}
        type="button"
        className={`btn${m === 'build' ? ' btn-primary' : ''}`}
        disabled={!pr}
        data-hint={isHint(a) || undefined}
        onClick={() => doAction(a)}
        data-testid={`wd-${m}-${k}`}
      >
        {label}
      </button>
    );
  };

  const makes = (q: number) =>
    production(g, q, false)
      .map((s) => s.res.map(resName).join('/') + (s.qty > 1 ? ` ×${s.qty}` : ''))
      .join(', ');

  return (
    <div className={styles.table} data-testid="wd-table">
      <div className={styles.top}>
        <p className={styles.prompt} aria-live="polite" data-testid="wd-prompt">
          {prompt}
        </p>
        <span className={styles.round} data-testid="wd-round">
          {g.phase === 'over'
            ? t('panel.score')
            : t('prompt.round', {
                a: g.age,
                k: g.pick,
                dir: t(PASS_LEFT[g.age - 1] ? 'dir.left' : 'dir.right'),
              })}
        </span>
      </div>
      <div className={styles.layout}>
        <div className={styles.main}>
          {g.phase === 'over' && g.scores && (
            <section className={styles.panel} data-testid="wd-over">
              <h3>
                <Trophy size={16} /> {prompt}
              </h3>
              <div className={styles.scroll}>
                <table className={styles.scoreTable} data-testid="wd-score">
                  <thead>
                    <tr>
                      <th />
                      {CATEGORIES.map((k) => (
                        <th key={k}>{t(`score.${k}`)}</th>
                      ))}
                      <th>{t('score.total')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.scores.map((s, q) => (
                      <tr key={q} data-win={g.winners.includes(q)}>
                        <th style={{ ['--pc' as string]: `var(--player-${q + 1})` }}>
                          <span className={styles.swatch} aria-hidden /> {name(q)}
                        </th>
                        {CATEGORIES.map((k) => (
                          <td key={k}>{s[k]}</td>
                        ))}
                        <td>
                          <b>{s.total}</b>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fresh(mode, level, g.players)}
                  data-testid="wd-again"
                >
                  <Play size={16} /> {t('btn.again')}
                </button>
                <button type="button" className="btn" onClick={toMenu} data-testid="wd-menu-btn">
                  {t('btn.menu')}
                </button>
              </div>
            </section>
          )}

          {gated && (
            <section className={styles.panel} data-testid="wd-gate">
              <h3>{prompt}</h3>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setRevealed(p)}
                  data-testid="wd-show"
                >
                  <Eye size={16} /> {t('btn.show')}
                </button>
              </div>
            </section>
          )}

          {handSeat >= 0 && g.phase !== 'over' && (
            <section className={styles.panel}>
              <h3>{t('panel.hand')}</h3>
              <ul className={styles.cards} data-testid="wd-hand">
                {g.hands[handSeat]!.map((i, k) => {
                  const d = card(i);
                  const picked = g.pending[handSeat]?.hand === k;
                  return (
                    <li
                      key={`${i}-${k}`}
                      className={styles.card}
                      data-type={d.type}
                      data-picked={picked || undefined}
                      data-hint={!!hint && hint.hand === k}
                      data-testid={`wd-card-${k}`}
                    >
                      <span className={styles.cardTop}>
                        <em>{t(`type.${d.type}`)}</em>
                        <b>{k + 1}</b>
                      </span>
                      <strong>{cardName(i)}</strong>
                      <small>{costText(d.cost)}</small>
                      <span className={styles.effect}>{effectText(d.effect)}</span>
                      {d.chain && <small>{chainText(d)}</small>}
                      {picked && (
                        <small className={styles.pickedNote}>
                          {t(`act.${g.pending[handSeat]!.mode}`, { card: cardName(i) })}
                        </small>
                      )}
                      {myMove && (
                        <span className={styles.cardActions}>{MODES.map((m) => btnFor(k, m))}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              {myMove && (
                <div className={styles.actions}>
                  <button type="button" className="btn" onClick={showHint} data-testid="wd-hint">
                    <Lightbulb size={16} /> {t('btn.hint')}
                  </button>
                  {hint && (
                    <span className={styles.small} data-testid="wd-hint-text">
                      {t('hint.say', { move: describe(hint) })}
                    </span>
                  )}
                </div>
              )}
            </section>
          )}

          <section className={styles.panel} data-testid="wd-city">
            <h3>{t('panel.city', { who: who(shown) })}</h3>
            <div className={styles.wonder} data-testid="wd-wonder">
              <div className={styles.wonderHead}>
                <strong>{board.name[locale]}</strong>
                <small>{t('city.makes', { res: makes(shown) })}</small>
              </div>
              <ol className={styles.stages}>
                {board.stages.map((st, s) => (
                  <li key={s} data-built={s < sc.stages} data-testid={`wd-stage-box-${s}`}>
                    <b>{t('stage.n', { n: s + 1 })}</b>
                    <small>{costText(st.cost)}</small>
                    <span>{effectText(st.effect)}</span>
                    {s < sc.stages && <em>{t('stage.done')}</em>}
                  </li>
                ))}
              </ol>
            </div>
            <div className={styles.built}>
              {TYPES.map((ty) => {
                const list = sc.cards.filter((i) => card(i).type === ty);
                if (!list.length) return null;
                return (
                  <div key={ty} className={styles.builtGroup} data-type={ty}>
                    <em>{t(`type.${ty}`)}</em>
                    <ul>
                      {list.map((i) => (
                        <li key={i} title={effectText(card(i).effect)}>
                          {cardName(i)}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className={styles.side}>
          <section className={styles.panel}>
            <RingView g={g} t={t} name={name} shown={shown} onPick={(q) => setLook(q)} />
            <ol className={styles.players} data-testid="wd-cities">
              {g.cities.map((c, q) => (
                <li
                  key={q}
                  className={styles.player}
                  data-current={g.phase !== 'over' && g.pending[q] === null}
                  style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                  data-testid={`wd-city-${q}`}
                >
                  <span className={styles.swatch} aria-hidden />
                  <strong>{name(q)}</strong>
                  <button
                    type="button"
                    className={`btn ${styles.inline}`}
                    aria-pressed={q === shown}
                    onClick={() => setLook(q)}
                    data-testid={`wd-view-${q}`}
                  >
                    {t('city.view')}
                  </button>
                  <small>
                    {t('city.line', {
                      c: c.coins,
                      s: shields(g, q),
                      st: c.stages,
                      pts: live[q]!.total,
                    })}
                  </small>
                  <small>{t('city.makes', { res: makes(q) })}</small>
                  {g.phase !== 'over' && (
                    <small>{g.pending[q] ? t('city.chosen') : t('city.choosing')}</small>
                  )}
                </li>
              ))}
            </ol>
          </section>

          {lastReveal && lastReveal.k === 'reveal' && (
            <section className={styles.panel} data-testid="wd-last">
              <h3>{t('panel.last')}</h3>
              <ul className={styles.log}>
                {revealLines(lastReveal).map((line, k) => (
                  <li key={k}>{line}</li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.panel}>
            <h3>{t('panel.log')}</h3>
            <ol className={styles.log} data-testid="wd-log">
              {g.log
                .flatMap((e) => logLines(e))
                .slice(-14)
                .reverse()
                .map((line, k) => (
                  <li key={k}>{line}</li>
                ))}
            </ol>
          </section>
          <p className={styles.small}>{t('keys')}</p>
          {g.phase !== 'over' && (
            <div className={styles.actions}>
              <button type="button" className="btn" onClick={toMenu} data-testid="wd-to-menu">
                {t('btn.menu')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  function revealLines(e: Extract<LogEntry, { k: 'reveal' }>): string[] {
    return e.plays.map((pl) => {
      const pay = payText(pl.paid);
      if (pl.mode === 'build')
        return t('log.build', {
          who: who(pl.p),
          card: cardName(pl.card),
          pay: pl.free ? t('log.free') : pay ? t('log.paid', { pay }) : '',
        });
      if (pl.mode === 'stage') {
        const n = g!.log
          .filter((x): x is Extract<LogEntry, { k: 'reveal' }> => x.k === 'reveal')
          .filter((x) => x.age < e.age || (x.age === e.age && x.pick <= e.pick))
          .reduce(
            (s, x) => s + x.plays.filter((y) => y.p === pl.p && y.mode === 'stage').length,
            0,
          );
        return t('log.stage', { who: who(pl.p), n, pay: pay ? t('log.paid', { pay }) : '' });
      }
      return t('log.sell', { who: who(pl.p) });
    });
  }

  function logLines(e: LogEntry): string[] {
    switch (e.k) {
      case 'age':
        return [t('log.age', { a: e.age })];
      case 'reveal':
        return revealLines(e);
      case 'war': {
        const wins = e.results.filter((r) => r.won === true);
        return [
          t('log.war', {
            a: e.age,
            list: wins.length
              ? wins.map((r) => t('log.beat', { p: who(r.p), q: who(r.q) })).join(', ')
              : t('log.even'),
          }),
        ];
      }
      case 'end':
        return [t('log.end')];
    }
  }
}

function Menu({
  t,
  saved,
  level,
  count,
  setLevel,
  setCount,
  onStart,
  onWatch,
  onResume,
}: {
  t: Translator;
  saved: Saved;
  level: Level;
  count: number;
  setLevel: (l: Level) => void;
  setCount: (n: number) => void;
  onStart: () => void;
  onWatch: () => void;
  onResume: () => void;
}) {
  const r = saved.record;
  return (
    <div className={shared.menu} data-testid="wd-menu">
      <div className={shared.menuCard}>
        <h2 className={shared.menuTitle}>{t('title')}</h2>
        <p className="muted">{t('menu.subtitle')}</p>
        {saved.state && (
          <button
            type="button"
            className={`btn ${shared.resume}`}
            onClick={onResume}
            data-testid="wd-resume"
          >
            <RotateCcw size={16} />
            <span>
              {t('menu.resume')}
              <small>
                {t('menu.resumeHint', {
                  n: saved.state.players,
                  a: saved.state.age,
                  k: saved.state.pick,
                })}
              </small>
            </span>
          </button>
        )}
        <fieldset className={shared.group}>
          <legend>{t('menu.players')}</legend>
          <div className={shared.segmented}>
            {[3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={count === n}
                onClick={() => setCount(n)}
                data-testid={`wd-count-${n}`}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className={shared.group}>
          <legend>{t('menu.level')}</legend>
          <div className={shared.segmented}>
            {LEVELS.map((lv) => (
              <button
                key={lv}
                type="button"
                aria-pressed={level === lv}
                onClick={() => setLevel(lv)}
                data-testid={`wd-level-${lv}`}
              >
                {t(`level.${lv}`)}
              </button>
            ))}
          </div>
          <p className={shared.hintText}>{t(`level.${level}.hint`)}</p>
        </fieldset>
        <div className={shared.menuActions}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onStart}
            data-testid="wd-start"
          >
            <Play size={16} /> {t('menu.new')}
          </button>
          <button type="button" className="btn" onClick={onWatch} data-testid="wd-watch">
            <Bot size={16} /> {t('menu.watch')}
          </button>
        </div>
        <dl className={styles.record} data-testid="wd-record">
          <div>
            <dt>{t('record.played')}</dt>
            <dd>{r.played}</dd>
          </div>
          <div>
            <dt>{t('record.won')}</dt>
            <dd>{r.won}</dd>
          </div>
          <div>
            <dt>{t('record.best')}</dt>
            <dd>{r.best}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
