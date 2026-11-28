/**
 * The Rise of Cultures table: a menu (peoples, opponents or everyone here, new game, resume,
 * watch the AI, record), the land, the actions (move, end turn, hint), the selected space with
 * what can be done there (collect, build, raise a wonder, recruit, celebrate, found a city, pick
 * which units move), the advances, wonders, objectives, every people's state, the log and the
 * final score by category. Computer seats act after short pauses.
 */
import { Bot, Lightbulb, Play, RotateCcw, Trophy } from 'lucide-react';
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
  armies,
  builtWonders,
  canLearn,
  celebrateCost,
  cityAt,
  collectYield,
  currentPlayer,
  FOCI,
  isLegal,
  isValidRise,
  meets,
  newRise,
  scoreAll,
  settlers,
  size,
  type Action,
  type LogEntry,
  type Rise,
  type UnitKind,
} from './engine';
import { STRINGS } from './i18n';
import { RiseMap } from './RiseMap';
import styles from './RiseOfCultures.module.css';
import { SOUNDS } from './sounds';
import {
  ADVANCES,
  BUILDINGS,
  OBJECTIVE_VP,
  PLACE,
  RESOURCES,
  ROUNDS,
  WONDERS,
  WONDER_COST,
  type Res,
} from './world';

type Level = 'chief' | 'statesman' | 'humans';
type Mode = 'menu' | 'play' | 'watch';
const LEVELS: Level[] = ['chief', 'statesman', 'humans'];
const CATEGORIES = ['cities', 'advances', 'wonders', 'objectives', 'culture'] as const;
interface Tally {
  played: number;
  won: number;
  best: number;
}
interface Saved {
  state: Rise | null;
  level: Level;
  record: Tally;
}
const EMPTY: Tally = { played: 0, won: 0, best: 0 };
const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    LEVELS.includes(s.level) &&
    (s.state === null || isValidRise(s.state)) &&
    typeof s.record?.played === 'number'
  );
};
const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);

