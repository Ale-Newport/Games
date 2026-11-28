/**
 * The Rail Routes table: a menu (players, opponents or everyone here, new game, resume, watch
 * the AI, record), the map of Vellmark, the face-up cards and the deck, the selected route with
 * a claim button per colour that can pay for it, the tickets offered with checkboxes, the
 * viewer's cards and tickets, every player's trains, cards and points, the log and the final
 * score. With everyone on one device, each hand stays hidden until its player asks to see it.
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
  CARD_KINDS,
  claimColours,
  currentPlayer,
  DECK_SLOT,
  handSize,
  isLegal,
  isValidRail,
  joined,
  minKeep,
  newRail,
  scoreAll,
  type Action,
  type LogEntry,
  type Rail,
} from './engine';
import { STRINGS } from './i18n';
import { RailMap } from './RailMap';
import styles from './RailRoutes.module.css';
import { SOUNDS } from './sounds';
import { CITIES, ROUTES, ROUTE_POINTS, TICKETS, type Card } from './world';

type Level = 'planner' | 'conductor' | 'humans';
type Mode = 'menu' | 'play' | 'watch';
const LEVELS: Level[] = ['planner', 'conductor', 'humans'];
const CATEGORIES = ['routes', 'tickets', 'missed', 'longest'] as const;
interface Tally {
  played: number;
  won: number;
  best: number;
}
interface Saved {
  state: Rail | null;
  level: Level;
  record: Tally;
}
const EMPTY: Tally = { played: 0, won: 0, best: 0 };
const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    LEVELS.includes(s.level) &&
    (s.state === null || isValidRail(s.state)) &&
    typeof s.record?.played === 'number'
  );
};
const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);

export function RailTable({ services }: { services: GameServices }) {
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
  const [level, setLevel] = useState<Level>('conductor');
  const [count, setCount] = useState(2);
  const [saved, setSaved] = useState<Saved>({ state: null, level: 'conductor', record: EMPTY });
  const [state, setState] = useState<Rail | null>(null);
  const [route, setRoute] = useState<number | null>(null);
  const [keep, setKeep] = useState<number>(0);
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

  const start = (next: Rail, m: Mode, lv: Level) => {
    setState(next);
    stateRef.current = next;
    setMode(m);
    setLevel(lv);
    setHint(null);
    setRoute(null);
    setKeep(0);
    setRevealed(null);
    if (m === 'play') persist({ state: next, level: lv });
  };
  const fresh = (m: Mode, lv: Level, n: number) =>
    start(newRail(n, fixedSeed ?? randomSeed() >>> 0), m, lv);

  useEffect(() => {
    if (mode !== 'watch' || state) return;
    const id = window.setTimeout(() => fresh('watch', 'conductor', 3), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const commit = (next: Rail, a: Action) => {
    const before = stateRef.current;
    if (!before) return;
    const svc = servicesRef.current;
    stateRef.current = next;
    setState(next);
    setHint(null);
    setKeep(0);
    if (next.turn !== before.turn) setRevealed(null);
    if (a.t === 'claim') svc.playSound(SOUNDS.claim);
    else if (a.t === 'draw') svc.playSound(SOUNDS.draw);
    else svc.playSound(SOUNDS.ticket);
    if (mode === 'play' && level !== 'humans') {
      if (a.t === 'claim' && ROUTES[a.route]!.length >= 6 && before.turn === 0)
        svc.unlockAchievement('long-haul');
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
            if (level === 'conductor') svc.unlockAchievement('conductor-win');
          }
          if (sc.longest > 0) svc.unlockAchievement('longest');
          if (sc.done.length >= 5) svc.unlockAchievement('traveller');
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
    commit(act(cur, a), a);
    if (a.t === 'claim') setRoute(null);
    return true;
  };

  const p = g ? currentPlayer(g) : -1;
  const humanTurn = !!g && g.phase !== 'over' && p >= 0 && isHuman(p);
  const gated = humanTurn && level === 'humans' && revealed !== p;
  const myMove = humanTurn && !gated;

  useEffect(() => {
    if (!g || mode === 'menu' || g.phase === 'over' || isHuman(currentPlayer(g))) return;
    const q = currentPlayer(g);
    const style: Style = mode === 'watch' ? (q === 0 ? 'conductor' : 'planner') : (level as Style);
    const id = window.setTimeout(
      () => {
        const cur = stateRef.current;
        if (cur && cur.phase !== 'over') doAction(decide(cur, style, rngRef.rng));
      },
      g.phase === 'draw2' ? 350 : 550,
    );
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, mode]);

  const showHint = () => {
    if (!g || !myMove) return;
    servicesRef.current.playSound(SOUNDS.hint);
    const h = decide(g, 'conductor', new Rng(g.log.length * 131 + p));
    setHint(h);
    if (h.t === 'claim') setRoute(h.route);
    if (h.t === 'keep') setKeep(h.mask);
  };

  useKeyboard((e) => {
    if (mode === 'menu' || !g || !myMove) return false;
    const k = e.key.toLowerCase();
    if (k === 'd') doAction({ t: 'draw', slot: DECK_SLOT });
    else if (k === 't') doAction({ t: 'tickets' });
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
        onWatch={() => fresh('watch', 'conductor', 3)}
        onResume={() => saved.state && start(saved.state, 'play', saved.level)}
      />
    );

  const colourName = (c: string) => t(`colour.${c}`);
  const cityName = (i: number) => CITIES[i]!.name;
  const routeName = (r: number) => {
    const rt = ROUTES[r]!;
    const o = g.owner[r] ?? null;
    return [
      t('route.info', {
        a: cityName(rt.a),
        b: cityName(rt.b),
        len: rt.length,
        colour: colourName(rt.colour),
        pts: ROUTE_POINTS[rt.length]!,
      }),
      o !== null ? t('route.owner', { who: who(o) }) : '',
    ]
      .filter(Boolean)
      .join(' · ');
  };
  const ticketText = (k: number) =>
    t('ticket.line', {
      a: cityName(TICKETS[k]!.a),
      b: cityName(TICKETS[k]!.b),
      n: TICKETS[k]!.points,
    });
  const describe = (a: Action): string => {
    switch (a.t) {
      case 'keep':
        return t('act.keep', {
          list: g.ps[p]!.offer.filter((_, k) => a.mask & (1 << k))
            .map(ticketText)
            .join(', '),
        });
      case 'draw':
        return a.slot === DECK_SLOT
          ? t('act.deck')
          : t('act.draw', { c: colourName(g.market[a.slot]!) });
      case 'tickets':
        return t('act.tickets');
      case 'claim':
        return t('act.claim', {
          a: cityName(ROUTES[a.route]!.a),
          b: cityName(ROUTES[a.route]!.b),
          c: colourName(a.colour),
        });
    }
  };
  const isHint = (a: Action) => !!hint && same(hint, a);
  const onButton = (e: MouseEvent<HTMLButtonElement>) =>
    doAction(JSON.parse(e.currentTarget.dataset.action!) as Action);
  const legal = (a: Action) => myMove && isLegal(g, a);
  const btn = (a: Action, label: string, id: string, primary = false) => (
    <button
      key={id}
      type="button"
      className={`btn${primary ? ' btn-primary' : ''}`}
      disabled={!legal(a)}
      onClick={onButton}
      data-action={JSON.stringify(a)}
      data-testid={id}
      data-hint={isHint(a) || undefined}
    >
      {label}
    </button>
  );

  const viewer = myMove ? p : mode === 'play' && level !== 'humans' ? 0 : -1;
  const me = viewer >= 0 ? g.ps[viewer]! : null;
  const ticketCities = new Set<number>(
    me ? me.tickets.flatMap((k) => [TICKETS[k]!.a, TICKETS[k]!.b]) : [],
  );
  const live = g.scores ?? scoreAll(g, false);

  let prompt: string;
  if (g.phase === 'over') {
    const best = Math.max(...g.scores!.map((s) => s.total));
    prompt =
      g.winners.length > 1
        ? t('prompt.tie', { n: best, who: g.winners.map(name).join(', ') })
        : t(isYou(g.winners[0]!) ? 'prompt.over.you' : 'prompt.over', {
            who: name(g.winners[0]!),
            n: best,
          });
  } else if (gated) prompt = t('prompt.pass', { who: name(p) });
  else if (!myMove) prompt = t('prompt.cpu', { who: name(p) });
  else if (g.phase === 'tickets') prompt = t('prompt.keep', { who: name(p), n: minKeep(g) });
  else if (g.phase === 'draw2') prompt = t('prompt.draw2', { who: name(p) });
  else prompt = t('prompt.turn', { who: name(p) });
  if (g.remaining !== null && g.phase !== 'over') prompt = t('prompt.last') + prompt;

  const keepAction: Action = { t: 'keep', mask: keep };
  const claimOptions =
    route !== null && myMove && g.phase === 'turn' ? claimColours(g, p, route) : [];

  return (
    <div className={styles.table} data-testid="rr-table">
      <div className={styles.top}>
        <p className={styles.prompt} aria-live="polite" data-testid="rr-prompt">
          {prompt}
        </p>
        <span className={styles.round} data-testid="rr-status">
          {g.phase === 'over'
            ? t('panel.score')
            : t('prompt.status', { d: g.deck.length, t: g.ticketDeck.length })}
        </span>
      </div>
      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.mapWrap}>
            <RailMap
              g={g}
              t={t}
              routeName={routeName}
              selected={route}
              hinted={hint?.t === 'claim' ? hint.route : null}
              ticketCities={ticketCities}
              onPick={(r) => setRoute(r)}
            />
          </div>
        </div>
        <div className={styles.side}>
          {g.phase === 'over' && g.scores ? (
            <section className={`${styles.panel} ${styles.first}`} data-testid="rr-over">
              <h3>
                <Trophy size={16} /> {prompt}
              </h3>
              <div className={styles.scroll}>
                <table className={styles.scoreTable} data-testid="rr-score">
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
                        <td>{s.routes}</td>
                        <td>{s.tickets}</td>
                        <td>{s.missed ? `−${s.missed}` : 0}</td>
                        <td>{s.longest}</td>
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
                  data-testid="rr-again"
                >
                  <Play size={16} /> {t('btn.again')}
                </button>
                <button type="button" className="btn" onClick={toMenu} data-testid="rr-menu-btn">
                  {t('btn.menu')}
                </button>
              </div>
            </section>
          ) : gated ? (
            <section className={`${styles.panel} ${styles.first}`} data-testid="rr-gate">
              <h3>{prompt}</h3>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setRevealed(p)}
                  data-testid="rr-show"
                >
                  <Eye size={16} /> {t('btn.show')}
                </button>
              </div>
            </section>
          ) : (
            myMove && (
              <section className={`${styles.panel} ${styles.first}`} data-testid="rr-controls">
                {g.phase === 'tickets' ? (
                  <>
                    <h3>{t('panel.offer')}</h3>
                    <ul className={styles.tickets} data-testid="rr-offer">
                      {g.ps[p]!.offer.map((k, i) => (
                        <li key={k}>
                          <label>
                            <input
                              type="checkbox"
                              checked={(keep & (1 << i)) !== 0}
                              onChange={() => setKeep(keep ^ (1 << i))}
                              data-testid={`rr-offer-${i}`}
                            />{' '}
                            {ticketText(k)}
                          </label>
                        </li>
                      ))}
                    </ul>
                    <div className={styles.actions}>
                      {btn(keepAction, t('btn.keep'), 'rr-keep', true)}
                    </div>
                  </>
                ) : (
                  <>
                    <h3>{t('panel.market')}</h3>
                    <div className={styles.market} data-testid="rr-market">
                      {g.market.map((c, s) => (
                        <button
                          key={s}
                          type="button"
                          className={styles.cardBtn}
                          data-card={c ?? 'none'}
                          disabled={!legal({ t: 'draw', slot: s })}
                          onClick={onButton}
                          data-action={JSON.stringify({ t: 'draw', slot: s })}
                          data-hint={isHint({ t: 'draw', slot: s }) || undefined}
                          data-testid={`rr-market-${s}`}
                          aria-label={c ? colourName(c) : '—'}
                        >
                          {c ? colourName(c) : '—'}
                        </button>
                      ))}
                    </div>
                    <div className={styles.actions}>
                      {btn({ t: 'draw', slot: DECK_SLOT }, t('btn.deck'), 'rr-deck')}
                      {g.phase === 'turn' && btn({ t: 'tickets' }, t('btn.tickets'), 'rr-tickets')}
                    </div>
                    <h3>{t('panel.route')}</h3>
                    {route === null ? (
                      <p className={styles.small}>{t('route.none')}</p>
                    ) : (
                      <>
                        <p className={styles.small} data-testid="rr-route-info">
                          {routeName(route)}
                        </p>
                        <div className={styles.actions} data-testid="rr-claims">
                          {claimOptions.length === 0 && (
                            <span className={styles.small}>{t('route.cannot')}</span>
                          )}
                          {claimOptions.map((c) =>
                            btn(
                              { t: 'claim', route, colour: c },
                              t('btn.claim', { c: colourName(c) }),
                              `rr-claim-${c}`,
                              true,
                            ),
                          )}
                        </div>
                      </>
                    )}
                  </>
                )}
                <div className={styles.actions}>
                  <button type="button" className="btn" onClick={showHint} data-testid="rr-hint">
                    <Lightbulb size={16} /> {t('btn.hint')}
                  </button>
                </div>
                {hint && (
                  <p className={styles.small} data-testid="rr-hint-text">
                    {t('hint.say', { move: describe(hint) })}
                  </p>
                )}
              </section>
            )
          )}

          {me && g.phase !== 'over' && (
            <section className={styles.panel}>
              <h3>{t('panel.hand')}</h3>
              <div className={styles.hand} data-testid="rr-hand">
                {CARD_KINDS.map((k: Card) => (
                  <span
                    key={k}
                    className={styles.handCard}
                    data-card={k}
                    data-testid={`rr-hand-${k}`}
                  >
                    <b>{me.hand[k]}</b> {colourName(k)}
                  </span>
                ))}
              </div>
              <h3>{t('panel.tickets')}</h3>
              <ul className={styles.tickets} data-testid="rr-my-tickets">
                {me.tickets.map((k) => (
                  <li key={k} data-done={joined(me.routes, TICKETS[k]!.a, TICKETS[k]!.b)}>
                    {ticketText(k)}
                    {joined(me.routes, TICKETS[k]!.a, TICKETS[k]!.b) && ` · ${t('ticket.done')} ✓`}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.panel}>
            <h3>{t('panel.players')}</h3>
            <ol className={styles.players} data-testid="rr-players">
              {g.ps.map((pl, q) => (
                <li
                  key={q}
                  className={styles.player}
                  data-current={g.phase !== 'over' && q === p}
                  style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                  data-testid={`rr-player-${q}`}
                >
                  <span className={styles.swatch} aria-hidden />
                  <strong>{name(q)}</strong>
                  <b>{g.scores ? g.scores[q]!.total : live[q]!.routes}</b>
                  <small>
                    {t('player.line', {
                      t: pl.trains,
                      c: handSize(pl.hand),
                      k: pl.tickets.length,
                      p: live[q]!.routes,
                    })}
                  </small>
                  {g.phase === 'over' && (
                    <small>
                      {pl.tickets
                        .map(
                          (k) => `${ticketText(k)} ${g.scores![q]!.done.includes(k) ? '✓' : '✗'}`,
                        )
                        .join(' · ')}
                    </small>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.log')}</h3>
            <ol className={styles.log} data-testid="rr-log">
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
              <button type="button" className="btn" onClick={toMenu} data-testid="rr-to-menu">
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
      case 'keep':
        return t('log.keep', { who: who(e.p), n: e.n, of: e.of });
      case 'draw':
        return e.card
          ? t('log.draw', { who: who(e.p), c: colourName(e.card) })
          : t('log.deck', { who: who(e.p) });
      case 'claim':
        return t('log.claim', {
          who: who(e.p),
          a: cityName(ROUTES[e.route]!.a),
          b: cityName(ROUTES[e.route]!.b),
          n: e.points,
        });
      case 'tickets':
        return t('log.tickets', { who: who(e.p) });
      case 'refresh':
        return t('log.refresh');
      case 'last':
        return t('log.last', { who: who(e.p) });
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
    <div className={shared.menu} data-testid="rr-menu">
      <div className={shared.menuCard}>
        <h2 className={shared.menuTitle}>{t('title')}</h2>
        <p className="muted">{t('menu.subtitle')}</p>
        {saved.state && (
          <button
            type="button"
            className={`btn ${shared.resume}`}
            onClick={onResume}
            data-testid="rr-resume"
          >
            <RotateCcw size={16} />
            <span>
              {t('menu.resume')}
              <small>
                {t('menu.resumeHint', { n: saved.state.players, t: saved.state.ps[0]!.trains })}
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
                data-testid={`rr-count-${n}`}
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
                data-testid={`rr-level-${lv}`}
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
            data-testid="rr-start"
          >
            <Play size={16} /> {t('menu.new')}
          </button>
          <button type="button" className="btn" onClick={onWatch} data-testid="rr-watch">
            <Bot size={16} /> {t('menu.watch')}
          </button>
        </div>
        <dl className={styles.record} data-testid="rr-record">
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
