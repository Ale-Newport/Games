/**
 * The Guild Ascendancy table: a menu (players, opponents or everyone here, new game, resume,
 * watch the AI, record), the hand (pick a card, then a highlighted space to send an agent, with
 * troops for the conflict from combat spaces), the board of twelve spaces, the round's conflict
 * and every house's strength, the market and reserve (buying after a reveal), the houses, the
 * guilds' influence and alliances, the log and the result. With everyone on one device each hand
 * stays hidden until its player asks to see it.
 */
import { Bot, Eye, Lightbulb, Play, RotateCcw, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState, type MouseEvent } from 'react';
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
  conflictOf,
  currentPlayer,
  isLegal,
  isValidGuilds,
  legalActions,
  newGuilds,
  RESERVE_SLOT,
  strength,
  type Action,
  type Guilds,
  type LogEntry,
} from './engine';
import styles from './GuildAscendancy.module.css';
import { STRINGS } from './i18n';
import { SOUNDS } from './sounds';
import {
  CONFLICTS,
  GUILDS,
  ICONS,
  MAX_ROUNDS,
  RESERVE,
  SPACES,
  WIN_VP,
  cardIndex,
  type CardDef,
  type Effect,
} from './world';

type Level = 'envoy' | 'chancellor' | 'humans';
type Mode = 'menu' | 'play' | 'watch';
const LEVELS: Level[] = ['envoy', 'chancellor', 'humans'];
interface Tally {
  played: number;
  won: number;
  best: number;
}
interface Saved {
  state: Guilds | null;
  level: Level;
  record: Tally;
}
const EMPTY: Tally = { played: 0, won: 0, best: 0 };
const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    LEVELS.includes(s.level) &&
    (s.state === null || isValidGuilds(s.state)) &&
    typeof s.record?.played === 'number'
  );
};
const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);

