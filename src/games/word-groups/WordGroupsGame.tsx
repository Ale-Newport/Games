/**
 * The Word Groups table: a menu (puzzle language, today's puzzle, every puzzle with its result,
 * watch the AI, resume), the 4×4 grid of word tiles with solved groups as coloured bars above it,
 * mistakes left as dots, shuffle / deselect / submit, feedback toasts, and the end reveal with a
 * share grid. Keyboard: arrows move, Space/Enter toggles a tile, S submits, D deselects.
 */
import { Bot, CalendarDays, RotateCcw, Shuffle as ShuffleIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ShareResult } from '../../components/ShareResult';
import { gameLink } from '../../app/router';
import { randomSeed } from '../../core/game-engine/random';
import { usePageVisible } from '../../core/game-engine/usePageVisible';
import { useLatest } from '../../core/game-engine/hooks';
import type { GameServices } from '../../core/game-engine/types';
import { LoadError } from '../../components/LoadError';
import { useAsset } from '../../core/assets/useAsset';
import { createTranslator } from '../../core/i18n';
import { useKeyboard } from '../../core/input/keyboard';
import { loadVectors } from '../shared/semantic/semantic';
import shared from '../shared/sudoku/SudokuGame.module.css';
import { clusterMove, wordsOf } from './ai';
import {
  MAX_MISTAKES,
  dailyPuzzle,
  deselectAll,
  isValidState,
  newGame,
  puzzleById,
  puzzlesFor,
  revealOrder,
  shareGrid,
  shuffle,
  submit,
  toggle,
  type Feedback,
  type GroupsState,
} from './engine';
import { STRINGS } from './i18n';
import { GROUP_SOUNDS } from './sounds';
import styles from './WordGroups.module.css';

import { useLocalDay } from '../shared/daily/useLocalDay';
import { freshBoard, useBoardPicker } from '../shared/daily/useBoardPicker';
import { useBoardSaves } from '../shared/daily/useBoardSaves';

