/**
 * The Reef Dominion table: a menu (two or three factions, which one you play, opponents or
 * everyone here, new game, resume, watch the AI, record), the reefs, the actions of the current
 * phase (those at the selected reef, and the others: recruiting, cards, the decree, ending a
 * phase), every faction's board (points, kelp and buildings, the decree and roosts, sympathy,
 * supporters and officers), the hand, the log and the result. With everyone on one device each
 * hand stays hidden until its player asks to see it.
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
import { encode } from './ai-adapter';
import {
  act,
  bases,
  currentPlayer,
  decreeCard,
  isLegal,
  isValidReef,
  legalActions,
  newReef,
  roosts,
  ruler,
  spreadCost,
  suitOf,
  warriorsOut,
  type Action,
  type LogEntry,
  type Reef,
} from './engine';
import { STRINGS } from './i18n';
import styles from './ReefDominion.module.css';
import { ReefMap } from './ReefMap';
import { SOUNDS } from './sounds';
import {
  DECREE,
  FACTIONS,
  MAX_ROUNDS,
  REEFS,
  SHOAL_COST,
  WIN_POINTS,
  type Faction,
  type ShoalKind,
} from './world';

type Level = 'captain' | 'admiral' | 'humans';
type Mode = 'menu' | 'play' | 'watch';
const LEVELS: Level[] = ['captain', 'admiral', 'humans'];
interface Tally {
  played: number;
  won: number;
  best: number;
}
interface Saved {
  state: Reef | null;
  level: Level;
  you: number;
  record: Tally;
}
const EMPTY: Tally = { played: 0, won: 0, best: 0 };
const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    LEVELS.includes(s.level) &&
    Number.isInteger(s.you) &&
    (s.state === null || (isValidReef(s.state) && s.you < s.state.players)) &&
    typeof s.record?.played === 'number'
  );
};
const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);
/** The reef an action happens at, if any. */
const reefOf = (a: Action): number | null =>
  'from' in a ? a.from : 'r' in a && a.t !== 'overwork' && a.r >= 0 ? a.r : null;