export function GuildTable({ services }: { services: GameServices }) {
  const { locale } = services;
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const slot = useMemo(
    () => services.saveSlot<Saved>({ schema: 1, validate: isSaved }),
    [services],
  );
  const asked = Number(services.launchParams.deal);
  const fixedSeed = Number.isInteger(asked) && asked > 0 ? asked : null;
  const [mode, setMode] = useState<Mode>(services.launchParams.mode === 'watch' ? 'watch' : 'menu');
  const [level, setLevel] = useState<Level>('chancellor');
  const [count, setCount] = useState(2);
  const [saved, setSaved] = useState<Saved>({ state: null, level: 'chancellor', record: EMPTY });
  const [state, setState] = useState<Guilds | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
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
  const name = (p: number) => (isYou(p) ? `${seat(p)} (${t('you')})` : seat(p));
  const g = state;

  const start = (next: Guilds, m: Mode, lv: Level) => {
    setState(next);
    stateRef.current = next;
    setMode(m);
    setLevel(lv);
    setHint(null);
    setChosen(null);
    setRevealed(null);
    if (m === 'play') persist({ state: next, level: lv });
  };
  const fresh = (m: Mode, lv: Level, n: number) =>
    start(newGuilds(n, fixedSeed ?? randomSeed() >>> 0), m, lv);

  useEffect(() => {
    if (mode !== 'watch' || state) return;
    const id = window.setTimeout(() => fresh('watch', 'chancellor', 3), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const commit = (next: Guilds, a: Action) => {
    const before = stateRef.current;
    if (!before) return;
    const svc = servicesRef.current;
    stateRef.current = next;
    setState(next);
    setHint(null);
    setChosen(null);
    if (next.turn !== before.turn) setRevealed(null);
    const added = next.log.slice(before.log.length);
    if (added.some((e) => e.k === 'conflict')) svc.playSound(SOUNDS.conflict);
    else if (a.t === 'buy') svc.playSound(SOUNDS.buy);
    else if (a.t === 'send') svc.playSound(SOUNDS.agent);
    else svc.playSound(SOUNDS.card);
    if (mode === 'play' && level !== 'humans') {
      if (added.some((e) => e.k === 'alliance' && e.p === 0)) svc.unlockAchievement('alliance');
      const conflict = added.find((e) => e.k === 'conflict');
      if (conflict && conflict.k === 'conflict' && conflict.places[0] === 0)
        svc.unlockAchievement('victor');
    }
    if (next.phase === 'over') {
      if (mode === 'play') {
        const won = next.winners.includes(0);
        svc.playSound(level === 'humans' || won ? SOUNDS.win : SOUNDS.lose);
        if (level !== 'humans') {
          const score = next.ps[0]!.vp;
          svc.recordResult({
            outcome: won ? 'win' : 'loss',
            score,
            mode: `${level}-${next.players}`,
          });
          if (won) {
            svc.unlockAchievement('first-win');
            if (level === 'chancellor') svc.unlockAchievement('chancellor-win');
          }
          const me = next.ps[0]!;
          if ([...me.deck, ...me.discard].length >= 20) svc.unlockAchievement('collector');
          const rec = savedRef.current.record;
          persist({
            state: null,
            record: {
              played: rec.played + 1,
              won: rec.won + (won ? 1 : 0),
              best: Math.max(rec.best, score),
            },
          });
        } else persist({ state: null });
      }
    } else if (mode === 'play') persist({ state: next });
  };

  const doAction = (a: Action) => {
    const cur = stateRef.current;
    if (!cur || !isLegal(cur, a)) return false;
    commit(act(cur, a), a);
    return true;
  };

  const p = g ? currentPlayer(g) : -1;
  const humanTurn = !!g && g.phase !== 'over' && p >= 0 && isHuman(p);
  const gated = humanTurn && level === 'humans' && revealed !== p;
  const myMove = humanTurn && !gated;

  useEffect(() => {
    if (!g || mode === 'menu' || g.phase === 'over' || isHuman(currentPlayer(g))) return;
    const q = currentPlayer(g);
    const style: Style = mode === 'watch' ? (q === 0 ? 'chancellor' : 'envoy') : (level as Style);
    const id = window.setTimeout(
      () => {
        const cur = stateRef.current;
        if (cur && cur.phase !== 'over') doAction(decide(cur, style, rngRef.rng));
      },
      g.phase === 'buy' ? 350 : 550,
    );
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, mode]);

  const showHint = () => {
    if (!g || !myMove) return;
    servicesRef.current.playSound(SOUNDS.hint);
    const h = decide(g, 'chancellor', new Rng(g.round * 977 + g.log.length));
    setHint(h);
    if (h.t === 'send') setChosen(h.card);
  };

  useKeyboard((e) => {
    if (mode === 'menu' || !g || !myMove) return false;
    const k = e.key.toLowerCase();
    if (k === 'r') doAction({ t: 'reveal' });
    else if (k === 'd') doAction({ t: 'done' });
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
        onWatch={() => fresh('watch', 'chancellor', 3)}
        onResume={() => saved.state && start(saved.state, 'play', saved.level)}
      />
    );

  const cardName = (c: number) => card(c).name[locale];
  const effectText = (e: Effect) =>
    [
      e.coins ? t('eff.coins', { n: e.coins }) : '',
      e.amber ? t('eff.amber', { n: e.amber }) : '',
      e.troops ? t('eff.troops', { n: e.troops }) : '',
      e.draw ? t('eff.draw', { n: e.draw }) : '',
      e.influence ? t('eff.influence', { g: t(`guild.${e.influence}`) }) : '',
      e.vp ? t('eff.vp', { n: e.vp }) : '',
      e.persuasion ? t('eff.persuasion', { n: e.persuasion }) : '',
    ]
      .filter(Boolean)
      .join(', ') || t('eff.none');
  const cardLines = (d: CardDef) => [
    d.icons.map((i) => t(`icon.${i}`)).join(' / '),
    t('card.agent', { e: effectText(d.agent) }),
    t('card.reveal', { p: d.persuasion, s: d.swords }),
  ];
  const describe = (a: Action): string => {
    switch (a.t) {
      case 'send':
        return t('act.send', {
          card: cardName(g.ps[p]!.hand[a.card]!),
          space: SPACES[a.space]!.name[locale],
          deploy: a.deploy ? t('act.deploy', { n: a.deploy }) : '',
        });
      case 'reveal':
        return t('act.reveal');
      case 'buy':
        return t('act.buy', {
          card:
            a.slot >= RESERVE_SLOT
              ? RESERVE[a.slot - RESERVE_SLOT]!.name[locale]
              : cardName(g.market[a.slot]!),
        });
      case 'done':
        return t('act.done');
    }
  };
  const isHint = (a: Action) => !!hint && same(hint, a);
  const onButton = (e: MouseEvent<HTMLButtonElement>) =>
    doAction(JSON.parse(e.currentTarget.dataset.action!) as Action);
  const legal = myMove ? legalActions(g) : [];
  const can = (a: Action) => legal.some((b) => same(a, b));
  const btn = (a: Action, label: string, id: string, primary = false) => (
    <button
      key={id}
      type="button"
      className={`btn${primary ? ' btn-primary' : ''}`}
      disabled={!can(a)}
      onClick={onButton}
      data-action={JSON.stringify(a)}
      data-testid={id}
      data-hint={isHint(a) || undefined}
    >
      {label}
    </button>
  );

  const conflict = conflictOf(g);
  let prompt: string;
  if (g.phase === 'over') {
    const best = Math.max(...g.ps.map((pl) => pl.vp));
    prompt =
      g.winners.length > 1
        ? t('prompt.tie', { n: best, who: g.winners.map(name).join(', ') })
        : t(isYou(g.winners[0]!) ? 'prompt.over.you' : 'prompt.over', {
            who: name(g.winners[0]!),
            n: best,
          });
  } else if (gated) prompt = t('prompt.pass', { who: name(p) });
  else if (!myMove) prompt = t('prompt.cpu', { who: name(p) });
  else if (g.phase === 'buy') prompt = t('prompt.buy', { who: name(p), n: g.ps[p]!.persuasion });
  else prompt = t('prompt.turn', { who: name(p) });

  const viewer = myMove ? p : mode === 'play' && level !== 'humans' ? 0 : -1;
  /** Identical cards play the same: the first of them stands for all. */
  const rep = (i: number) => {
    const h = g.ps[Math.max(0, viewer)]!.hand;
    return h.indexOf(h[i]!);
  };
  const sends = chosen === null ? [] : legal.filter((a) => a.t === 'send' && a.card === chosen);
  const place = (n: number) => ['1', '2', '3'][n] ?? '';

  return (
    <div className={styles.table} data-testid="ga-table">
      <div className={styles.top}>
        <p className={styles.prompt} aria-live="polite" data-testid="ga-prompt">
          {prompt}
        </p>
        <span className={styles.round} data-testid="ga-round">
          {t('prompt.round', { r: g.round, of: MAX_ROUNDS, c: conflict.name[locale] })}
        </span>
      </div>
      <div className={styles.layout}>
        <div className={styles.main}>
          {g.phase === 'over' && (
            <section className={styles.panel} data-testid="ga-over">
              <h3>
                <Trophy size={16} /> {prompt}
              </h3>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fresh(mode, level, g.players)}
                  data-testid="ga-again"
                >
                  <Play size={16} /> {t('btn.again')}
                </button>
                <button type="button" className="btn" onClick={toMenu} data-testid="ga-menu-btn">
                  {t('btn.menu')}
                </button>
              </div>
            </section>
          )}
          {gated && (
            <section className={styles.panel} data-testid="ga-gate">
              <h3>{prompt}</h3>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setRevealed(p)}
                  data-testid="ga-show"
                >
                  <Eye size={16} /> {t('btn.show')}
                </button>
              </div>
            </section>
          )}
          {viewer >= 0 && g.phase !== 'over' && (
            <section className={styles.panel}>
              <h3>{t('panel.hand')}</h3>
              <ul className={styles.cards} data-testid="ga-hand">
                {g.ps[viewer]!.hand.map((c, i) => {
                  const d = card(c);
                  return (
                    <li
                      key={`${c}-${i}`}
                      className={styles.card}
                      data-guild={d.guild ?? 'none'}
                      data-chosen={chosen === rep(i)}
                      data-hint={hint?.t === 'send' && hint.card === i}
                    >
                      <strong>{d.name[locale]}</strong>
                      {cardLines(d).map((l, k) => (
                        <small key={k}>{l}</small>
                      ))}
                      {myMove && g.phase === 'turn' && (
                        <button
                          type="button"
                          className="btn"
                          aria-pressed={chosen === i}
                          disabled={!legal.some((a) => a.t === 'send' && a.card === rep(i))}
                          onClick={() => setChosen(chosen === rep(i) ? null : rep(i))}
                          data-testid={`ga-card-${i}`}
                        >
                          {d.icons.map((x) => t(`icon.${x}`)).join(' / ')}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              {myMove && (
                <div className={styles.actions}>
                  {g.phase === 'turn'
                    ? btn({ t: 'reveal' }, t('btn.reveal'), 'ga-reveal', true)
                    : btn({ t: 'done' }, t('btn.done'), 'ga-done', true)}
                  <button type="button" className="btn" onClick={showHint} data-testid="ga-hint">
                    <Lightbulb size={16} /> {t('btn.hint')}
                  </button>
                  {hint && (
                    <span className={styles.small} data-testid="ga-hint-text">
                      {t('hint.say', { move: describe(hint) })}
                    </span>
                  )}
                </div>
              )}
            </section>
          )}

          <section className={styles.panel}>
            <h3>{t('panel.board')}</h3>
            <div className={styles.board} data-testid="ga-board">
              {ICONS.map((icon) => (
                <div key={icon} className={styles.column} data-icon={icon}>
                  <em>{t(`icon.${icon}`)}</em>
                  {SPACES.map((sp, s) => {
                    if (sp.icon !== icon) return null;
                    const occ = g.occupied[s] ?? null;
                    const options = sends.filter((a) => a.t === 'send' && a.space === s);
                    return (
                      <div
                        key={s}
                        className={styles.space}
                        data-taken={occ !== null}
                        data-target={options.length > 0}
                        style={
                          occ !== null
                            ? { ['--pc' as string]: `var(--player-${(occ ?? 0) + 1})` }
                            : undefined
                        }
                        data-testid={`ga-space-${s}`}
                      >
                        <strong>{sp.name[locale]}</strong>
                        <small>
                          {sp.guild ? `${t(`guild.${sp.guild}`)} · ` : ''}
                          {sp.cost ? `${t('cost.pay', { c: effectText(sp.cost) })} → ` : ''}
                          {effectText(sp.gain)}
                        </small>
                        {sp.combat && <small>⚔ {t('space.combat')}</small>}
                        <small>
                          {occ !== null ? t('space.taken', { who: name(occ) }) : t('space.free')}
                        </small>
                        {options.length > 0 && (
                          <span className={styles.actions}>
                            {options.map((a) =>
                              a.t === 'send'
                                ? btn(
                                    a,
                                    a.deploy ? t('btn.deploy', { n: a.deploy }) : t('btn.send'),
                                    `ga-send-${s}-${a.deploy}`,
                                    a.deploy === 0,
                                  )
                                : null,
                            )}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className={styles.side}>
          <section className={styles.panel} data-testid="ga-conflict">
            <h3>
              {t('panel.conflict')}: {conflict.name[locale]}
            </h3>
            <p className={styles.small}>
              {t('conflict.rewards', {
                a: effectText(conflict.rewards[0]),
                b: effectText(conflict.rewards[1]),
                c: effectText(conflict.rewards[2]),
              })}
            </p>
            <p className={styles.small}>
              {t('conflict.strength', {
                list: g.ps.map((pl, q) => `${name(q)} ${strength(pl)}`).join(' · '),
              })}
            </p>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.market')}</h3>
            <ul className={styles.cards} data-testid="ga-market">
              {[
                ...g.market.map((c, s) => ({ c, s })),
                ...RESERVE.map((d, k) => ({ c: cardIndex(d.id), s: RESERVE_SLOT + k })),
              ].map(({ c, s }) =>
                c === null ? (
                  <li key={`e${s}`} className={styles.empty} />
                ) : (
                  <li
                    key={`${c}-${s}`}
                    className={styles.card}
                    data-guild={card(c).guild ?? 'none'}
                    data-reserve={s >= RESERVE_SLOT}
                  >
                    <strong>{cardName(c)}</strong>
                    <small>{t('card.cost', { n: card(c).cost })}</small>
                    {cardLines(card(c)).map((l, k) => (
                      <small key={k}>{l}</small>
                    ))}
                    {myMove &&
                      g.phase === 'buy' &&
                      btn({ t: 'buy', slot: s }, t('btn.buy'), `ga-buy-${s}`)}
                  </li>
                ),
              )}
            </ul>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.players')}</h3>
            <ol className={styles.players} data-testid="ga-players">
              {g.ps.map((pl, q) => (
                <li
                  key={q}
                  className={styles.player}
                  data-current={g.phase !== 'over' && q === p}
                  style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                  data-testid={`ga-player-${q}`}
                >
                  <span className={styles.swatch} aria-hidden />
                  <strong>{name(q)}</strong>
                  <b>{pl.vp}</b>
                  <span className={styles.bar} aria-hidden>
                    <span style={{ width: `${(100 * Math.min(pl.vp, WIN_VP)) / WIN_VP}%` }} />
                  </span>
                  <small>
                    {t('player.line', {
                      vp: pl.vp,
                      coins: pl.coins,
                      amber: pl.amber,
                      g: pl.garrison,
                      f: pl.fighting,
                      a: pl.agents,
                    })}
                  </small>
                  <small>
                    {t('player.cards', {
                      n: pl.deck.length + pl.hand.length + pl.played.length + pl.discard.length,
                      h: pl.hand.length,
                    })}
                  </small>
                </li>
              ))}
            </ol>
            <h3>{t('panel.guilds')}</h3>
            <ul className={styles.log} data-testid="ga-guilds">
              {GUILDS.map((k) => (
                <li key={k}>
                  {t('guild.line', {
                    g: t(`guild.${k}`),
                    list: g.ps.map((pl, q) => `${seat(q)} ${pl.influence[k]}`).join(' · '),
                  })}
                  {g.alliance[k] !== null && ` · ${t('guild.ally', { who: name(g.alliance[k]!) })}`}
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.log')}</h3>
            <ol className={styles.log} data-testid="ga-log">
              {g.log
                .slice(-12)
                .reverse()
                .map((e, i) => (
                  <li key={g.log.length - i}>{logLine(e)}</li>
                ))}
            </ol>
          </section>
          <p className={styles.small}>{t('keys')}</p>
          {g.phase !== 'over' && (
            <div className={styles.actions}>
              <button type="button" className="btn" onClick={toMenu} data-testid="ga-to-menu">
                {t('btn.menu')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  function logLine(e: LogEntry): string {
    switch (e.k) {
      case 'send':
        return t('log.send', {
          who: name(e.p),
          space: SPACES[e.space]!.name[locale],
          card: cardName(e.card),
          deploy: e.deploy ? t('act.deploy', { n: e.deploy }) : '',
        });
      case 'reveal':
        return t('log.reveal', { who: name(e.p), p: e.persuasion, s: e.swords });
      case 'buy':
        return t('log.buy', { who: name(e.p), card: cardName(e.card) });
      case 'influence':
        return t('log.influence', { who: name(e.p), g: t(`guild.${e.guild}`), n: e.level });
      case 'alliance':
        return t('log.alliance', { who: name(e.p), g: t(`guild.${e.guild}`) });
      case 'conflict': {
        const list = e.places
          .map((pl, q) =>
            pl === null ? '' : t('log.place', { who: name(q), n: place(pl), suffix: '' }),
          )
          .filter(Boolean);
        return t('log.conflict', {
          c: CONFLICTS[e.id]!.name[locale],
          list: list.length ? list.join(', ') : t('log.nobody'),
        });
      }
      case 'round':
        return t('log.round', { n: e.n, c: CONFLICTS[e.conflict]!.name[locale] });
      case 'end':
        return t('log.end');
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
    <div className={shared.menu} data-testid="ga-menu">
      <div className={shared.menuCard}>
        <h2 className={shared.menuTitle}>{t('title')}</h2>
        <p className="muted">{t('menu.subtitle')}</p>
        {saved.state && (
          <button
            type="button"
            className={`btn ${shared.resume}`}
            onClick={onResume}
            data-testid="ga-resume"
          >
            <RotateCcw size={16} />
            <span>
              {t('menu.resume')}
              <small>
                {t('menu.resumeHint', { n: saved.state.players, r: saved.state.round })}
              </small>
            </span>
          </button>
        )}
        <fieldset className={shared.group}>
          <legend>{t('menu.players')}</legend>
          <div className={shared.segmented}>
            {[2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={count === n}
                onClick={() => setCount(n)}
                data-testid={`ga-count-${n}`}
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
                data-testid={`ga-level-${lv}`}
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
            data-testid="ga-start"
          >
            <Play size={16} /> {t('menu.new')}
          </button>
          <button type="button" className="btn" onClick={onWatch} data-testid="ga-watch">
            <Bot size={16} /> {t('menu.watch')}
          </button>
        </div>
        <dl className={styles.record} data-testid="ga-record">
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