export function WordGroupsGame({
  services,
  onFinish,
}: {
  services: GameServices;
  onFinish: (
    s: GroupsState,
    unlock: (id: string) => void,
    results: Record<string, 'won' | 'lost'>,
  ) => void;
}) {
  const { locale } = services;
  const day = useLocalDay();
  const visible = usePageVisible();
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const { saved, ready, draft, open, persist, saveError, conflict, retry } = useBoardSaves<
    GroupsState,
    'won' | 'lost'
  >(services, isValidState);
  const warning = saveError ? (
    <div role="alert">
      {locale === 'es'
        ? 'No se pudo guardar el progreso. Mantén abierta esta pestaña.'
        : 'Could not save progress. Keep this tab open.'}
      <button type="button" className="btn" onClick={retry} data-testid="board-retry">
        {locale === 'es' ? 'Reintentar' : 'Retry'}
      </button>
    </div>
  ) : conflict ? (
    <p role="status" data-testid="board-conflict">
      {locale === 'es'
        ? 'Otra pestaña cambió el tablero. Ábrelo de nuevo para ver el progreso guardado.'
        : 'Another tab changed the board. Reopen it to see the saved progress.'}
    </p>
  ) : null;
  const practised = useRef(new Set<string>());
  const [mode, setMode] = useState<'menu' | 'play' | 'watch' | 'friend'>(
    services.launchParams.mode === 'watch' ? 'watch' : 'menu',
  );
  const [lang, setLang] = useState<'en' | 'es'>(locale === 'es' ? 'es' : 'en');
  const boards = useMemo(() => puzzlesFor(lang), [lang]);
  const {
    pickerRef,
    active: activeBoard,
    navigate: navigatePicker,
    setSelected: focusBoard,
    playBoard,
  } = useBoardPicker(boards, mode === 'menu');

  const [state, setStateRaw] = useState<GroupsState | null>(null);
  const [toast, setToast] = useState<Feedback | null>(null);
  const [shake, setShake] = useState(0);
  const [focus, setFocus] = useState(0);

  const gridRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<GroupsState | null>(null);
  // The watching AI reads the puzzle's own language (Spanish puzzles with Spanish vectors).
  const aiLang = state ? puzzleById(state.puzzleId).lang : lang;
  const vectorsAsset = useAsset(
    () => (mode === 'watch' ? loadVectors(aiLang) : Promise.resolve(null)),
    mode === 'watch' ? aiLang : 'off',
  );
  const vectors = vectorsAsset.value;

  const setState = (s: GroupsState | null) => {
    stateRef.current = s;
    setStateRaw(s);
  };

  const start = (puzzleId: string, m: 'play' | 'watch' | 'friend') => {
    setLang(puzzleById(puzzleId).lang);
    const s =
      (m === 'play' ? draft(puzzleId) : undefined) ??
      newGame(puzzleById(puzzleId), randomSeed() >>> 0);
    if (
      m === 'play' &&
      !open(s, () => {
        setState(null);
        setMode('menu');
      })
    )
      return;
    setState(s);
    setMode(m);
    setToast(null);

    setFocus(0);
  };

  useEffect(() => {
    if (mode === 'watch' && !state) {
      const id = window.setTimeout(() => start(dailyPuzzle(lang, day).id, 'watch'), 0);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const flash = (f: Feedback) => {
    setToast(f);
    window.setTimeout(() => setToast((x) => (x === f ? null : x)), 1600);
  };

  const finished = (s: GroupsState) => {
    const svc = servicesRef.current;
    svc.playSound(s.status === 'won' ? GROUP_SOUNDS.win : GROUP_SOUNDS.lose);
    if (mode === 'friend') practised.current.add(s.puzzleId);
    if (mode !== 'play') return;
    persist({ finished: s.puzzleId, result: s.status === 'won' ? 'won' : 'lost' }, (results) => {
      svc.recordResult({
        outcome: s.status === 'won' ? 'win' : 'loss',
        score: MAX_MISTAKES - s.mistakes,
        mode: puzzleById(s.puzzleId).lang,
      });
      onFinish(s, (id) => svc.unlockAchievement(id), results);
    });
  };

  const apply = (next: GroupsState) => {
    const before = stateRef.current;
    setState(next);
    if (before?.status === 'playing' && next.status !== 'playing') finished(next);
    else if (mode === 'play') persist({ state: next });
  };

  const tap = (word: string) => {
    const s = stateRef.current;
    if (!s || s.status !== 'playing') return;
    servicesRef.current.playSound(GROUP_SOUNDS.tap);
    apply(toggle(s, word));
  };

  const doSubmit = () => {
    const s = stateRef.current;
    if (!s) return;
    const { state: next, feedback } = submit(s);
    if (feedback === 'invalid') return;
    const sound =
      feedback === 'solved'
        ? GROUP_SOUNDS.solved
        : feedback === 'one-away'
          ? GROUP_SOUNDS.oneAway
          : GROUP_SOUNDS.wrong;
    servicesRef.current.playSound(sound);
    if (feedback !== 'solved') setShake((n) => n + 1);
    flash(feedback);
    apply(next);
  };

  useKeyboard(
    (e) => {
      const s = stateRef.current;
      if (mode === 'watch' || !s || s.status !== 'playing') return false;
      const n = s.board.length;
      // Enter and Space activate the focused control via the browser.
      if (
        (e.key === 'Enter' || e.key === ' ') &&
        e.target instanceof Element &&
        e.target.closest('button,a')
      )
        return false;
      const k = e.key.toLowerCase();
      if (k.startsWith('arrow')) {
        const i = Math.min(focus, n - 1);
        const next =
          k === 'arrowright'
            ? (i + 1) % n
            : k === 'arrowleft'
              ? (i + n - 1) % n
              : k === 'arrowdown'
                ? Math.min(n - 1, i + 4)
                : Math.max(0, i - 4);
        gridRef.current?.querySelectorAll('button')[next]?.focus();
      } else if (k === ' ' || k === 'enter') tap(s.board[Math.min(focus, n - 1)]!);
      else if (k === 's') doSubmit();
      else if (k === 'd') apply(deselectAll(s));
      else return false;
      return true;
    },
    mode === 'play' || mode === 'friend',
  );

  // Watch: the clusterer selects its four words one by one, then submits.
  useEffect(() => {
    if (!visible || mode !== 'watch' || !vectors || !state || state.status !== 'playing') return;
    const words = wordsOf(clusterMove(vectors, state));
    let i = 0;
    const id = window.setInterval(() => {
      const s = stateRef.current!;
      if (i < 4) {
        setState(toggle(i === 0 ? deselectAll(s) : s, words[i]!));
        i++;
        return;
      }
      window.clearInterval(id);
      doSubmit();
    }, 450);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, mode, vectors, state?.history.length, state?.status]);

  if (mode === 'watch' && vectorsAsset.error) return <LoadError onRetry={vectorsAsset.retry} />;

  // ---------------------------------------------------------------- menu
  if (mode === 'menu' || !state) {
    if (!ready) return <div aria-busy="true" />;
    const invited = [...puzzlesFor('en'), ...puzzlesFor('es')].find(
      (x) => x.id === services.launchParams.board,
    );
    const today = dailyPuzzle(lang, day);
    const fresh = freshBoard(boards, today.id, saved.results, draft);
    const resume = saved.state && saved.state.status === 'playing' ? saved.state : null;
    return (
      <div className={shared.menu} data-testid="wg2-menu">
        <div className={shared.menuCard}>
          {warning}
          <h2 className={shared.menuTitle}>{t('title')}</h2>
          <p className="muted">{t('menu.subtitle')}</p>
          {invited && (
            <button
              className="btn btn-primary"
              data-testid="wg2-invite"
              onClick={() => {
                start(invited.id, 'friend');
              }}
            >
              {locale === 'es' ? 'Jugar al reto compartido' : 'Play shared puzzle'} · {invited.id}
            </button>
          )}
          {invited && (
            <p className="muted">
              {locale === 'es'
                ? 'El reto y sus siguientes tableros no cambian tu partida guardada ni tus récords.'
                : 'Shared puzzles and follow-up boards leave your save and records intact.'}
            </p>
          )}
          {resume && (
            <button
              type="button"
              className={`btn ${shared.resume}`}
              onClick={() => start(resume.puzzleId, 'play')}
              data-testid="wg2-resume"
            >
              <RotateCcw size={16} />{' '}
              <span>
                {t('menu.resume')} · {resume.puzzleId}
              </span>
            </button>
          )}
          <fieldset className={shared.group}>
            <legend>{t('menu.lang')}</legend>
            <div className={shared.segmented}>
              {(['en', 'es'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={lang === l}
                  onClick={() => setLang(l)}
                  data-testid={`wg2-lang-${l}`}
                >
                  {l === 'en' ? 'English' : 'Español'}
                </button>
              ))}
            </div>
          </fieldset>
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => start(today.id, 'play')}
              data-testid="wg2-daily"
              data-board={today.id}
            >
              <CalendarDays size={16} /> {t('menu.daily')} · {today.id.toUpperCase()}
            </button>
            {fresh && (
              <button
                type="button"
                className="btn"
                data-testid="wg2-fresh"
                onClick={() => playBoard(fresh.id, () => start(fresh.id, 'play'))}
              >
                {t('menu.fresh')} · {fresh.id.toUpperCase()}
              </button>
            )}
            <button
              type="button"
              className="btn"
              onClick={() => start(today.id, 'watch')}
              data-testid="wg2-watch"
            >
              <Bot size={16} /> {t('menu.watch')}
            </button>
          </div>
          <fieldset className={shared.group}>
            <legend>
              {t('menu.pick')} <small> · {t('menu.keys')}</small>
            </legend>
            <div className={styles.picker} ref={pickerRef}>
              {boards.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  className={styles.pick}
                  data-result={saved.results[p.id] ?? 'none'}
                  data-paused={!!draft(p.id)}
                  tabIndex={activeBoard === p.id ? 0 : -1}
                  onKeyDown={navigatePicker}
                  onFocus={() => focusBoard(p.id)}
                  onClick={() => playBoard(p.id, () => start(p.id, 'play'))}
                  aria-label={`#${i + 1}${draft(p.id) ? ' · ' + t('menu.resume') : saved.results[p.id] ? ` · ${t(saved.results[p.id] === 'won' ? 'menu.solved' : 'menu.failed')}` : ''}`}
                  data-testid={`wg2-pick-${p.id}`}
                >
                  {i + 1}
                  {draft(p.id) && <small aria-hidden="true">Ⅱ</small>}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- play
  const s = state;
  const p = puzzleById(s.puzzleId);
  const over = s.status !== 'playing';
  const bars = over ? revealOrder(s) : s.solved;
  return (
    <div className={styles.wrap} data-testid="wg2-play">
      {warning}
      <p className={styles.instructions}>{t('play.instructions')}</p>
      <div className={styles.bars}>
        {bars.map((g) => (
          <div
            key={g}
            className={styles.bar}
            data-level={g}
            data-found={s.solved.includes(g)}
            data-testid={`wg2-bar-${g}`}
          >
            <strong>{p.groups[g]!.label}</strong>
            <span>{p.groups[g]!.words.join(', ')}</span>
            {p.groups[g]!.explanation && (
              <small data-testid={`wg2-explanation-${g}`}>{p.groups[g]!.explanation}</small>
            )}
          </div>
        ))}
      </div>
      {!over && (
        <div
          ref={gridRef}
          key={shake}
          className={`${styles.grid} ${shake ? styles.shake : ''}`}
          role="group"
          aria-label={t('play.instructions')}
          data-testid="wg2-grid"
        >
          {s.board.map((w, i) => (
            <button
              key={w}
              type="button"
              className={styles.tile}
              aria-pressed={s.selected.includes(w)}
              data-focus={mode !== 'watch' && i === focus}
              onFocus={() => setFocus(i)}
              onClick={() => tap(w)}
              disabled={mode === 'watch'}
              data-testid={`wg2-tile-${w}`}
            >
              {w}
            </button>
          ))}
        </div>
      )}
      <p className={styles.toast} aria-live="polite" data-testid="wg2-toast">
        {toast ? t(`fb.${toast}`) : ''}
      </p>
      {!over && (
        <>
          <div className={styles.mistakes} data-testid="wg2-mistakes">
            {t('play.mistakes')}{' '}
            {Array.from({ length: MAX_MISTAKES - s.mistakes }, (_, i) => (
              <span key={i} className={styles.dot} />
            ))}
          </div>
          <div className={shared.controls}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                servicesRef.current.playSound(GROUP_SOUNDS.shuffle);
                apply(shuffle(s));
              }}
              disabled={mode === 'watch'}
              data-testid="wg2-shuffle"
            >
              <ShuffleIcon size={16} /> {t('play.shuffle')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => apply(deselectAll(s))}
              disabled={mode === 'watch' || !s.selected.length}
              data-testid="wg2-deselect"
            >
              {t('play.deselect')}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={doSubmit}
              disabled={mode === 'watch' || s.selected.length !== 4}
              data-testid="wg2-submit"
            >
              {t('play.submit')}
            </button>
            <button
              type="button"
              className="btn"
              data-testid="wg2-menu-btn"
              onClick={() => {
                setState(null);
                setMode('menu');
              }}
            >
              {t('end.menu')}
            </button>
          </div>
        </>
      )}
      {over && (
        <div className={styles.result} data-testid="wg2-result" data-status={s.status}>
          <strong>
            {s.status === 'won'
              ? s.mistakes
                ? t('end.wonMistakes', { n: s.mistakes })
                : t('end.won')
              : t('end.lost')}
          </strong>
          <pre className={styles.grid2} aria-hidden="true">
            {shareGrid(s)}
          </pre>
          <div className={shared.menuActions}>
            {mode !== 'watch' && (
              <div data-testid="wg2-share">
                <ShareResult
                  gameId="word-groups"
                  title={t('title') + ' · ' + p.id}
                  heading={s.solved.length + '/4'}
                  lines={shareGrid(s).split('\n')}
                  url={gameLink('word-groups', { board: p.id })}
                  locale={locale}
                />
              </div>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const list = puzzlesFor(p.lang);
                start(
                  (
                    (mode !== 'watch' &&
                      list.find(
                        (x) =>
                          x.id !== p.id &&
                          !saved.results[x.id] &&
                          (mode === 'play' || !practised.current.has(x.id)),
                      )) ||
                    list[(list.indexOf(p) + 1) % list.length]!
                  ).id,
                  mode,
                );
              }}
              data-testid="wg2-next"
            >
              {t('end.next')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setState(null);
                setMode('menu');
              }}
              data-testid="wg2-menu-btn"
            >
              {t('end.menu')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
