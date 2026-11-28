/**
 * The Stellar Expanse table: a menu (empires, opponents or everyone here, new game, resume, watch
 * the AI, record), the galaxy, the selected sector with what can be done there (explore,
 * influence, build, bring ships in), the technologies, the ship blueprints (pick a slot, then a
 * part), every empire's stores, sectors and ships, the log and the final score. Computer seats
 * act after short pauses.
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
  currentPlayer,
  discsLeft,
  held,
  isLegal,
  isValidStellar,
  legalActions,
  newStellar,
  score,
  sectorOf,
  stats,
  upkeep,
  type Action,
  type LogEntry,
  type Side,
  type Stellar,
} from './engine';
import { STRINGS } from './i18n';
import { SOUNDS } from './sounds';
import styles from './StellarExpanse.module.css';
import { StellarMap } from './StellarMap';
import {
  BASE_INITIATIVE,
  CLASSES,
  PART,
  SHIP_COST,
  TECHS,
  type Part,
  type Production,
  type ShipClass,
} from './world';

type Level = 'governor' | 'emperor' | 'humans';
type Mode = 'menu' | 'play' | 'watch';
const LEVELS: Level[] = ['governor', 'emperor', 'humans'];
interface Tally {
  played: number;
  won: number;
  best: number;
}
interface Saved {
  state: Stellar | null;
  level: Level;
  record: Tally;
}
const EMPTY: Tally = { played: 0, won: 0, best: 0 };
const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    LEVELS.includes(s.level) &&
    (s.state === null || isValidStellar(s.state)) &&
    typeof s.record?.played === 'number'
  );
};
const same = (a: Action, b: Action) => JSON.stringify(a) === JSON.stringify(b);

export function StellarTable({ services }: { services: GameServices }) {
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
  const [level, setLevel] = useState<Level>('emperor');
  const [count, setCount] = useState(2);
  const [saved, setSaved] = useState<Saved>({ state: null, level: 'emperor', record: EMPTY });
  const [state, setState] = useState<Stellar | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [bpSlot, setBpSlot] = useState<{ cls: ShipClass; slot: number } | null>(null);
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
  const name = (p: number) => (isYou(p) ? `${seat(p)} (${t('you')})` : seat(p));
  const g = state;

  const start = (next: Stellar, m: Mode, lv: Level) => {
    setState(next);
    stateRef.current = next;
    setMode(m);
    setLevel(lv);
    setHint(null);
    setSelected(null);
    setBpSlot(null);
    if (m === 'play') persist({ state: next, level: lv });
  };
  const fresh = (m: Mode, lv: Level, n: number) =>
    start(newStellar(n, fixedSeed ?? randomSeed() >>> 0), m, lv);

  useEffect(() => {
    if (mode !== 'watch' || state) return;
    const id = window.setTimeout(() => fresh('watch', 'emperor', 3), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const commit = (next: Stellar, a: Action) => {
    const before = stateRef.current;
    if (!before) return;
    const svc = servicesRef.current;
    stateRef.current = next;
    setState(next);
    setHint(null);
    const added = next.log.slice(before.log.length);
    if (added.some((e) => e.k === 'battle')) svc.playSound(SOUNDS.battle);
    else if (a.t === 'explore') svc.playSound(SOUNDS.explore);
    else if (a.t === 'build' || a.t === 'upgrade') svc.playSound(SOUNDS.build);
    else if (a.t === 'move') svc.playSound(SOUNDS.move);
    else svc.playSound(SOUNDS.turn);
    if (mode === 'play' && level !== 'humans') {
      if (
        added.some(
          (e) => e.k === 'battle' && e.winner === 0 && e.losses.some((l) => l.what === 'guardian'),
        )
      )
        svc.unlockAchievement('guardian');
      if (held(next, 0).length >= 6) svc.unlockAchievement('expanse');
      if (next.es[0]!.techs.length >= 5) svc.unlockAchievement('scholar');
    }
    if (next.phase === 'over') {
      if (mode === 'play') {
        const won = next.winners.includes(0);
        svc.playSound(level === 'humans' || won ? SOUNDS.win : SOUNDS.lose);
        if (level !== 'humans') {
          const total = score(next, 0).total;
          svc.recordResult({
            outcome: won ? 'win' : 'loss',
            score: total,
            mode: `${level}-${next.players}`,
          });
          if (won) {
            svc.unlockAchievement('first-win');
            if (level === 'emperor') svc.unlockAchievement('emperor-win');
          }
          const rec = savedRef.current.record;
          persist({
            state: null,
            record: {
              played: rec.played + 1,
              won: rec.won + (won ? 1 : 0),
              best: Math.max(rec.best, total),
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
    const style: Style = mode === 'watch' ? (q === 0 ? 'emperor' : 'governor') : (level as Style);
    const id = window.setTimeout(() => {
      const cur = stateRef.current;
      if (cur && cur.phase !== 'over') doAction(decide(cur, style, rngRef.rng));
    }, 450);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, mode]);

  const showHint = () => {
    if (!g || !myMove) return;
    servicesRef.current.playSound(SOUNDS.hint);
    const h = decide(g, 'emperor', new Rng(g.round * 977 + g.log.length));
    setHint(h);
    if ('to' in h) setSelected(h.to);
    else if ('at' in h) setSelected(h.at);
    if (h.t === 'upgrade') setBpSlot({ cls: h.cls, slot: h.slot });
  };

  useKeyboard((e) => {
    if (mode === 'menu' || !g || !myMove) return false;
    const k = e.key.toLowerCase();
    if (k === 'p') doAction({ t: 'pass' });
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
        onWatch={() => fresh('watch', 'emperor', 3)}
        onResume={() => saved.state && start(saved.state, 'play', saved.level)}
      />
    );

  const prodText = (pr: Production) =>
    `${pr.money} ${t('res.money')}, ${pr.science} ${t('res.science')}, ${pr.materials} ${t('res.materials')}`;
  const place = (i: number) => {
    const sec = sectorOf(g.hexes[i]!);
    return sec ? sec.name[locale] : t('sector.unknown');
  };
  const hexName = (i: number) => {
    const h = g.hexes[i]!;
    const sec = sectorOf(h);
    if (!sec) return t('sector.unknown');
    return [
      t('sector.info', { name: sec.name[locale], prod: prodText(sec.production), vp: sec.vp }),
      h.owner !== null ? t('sector.owner', { who: name(h.owner) }) : t('sector.free'),
      h.ancients ? t('sector.ancients', { n: h.ancients }) : '',
      h.guardian ? t('sector.guardian') : '',
    ]
      .filter(Boolean)
      .join(' · ');
  };
  const techName = (id: string) => TECHS.find((x) => x.id === id)!.name[locale];
  const describe = (a: Action): string => {
    switch (a.t) {
      case 'explore':
        return t('act.explore', { s: a.to });
      case 'influence':
        return t('act.influence', { s: place(a.to) });
      case 'research':
        return t('act.research', { tech: techName(a.tech) });
      case 'upgrade':
        return t('act.upgrade', {
          part: t(`part.${a.part}`),
          cls: t(`cls.${a.cls}`),
          slot: a.slot + 1,
        });
      case 'build':
        return t('act.build', { cls: t(`cls.${a.cls}`), s: place(a.at) });
      case 'move':
        return t('act.move', { cls: t(`cls.${a.cls}`), from: place(a.from), to: place(a.to) });
      case 'pass':
        return t('act.pass');
    }
  };
  const isHint = (a: Action) => !!hint && same(hint, a);
  const onButton = (e: MouseEvent<HTMLButtonElement>) =>
    doAction(JSON.parse(e.currentTarget.dataset.action!) as Action);
  const legal = myMove ? legalActions(g) : [];
  const btn = (a: Action, label: string, id: string, primary = false) => (
    <button
      key={id}
      type="button"
      className={`btn${primary ? ' btn-primary' : ''}`}
      onClick={onButton}
      data-action={JSON.stringify(a)}
      data-testid={id}
      data-hint={isHint(a) || undefined}
    >
      {label}
    </button>
  );

  let prompt: string;
  if (g.phase === 'over') {
    const sc = g.es.map((_, q) => score(g, q).total);
    const best = Math.max(...sc);
    prompt =
      g.winners.length > 1
        ? t('prompt.tie', { n: best, who: g.winners.map(name).join(', ') })
        : t(isYou(g.winners[0]!) ? 'prompt.over.you' : 'prompt.over', {
            who: name(g.winners[0]!),
            n: best,
          });
  } else if (!myMove) prompt = t('prompt.cpu', { who: name(p) });
  else prompt = t('prompt.turn', { who: name(p) });

  const atHex =
    selected === null
      ? []
      : legal.filter((a) => ('to' in a && a.to === selected) || ('at' in a && a.at === selected));
  const targets = new Set(
    legal.flatMap((a) => (a.t === 'explore' || a.t === 'influence' ? [a.to] : [])),
  );
  const hinted = hint && 'to' in hint ? hint.to : hint && 'at' in hint ? hint.at : null;
  const viewer = myMove ? p : mode === 'play' && level !== 'humans' ? 0 : Math.max(0, p);
  const ve = g.es[viewer]!;
  const scoreOf = (q: number) => score(g, q);

  return (
    <div className={styles.table} data-testid="st-table">
      <div className={styles.top}>
        <p className={styles.prompt} aria-live="polite" data-testid="st-prompt">
          {prompt}
        </p>
        <span className={styles.round} data-testid="st-round">
          {g.phase === 'over'
            ? t('panel.score')
            : t('prompt.round', { r: g.round, d: discsLeft(g, viewer), u: upkeep(g, viewer) })}
        </span>
      </div>
      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.mapWrap}>
            <StellarMap
              g={g}
              t={t}
              locale={locale}
              hexName={hexName}
              selected={selected}
              targets={targets}
              hinted={hinted}
              onPick={(i) => setSelected(i === selected ? null : i)}
            />
          </div>
          <section className={styles.panel}>
            <h3>{t('panel.ships')}</h3>
            <p className={styles.small}>{t('slot.pick')}</p>
            <div className={styles.blueprints} data-testid="st-blueprints">
              {CLASSES.map((cls) => {
                const bp = ve.blueprints[cls];
                const s = stats(bp, BASE_INITIATIVE[cls]);
                return (
                  <div key={cls} className={styles.blueprint}>
                    <strong>
                      {t(`cls.${cls}`)} · {SHIP_COST[cls]}
                    </strong>
                    <div className={styles.slots}>
                      {bp.map((part, k) => (
                        <button
                          key={k}
                          type="button"
                          className={styles.slot}
                          aria-pressed={bpSlot?.cls === cls && bpSlot.slot === k}
                          disabled={!myMove}
                          onClick={() => setBpSlot({ cls, slot: k })}
                          data-hint={hint?.t === 'upgrade' && hint.cls === cls && hint.slot === k}
                          data-testid={`st-slot-${cls}-${k}`}
                        >
                          {part ? t(`part.${part}`) : t('part.empty')}
                        </button>
                      ))}
                    </div>
                    <small>
                      {t('stats.line', {
                        d: s.dice.join('+') || '0',
                        hp: s.hp,
                        aim: s.aim,
                        sh: s.shield,
                        mv: s.move,
                        ini: s.initiative,
                      })}
                    </small>
                    {myMove && bpSlot?.cls === cls && (
                      <span className={styles.actions} data-testid={`st-parts-${cls}`}>
                        {legal.map((a) =>
                          a.t === 'upgrade' && a.cls === cls && a.slot === bpSlot.slot
                            ? btn(a, t(`part.${a.part}`), `st-part-${a.part}`)
                            : null,
                        )}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
        <div className={styles.side}>
          {g.phase === 'over' ? (
            <section className={`${styles.panel} ${styles.first}`} data-testid="st-over">
              <h3>
                <Trophy size={16} /> {prompt}
              </h3>
              <table className={styles.scoreTable} data-testid="st-score">
                <thead>
                  <tr>
                    <th />
                    <th>{t('score.sectors')}</th>
                    <th>{t('score.battles')}</th>
                    <th>{t('score.techs')}</th>
                    <th>{t('score.total')}</th>
                  </tr>
                </thead>
                <tbody>
                  {g.es.map((_, q) => {
                    const s = scoreOf(q);
                    return (
                      <tr key={q} data-win={g.winners.includes(q)}>
                        <th style={{ ['--pc' as string]: `var(--player-${q + 1})` }}>
                          <span className={styles.swatch} aria-hidden /> {name(q)}
                        </th>
                        <td>{s.sectors}</td>
                        <td>{s.battles}</td>
                        <td>{s.techs}</td>
                        <td>
                          <b>{s.total}</b>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fresh(mode, level, g.players)}
                  data-testid="st-again"
                >
                  <Play size={16} /> {t('btn.again')}
                </button>
                <button type="button" className="btn" onClick={toMenu} data-testid="st-menu-btn">
                  {t('btn.menu')}
                </button>
              </div>
            </section>
          ) : (
            myMove && (
              <section className={`${styles.panel} ${styles.first}`} data-testid="st-controls">
                <h3>{t('panel.actions')}</h3>
                <div className={styles.actions}>
                  {btn({ t: 'pass' }, t('btn.pass'), 'st-pass', true)}
                  <button type="button" className="btn" onClick={showHint} data-testid="st-hint">
                    <Lightbulb size={16} /> {t('btn.hint')}
                  </button>
                </div>
                {hint && (
                  <p className={styles.small} data-testid="st-hint-text">
                    {t('hint.say', { move: describe(hint) })}
                  </p>
                )}
                <h3>{t('panel.sector')}</h3>
                {selected === null ? (
                  <p className={styles.small}>{t('sector.none')}</p>
                ) : (
                  <>
                    <p className={styles.small} data-testid="st-hex-info">
                      {hexName(selected)}
                    </p>
                    <div className={styles.actions} data-testid="st-at-hex">
                      {atHex.map((a, k) => {
                        const label =
                          a.t === 'explore'
                            ? t('btn.explore')
                            : a.t === 'influence'
                              ? t('btn.influence')
                              : a.t === 'build'
                                ? t('btn.build', { cls: t(`cls.${a.cls}`), n: SHIP_COST[a.cls] })
                                : a.t === 'move'
                                  ? t('btn.move', { cls: t(`cls.${a.cls}`), from: place(a.from) })
                                  : describe(a);
                        return btn(a, label, `st-act-${a.t}-${k}`, a.t === 'explore');
                      })}
                    </div>
                  </>
                )}
              </section>
            )
          )}

          <section className={styles.panel}>
            <h3>{t('panel.techs')}</h3>
            <ul className={styles.techs} data-testid="st-techs">
              {TECHS.map((tech) => {
                const owners = g.es
                  .map((e, q) => (e.techs.includes(tech.id) ? q : -1))
                  .filter((q) => q >= 0);
                const a: Action = { t: 'research', tech: tech.id };
                return (
                  <li key={tech.id} data-hint={isHint(a)}>
                    <span>
                      <strong>{tech.name[locale]}</strong>
                      <small>
                        {tech.cost} {t('res.science')} ·{' '}
                        {tech.boost
                          ? t('tech.boost', { res: t(`res.${tech.boost}`) })
                          : tech.vp
                            ? t('tech.vp', { n: tech.vp })
                            : `${t('tech.part')}: ${(Object.keys(PART) as Part[])
                                .filter((k) => PART[k].tech === tech.id)
                                .map((k) => t(`part.${k}`))
                                .join(', ')}`}
                      </small>
                    </span>
                    <span className={styles.owners}>
                      {owners.map((q) => (
                        <i key={q} style={{ ['--pc' as string]: `var(--player-${q + 1})` }} />
                      ))}
                    </span>
                    {legal.some((x) => same(x, a)) &&
                      btn(a, t('btn.research'), `st-research-${tech.id}`)}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.empires')}</h3>
            <ol className={styles.players} data-testid="st-empires">
              {g.es.map((e, q) => (
                <li
                  key={q}
                  className={styles.player}
                  data-current={g.phase !== 'over' && q === p}
                  style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                  data-testid={`st-empire-${q}`}
                >
                  <span className={styles.swatch} aria-hidden />
                  <strong>{name(q)}</strong>
                  <b>{scoreOf(q).total}</b>
                  <small>
                    {t('empire.line', {
                      vp: scoreOf(q).total,
                      m: e.res.money,
                      s: e.res.science,
                      mt: e.res.materials,
                    })}
                  </small>
                  <small>
                    {t('empire.more', {
                      h: held(g, q).length,
                      sh: g.ships.filter((s) => s.owner === q).length,
                      t: e.techs.length,
                      passed: e.passed ? t('empire.passed') : t('empire.playing'),
                    })}
                  </small>
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.log')}</h3>
            <ol className={styles.log} data-testid="st-log">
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
              <button type="button" className="btn" onClick={toMenu} data-testid="st-to-menu">
                {t('btn.menu')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  function logLine(e: LogEntry): string {
    const sideName = (s: Side) => (s === 'npc' ? t('npc') : name(s));
    switch (e.k) {
      case 'explore':
        return t('log.explore', {
          who: name(e.p),
          s: place(e.at),
          claim: e.claimed ? t('log.claimed') : '',
        });
      case 'influence':
        return t('log.influence', { who: name(e.p), s: place(e.at) });
      case 'research':
        return t('log.research', { who: name(e.p), tech: techName(e.tech) });
      case 'upgrade':
        return t('log.upgrade', {
          who: name(e.p),
          part: t(`part.${e.part}`),
          cls: t(`cls.${e.cls}`),
        });
      case 'build':
        return t('log.build', { who: name(e.p), cls: t(`cls.${e.cls}`), s: place(e.at) });
      case 'move':
        return t('log.move', { who: name(e.p), cls: t(`cls.${e.cls}`), s: place(e.to) });
      case 'pass':
        return t('log.pass', { who: name(e.p) });
      case 'battle':
        return t('log.battle', {
          s: place(e.at),
          winner:
            e.winner === null ? t('log.nobodyWins') : t('log.wins', { who: sideName(e.winner) }),
          losses: e.losses.length
            ? e.losses
                .map(
                  (l) =>
                    `${sideName(l.side)}: ${l.what === 'ancient' || l.what === 'guardian' ? t(`kind.${l.what}`) : t(`cls.${l.what}`)}`,
                )
                .join(', ')
            : t('log.noLoss'),
        });
      case 'income':
        return t('log.income', {
          who: name(e.p),
          m: e.got.money - e.upkeep,
          u: e.upkeep,
          s: e.got.science,
          mt: e.got.materials,
          lost: e.lost.length ? t('log.lostSectors', { n: e.lost.length }) : '',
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
    <div className={shared.menu} data-testid="st-menu">
      <div className={shared.menuCard}>
        <h2 className={shared.menuTitle}>{t('title')}</h2>
        <p className="muted">{t('menu.subtitle')}</p>
        {saved.state && (
          <button
            type="button"
            className={`btn ${shared.resume}`}
            onClick={onResume}
            data-testid="st-resume"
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
                data-testid={`st-count-${n}`}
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
                data-testid={`st-level-${lv}`}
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
            data-testid="st-start"
          >
            <Play size={16} /> {t('menu.new')}
          </button>
          <button type="button" className="btn" onClick={onWatch} data-testid="st-watch">
            <Bot size={16} /> {t('menu.watch')}
          </button>
        </div>
        <dl className={styles.record} data-testid="st-record">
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
