/**
 * The Ages of Nations table: a menu (players, opponents or everyone here, new game, resume, watch
 * the AI, record), the track of the three ages with the events so far, the card row with its
 * costs, the buildings of the nation in view, the current nation's actions (grow, wonder stage,
 * end turn, hint), every nation's state, the log and the final standings. Computer seats act
 * after short pauses.
 */
import { Bot, Lightbulb, Play, RotateCcw, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLatest } from '../../core/game-engine/hooks';
import { Rng, randomSeed } from '../../core/game-engine/random';
import type { GameServices } from '../../core/game-engine/types';
import { createTranslator, type Translator } from '../../core/i18n';
import { useKeyboard } from '../../core/input/keyboard';
import shared from '../shared/sudoku/SudokuGame.module.css';
import { decide, type Style } from './ai';
import { AgesTrack, eventTone } from './AgesTrack';
import styles from './AgesOfNations.module.css';
import {
  act,
  card,
  currentPlayer,
  eats,
  growCost,
  isLegal,
  isValidAges,
  needHappy,
  newAges,
  output,
  stageCost,
  totalWorkers,
  type Action,
  type Ages,
  type LogEntry,
} from './engine';
import { STRINGS } from './i18n';
import { NationBoard } from './NationBoard';
import { SOUNDS } from './sounds';
import { MAX_ROUNDS, ROW_COSTS, type Kind, type Stat, type Yield } from './world';

type Level = 'chieftain' | 'sovereign' | 'humans';
type Mode = 'menu' | 'play' | 'watch';
const LEVELS: Level[] = ['chieftain', 'sovereign', 'humans'];
const STATS: Stat[] = ['food', 'ore', 'science', 'culture', 'happiness', 'strength'];
interface Tally {
  played: number;
  won: number;
  best: number;
}
interface Saved {
  state: Ages | null;
  level: Level;
  record: Tally;
}
const EMPTY: Tally = { played: 0, won: 0, best: 0 };
const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    LEVELS.includes(s.level) &&
    (s.state === null || isValidAges(s.state)) &&
    typeof s.record?.played === 'number'
  );
};
const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);