export function RiseTable({ services }: { services: GameServices }) {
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
  const [level, setLevel] = useState<Level>('statesman');
  const [count, setCount] = useState(2);
  const [saved, setSaved] = useState<Saved>({ state: null, level: 'statesman', record: EMPTY });
  const [state, setState] = useState<Rise | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [kind, setKind] = useState<UnitKind>('army');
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

  const start = (next: Rise, m: Mode, lv: Level) => {
    setState(next);
    stateRef.current = next;
    setMode(m);
    setLevel(lv);
    setHint(null);
    setSelected(null);
    if (m === 'play') persist({ state: next, level: lv });
  };
  const fresh = (m: Mode, lv: Level, n: number) =>
    start(newRise(n, fixedSeed ?? randomSeed() >>> 0), m, lv);

  useEffect(() => {
    if (mode !== 'watch' || state) return;
    const id = window.setTimeout(() => fresh('watch', 'statesman', 3), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const commit = (next: Rise, a: Action) => {
    const before = stateRef.current;
    if (!before) return;
    const svc = servicesRef.current;
    stateRef.current = next;
    setState(next);
    setHint(null);
    const added = next.log.slice(before.log.length);
    if (added.some((e) => e.k === 'battle')) svc.playSound(SOUNDS.battle);
    else if (a.t === 'found' || a.t === 'wonder') svc.playSound(SOUNDS.found);
    else if (a.t === 'build' || a.t === 'recruit') svc.playSound(SOUNDS.build);
    else if (a.t === 'advance') svc.playSound(SOUNDS.advance);
    else if (a.t === 'collect') svc.playSound(SOUNDS.collect);
    else if (a.t === 'step') svc.playSound(SOUNDS.step);
    else svc.playSound(SOUNDS.turn);
    if (mode === 'play' && level !== 'humans') {
      const me = next.ps[0]!;
      if (me.cities.length >= 5) svc.unlockAchievement('empire');
      if (me.cities.some((c) => c.wonders.length)) svc.unlockAchievement('wonder');
      if (added.some((e) => e.k === 'raze' && e.p === 0 && e.city))
        svc.unlockAchievement('conquest');
    }
    if (next.phase === 'over') {
      if (mode === 'play') {
        const won = next.winners.includes(0);
        svc.playSound(level === 'humans' || won ? SOUNDS.win : SOUNDS.lose);
        if (level !== 'humans') {
          const score = scoreAll(next)[0]!.total;
          svc.recordResult({
            outcome: won ? 'win' : 'loss',
            score,
            mode: `${level}-${next.players}`,
          });
          if (won) {
            svc.unlockAchievement('first-win');
            if (level === 'statesman') svc.unlockAchievement('statesman-win');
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
    if (a.t === 'step') setSelected(a.to);
    return true;
  };

  const p = g ? currentPlayer(g) : -1;
  const myMove = !!g && g.phase !== 'over' && p >= 0 && isHuman(p);

  useEffect(() => {
    if (!g || mode === 'menu' || g.phase === 'over' || isHuman(currentPlayer(g))) return;
    const q = currentPlayer(g);
    const style: Style = mode === 'watch' ? (q === 0 ? 'statesman' : 'chief') : (level as Style);
    const id = window.setTimeout(
      () => {
        const cur = stateRef.current;
        if (cur && cur.phase !== 'over') doAction(decide(cur, style, rngRef.rng));
      },
      g.phase === 'move' ? 300 : 450,
    );
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, mode]);

  const showHint = () => {
    if (!g || !myMove) return;
    servicesRef.current.playSound(SOUNDS.hint);
    const h = decide(g, 'statesman', new Rng(g.round * 131 + g.log.length));
    setHint(h);
    const at = 'at' in h ? h.at : h.t === 'step' ? h.from : null;
    if (at !== null) setSelected(at);
    if (h.t === 'step') setKind(h.kind);
  };

  const legal = (a: Action) => myMove && !!g && isLegal(g, a);
  useKeyboard((e) => {
    if (mode === 'menu' || !g || !myMove) return false;
    const k = e.key.toLowerCase();
    if (k === 'm') doAction({ t: 'move' });
    else if (k === 'd') doAction({ t: 'done' });
    else if (k === 'e') doAction({ t: 'pass' });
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
        onWatch={() => fresh('watch', 'statesman', 3)}
        onResume={() => saved.state && start(saved.state, 'play', saved.level)}
      />
    );

  // ---- Text helpers -------------------------------------------------------------------------
  const resText = (y: Partial<Record<Res, number>>) =>
    RESOURCES.filter((k) => y[k])
      .map((k) => `${y[k]} ${t(`res.${k}`)}`)
      .join(', ') || '—';
  const advName = (id: string) => ADVANCES.find((a) => a.id === id)!.name[locale];
  const wonderName = (id: string) => WONDERS.find((w) => w.id === id)!.name[locale];
  const spaceName = (s: number) => {
    const parts = [`${PLACE[s]} · ${t(`terrain.${g.terrain[s]}`)}`];
    const c = cityAt(g, s);
    if (c)
      parts.push(
        t('space.city', {
          who: who(c.p),
          n: size(c.c),
          mood: t(`mood.${c.c.mood}`),
          a: c.c.activations,
        }),
      );
    g.ps.forEach((pl, q) => {
      const a = pl.units.filter((u) => u.at === s && u.kind === 'army').length;
      const st = pl.units.filter((u) => u.at === s && u.kind === 'settler').length;
      if (a + st)
        parts.push(
          t('space.units', {
            who: who(q),
            list: [
              a ? `${a} ${t(a === 1 ? 'kind.army' : 'kind.armies')}` : '',
              st ? `${st} ${t(st === 1 ? 'kind.settler' : 'kind.settlers')}` : '',
            ]
              .filter(Boolean)
              .join(', '),
          }),
        );
    });
    return parts.join(' · ');
  };
  const describe = (a: Action): string => {
    switch (a.t) {
      case 'advance':
        return t('act.advance', { a: advName(a.id) });
      case 'found':
        return t('act.found', { s: PLACE[a.at]! });
      case 'collect':
        return t('act.collect', { f: t(`res.${a.focus}`), city: PLACE[a.at]! });
      case 'build':
        return t('act.build', { b: t(`b.${a.b}`), city: PLACE[a.at]! });
      case 'wonder':
        return t('act.wonder', { w: wonderName(a.w), city: PLACE[a.at]! });
      case 'recruit':
        return t('act.recruit', { k: t(`kind.${a.kind}`), city: PLACE[a.at]! });
      case 'celebrate':
        return t('act.celebrate', { city: PLACE[a.at]! });
      case 'step':
        return t('act.step', { k: t(`kind.${a.kind}`), s: PLACE[a.to]! });
      case 'move':
      case 'done':
      case 'pass':
        return t(`act.${a.t}`);
    }
  };
  const isHint = (a: Action) => !!hint && same(hint, a);
  const onButton = (e: MouseEvent<HTMLButtonElement>) =>
    doAction(JSON.parse(e.currentTarget.dataset.action!) as Action);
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

  let prompt: string;
  const sc = scoreAll(g);
  if (g.phase === 'over') {
    const best = Math.max(...sc.map((s) => s.total));
    prompt =
      g.winners.length > 1
        ? t('prompt.tie', { n: best, who: g.winners.map(name).join(', ') })
        : t(isYou(g.winners[0]!) ? 'prompt.over.you' : 'prompt.over', {
            who: name(g.winners[0]!),
            n: best,
          });
  } else if (!myMove) prompt = t('prompt.cpu', { who: name(p) });
  else if (g.phase === 'move') prompt = t('prompt.move', { who: name(p), n: g.steps });
  else prompt = t('prompt.turn', { who: name(p) });

  // Map highlights: where the selected units of the chosen kind can step.
  const targets = new Set<number>();
  if (myMove && g.phase === 'move' && selected !== null)
    for (const to of [...Array(61).keys()])
      if (legal({ t: 'step', from: selected, to, kind })) targets.add(to);
  const hinted = hint && 'at' in hint ? hint.at : hint?.t === 'step' ? hint.to : null;

  const onSpace = (s: number) => {
    if (myMove && g.phase === 'move' && selected !== null && targets.has(s)) {
      doAction({ t: 'step', from: selected, to: s, kind });
      return;
    }
    setSelected(s);
    if (myMove && g.phase === 'move') {
      const pl = g.ps[p]!;
      const has = (k: UnitKind) => pl.units.some((u) => u.at === s && u.kind === k);
      if (!has(kind) && has(kind === 'army' ? 'settler' : 'army'))
        setKind(kind === 'army' ? 'settler' : 'army');
    }
  };

  const me = p >= 0 ? g.ps[p]! : null;
  const selCity = selected !== null ? cityAt(g, selected) : null;
  const myCity = myMove && selCity && selCity.p === p ? selCity.c : null;

  const s = selected ?? -1;
  const spacePanel =
    selected === null ? (
      <p className={styles.small}>{t('space.none')}</p>
    ) : (
      <>
        <p className={styles.small} data-testid="rc-space-info">
          {spaceName(s)}
        </p>
        {myMove && g.phase === 'action' && myCity && (
          <>
            <div className={styles.actions} data-testid="rc-collect">
              {FOCI.map((f) =>
                btn(
                  { t: 'collect', at: s, focus: f },
                  t('btn.collect', {
                    focus: t(`res.${f}`),
                    f: resText(collectYield(g, p, myCity, f)),
                  }),
                  `rc-collect-${f}`,
                ),
              )}
            </div>
            <div className={styles.actions} data-testid="rc-builds">
              {BUILDINGS.filter((b) =>
                ADVANCES.some((a) => a.unlocks === b && me!.advances.includes(a.id)),
              ).map((b) =>
                btn({ t: 'build', at: s, b }, t('btn.build', { b: t(`b.${b}`) }), `rc-build-${b}`),
              )}
              {WONDERS.filter((w) => me!.advances.includes(w.requires)).map((w) =>
                btn(
                  { t: 'wonder', at: s, w: w.id },
                  t('btn.wonder', { w: w.name[locale] }),
                  `rc-wonder-${w.id}`,
                ),
              )}
            </div>
            <div className={styles.actions}>
              {(['settler', 'army'] as UnitKind[]).map((k) =>
                btn(
                  { t: 'recruit', at: s, kind: k },
                  t('btn.recruit', { k: t(`kind.${k}`) }),
                  `rc-recruit-${k}`,
                ),
              )}
              {btn(
                { t: 'celebrate', at: s },
                t('btn.celebrate', { n: celebrateCost(me!, myCity) }),
                'rc-celebrate',
              )}
            </div>
          </>
        )}
        {myMove && g.phase === 'action' && legal({ t: 'found', at: s }) && (
          <div className={styles.actions}>
            {btn({ t: 'found', at: s }, t('btn.found'), 'rc-found', true)}
          </div>
        )}
        {myMove && g.phase === 'move' && (
          <div className={styles.actions} data-testid="rc-kinds">
            {(['army', 'settler'] as UnitKind[]).map((k) => {
              const n = me!.units.filter((u) => u.at === s && u.kind === k).length;
              return n ? (
                <button
                  key={k}
                  type="button"
                  className="btn"
                  aria-pressed={kind === k}
                  onClick={() => setKind(k)}
                  data-testid={`rc-kind-${k}`}
                >
                  {t('btn.kind', { k: t(`kind.${n === 1 ? k : `${k}s`}`), n })}
                </button>
              ) : null;
            })}
          </div>
        )}
      </>
    );

  const taken = builtWonders(g);
  return (
    <div className={styles.table} data-testid="rc-table">
      <div className={styles.top}>
        <p className={styles.prompt} aria-live="polite" data-testid="rc-prompt">
          {prompt}
        </p>
        <span className={styles.round} data-testid="rc-round">
          {g.phase === 'over'
            ? t('panel.score')
            : t('prompt.round', { r: g.round, of: ROUNDS, n: g.actions })}
        </span>
      </div>
      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.mapWrap}>
            <RiseMap
              g={g}
              t={t}
              spaceName={spaceName}
              targets={targets}
              selected={selected}
              hinted={hinted}
              onPick={onSpace}
            />
          </div>
        </div>
        <div className={styles.side}>
          {g.phase === 'over' ? (
            <section className={styles.panel} data-testid="rc-over">
              <h3>
                <Trophy size={16} /> {prompt}
              </h3>
              <div className={styles.scroll}>
                <table className={styles.scoreTable} data-testid="rc-score">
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
                    {sc.map((s, q) => (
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
                  data-testid="rc-again"
                >
                  <Play size={16} /> {t('btn.again')}
                </button>
                <button type="button" className="btn" onClick={toMenu} data-testid="rc-menu-btn">
                  {t('btn.menu')}
                </button>
              </div>
            </section>
          ) : (
            myMove && (
              <section className={`${styles.panel} ${styles.first}`} data-testid="rc-controls">
                <h3>{t('panel.actions')}</h3>
                <div className={styles.actions}>
                  {g.phase === 'action'
                    ? btn({ t: 'move' }, t('btn.move'), 'rc-move')
                    : btn({ t: 'done' }, t('btn.done'), 'rc-done', true)}
                  {g.phase === 'action' && btn({ t: 'pass' }, t('btn.pass'), 'rc-pass')}
                  <button type="button" className="btn" onClick={showHint} data-testid="rc-hint">
                    <Lightbulb size={16} /> {t('btn.hint')}
                  </button>
                </div>
                {hint && (
                  <p className={styles.small} data-testid="rc-hint-text">
                    {t('hint.say', { move: describe(hint) })}
                  </p>
                )}
                {myMove && g.phase === 'move' && (
                  <div className={styles.actions} data-testid="rc-stacks">
                    {[...new Set(me!.units.map((u) => u.at))].map((at) => (
                      <button
                        key={at}
                        type="button"
                        className={`btn ${styles.inline}`}
                        aria-pressed={selected === at}
                        onClick={() => setSelected(at)}
                        data-testid={`rc-units-${at}`}
                      >
                        {PLACE[at]}
                      </button>
                    ))}
                  </div>
                )}
                <h3>{t('panel.space')}</h3>
                {spacePanel}
              </section>
            )
          )}

          {!myMove && g.phase !== 'over' && selected !== null && (
            <section className={styles.panel}>
              <h3>{t('panel.space')}</h3>
              {spacePanel}
            </section>
          )}

          <section className={styles.panel}>
            <h3>{t('panel.peoples')}</h3>
            <ol className={styles.players} data-testid="rc-peoples">
              {g.ps.map((pl, q) => (
                <li
                  key={q}
                  className={styles.player}
                  data-current={g.phase !== 'over' && q === p}
                  style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                  data-testid={`rc-people-${q}`}
                >
                  <span className={styles.swatch} aria-hidden />
                  <strong>{name(q)}</strong>
                  <b>{sc[q]!.total}</b>
                  <small>
                    {t('people.line', {
                      c: pl.cities.length,
                      s: armies(pl),
                      set: settlers(pl),
                      adv: pl.advances.length,
                      pts: sc[q]!.total,
                    })}
                  </small>
                  <small>
                    {t('people.res', {
                      f: pl.res.food,
                      w: pl.res.wood,
                      o: pl.res.ore,
                      i: pl.res.ideas,
                      g: pl.res.gold,
                      m: pl.mood,
                      c: pl.culture,
                    })}
                  </small>
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.advances')}</h3>
            <ul className={styles.advances} data-testid="rc-advances">
              {ADVANCES.map((a) => {
                const owners = g.ps
                  .map((pl, q) => (pl.advances.includes(a.id) ? q : -1))
                  .filter((q) => q >= 0);
                const action: Action = { t: 'advance', id: a.id };
                const extra = a.unlocks
                  ? t('adv.unlocks', { b: `${t(`b.${a.unlocks}`)} (${t(`b.${a.unlocks}.text`)})` })
                  : t(`adv.${a.id}`);
                return (
                  <li
                    key={a.id}
                    className={styles.advance}
                    data-mine={me ? me.advances.includes(a.id) : false}
                    data-hint={isHint(action)}
                  >
                    <span>
                      <strong>{a.name[locale]}</strong>
                      <small>
                        {extra}
                        {a.requires ? ` · ${t('adv.needs', { a: advName(a.requires) })}` : ''}
                      </small>
                    </span>
                    <span className={styles.owners}>
                      {owners.map((q) => (
                        <i key={q} style={{ ['--pc' as string]: `var(--player-${q + 1})` }} />
                      ))}
                    </span>
                    {myMove &&
                      g.phase === 'action' &&
                      me &&
                      canLearn(me, a.id) &&
                      btn(action, t('btn.advance'), `rc-adv-${a.id}`)}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.wonders')}</h3>
            <ul className={styles.log} data-testid="rc-wonders">
              {WONDERS.map((w) => {
                const holder = g.ps.findIndex((pl) =>
                  pl.cities.some((c) => c.wonders.includes(w.id)),
                );
                return (
                  <li key={w.id}>
                    <strong>{w.name[locale]}</strong>: {t(`w.${w.id}`)} —{' '}
                    {taken.includes(w.id)
                      ? who(holder)
                      : t('w.needs', { a: advName(w.requires), cost: resText(WONDER_COST) })}
                  </li>
                );
              })}
            </ul>
            <h3>{t('panel.objectives', { n: OBJECTIVE_VP })}</h3>
            <ul className={styles.log} data-testid="rc-objectives">
              {g.objectives.map((o) => (
                <li key={o}>
                  <strong>{t(`obj.${o}`)}</strong>
                  {g.ps.some((pl) => pl.objectives.includes(o))
                    ? ` — ${g.ps
                        .map((pl, q) => (pl.objectives.includes(o) ? who(q) : ''))
                        .filter(Boolean)
                        .join(', ')}`
                    : me && meets(g, p, o)
                      ? ' ✓'
                      : ''}
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.log')}</h3>
            <ol className={styles.log} data-testid="rc-log">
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
              <button type="button" className="btn" onClick={toMenu} data-testid="rc-to-menu">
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
      case 'advance':
        return t('log.advance', { who: who(e.p), a: advName(e.id) });
      case 'found':
        return t('log.found', { who: who(e.p), s: PLACE[e.at]! });
      case 'collect':
        return t('log.collect', { who: who(e.p), y: resText(e.got), city: PLACE[e.at]! });
      case 'build':
        return t('log.build', { who: who(e.p), b: t(`b.${e.b}`), city: PLACE[e.at]! });
      case 'wonder':
        return t('log.wonder', { who: who(e.p), w: wonderName(e.w), city: PLACE[e.at]! });
      case 'recruit':
        return t('log.recruit', { who: who(e.p), k: t(`kind.${e.kind}`), city: PLACE[e.at]! });
      case 'celebrate':
        return t('log.celebrate', { who: who(e.p), city: PLACE[e.at]!, mood: t(`mood.${e.mood}`) });
      case 'mood':
        return t('log.mood', { who: who(e.p), city: PLACE[e.at]!, mood: t(`mood.${e.mood}`) });
      case 'step':
        return t('log.step', {
          who: who(e.p),
          n: e.n,
          k: t(`kind.${e.n === 1 ? e.kind : `${e.kind}s`}`),
          s: PLACE[e.to]!,
        });
      case 'battle':
        return t('log.battle', {
          s: PLACE[e.b.at]!,
          a: who(e.b.attacker),
          d: who(e.b.defender),
          res: t(e.b.won ? 'log.won' : 'log.lost'),
        });
      case 'raze':
        return t('log.raze', {
          who: who(e.p),
          victim: who(e.victim),
          s: PLACE[e.at]!,
          what: e.city ? t('log.takeCity') : t('log.takeSettlers', { n: e.settlers }),
        });
      case 'objective':
        return t('log.objective', { who: who(e.p), o: t(`obj.${e.id}`) });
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
    <div className={shared.menu} data-testid="rc-menu">
      <div className={shared.menuCard}>
        <h2 className={shared.menuTitle}>{t('title')}</h2>
        <p className="muted">{t('menu.subtitle')}</p>
        {saved.state && (
          <button
            type="button"
            className={`btn ${shared.resume}`}
            onClick={onResume}
            data-testid="rc-resume"
          >
            <RotateCcw size={16} />
            <span>
              {t('menu.resume')}
              <small>
                {t('menu.resumeHint', { n: saved.state.players, r: saved.state.round, of: ROUNDS })}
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
                data-testid={`rc-count-${n}`}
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
                data-testid={`rc-level-${lv}`}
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
            data-testid="rc-start"
          >
            <Play size={16} /> {t('menu.new')}
          </button>
          <button type="button" className="btn" onClick={onWatch} data-testid="rc-watch">
            <Bot size={16} /> {t('menu.watch')}
          </button>
        </div>
        <dl className={styles.record} data-testid="rc-record">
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