export function ReefTable({ services }: { services: GameServices }) {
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
  const [level, setLevel] = useState<Level>('admiral');
  const [count, setCount] = useState(3);
  const [you, setYou] = useState(0);
  const [saved, setSaved] = useState<Saved>({
    state: null,
    level: 'admiral',
    you: 0,
    record: EMPTY,
  });
  const [state, setState] = useState<Reef | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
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
        setYou(d.you);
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

  const isHuman = (p: number) => mode === 'play' && (level === 'humans' || p === you);
  const isYou = (p: number) => mode === 'play' && level !== 'humans' && p === you;
  const g = state;
  const fname = (f: Faction) => t(`f.${f}`);
  const name = (p: number) => {
    const f = g?.sides[p]?.faction ?? FACTIONS[p]!;
    return isYou(p) ? `${fname(f)} (${t('you')})` : fname(f);
  };

  const start = (next: Reef, m: Mode, lv: Level, seat: number) => {
    setState(next);
    stateRef.current = next;
    setMode(m);
    setLevel(lv);
    setYou(seat);
    setHint(null);
    setSelected(null);
    setRevealed(null);
    if (m === 'play') persist({ state: next, level: lv, you: seat });
  };
  const fresh = (m: Mode, lv: Level, n: number, seat: number) =>
    start(newReef(n, fixedSeed ?? randomSeed() >>> 0), m, lv, Math.min(seat, n - 1));

  useEffect(() => {
    if (mode !== 'watch' || state) return;
    const id = window.setTimeout(() => fresh('watch', 'admiral', 3, 0), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const commit = (next: Reef, a: Action) => {
    const before = stateRef.current;
    if (!before) return;
    const svc = servicesRef.current;
    stateRef.current = next;
    setState(next);
    setHint(null);
    if (next.turn !== before.turn) setRevealed(null);
    const added = next.log.slice(before.log.length);
    if (added.some((e) => e.k === 'battle')) svc.playSound(SOUNDS.battle);
    else if (added.some((e) => e.k === 'build' || e.k === 'revolt')) svc.playSound(SOUNDS.build);
    else if (a.t === 'move') svc.playSound(SOUNDS.move);
    else svc.playSound(SOUNDS.card);
    if (mode === 'play' && level !== 'humans') {
      if (added.some((e) => e.k === 'revolt') && next.sides[you]!.faction === 'alliance')
        svc.unlockAchievement('uprising');
      if (next.sides[you]!.faction === 'court' && roosts(next) >= 5)
        svc.unlockAchievement('roosts');
      if (
        next.sides[you]!.faction === 'shoal' &&
        next.spots.reduce((n, s) => n + s.buildings.filter((b) => b.f === 'shoal').length, 0) >= 10
      )
        svc.unlockAchievement('builder');
    }
    if (next.phase === 'over') {
      if (mode === 'play') {
        const won = next.winners.includes(you);
        svc.playSound(level === 'humans' || won ? SOUNDS.win : SOUNDS.lose);
        if (level !== 'humans') {
          const score = next.sides[you]!.vp;
          svc.recordResult({
            outcome: won ? 'win' : 'loss',
            score,
            mode: `${level}-${next.sides[you]!.faction}`,
          });
          if (won) {
            svc.unlockAchievement('first-win');
            if (level === 'admiral') svc.unlockAchievement('admiral-win');
          }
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
    const style: Style = mode === 'watch' ? (q === 0 ? 'admiral' : 'captain') : (level as Style);
    const id = window.setTimeout(() => {
      const cur = stateRef.current;
      if (cur && cur.phase !== 'over') doAction(decide(cur, style, rngRef.rng));
    }, 420);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, mode]);

  const showHint = () => {
    if (!g || !myMove) return;
    servicesRef.current.playSound(SOUNDS.hint);
    const h = decide(g, 'admiral', new Rng(g.round * 977 + g.log.length));
    setHint(h);
    const r = reefOf(h);
    if (r !== null) setSelected(r);
  };

  const legal = myMove && g ? legalActions(g) : [];
  useKeyboard((e) => {
    if (mode === 'menu' || !g || !myMove) return false;
    const k = e.key.toLowerCase();
    if (k === 'n') doAction({ t: 'next' });
    else if (k === 'h') showHint();
    else return false;
    return true;
  });

  const toMenu = () => {
    const cur = stateRef.current;
    if (mode === 'play' && cur && cur.phase !== 'over') persist({ state: cur, level, you });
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
        you={you}
        setLevel={setLevel}
        setCount={(n) => {
          setCount(n);
          if (you >= n) setYou(0);
        }}
        setYou={setYou}
        onStart={() => fresh('play', level, count, you)}
        onWatch={() => fresh('watch', 'admiral', 3, 0)}
        onResume={() => saved.state && start(saved.state, 'play', saved.level, saved.you)}
      />
    );

  const reefName = (r: number) => {
    const reef = REEFS[r]!;
    const ru = ruler(g, r);
    return t('reef.info', {
      name: reef.name,
      suit: t(`suit.${reef.suit}`),
      slots: reef.slots,
      ruler: ru ? fname(ru) : t('reef.nobody'),
    });
  };
  const cardName = (c: number) =>
    c < 0 ? t('suit.any') : t('card.name', { suit: t(`suit.${suitOf(c)}`) });
  const side = p >= 0 ? g.sides[p]! : null;
  const describe = (a: Action): string => {
    switch (a.t) {
      case 'move':
        return t('a.move', { n: a.n, to: REEFS[a.to]!.name });
      case 'battle':
        return t('a.battle', { target: fname(a.target) });
      case 'build':
        return a.kind === 'roost'
          ? t('a.roost')
          : t('a.build', {
              kind: t(`b.${a.kind}`),
              cost: SHOAL_COST[side!.built[a.kind as ShoalKind]]!,
            });
      case 'recruit':
        return a.r >= 0 ? t('a.recruitHere') : t('a.recruit');
      case 'overwork':
        return t('a.overwork', { reef: REEFS[a.r]!.name, suit: t(`suit.${suitOf(a.card)}`) });
      case 'extra':
        return t('a.extra');
      case 'decree':
        return t('a.decree', { col: t(`col.${a.col}`), suit: t(`suit.${suitOf(a.card)}`) });
      case 'turmoil':
        return t('a.turmoil');
      case 'revolt':
        return t('a.revolt');
      case 'spread':
        return t('a.spread', { n: spreadCost(g, a.r), suit: t(`suit.${REEFS[a.r]!.suit}`) });
      case 'mobilize':
        return `${t('a.mobilize')} · ${cardName(a.card)}`;
      case 'train':
        return `${t('a.train')} · ${cardName(a.card)}`;
      case 'organize':
        return t('a.organize');
      case 'next':
        return t(`a.next.${g.phase}`);
    }
  };
  const isHint = (a: Action) => !!hint && same(hint, a);
  const onButton = (e: MouseEvent<HTMLButtonElement>) =>
    doAction(JSON.parse(e.currentTarget.dataset.action!) as Action);
  const btn = (a: Action, primary = false) => (
    <button
      key={JSON.stringify(a)}
      type="button"
      className={`btn${primary ? ' btn-primary' : ''}`}
      onClick={onButton}
      data-action={JSON.stringify(a)}
      data-hint={isHint(a) || undefined}
      data-testid={`rd-act-${encode(a)}`}
    >
      {describe(a)}
    </button>
  );

  let prompt: string;
  if (g.phase === 'over') {
    const best = Math.max(...g.sides.map((s) => s.vp));
    prompt =
      g.winners.length > 1
        ? t('prompt.tie', { n: best, who: g.winners.map(name).join(', ') })
        : t(isYou(g.winners[0]!) ? 'prompt.over.you' : 'prompt.over', {
            who: name(g.winners[0]!),
            n: best,
          });
  } else if (gated) prompt = t('prompt.pass', { who: name(p) });
  else if (!myMove) prompt = t('prompt.cpu', { who: name(p) });
  else if (g.phase === 'resolve') {
    const d = decreeCard(g);
    prompt = t('phase.resolve', {
      who: name(p),
      col: t(`col.${d?.col ?? 'recruit'}`).toLowerCase(),
      suit: d ? cardName(d.card) : '',
    });
  } else prompt = t(`phase.${g.phase}`, { who: name(p), n: g.left });

  const atReef = selected === null ? [] : legal.filter((a) => reefOf(a) === selected);
  const global = legal.filter((a) => reefOf(a) === null);
  const targets = new Set(atReef.flatMap((a) => (a.t === 'move' ? [a.to] : [])));
  const hinted = hint ? reefOf(hint) : null;
  const viewer = myMove ? p : mode === 'play' && level !== 'humans' ? you : -1;

  return (
    <div className={styles.table} data-testid="rd-table">
      <div className={styles.top}>
        <p className={styles.prompt} aria-live="polite" data-testid="rd-prompt">
          {prompt}
        </p>
        <span className={styles.round} data-testid="rd-round">
          {t('prompt.round', { r: g.round, of: MAX_ROUNDS, win: WIN_POINTS })}
        </span>
      </div>
      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.mapWrap}>
            <ReefMap
              g={g}
              t={t}
              reefName={reefName}
              selected={selected}
              targets={targets}
              hinted={hinted}
              onPick={(r) => setSelected(r === selected ? null : r)}
            />
          </div>
        </div>
        <div className={styles.side}>
          {g.phase === 'over' ? (
            <section className={`${styles.panel} ${styles.first}`} data-testid="rd-over">
              <h3>
                <Trophy size={16} /> {prompt}
              </h3>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fresh(mode, level, g.players, you)}
                  data-testid="rd-again"
                >
                  <Play size={16} /> {t('btn.again')}
                </button>
                <button type="button" className="btn" onClick={toMenu} data-testid="rd-menu-btn">
                  {t('btn.menu')}
                </button>
              </div>
            </section>
          ) : gated ? (
            <section className={`${styles.panel} ${styles.first}`} data-testid="rd-gate">
              <h3>{prompt}</h3>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setRevealed(p)}
                  data-testid="rd-show"
                >
                  <Eye size={16} /> {t('btn.show')}
                </button>
              </div>
            </section>
          ) : (
            myMove && (
              <section className={`${styles.panel} ${styles.first}`} data-testid="rd-controls">
                <h3>{t('panel.actions')}</h3>
                <div className={styles.actions} data-testid="rd-global">
                  {global.map((a) => btn(a, a.t === 'next'))}
                  <button type="button" className="btn" onClick={showHint} data-testid="rd-hint">
                    <Lightbulb size={16} /> {t('btn.hint')}
                  </button>
                </div>
                {hint && (
                  <p className={styles.small} data-testid="rd-hint-text">
                    {t('hint.say', {
                      move: `${hinted !== null ? `${REEFS[hinted]!.name}: ` : ''}${describe(hint)}`,
                    })}
                  </p>
                )}
                <h3>{t('panel.reef')}</h3>
                {selected === null ? (
                  <p className={styles.small}>{t('reef.none')}</p>
                ) : (
                  <>
                    <p className={styles.small} data-testid="rd-reef-info">
                      {reefName(selected)}
                    </p>
                    <div className={styles.actions} data-testid="rd-at-reef">
                      {atReef.map((a) => btn(a))}
                    </div>
                  </>
                )}
              </section>
            )
          )}

          <section className={styles.panel}>
            <h3>{t('panel.factions')}</h3>
            <ol className={styles.players} data-testid="rd-factions">
              {g.sides.map((s, q) => (
                <li
                  key={q}
                  className={styles.player}
                  data-current={g.phase !== 'over' && q === p}
                  style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                  data-testid={`rd-side-${q}`}
                >
                  <span className={styles.swatch} aria-hidden />
                  <strong>{name(q)}</strong>
                  <b>{s.vp}</b>
                  <span className={styles.bar} aria-hidden>
                    <span
                      style={{ width: `${(100 * Math.min(s.vp, WIN_POINTS)) / WIN_POINTS}%` }}
                    />
                  </span>
                  <small>
                    {t('side.line', {
                      vp: s.vp,
                      cards: s.hand.length,
                      w: warriorsOut(g, s.faction),
                    })}
                  </small>
                  <small>
                    {s.faction === 'shoal'
                      ? t('side.shoal', {
                          k: s.kelp,
                          f: s.built.farm,
                          fo: s.built.forge,
                          n: s.built.nursery,
                        })
                      : s.faction === 'court'
                        ? t('side.court', {
                            r: roosts(g),
                            decree: DECREE.map(
                              (c) =>
                                `${t(`col.${c}`)}: ${s.decree[c].map(cardName).join(', ') || '—'}`,
                            ).join(' · '),
                          })
                        : t('side.alliance', {
                            s: s.tokens,
                            sup: s.supporters.length,
                            o: s.officers,
                            b: bases(g).length,
                          })}
                  </small>
                </li>
              ))}
            </ol>
          </section>

          {viewer >= 0 && g.phase !== 'over' && (
            <section className={styles.panel}>
              <h3>{t('panel.hand')}</h3>
              <p className={styles.hand} data-testid="rd-hand">
                {g.sides[viewer]!.hand.map((c, k) => (
                  <span key={k} className={styles.cardChip} data-suit={suitOf(c)}>
                    {t(`suit.${suitOf(c)}`)}
                  </span>
                ))}
              </p>
            </section>
          )}

          <section className={styles.panel}>
            <h3>{t('panel.log')}</h3>
            <ol className={styles.log} data-testid="rd-log">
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
              <button type="button" className="btn" onClick={toMenu} data-testid="rd-to-menu">
                {t('btn.menu')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  function logLine(e: LogEntry): string {
    const reef = (r: number) => REEFS[r]!.name;
    const nameF = (f: Faction) => name(g!.sides.findIndex((s) => s.faction === f));
    switch (e.k) {
      case 'move':
        return t('log.move', { who: nameF(e.f), n: e.n, to: reef(e.to) });
      case 'battle':
        return t('log.battle', {
          who: nameF(e.f),
          target: nameF(e.target),
          reef: reef(e.r),
          a: e.dice[0],
          b: e.dice[1],
          dealt: e.dealt,
          took: e.took,
        });
      case 'build':
        return t('log.build', {
          who: nameF(e.f),
          kind: t(`b.${e.kind}`),
          reef: reef(e.r),
          vp: e.vp,
        });
      case 'recruit':
        return t('log.recruit', { who: nameF(e.f), n: e.n });
      case 'kelp':
        return t('log.kelp', { n: e.n });
      case 'decree':
        return t('log.decree', { suit: t(`suit.${suitOf(e.card)}`), col: t(`col.${e.col}`) });
      case 'turmoil':
        return t('log.turmoil', { n: e.lost });
      case 'roosts':
        return t('log.roosts', { n: e.vp });
      case 'revolt':
        return t('log.revolt', { reef: reef(e.r), n: e.removed });
      case 'spread':
        return t('log.spread', { reef: reef(e.r), vp: e.vp });
      case 'outrage':
        return t('log.outrage', {
          who: nameF(e.f),
          reef: reef(e.r),
          paid: e.paid ? t('log.outragePaid') : '',
        });
      case 'mobilize':
        return t('log.mobilize');
      case 'train':
        return t('log.train');
      case 'organize':
        return t('log.organize', { reef: reef(e.r), vp: e.vp });
      case 'removed':
        return t('log.removed', {
          by: nameF(e.by),
          what: t(`b.${e.what}`),
          who: nameF(e.f),
          reef: reef(e.r),
        });
      case 'round':
        return t('log.round', { n: e.n });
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
  you,
  setLevel,
  setCount,
  setYou,
  onStart,
  onWatch,
  onResume,
}: {
  t: Translator;
  saved: Saved;
  level: Level;
  count: number;
  you: number;
  setLevel: (l: Level) => void;
  setCount: (n: number) => void;
  setYou: (n: number) => void;
  onStart: () => void;
  onWatch: () => void;
  onResume: () => void;
}) {
  const r = saved.record;
  return (
    <div className={shared.menu} data-testid="rd-menu">
      <div className={shared.menuCard}>
        <h2 className={shared.menuTitle}>{t('title')}</h2>
        <p className="muted">{t('menu.subtitle')}</p>
        {saved.state && (
          <button
            type="button"
            className={`btn ${shared.resume}`}
            onClick={onResume}
            data-testid="rd-resume"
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
            {[2, 3].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={count === n}
                onClick={() => setCount(n)}
                data-testid={`rd-count-${n}`}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className={shared.group}>
          <legend>{t('menu.faction')}</legend>
          <div className={shared.segmented}>
            {FACTIONS.slice(0, count).map((f, i) => (
              <button
                key={f}
                type="button"
                aria-pressed={you === i}
                onClick={() => setYou(i)}
                data-testid={`rd-faction-${f}`}
              >
                {t(`f.${f}`)}
              </button>
            ))}
          </div>
          <p className={shared.hintText}>{t(`f.${FACTIONS[you]}.text`)}</p>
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
                data-testid={`rd-level-${lv}`}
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
            data-testid="rd-start"
          >
            <Play size={16} /> {t('menu.new')}
          </button>
          <button type="button" className="btn" onClick={onWatch} data-testid="rd-watch">
            <Bot size={16} /> {t('menu.watch')}
          </button>
        </div>
        <dl className={styles.record} data-testid="rd-record">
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