export function AgesTable({ services }: { services: GameServices }) {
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
  const [level, setLevel] = useState<Level>('sovereign');
  const [count, setCount] = useState(2);
  const [saved, setSaved] = useState<Saved>({ state: null, level: 'sovereign', record: EMPTY });
  const [state, setState] = useState<Ages | null>(null);
  const [look, setLook] = useState<number | null>(null);
  const [hint, setHint] = useState<Action | null>(null);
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

  const start = (next: Ages, m: Mode, lv: Level) => {
    setState(next);
    stateRef.current = next;
    setMode(m);
    setLevel(lv);
    setHint(null);
    setLook(null);
    if (m === 'play') persist({ state: next, level: lv });
  };
  const fresh = (m: Mode, lv: Level, n: number) =>
    start(newAges(n, fixedSeed ?? randomSeed() >>> 0), m, lv);

  useEffect(() => {
    if (mode !== 'watch' || state) return;
    const id = window.setTimeout(() => fresh('watch', 'sovereign', 3), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const commit = (next: Ages, a: Action) => {
    const before = stateRef.current;
    if (!before) return;
    const svc = servicesRef.current;
    stateRef.current = next;
    setState(next);
    setHint(null);
    const added = next.log.slice(before.log.length);
    if (a.t === 'take') svc.playSound(SOUNDS.card);
    else if (a.t === 'build' || a.t === 'upgrade') svc.playSound(SOUNDS.build);
    else if (a.t === 'grow') svc.playSound(SOUNDS.grow);
    else if (a.t === 'stage')
      svc.playSound(added.some((e) => e.k === 'stage' && e.done) ? SOUNDS.wonder : SOUNDS.build);
    else if (added.some((e) => e.k === 'event')) svc.playSound(SOUNDS.event);
    else svc.playSound(SOUNDS.turn);
    if (mode === 'play' && level !== 'humans') {
      const me = next.ns[0]!;
      if (me.wonders.length >= 2) svc.unlockAchievement('wonders');
      if (totalWorkers(me) >= 15) svc.unlockAchievement('populous');
    }
    if (next.phase === 'over') {
      if (mode === 'play') {
        const won = next.winners.includes(0);
        svc.playSound(level === 'humans' || won ? SOUNDS.win : SOUNDS.lose);
        if (level !== 'humans') {
          const score = next.ns[0]!.culture;
          svc.recordResult({
            outcome: won ? 'win' : 'loss',
            score,
            mode: `${level}-${next.players}`,
          });
          if (won) {
            svc.unlockAchievement('first-win');
            if (level === 'sovereign') svc.unlockAchievement('sovereign-win');
          }
          if (score >= 60) svc.unlockAchievement('renaissance');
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
  const myMove = !!g && g.phase !== 'over' && p >= 0 && isHuman(p);

  useEffect(() => {
    if (!g || mode === 'menu' || g.phase === 'over' || isHuman(currentPlayer(g))) return;
    const q = currentPlayer(g);
    const style: Style =
      mode === 'watch' ? (q === 0 ? 'sovereign' : 'chieftain') : (level as Style);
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
    setLook(null);
    setHint(decide(g, 'sovereign', new Rng(g.round * 131 + g.log.length)));
  };

  const legal = (a: Action) => myMove && !!g && isLegal(g, a);
  useKeyboard((e) => {
    if (mode === 'menu' || !g || !myMove) return false;
    const k = e.key.toLowerCase();
    if (k === 'e') doAction({ t: 'end' });
    else if (k === 'g') doAction({ t: 'grow' });
    else if (k === 'w') doAction({ t: 'stage' });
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
        onWatch={() => fresh('watch', 'sovereign', 3)}
        onResume={() => saved.state && start(saved.state, 'play', saved.level)}
      />
    );

  const yieldText = (y: Yield) =>
    STATS.filter((s) => y[s])
      .map((s) => `+${y[s]} ${t(`stat.${s}`)}`)
      .join(', ') || t('log.nothing');
  const madeText = (y: Yield) =>
    STATS.filter((s) => y[s] && s !== 'happiness' && s !== 'strength')
      .map((s) => `${y[s]} ${t(`stat.${s}`)}`)
      .join(', ') || t('log.nothing');
  const cardName = (i: number) => card(i).name[locale];
  const cardText = (i: number) => {
    const d = card(i);
    switch (d.type) {
      case 'tech':
        return t('card.tech', { kind: t(`kind.${d.tech!.kind}`), n: d.tech!.level, s: d.science! });
      case 'gov':
        return t('card.gov', {
          c: d.gov!.civil,
          m: d.gov!.military,
          l: d.gov!.limit,
          s: d.science!,
        });
      case 'wonder': {
        const w = d.wonder!;
        const parts = [];
        if (Object.keys(w.perTurn).length) parts.push(t('card.each', { y: yieldText(w.perTurn) }));
        if (w.once) parts.push(t('card.once', { y: yieldText(w.once) }));
        return t('card.wonder', { stages: w.stages.join('+'), yields: parts.join(', ') });
      }
      case 'leader': {
        const l = d.leader!;
        const parts = [];
        if (l.perTurn) parts.push(t('card.each', { y: yieldText(l.perTurn) }));
        if (l.extraCivil) parts.push(t('card.civil', { n: l.extraCivil }));
        if (l.wonderDiscount) parts.push(t('card.wonderOff', { n: l.wonderDiscount }));
        if (l.buildDiscount)
          parts.push(
            t('card.buildOff', {
              kinds: Object.keys(l.buildDiscount)
                .map((k) => t(`kind.${k}`))
                .join(' + '),
              n: Math.max(...Object.values(l.buildDiscount)),
            }),
          );
        return parts.join(' · ');
      }
      case 'boon':
        return t('card.boon', { y: yieldText(d.boon!) });
    }
  };
  const kindA = (k: Kind) => t(`kinda.${k}`);
  const describe = (a: Action): string => {
    switch (a.t) {
      case 'take':
        return t('act.take', { card: cardName(g.row[a.slot]!) });
      case 'grow':
        return t('act.grow');
      case 'build':
        return t('act.build', { kinda: kindA(a.kind), n: a.level });
      case 'upgrade':
        return t('act.upgrade', { kinda: kindA(a.kind), f: a.from, t: a.to });
      case 'stage':
        return t('act.stage', { card: cardName(g.ns[p]!.building!.card) });
      case 'end':
        return t('act.end');
    }
  };
  const isHint = (a: Action) => !!hint && same(hint, a);
  const btn = (a: Action, label: string, id: string, primary = false) => (
    <button
      key={id}
      type="button"
      className={`btn${primary ? ' btn-primary' : ''}`}
      disabled={!legal(a)}
      onClick={() => doAction(a)}
      data-testid={id}
      data-hint={isHint(a) || undefined}
    >
      {label}
    </button>
  );

  let prompt: string;
  if (g.phase === 'over') {
    const best = Math.max(...g.ns.map((n) => n.culture));
    prompt =
      g.winners.length > 1
        ? t('prompt.tie', { n: best, who: g.winners.map(name).join(', ') })
        : t(isYou(g.winners[0]!) ? 'prompt.over.you' : 'prompt.over', {
            who: name(g.winners[0]!),
            n: best,
          });
  } else if (!myMove) prompt = t('prompt.cpu', { who: name(p) });
  else prompt = t('prompt.turn', { who: name(p) });

  // Whose buildings are shown: a chosen nation, else the one moving here, else yours.
  const home = myMove ? p : mode === 'play' && level !== 'humans' ? 0 : Math.max(0, p);
  const shown = look ?? home;
  const sn = g.ns[shown]!;
  const sy = output(sn);
  const unrest = Math.max(0, needHappy(sn) - (sy.happiness ?? 0));
  const foodNet = (sy.food ?? 0) - eats(sn);
  const interactive = myMove && shown === p;
  const maxCulture = Math.max(20, ...g.ns.map((n) => n.culture));
  const me = myMove ? g.ns[p]! : null;
  const pips = (n: number, of: number) =>
    Array.from({ length: Math.max(n, of) }, (_, i) => (
      <i key={i} data-used={i >= n || undefined} />
    ));

  return (
    <div className={styles.table} data-testid="an-table">
      <div className={styles.top}>
        <p className={styles.prompt} aria-live="polite" data-testid="an-prompt">
          {prompt}
        </p>
        <span className={styles.round} data-testid="an-round">
          {t('prompt.round', { age: g.age, r: Math.min(g.round, MAX_ROUNDS) })}
          {g.phase !== 'over' && (
            <>
              <br />
              <span>{t('prompt.events', { n: g.events[g.age - 1]!.length })}</span>
            </>
          )}
        </span>
      </div>
      <div className={styles.layout}>
        <div className={styles.main}>
          <AgesTrack g={g} t={t} />
          <section className={styles.panel}>
            <h3>{t('panel.row')}</h3>
            <ul className={styles.cards} data-testid="an-row">
              {g.row.map((i, s) => {
                if (i === null) return <li key={`e${s}`} className={styles.empty} />;
                const d = card(i);
                const a: Action = { t: 'take', slot: s };
                return (
                  <li
                    key={i}
                    className={styles.card}
                    data-type={d.type}
                    data-hint={isHint(a)}
                    data-testid={`an-card-${s}`}
                  >
                    <span className={styles.cardTop}>
                      <em>{t(`type.${d.type}`)}</em>
                      <b>{t('card.cost', { n: ROW_COSTS[s]! })}</b>
                    </span>
                    <strong>{cardName(i)}</strong>
                    <small>{cardText(i)}</small>
                    {myMove && btn(a, t('btn.take'), `an-take-${s}`)}
                  </li>
                );
              })}
            </ul>
          </section>
          <section className={styles.panel}>
            <h3>
              {t('panel.board', { who: who(shown) })}
              {look !== null && look !== home && (
                <button
                  type="button"
                  className={`btn ${styles.inline}`}
                  onClick={() => setLook(null)}
                  data-testid="an-back"
                >
                  {t('btn.mine')}
                </button>
              )}
            </h3>
            <p className={styles.small}>{t('board.limit', { n: sn.gov.limit })}</p>
            <NationBoard
              n={sn}
              t={t}
              yieldText={yieldText}
              interactive={interactive}
              isLegalAction={legal}
              isHint={isHint}
              onAct={doAction}
            />
          </section>
        </div>
        <div className={styles.side}>
          {g.phase === 'over' ? (
            <section className={`${styles.panel} ${styles.first}`} data-testid="an-over">
              <h3>
                <Trophy size={16} /> {prompt}
              </h3>
              <ol className={styles.players} data-testid="an-score">
                {g.ns
                  .map((n, q) => ({ n, q }))
                  .sort((x, y) => y.n.culture - x.n.culture)
                  .map(({ n, q }) => (
                    <li
                      key={q}
                      className={styles.player}
                      style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                    >
                      <span className={styles.swatch} aria-hidden />
                      <strong>{name(q)}</strong>
                      <b>{n.culture}</b>
                      <small>
                        {t('score.line', { w: totalWorkers(n), wonders: n.wonders.length })}
                      </small>
                    </li>
                  ))}
              </ol>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fresh(mode, level, g.players)}
                  data-testid="an-again"
                >
                  <Play size={16} /> {t('btn.again')}
                </button>
                <button type="button" className="btn" onClick={toMenu} data-testid="an-menu-btn">
                  {t('btn.menu')}
                </button>
              </div>
            </section>
          ) : (
            myMove &&
            me && (
              <section
                className={`${styles.panel} ${styles.first} ${styles.sticky}`}
                data-testid="an-controls"
              >
                <h3>{t('panel.actions')}</h3>
                <div className={styles.pipRow} data-testid="an-civil">
                  <span>{t('nation.actions', { c: me.civil, m: me.military })}</span>
                  <span className={styles.civilPips}>{pips(me.civil, 0)}</span>
                  <span className={styles.militaryPips}>{pips(me.military, 0)}</span>
                </div>
                <div className={styles.actions}>
                  {btn({ t: 'grow' }, t('btn.grow', { n: growCost(me) }), 'an-grow')}
                  {me.building &&
                    btn({ t: 'stage' }, t('btn.stage', { n: stageCost(me) }), 'an-stage')}
                  {btn({ t: 'end' }, t('btn.end'), 'an-end', true)}
                  <button type="button" className="btn" onClick={showHint} data-testid="an-hint">
                    <Lightbulb size={16} /> {t('btn.hint')}
                  </button>
                </div>
                {hint && (
                  <p className={styles.small} data-testid="an-hint-text">
                    {t('hint.say', { move: describe(hint) })}
                  </p>
                )}
              </section>
            )
          )}

          <section className={styles.panel} data-testid="an-nation">
            <h3>
              {t('panel.nation')}: {who(shown)}
            </h3>
            <p className={styles.line}>
              {t('nation.stocks', { f: sn.food, o: sn.ore, s: sn.science, c: sn.culture })}
            </p>
            <p className={styles.small}>
              {t('nation.rates', {
                f: foodNet >= 0 ? `+${foodNet}` : foodNet,
                o: sy.ore ?? 0,
                s: sy.science ?? 0,
                c: sy.culture ?? 0,
                h: sy.happiness ?? 0,
                need: needHappy(sn),
                st: sy.strength ?? 0,
              })}
            </p>
            <p className={styles.small}>
              {t('nation.people', {
                w: totalWorkers(sn),
                idle: sn.idle,
                e: eats(sn),
                g: growCost(sn),
              })}
            </p>
            <p className={styles.small}>
              {t('nation.gov', {
                g: sn.govCard === null ? t('card.start') : cardName(sn.govCard),
              })}{' '}
              ·{' '}
              {t('nation.leader', {
                l: sn.leader === null ? t('nation.none') : cardName(sn.leader),
              })}
            </p>
            <p className={styles.small}>
              {t('nation.wonders', {
                w: sn.wonders.length ? sn.wonders.map(cardName).join(', ') : t('nation.noWonders'),
              })}
            </p>
            {sn.building && (
              <p className={styles.small} data-testid="an-building">
                {t('nation.building', {
                  card: cardName(sn.building.card),
                  d: sn.building.done,
                  n: card(sn.building.card).wonder!.stages.length,
                  c: stageCost(sn),
                })}
              </p>
            )}
            {unrest > 0 && (
              <p className={styles.warn} data-testid="an-unrest">
                {t('nation.unrest', { n: unrest })}
              </p>
            )}
            {sn.food + foodNet < 0 && <p className={styles.warn}>{t('nation.starve')}</p>}
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.nations')}</h3>
            <ol className={styles.players} data-testid="an-nations">
              {g.ns.map((n, q) => {
                const y = output(n);
                return (
                  <li
                    key={q}
                    className={styles.player}
                    data-current={g.phase !== 'over' && q === p}
                    data-shown={q === shown}
                    style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                    data-testid={`an-nation-${q}`}
                  >
                    <span className={styles.swatch} aria-hidden />
                    <strong>{name(q)}</strong>
                    <button
                      type="button"
                      className={`btn ${styles.inline}`}
                      onClick={() => setLook(q)}
                      aria-pressed={q === shown}
                      data-testid={`an-view-${q}`}
                    >
                      {t('nation.view')}
                    </button>
                    <span className={styles.bar} aria-hidden>
                      <span style={{ width: `${(100 * n.culture) / maxCulture}%` }} />
                    </span>
                    <small>
                      {t('nation.line', {
                        c: n.culture,
                        w: totalWorkers(n),
                        st: y.strength ?? 0,
                        s: y.science ?? 0,
                      })}
                    </small>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.log')}</h3>
            <ol className={styles.log} data-testid="an-log">
              {g.log
                .slice(-12)
                .reverse()
                .map((e, i) => (
                  <li
                    key={g.log.length - i}
                    data-tone={e.k === 'event' ? eventTone(e.id) : undefined}
                  >
                    {logLine(e)}
                  </li>
                ))}
            </ol>
          </section>
          <p className={styles.small}>{t('keys')}</p>
          {g.phase !== 'over' && (
            <div className={styles.actions}>
              <button type="button" className="btn" onClick={toMenu} data-testid="an-to-menu">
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
      case 'take':
        return t('log.take', { who: who(e.p), card: cardName(e.card) });
      case 'grow':
        return t('log.grow', { who: who(e.p) });
      case 'build':
        return t('log.build', { who: who(e.p), kinda: kindA(e.kind), n: e.level });
      case 'upgrade':
        return t('log.upgrade', { who: who(e.p), kinda: kindA(e.kind), n: e.to });
      case 'stage':
        return t(e.done ? 'log.wonder' : 'log.stage', { who: who(e.p), card: cardName(e.card) });
      case 'turn': {
        const line = t('log.turn', { who: who(e.p), made: madeText(e.made), ate: e.ate });
        return e.unrest > 0 ? `${line} ${t('log.unrest', { who: who(e.p), n: e.unrest })}` : line;
      }
      case 'event':
        return t('log.event', {
          name: t(`event.${e.id}`),
          text: t(`event.${e.id}.text`),
          who: e.hit.length ? e.hit.map(who).join(', ') : t('log.nobody'),
        });
      case 'age':
        return t('log.age', { n: e.age });
      case 'round':
        return t('log.round', { r: e.r });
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
    <div className={shared.menu} data-testid="an-menu">
      <div className={shared.menuCard}>
        <h2 className={shared.menuTitle}>{t('title')}</h2>
        <p className="muted">{t('menu.subtitle')}</p>
        {saved.state && (
          <button
            type="button"
            className={`btn ${shared.resume}`}
            onClick={onResume}
            data-testid="an-resume"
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
                data-testid={`an-count-${n}`}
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
                data-testid={`an-level-${lv}`}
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
            data-testid="an-start"
          >
            <Play size={16} /> {t('menu.new')}
          </button>
          <button type="button" className="btn" onClick={onWatch} data-testid="an-watch">
            <Bot size={16} /> {t('menu.watch')}
          </button>
        </div>
        <dl className={styles.record} data-testid="an-record">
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
