/**
 * The Trade League table: a menu (players, opponents or everyone here, new game, resume, watch the
 * AI, record), the map of Vallmont, the hand of role cards, the panels of each step (colonists to
 * move, cities to build in, the market, provinces, trading, founding colonists, copying), the
 * houses (coins, goods, houses, colonists, cards, last card, points so far), the log and the final
 * score. Computer seats act after short pauses.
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
import {
  act,
  card,
  currentPlayer,
  houseCost,
  isLegal,
  isValidLeague,
  legalActions,
  marketCost,
  newLeague,
  scoreAll,
  type Action,
  type League,
  type LogEntry,
} from './engine';
import { LeagueMap } from './LeagueMap';
import { SOUNDS } from './sounds';
import { STRINGS } from './i18n';
import styles from './TradeLeague.module.css';
import {
  CAPITAL,
  CITIES,
  CRAFT_VP,
  GOODS,
  MAX_TURNS,
  PRICE,
  PROVINCES,
  SETTLER_COINS,
  type Good,
} from './world';

type Level = 'clerk' | 'magnate' | 'humans';
type Mode = 'menu' | 'play' | 'watch';
const LEVELS: Level[] = ['clerk', 'magnate', 'humans'];
interface Tally {
  played: number;
  won: number;
  best: number;
}
interface Saved {
  state: League | null;
  level: Level;
  record: Tally;
}
const EMPTY: Tally = { played: 0, won: 0, best: 0 };
const isSaved = (d: unknown): d is Saved => {
  if (typeof d !== 'object' || d === null) return false;
  const s = d as Saved;
  return (
    LEVELS.includes(s.level) &&
    (s.state === null || isValidLeague(s.state)) &&
    typeof s.record?.played === 'number'
  );
};

export function LeagueTable({ services }: { services: GameServices }) {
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
  const [level, setLevel] = useState<Level>('magnate');
  const [count, setCount] = useState(2);
  const [saved, setSaved] = useState<Saved>({ state: null, level: 'magnate', record: EMPTY });
  const [state, setState] = useState<League | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [colSel, setColSel] = useState<number | null>(null);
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

  const start = (next: League, m: Mode, lv: Level) => {
    setState(next);
    stateRef.current = next;
    setMode(m);
    setLevel(lv);
    setHint(null);
    setSelected(null);
    setColSel(null);
    if (m === 'play') persist({ state: next, level: lv });
  };
  const fresh = (m: Mode, lv: Level, n: number) =>
    start(newLeague(n, fixedSeed ?? randomSeed() >>> 0), m, lv);

  useEffect(() => {
    if (mode !== 'watch' || state) return;
    const id = window.setTimeout(() => fresh('watch', 'magnate', 3), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const commit = (next: League, a: Action) => {
    const before = stateRef.current;
    if (!before) return;
    const svc = servicesRef.current;
    stateRef.current = next;
    setState(next);
    setHint(null);
    const added = next.log.slice(before.log.length);
    if (a.t === 'build') svc.playSound(SOUNDS.build);
    else if (a.t === 'play' || a.t === 'copy') svc.playSound(SOUNDS.card);
    else if (a.t === 'move' || a.t === 'colonist') svc.playSound(SOUNDS.move);
    else if (
      a.t === 'buy' ||
      a.t === 'sell' ||
      a.t === 'purchase' ||
      a.t === 'cash' ||
      a.t === 'collect'
    )
      svc.playSound(SOUNDS.coins);
    else if (a.t === 'province') svc.playSound(SOUNDS.produce);
    if (mode === 'play' && level !== 'humans') {
      const me = next.ps[0]!;
      if (added.some((e) => e.k === 'trigger' && e.p === 0)) svc.unlockAchievement('closer');
      if (new Set(me.houses.map((c) => CITIES[c]!.province)).size >= PROVINCES.length)
        svc.unlockAchievement('everywhere');
      if (me.hand.length + me.discard.length >= 14) svc.unlockAchievement('collector');
    }
    if (next.phase === 'over') {
      if (mode === 'play') {
        const won = next.winners.includes(0);
        svc.playSound(level === 'humans' || won ? SOUNDS.win : SOUNDS.lose);
        if (level !== 'humans') {
          const score = next.scores![0]!.total;
          svc.recordResult({
            outcome: won ? 'win' : 'loss',
            score,
            mode: `${level}-${next.players}`,
          });
          if (won) {
            svc.unlockAchievement('first-win');
            if (level === 'magnate') svc.unlockAchievement('magnate-win');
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
    if (a.t === 'move') setColSel(null);
    return true;
  };

  const p = g ? currentPlayer(g) : -1;
  const myMove = !!g && g.phase !== 'over' && p >= 0 && isHuman(p);

  useEffect(() => {
    if (!g || mode === 'menu' || g.phase === 'over' || isHuman(currentPlayer(g))) return;
    const q = currentPlayer(g);
    const style: Style = mode === 'watch' ? (q === 0 ? 'magnate' : 'clerk') : (level as Style);
    const delay = g.phase === 'play' ? 650 : 380;
    const id = window.setTimeout(() => {
      const cur = stateRef.current;
      if (cur && cur.phase !== 'over') doAction(decide(cur, style, rngRef.rng));
    }, delay);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, mode]);

  const showHint = () => {
    if (!g || !myMove) return;
    servicesRef.current.playSound(SOUNDS.hint);
    const h = decide(g, 'magnate', new Rng(g.ps[p]!.turns * 131 + g.log.length));
    setHint(h);
    if (h.t === 'move') {
      setColSel(h.colonist);
      setSelected(g.ps[p]!.colonists[h.colonist]!.at);
    }
  };

  const legal = myMove && g ? legalActions(g) : [];
  const done = legal.find((a) => a.t === 'done');
  useKeyboard((e) => {
    if (mode === 'menu' || !g || !myMove) return false;
    const k = e.key.toLowerCase();
    if (k === 'd' && done) doAction(done);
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
        onWatch={() => fresh('watch', 'magnate', 3)}
        onResume={() => saved.state && start(saved.state, 'play', saved.level)}
      />
    );

  const goodName = (k: Good) => t(`good.${k}`);
  const goodsText = (c: Partial<Record<Good, number>>) =>
    GOODS.filter((k) => c[k])
      .map((k) => `${c[k]} ${goodName(k)}`)
      .join(' + ');
  const cardName = (i: number) => {
    const d = card(i);
    return d.role === 'specialist'
      ? t('role.specialist', { good: goodName(d.good!) })
      : t(`role.${d.role}`);
  };
  const cardText = (i: number) => {
    const d = card(i);
    return d.role === 'specialist'
      ? t('role.specialist.text', { good: goodName(d.good!) })
      : t(`role.${d.role}.text`);
  };
  const patronText = (i: number) => {
    const d = card(i);
    return `${t(`patron.${d.patron}`)}: ${
      d.patron === 'craft'
        ? t('patron.craft.text', { n: CRAFT_VP[d.good!], good: goodName(d.good!) })
        : t(`patron.${d.patron}.text`)
    }`;
  };
  const cityName = (i: number) => {
    const c = CITIES[i]!;
    if (i === CAPITAL) return c.name;
    const owners = g.ps.map((x, q) => (x.houses.includes(i) ? who(q) : '')).filter(Boolean);
    const cost = houseCost(g, i);
    return [
      `${c.name} (${PROVINCES[c.province]!.name})`,
      t('city.good', { good: goodName(g.cityGood[i]!) }),
      t('city.cost', { goods: goodsText(cost.goods), coins: cost.coins }),
      owners.length ? t('city.houses', { who: owners.join(', ') }) : '',
    ]
      .filter(Boolean)
      .join(' · ');
  };

  const cur = g.cur;
  const me = p >= 0 ? g.ps[p]! : null;
  const viewer = myMove ? p : mode === 'play' && level !== 'humans' ? 0 : -1;

  // Map highlights.
  const targets = new Set<number>();
  const col = colSel !== null && me ? me.colonists[colSel] : undefined;
  if (myMove && cur?.step === 'move' && col)
    legal.forEach((a) => a.t === 'move' && a.colonist === colSel && targets.add(a.to));
  if (myMove && cur?.step === 'build') legal.forEach((a) => a.t === 'build' && targets.add(a.city));
  const hinted = hint?.t === 'move' ? hint.to : hint?.t === 'build' ? hint.city : null;

  const onCity = (i: number) => {
    setSelected(i);
    if (!myMove || !cur || !me) return;
    if (targets.has(i)) {
      if (cur.step === 'move' && colSel !== null) doAction({ t: 'move', colonist: colSel, to: i });
      else if (cur.step === 'build') doAction({ t: 'build', city: i });
      return;
    }
    if (cur.step === 'move') {
      const mine = me.colonists.map((c, k) => (c.at === i ? k : -1)).filter((k) => k >= 0);
      if (mine.length) {
        const at = mine.indexOf(colSel ?? -1);
        setColSel(mine[(at + 1) % mine.length]!);
      }
    }
  };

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
  } else if (!myMove) prompt = t('prompt.cpu', { who: name(p) });
  else if (g.phase === 'play') prompt = t('prompt.play', { who: name(p) });
  else if (cur!.step === 'move') prompt = t('prompt.move', { who: name(p), n: cur!.moves });
  else if (cur!.step === 'build') prompt = t('prompt.build', { who: name(p) });
  else prompt = t('prompt.step', { who: name(p), step: t(`step.${cur!.step}`) });
  if (g.lastTurns && g.phase !== 'over') prompt = `${t('prompt.last')} ${prompt}`;

  const describe = (a: Action): string => {
    switch (a.t) {
      case 'play':
      case 'copy':
        return cardName(a.card);
      case 'move':
        return `${CITIES[me!.colonists[a.colonist]!.at]!.name} → ${CITIES[a.to]!.name}`;
      case 'build':
        return CITIES[a.city]!.name;
      case 'buy':
        return cardName(g.market[a.slot]!);
      case 'province':
        return PROVINCES[a.i]!.name;
      case 'collect':
        return t('btn.collect');
      case 'sell':
        return t('btn.sell', { g: goodName(a.good), n: PRICE[a.good] });
      case 'purchase':
        return t('btn.purchase', { g: goodName(a.good), n: PRICE[a.good] + 1 });
      case 'colonist':
        return t('btn.colonist', { kind: t(`kind.${a.kind}`), city: CITIES[a.at]!.name });
      case 'cash':
        return t('btn.cash', { n: SETTLER_COINS + (me?.colonists.length ?? 0) });
      case 'done':
        return t('btn.done');
    }
  };
  const isHint = (a: Action) => !!hint && JSON.stringify(hint) === JSON.stringify(a);
  const btn = (a: Action, label: string, id: string, primary = false) => (
    <button
      key={id}
      type="button"
      className={`btn${primary ? ' btn-primary' : ''}`}
      disabled={!legal.some((x) => JSON.stringify(x) === JSON.stringify(a))}
      onClick={() => doAction(a)}
      data-testid={id}
      data-hint={isHint(a) || undefined}
    >
      {label}
    </button>
  );

  const controls = () => {
    if (!myMove || !me || g.phase !== 'step') return null;
    const c = cur!;
    switch (c.step) {
      case 'move':
        return (
          <>
            {selected !== null && (
              <div className={styles.actions} data-testid="tl-colonists">
                {me.colonists.map((co, k) =>
                  co.at === selected ? (
                    <button
                      key={k}
                      type="button"
                      className="btn"
                      aria-pressed={colSel === k}
                      onClick={() => setColSel(k)}
                      data-testid={`tl-colonist-${k}`}
                    >
                      {t(`kind.${co.kind}`)} · {CITIES[co.at]!.name}
                    </button>
                  ) : null,
                )}
              </div>
            )}
            <div className={styles.actions}>
              {btn({ t: 'done' }, t('btn.done'), 'tl-done', true)}
            </div>
          </>
        );
      case 'build':
        return (
          <div className={styles.actions}>{btn({ t: 'done' }, t('btn.done'), 'tl-done', true)}</div>
        );
      case 'reeve':
        return (
          <div className={styles.actions} data-testid="tl-provinces">
            {PROVINCES.map((pr, i) =>
              btn(
                { t: 'province', i },
                `${pr.name} (${goodName(g.bonusGood[i]!)})`,
                `tl-province-${i}`,
              ),
            )}
            {btn({ t: 'collect' }, t('btn.collect'), 'tl-collect')}
          </div>
        );
      case 'trade':
        return (
          <>
            <div className={styles.actions} data-testid="tl-trades">
              {GOODS.map((k) =>
                btn({ t: 'sell', good: k }, describe({ t: 'sell', good: k }), `tl-sell-${k}`),
              )}
            </div>
            <div className={styles.actions}>
              {GOODS.map((k) =>
                btn(
                  { t: 'purchase', good: k },
                  describe({ t: 'purchase', good: k }),
                  `tl-purchase-${k}`,
                ),
              )}
            </div>
            <div className={styles.actions}>
              {btn({ t: 'done' }, t('btn.done'), 'tl-done', true)}
            </div>
          </>
        );
      case 'settle':
      case 'recruit':
        return (
          <>
            <div className={styles.actions} data-testid="tl-settle">
              {legal.map(
                (a) => a.t === 'colonist' && btn(a, describe(a), `tl-colonist-${a.kind}-${a.at}`),
              )}
              {c.step === 'settle' && btn({ t: 'cash' }, describe({ t: 'cash' }), 'tl-cash')}
            </div>
            <div className={styles.actions}>
              {btn({ t: 'done' }, t('btn.done'), 'tl-done', true)}
            </div>
          </>
        );
      case 'copy':
        return (
          <div className={styles.actions} data-testid="tl-copies">
            {legal.map(
              (a) =>
                a.t === 'copy' &&
                btn(a, t('btn.copy', { card: cardName(a.card) }), `tl-copy-${card(a.card).id}`),
            )}
            {legal.some((a) => a.t === 'done') && btn({ t: 'done' }, t('btn.skip'), 'tl-done')}
          </div>
        );
      case 'buy':
        return (
          <div className={styles.actions}>{btn({ t: 'done' }, t('btn.done'), 'tl-done', true)}</div>
        );
    }
  };

  const live = g.scores ?? scoreAll(g);
  const marketLeft = g.market.filter((x) => x !== null).length + g.deck.length;

  return (
    <div className={styles.table} data-testid="tl-table">
      <div className={styles.top}>
        <p className={styles.prompt} aria-live="polite" data-testid="tl-prompt">
          {prompt}
        </p>
        <span className={styles.round} data-testid="tl-turn">
          {t('prompt.turn', {
            t: Math.min(MAX_TURNS, (g.ps[Math.max(0, p)]?.turns ?? 0) + 1),
            m: marketLeft,
          })}
          <br />
          <span data-testid="tl-phase">
            {g.phase === 'play'
              ? t('phase.play')
              : g.phase === 'step'
                ? t(`step.${cur!.step}`)
                : ''}
          </span>
        </span>
      </div>
      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.mapWrap}>
            <LeagueMap
              g={g}
              t={t}
              cityName={cityName}
              targets={targets}
              selected={selected}
              hinted={hinted}
              onPick={onCity}
            />
          </div>
        </div>
        <div className={styles.side}>
          {g.phase === 'over' && g.scores ? (
            <section className={styles.panel} data-testid="tl-over">
              <h3>
                <Trophy size={16} /> {prompt}
              </h3>
              <ul className={styles.players} data-testid="tl-score">
                {g.scores.map((s, q) => (
                  <li
                    key={q}
                    className={styles.player}
                    style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                  >
                    <span className={styles.swatch} aria-hidden />
                    <strong>{name(q)}</strong>
                    <b>{s.total}</b>
                    <small>{t('score.line', { cards: s.total - s.bonus, bonus: s.bonus })}</small>
                  </li>
                ))}
              </ul>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fresh(mode, level, g.players)}
                  data-testid="tl-again"
                >
                  <Play size={16} /> {t('btn.again')}
                </button>
                <button type="button" className="btn" onClick={toMenu} data-testid="tl-menu-btn">
                  {t('btn.menu')}
                </button>
              </div>
            </section>
          ) : (
            myMove && (
              <section className={styles.panel} data-testid="tl-controls">
                {controls()}
                <div className={styles.actions}>
                  <button type="button" className="btn" onClick={showHint} data-testid="tl-hint">
                    <Lightbulb size={16} /> {t('btn.hint')}
                  </button>
                  {hint && (
                    <span className={styles.small} data-testid="tl-hint-text">
                      {t('hint.say', { move: describe(hint) })}
                    </span>
                  )}
                </div>
              </section>
            )
          )}

          {viewer >= 0 && g.phase !== 'over' && (
            <section className={styles.panel}>
              <h3>{t('panel.hand')}</h3>
              <ul className={styles.cards} data-testid="tl-hand">
                {g.ps[viewer]!.hand.map((i) => {
                  const a: Action = { t: 'play', card: i };
                  return (
                    <li
                      key={i}
                      className={styles.card}
                      data-patron={card(i).patron}
                      data-hint={isHint(a)}
                    >
                      <strong>{cardName(i)}</strong>
                      <small>{cardText(i)}</small>
                      <em>{patronText(i)}</em>
                      {myMove &&
                        g.phase === 'play' &&
                        btn(a, t('btn.play'), `tl-play-${card(i).id}`, true)}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className={styles.panel}>
            <h3>{t('panel.market')}</h3>
            <ul className={styles.cards} data-testid="tl-market">
              {g.market.map((i, s) => {
                if (i === null) return <li key={`e${s}`} className={styles.empty} />;
                const cost = marketCost(g, s)!;
                const a: Action = { t: 'buy', slot: s };
                return (
                  <li
                    key={i}
                    className={styles.card}
                    data-patron={card(i).patron}
                    data-hint={isHint(a)}
                  >
                    <strong>{cardName(i)}</strong>
                    <small>{cardText(i)}</small>
                    <em>{patronText(i)}</em>
                    <small>
                      {t('card.cost', {
                        goods: goodsText(cost.goods) || t('card.free'),
                        coins: cost.coins,
                      })}
                    </small>
                    {myMove && cur?.step === 'buy' && btn(a, t('btn.buy'), `tl-buy-${s}`)}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.players')}</h3>
            <ol className={styles.players} data-testid="tl-players">
              {g.ps.map((x, q) => (
                <li
                  key={q}
                  className={styles.player}
                  data-current={g.phase !== 'over' && q === p}
                  style={{ ['--pc' as string]: `var(--player-${q + 1})` }}
                  data-testid={`tl-player-${q}`}
                >
                  <span className={styles.swatch} aria-hidden />
                  <strong>{name(q)}</strong>
                  <b>{t('player.points', { n: live[q]!.total })}</b>
                  <small>
                    {t('player.line', {
                      c: x.coins,
                      h: x.houses.length,
                      col: x.colonists.length,
                      cards: x.hand.length + x.discard.length,
                    })}
                  </small>
                  <small>
                    {t('player.goods', {
                      b: x.goods.brick,
                      g: x.goods.grain,
                      t: x.goods.tools,
                      w: x.goods.wine,
                      c: x.goods.cloth,
                    })}
                  </small>
                  {x.discard.length > 0 && (
                    <small>
                      {t('player.last', { card: cardName(x.discard[x.discard.length - 1]!) })}
                    </small>
                  )}
                </li>
              ))}
            </ol>
            <h3>{t('panel.provinces')}</h3>
            <p className={styles.small} data-testid="tl-provinces-state">
              {PROVINCES.map(
                (pr, i) =>
                  `${pr.name}: ${g.provinceOpen[i] ? t('province.open', { good: goodName(g.bonusGood[i]!) }) : t('province.spent')}`,
              ).join(' · ')}
            </p>
          </section>

          <section className={styles.panel}>
            <h3>{t('panel.log')}</h3>
            <ol className={styles.log} data-testid="tl-log">
              {g.log
                .slice(-10)
                .reverse()
                .map((e, i) => (
                  <li key={g.log.length - i}>{logLine(e)}</li>
                ))}
            </ol>
          </section>
          <p className={styles.small}>{t('keys')}</p>
          {g.phase !== 'over' && (
            <div className={styles.actions}>
              <button type="button" className="btn" onClick={toMenu} data-testid="tl-to-menu">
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
      case 'play':
        return t('log.play', { who: who(e.p), card: cardName(e.card) });
      case 'copy':
        return t('log.copy', { who: who(e.p), card: cardName(e.card) });
      case 'move':
        return t('log.move', {
          who: who(e.p),
          kind: t(`kind.${e.kind}`),
          city: CITIES[e.to]!.name,
        });
      case 'build':
        return t('log.build', { who: who(e.p), city: CITIES[e.city]!.name, n: e.coins });
      case 'buy':
        return t('log.buy', { who: who(e.p), card: cardName(e.card) });
      case 'produce':
        return t('log.produce', { who: who(e.p), province: PROVINCES[e.province]!.name });
      case 'collect':
        return t('log.collect', { who: who(e.p), n: e.coins });
      case 'trade':
        return t('log.trade', {
          who: who(e.p),
          verb: t(e.sell ? 'log.sold' : 'log.bought'),
          good: goodName(e.good).toLowerCase(),
        });
      case 'colonist':
        return t('log.colonist', {
          who: who(e.p),
          kind: t(`kind.${e.kind}`),
          city: CITIES[e.at]!.name,
        });
      case 'cash':
        return t('log.cash', { who: who(e.p), n: e.coins });
      case 'specialist':
        return t('log.specialist', { who: who(e.p), n: e.n, good: goodName(e.good).toLowerCase() });
      case 'recall':
        return t('log.recall', { who: who(e.p), n: e.coins });
      case 'trigger':
        return t('log.trigger', { who: who(e.p) });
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
    <div className={shared.menu} data-testid="tl-menu">
      <div className={shared.menuCard}>
        <h2 className={shared.menuTitle}>{t('title')}</h2>
        <p className="muted">{t('menu.subtitle')}</p>
        {saved.state && (
          <button
            type="button"
            className={`btn ${shared.resume}`}
            onClick={onResume}
            data-testid="tl-resume"
          >
            <RotateCcw size={16} />
            <span>
              {t('menu.resume')}
              <small>
                {t('menu.resumeHint', { n: saved.state.players, t: saved.state.ps[0]!.turns + 1 })}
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
                data-testid={`tl-count-${n}`}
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
                data-testid={`tl-level-${lv}`}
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
            data-testid="tl-start"
          >
            <Play size={16} /> {t('menu.new')}
          </button>
          <button type="button" className="btn" onClick={onWatch} data-testid="tl-watch">
            <Bot size={16} /> {t('menu.watch')}
          </button>
        </div>
        <dl className={styles.record} data-testid="tl-record">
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
