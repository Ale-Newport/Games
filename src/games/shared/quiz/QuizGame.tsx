import { gameHidden, onGameVisibilityChange } from '../../../core/input/game-visibility';
/**
 * The quiz table shared by #204 Quiz Arcade and #205 World Quiz: a menu of quizzes grouped by
 * category with personal bests and a quiz of the day, then the quiz itself — countdown, score,
 * give up — in its format (type-in list or hint table, slideshow, click grid, pick-all, map), and a
 * results panel that reveals what was missed. "Watch the AI" lets an agent take the quiz.
 */
import { useDraftCheckpoint } from '../daily/useDraftCheckpoint';
import { gameLink } from '../../../app/router';
import { ShareResult } from '../../../components/ShareResult';
import { count } from '../../../app/activity';
import { Bot, CalendarDays, Flag, Play, RotateCcw, SkipForward } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Rng, randomSeed } from '../../../core/game-engine/random';
import { useLatest } from '../../../core/game-engine/hooks';
import type { GameServices } from '../../../core/game-engine/types';
import { createTranslator, pickText, type Dictionary, type Locale } from '../../../core/i18n';
import shared from '../sudoku/SudokuGame.module.css';
import type { CountryTone } from '../world/WorldMap';
import { flagUrl } from '../world/world';
import {
  MAX_STRIKES,
  canExtendAnswer,
  click,
  clickCountry,
  currentItem,
  foundCount,
  forSeed,
  featuredQuiz,
  giveUp,
  isValidAttempt,
  newAttempt,
  percent,
  sequential,
  skip,
  targets,
  tick,
  total,
  typeAnswer,
  type Lang,
  type Quiz,
  type QuizState,
} from './engine';
import {
  attempts,
  findAttempt,
  cleanSave,
  updateAttempt,
  type SavedAttempt,
  type Saved,
} from './attempts';
import { QUIZ_STRINGS } from './i18n';
import styles from './QuizGame.module.css';
import { QUIZ_SOUNDS } from './sounds';

const QuizMap = lazy(() => import('./QuizMap').then((m) => ({ default: m.QuizMap })));

type AttemptMode = 'play' | 'watch' | 'practice' | 'friend';
export interface QuizGameDef {
  gameId: 'quiz-arcade' | 'world-quiz';
  quizzes: readonly Quiz[];
  strings: Record<Locale, Dictionary>;
  categories: Record<string, { en: string; es: string }>;
  onFinish: (
    q: Quiz,
    s: QuizState,
    unlock: (id: string) => void,
    bests: Record<string, number>,
  ) => void;
}

const todayKey = () => {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};

export const formatClock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function Polygon({ sides }: { sides: number }) {
  const pts = Array.from({ length: sides }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / sides;
    return `${50 + 42 * Math.cos(a)},${52 + 42 * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 100 100" className={styles.picture} aria-hidden="true">
      <polygon points={pts} className={styles.polygon} />
    </svg>
  );
}

function FlagImage({ iso2 }: { iso2: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    void flagUrl(iso2).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [iso2]);
  return url ? (
    <img src={url} alt="" className={styles.flag} data-testid="qz-flag" />
  ) : (
    <div className={styles.flag} />
  );
}

export function QuizGame({ def, services }: { def: QuizGameDef; services: GameServices }) {
  const { locale } = services;
  const t = useMemo(
    () =>
      createTranslator(
        {
          en: { ...QUIZ_STRINGS.en, ...def.strings.en },
          es: { ...QUIZ_STRINGS.es, ...def.strings.es },
        },
        locale,
      ),
    [locale, def.strings],
  );
  const servicesRef = useLatest(services);
  const slot = useMemo(
    () =>
      services.saveSlot<Saved>({
        schema: 1,
        validate: (d: unknown): d is Saved =>
          typeof d === 'object' &&
          d !== null &&
          typeof (d as Saved).bests === 'object' &&
          ((d as Saved).attempt === null ||
            def.quizzes.some((q) => isValidAttempt((d as Saved).attempt, q))),
      }),
    [services, def.quizzes],
  );
  const byId = useMemo(() => new Map(def.quizzes.map((q) => [q.id, q])), [def.quizzes]);
  const asked = services.launchParams.quiz;
  const { challenge, order, language } = services.launchParams;
  const sharedQuiz =
    challenge &&
    order &&
    /^\d{1,10}$/.test(order) &&
    Number(order) <= 0xffffffff &&
    (language === 'en' || language === 'es')
      ? byId.get(challenge)
      : undefined;
  const [loaded, setLoaded] = useState(false);
  const launched = useRef(false);
  const [mode, setMode] = useState<'menu' | AttemptMode>(
    services.launchParams.mode === 'watch' ? 'watch' : 'menu',
  );
  const [lang, setLang] = useState<Lang>(locale === 'es' ? 'es' : 'en');
  const [saved, setSaved] = useState<Saved>({ attempt: null, bests: {} });
  const [state, setStateRaw] = useState<QuizState | null>(null);
  const [typed, setTyped] = useState('');
  const [confirmable, setConfirmable] = useState(false);
  const [flash, setFlash] = useState<{ index: number; ok: boolean } | null>(null);
  const [mapWrong, setMapWrong] = useState<string | null>(null);
  const stateRef = useRef<QuizState | null>(null);
  const savedRef = useLatest(saved);
  const inputRef = useRef<HTMLInputElement>(null);
  const setState = (s: QuizState | null) => {
    stateRef.current = s;
    setStateRaw(s);
  };

  useEffect(() => {
    let alive = true;
    void slot
      .load()
      .then((d) => {
        if (!alive) return;
        if (d) setSaved(cleanSave(d, byId));
        setLoaded(true);
      })
      .catch(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [slot, byId]);

  const [practiceQuiz, setPracticeQuiz] = useState<Quiz | null>(null);
  const currentId = state?.quizId;
  const seed = state?.seed;
  const quiz = useMemo(
    () =>
      mode === 'practice'
        ? practiceQuiz
        : currentId && seed !== undefined
          ? forSeed(byId.get(currentId)!, seed)
          : null,
    [byId, currentId, mode, practiceQuiz, seed],
  );

  const [notice, setNotice] = useState<'save.conflict' | 'save.error' | null>(null);
  const persist = (
    run: SavedAttempt,
    score?: number,
    recorded?: (bests: Saved['bests']) => void,
  ) => {
    const previous = savedRef.current;
    const next = updateAttempt(previous, previous, run, score);
    savedRef.current = next;
    setSaved(next);
    if (!slot.update) {
      void slot.save(next).catch(() => setNotice('save.error'));
      recorded?.(next.bests);
      return;
    }
    let accepted = false;
    void slot
      .update((data) => {
        const current = data ? cleanSave(data, byId) : { attempt: null, bests: {} };
        const merged = updateAttempt(current, previous, run, score);
        accepted = merged !== current;
        return merged;
      })
      .then((committed) => {
        if (accepted) recorded?.(committed.bests);
        // A newer local edit may already be queued behind this transaction.
        if (savedRef.current !== next) return;
        savedRef.current = committed;
        setSaved(committed);
        if (!accepted) {
          setNotice('save.conflict');
          const active = stateRef.current;
          if (
            active?.quizId === run.quizId &&
            active.lang === run.lang &&
            active.seed === run.seed
          ) {
            setState(null);
            setMode('menu');
          }
        }
      })
      .catch(() => setNotice('save.error'));
  };

  const draft = useRef('');
  // Normal clock updates include the draft. Flush an edit made between ticks
  // if the tab hides or the player returns to the menu.
  const checkpoint = useDraftCheckpoint<string>((value) => {
    const current = stateRef.current;
    if (current?.status === 'playing') persist({ ...current, draft: value });
  });
  const edit = (text: string) => {
    draft.current = text;
    setTyped(text);
  };
  const begin = (q: Quiz, m: AttemptMode, resume?: SavedAttempt) => {
    checkpoint.cancel();
    setPracticeQuiz(m === 'practice' ? q : null);
    if (m === 'friend') count('challengeStart', def.gameId);
    const previous = savedRef.current;
    const run = resume ?? (m === 'play' ? findAttempt(previous, q, lang) : undefined);
    const { draft: raw, ...s }: SavedAttempt = run ?? newAttempt(q, lang, randomSeed() >>> 0);
    const text = typeof raw === 'string' ? raw : '';
    setState(s);
    setMode(m);
    edit(text);
    setConfirmable(!!text && canExtendAnswer(q, s, text) && typeAnswer(q, s, text).hit !== null);
    setFlash(null);
    setMapWrong(null);
    if (m === 'play') {
      setLang(s.lang);
      setNotice(null);
      persist({ ...s, draft: text });
    }
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const dailyQuiz = featuredQuiz(def.quizzes, todayKey());

  useEffect(() => {
    if (!loaded || launched.current) return;
    const timer = window.setTimeout(() => {
      launched.current = true;
      if (sharedQuiz) count('challengeOpen', def.gameId);
      if (mode === 'watch' && !state) {
        const q = (asked && byId.get(asked)) || dailyQuiz;
        begin(q, 'watch');
      }
      if (mode === 'menu' && asked && byId.get(asked) && !state) {
        begin(byId.get(asked)!, 'play');
      }
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, mode]);

  const finish = (q: Quiz, s: QuizState) => {
    const svc = servicesRef.current;
    svc.playSound(s.status === 'won' ? QUIZ_SOUNDS.win : QUIZ_SOUNDS.end);
    if (mode === 'friend') count('challengeFinish', def.gameId);
    if (mode !== 'play') return;
    const pct = percent(q, s);
    persist(s, pct, (bests) => {
      svc.recordResult({
        outcome: s.status === 'won' ? 'complete' : 'loss',
        score: pct,
        timeMs: s.elapsedMs,
        mode: q.id,
      });
      def.onFinish(q, s, (id) => svc.unlockAchievement(id), bests);
    });
  };

  const apply = (next: QuizState) => {
    const q = byId.get(next.quizId)!;
    checkpoint.cancel();
    const before = stateRef.current;
    setState(next);
    if (before?.status === 'playing' && next.status !== 'playing') finish(q, next);
    else if (mode === 'play') persist({ ...next, draft: draft.current });
  };

  // Countdown.
  useEffect(() => {
    if (mode === 'practice' || !state || state.status !== 'playing') return;
    // Timers can be throttled while backgrounded. Charge elapsed visible time
    // and reset the baseline when the page becomes visible again.
    let last = gameHidden() ? null : Math.floor(performance.now());
    const update = () => {
      const now = Math.floor(performance.now());
      const elapsed = last === null ? 0 : now - last;
      last = gameHidden() ? null : now;
      const s = stateRef.current;
      if (elapsed > 0 && s?.status === 'playing') apply(tick(byId.get(s.quizId)!, s, elapsed));
    };
    const unsubscribeVisibility = onGameVisibilityChange(update);
    const id = window.setInterval(update, 250);
    return () => {
      unsubscribeVisibility();
      window.clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, state?.status, state?.quizId]);

  const onType = (text: string, live = false) => {
    const s = stateRef.current;
    if (!s || !quiz) return;
    const { state: next, hit } = typeAnswer(quiz, s, text);
    const pending = hit !== null && live && canExtendAnswer(quiz, s, text);
    setConfirmable(pending);
    if (hit !== null && !pending) {
      servicesRef.current.playSound(QUIZ_SOUNDS.hit);
      edit('');
      apply(next);
    } else {
      edit(text);
      if (mode === 'play') checkpoint.queue(text);
    }
  };

  const onClick = (index: number) => {
    const s = stateRef.current;
    if (!s || !quiz) return;
    const { state: next, correct } = click(quiz, s, index, mode === 'practice');
    servicesRef.current.playSound(correct ? QUIZ_SOUNDS.hit : QUIZ_SOUNDS.miss);
    setFlash({ index, ok: correct });
    window.setTimeout(() => setFlash(null), 350);
    apply(next);
  };

  const onMap = (iso2: string) => {
    const s = stateRef.current;
    if (!s || !quiz) return;
    const { state: next, correct } = clickCountry(quiz, s, iso2);
    servicesRef.current.playSound(correct ? QUIZ_SOUNDS.hit : QUIZ_SOUNDS.miss);
    if (!correct) {
      setMapWrong(iso2);
      window.setTimeout(() => setMapWrong(null), 500);
    }
    apply(next);
  };

  // Watch the AI: it "knows" ~85% of answers and gives them one by one.
  useEffect(() => {
    if (mode !== 'watch' || !state || state.status !== 'playing' || !quiz) return;
    const rng = new Rng(state.seed);
    const id = window.setInterval(() => {
      const s = stateRef.current!;
      if (gameHidden() || s.status !== 'playing') return;
      if (quiz.format === 'pick') {
        const open = quiz.items.flatMap((it, i) =>
          !s.found[i] && (it.correct !== false || rng.chance(0.05)) ? [i] : [],
        );
        if (open.length) onClick(rng.pick(open));
        return;
      }
      const cur = currentItem(quiz, s);
      if (sequential(quiz)) {
        if (cur === null) return;
        if (!rng.chance(0.85)) {
          apply(skip(quiz, s));
          return;
        }
        if (quiz.format === 'map-click') onMap(quiz.items[cur]!.iso2!);
        else if (quiz.format === 'click') onClick(cur);
        else onType(quiz.items[cur]!.display[s.lang]);
        return;
      }
      const open = targets(quiz).filter((i) => !s.found[i]);
      if (!open.length) return;
      const pick = rng.pick(open);
      if (rng.chance(0.85)) onType(quiz.items[pick]!.display[s.lang]);
    }, 700);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, state?.status, state?.quizId]);

  const toMenu = () => {
    checkpoint.flush();
    setState(null);
    setMode('menu');
  };

  const message = notice && (
    <p role="status" data-testid={notice === 'save.conflict' ? 'qz-conflict' : 'qz-save-error'}>
      {t(notice)}
    </p>
  );

  // ---------------------------------------------------------------- menu
  if (!loaded) return <p role="status">…</p>;
  if (mode === 'menu' || !state || !quiz) {
    const groups = new Map<string, Quiz[]>();
    for (const q of def.quizzes) groups.set(q.category, [...(groups.get(q.category) ?? []), q]);
    const resume = attempts(saved)[0];
    return (
      <div className={styles.menu} data-testid="qz-menu">
        {message}
        <div className={shared.menuCard}>
          <h2 className={shared.menuTitle}>{t('title')}</h2>
          <p className="muted">{t('menu.subtitle')}</p>
          {sharedQuiz && (
            <button
              className="btn btn-primary"
              type="button"
              data-testid="qz-challenge"
              onClick={() =>
                begin(
                  sharedQuiz,
                  'friend',
                  newAttempt(sharedQuiz, language === 'es' ? 'es' : 'en', Number(order)),
                )
              }
            >
              {locale === 'es' ? 'Jugar reto' : 'Play challenge'} ·{' '}
              {pickText(sharedQuiz.title, locale)} · {language?.toUpperCase()}
            </button>
          )}
          {resume && byId.get(resume.quizId) && (
            <button
              type="button"
              className={`btn ${shared.resume}`}
              onClick={() => begin(byId.get(resume.quizId)!, 'play', resume)}
              data-testid="qz-resume"
            >
              <RotateCcw size={16} />
              <span>
                {t('menu.resume')}
                <small>
                  {pickText(byId.get(resume.quizId)!.title, locale)} · {resume.lang.toUpperCase()}
                </small>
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
                  data-testid={`qz-lang-${l}`}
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
              onClick={() => begin(dailyQuiz, 'play')}
              data-testid="qz-daily"
            >
              <CalendarDays size={16} />{' '}
              {t('menu.daily', { title: pickText(dailyQuiz.title, locale) })}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => begin(dailyQuiz, 'watch')}
              data-testid="qz-watch"
            >
              <Bot size={16} /> {t('menu.watch')}
            </button>
          </div>
        </div>
        {[...groups].map(([cat, qs]) => (
          <section key={cat} className={styles.group}>
            <h3>{pickText(def.categories[cat] ?? { en: cat, es: cat }, locale)}</h3>
            <div className={styles.cards}>
              {qs.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className={styles.quizCard}
                  onClick={() => begin(q, 'play')}
                  data-testid={`qz-start-${q.id}`}
                >
                  <strong>{pickText(q.title, locale)}</strong>
                  {findAttempt(saved, q, lang) && (
                    <span data-testid={'qz-paused-' + q.id}>
                      {t('menu.resume')} · {lang.toUpperCase()}
                    </span>
                  )}
                  <span className="muted">{pickText(q.description, locale)}</span>
                  <span className={styles.meta}>
                    {t(`format.${q.format}`)} · {formatClock(q.seconds * 1000)} · {total(q)}
                    {saved.bests[q.id] !== undefined && (
                      <em data-testid={`qz-best-${q.id}`}>
                        {' '}
                        · {t('menu.best', { pct: saved.bests[q.id]! })}
                      </em>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  }

  // ---------------------------------------------------------------- quiz
  const s = state;
  const q = quiz;
  const over = s.status !== 'playing';
  const cur = currentItem(q, s);
  const shown = (i: number) => q.items[i]!.display[s.lang];
  const remaining = q.seconds * 1000 - s.elapsedMs;
  const cellState = (i: number) => (s.found[i] ? 'found' : over ? 'missed' : 'open');

  let body: React.ReactNode;
  const pending = confirmable && !over;
  const field = (
    <input
      ref={inputRef}
      className={`input ${styles.answer}`}
      value={typed}
      inputMode={q.wholeNumbers ? 'numeric' : undefined}
      onChange={(e) => onType(e.target.value, true)}
      onKeyDown={(e) => {
        if (pending && e.key === 'Enter' && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onType(typed);
        }
      }}
      placeholder={t('play.type')}
      disabled={over || mode === 'watch'}
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      aria-label={t('play.type')}
      data-testid="qz-input"
    />
  );

  const input =
    q.format === 'slideshow' ? (
      field
    ) : (
      <div className={styles.row}>
        {field}
        {pending && (
          <button
            type="button"
            className="btn btn-primary"
            data-testid="qz-confirm"
            onClick={() => {
              onType(typed);
              inputRef.current?.focus();
            }}
          >
            {t('play.submit')}
          </button>
        )}
        <span role="status" className="visually-hidden">
          {pending ? t('play.choice') : ''}
        </span>
      </div>
    );

  if (q.format === 'type') {
    body = (
      <>
        {input}
        {q.columns ? (
          <table className={styles.table} data-testid="qz-table">
            <thead>
              <tr>
                <th>{pickText(q.columns.hint, s.lang)}</th>
                <th>{pickText(q.columns.answer, s.lang)}</th>
              </tr>
            </thead>
            <tbody>
              {q.items.map((it, i) => (
                <tr key={i} data-state={cellState(i)}>
                  <td>{it.hint ? pickText(it.hint, s.lang) : ''}</td>
                  <td data-testid={`qz-cell-${i}`}>{s.found[i] || over ? shown(i) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <ul className={styles.blanks} data-testid="qz-table">
            {q.items.map((_, i) => (
              <li key={i} data-state={cellState(i)} data-testid={`qz-cell-${i}`}>
                {s.found[i] || over ? shown(i) : ''}
              </li>
            ))}
          </ul>
        )}
      </>
    );
  } else if (q.format === 'map-type' || q.format === 'map-click') {
    const tones: Record<string, CountryTone> = {};
    q.items.forEach((it, i) => {
      if (!it.iso2) return;
      if (s.found[i]) tones[it.iso2] = 'found';
      else if (over) tones[it.iso2] = 'missed';
    });
    if (mapWrong) tones[mapWrong] = 'wrong';
    body = (
      <>
        {q.format === 'map-type' ? (
          input
        ) : (
          <p className={styles.prompt} data-testid="qz-prompt" aria-live="polite">
            {cur !== null ? t('play.clickCountry', { name: shown(cur) }) : ''}
          </p>
        )}
        <Suspense fallback={<div className={styles.mapLoading}>…</div>}>
          <QuizMap
            key={q.id}
            quiz={q}
            locale={locale}
            t={t}
            tones={tones}
            onPick={q.format === 'map-click' && !over && mode !== 'watch' ? onMap : undefined}
            label={pickText(q.title, s.lang)}
          />
        </Suspense>
        {q.format === 'map-type' && over && (
          <p className="muted" data-testid="qz-missed">
            {t('play.missed')}:{' '}
            {q.items.flatMap((_, i) => (s.found[i] ? [] : [shown(i)])).join(', ')}
          </p>
        )}
      </>
    );
  } else if (q.format === 'slideshow') {
    const it = cur !== null ? q.items[cur]! : null;
    body = (
      <div className={styles.slide}>
        {it?.picture?.kind === 'flag' && <FlagImage iso2={it.picture.iso2} />}
        {it?.picture?.kind === 'polygon' && <Polygon sides={it.picture.sides} />}
        {it?.hint && (
          <p className={q.wholeNumbers ? styles.problem : styles.bigHint} data-testid="qz-prompt">
            {pickText(it.hint, s.lang)}
          </p>
        )}
        {!over && (
          <div className={styles.row}>
            {input}
            <button
              type="button"
              className="btn"
              onClick={() => {
                edit('');
                apply(skip(q, s));
              }}
              disabled={mode === 'watch'}
              data-testid="qz-skip"
            >
              <SkipForward size={16} /> {t('play.skip')}
            </button>
          </div>
        )}
        {over && (
          <ul className={q.wholeNumbers ? styles.workings : styles.blanks}>
            {targets(q).map((i) => (
              <li key={i} data-state={cellState(i)}>
                {q.items[i]!.working ? (
                  <>
                    {q.items[i]!.hint?.[s.lang]}
                    <strong data-testid="qz-working">
                      {q.items[i]!.working!.replaceAll('*', '×').replaceAll('/', '÷')} = {shown(i)}
                    </strong>
                  </>
                ) : (
                  <>
                    {q.items[i]!.hint ? `${pickText(q.items[i]!.hint!, s.lang)} → ` : ''}
                    {shown(i)}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  } else {
    // click / pick: a grid of tiles in a fixed shuffled order.
    const tiles = new Rng(s.seed ^ 0x5eed).shuffle(q.items.map((_, i) => i));
    body = (
      <>
        {q.format === 'click' ? (
          <p className={styles.prompt} data-testid="qz-prompt">
            {cur !== null && q.items[cur]!.hint ? pickText(q.items[cur]!.hint!, s.lang) : ''}
          </p>
        ) : (
          <p className={styles.prompt}>
            {mode === 'practice'
              ? locale === 'es'
                ? 'Inténtalo las veces que quieras.'
                : 'Try as many times as you like.'
              : t('play.strikes', { n: s.wrong, max: MAX_STRIKES })}
          </p>
        )}
        <div className={styles.tiles} data-testid="qz-tiles">
          {tiles.map((i) => {
            const it = q.items[i]!;
            const st = s.found[i]
              ? 'found'
              : over && (q.format === 'click' || it.correct !== false)
                ? 'missed'
                : flash?.index === i
                  ? flash.ok
                    ? 'found'
                    : 'wrong'
                  : 'open';
            return (
              <button
                key={i}
                type="button"
                className={styles.tile}
                data-state={st}
                disabled={over || s.found[i] || mode === 'watch'}
                onClick={() => onClick(i)}
                data-testid={`qz-tile-${i}`}
              >
                {shown(i)}
              </button>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <div className={styles.play} data-testid="qz-play">
      {message}
      <div className={styles.header}>
        <h2>{pickText(q.title, s.lang)}</h2>
        <div className={styles.stats}>
          <span data-testid="qz-score">
            {foundCount(q, s)}/{total(q)}
          </span>
          <span className={styles.clock} data-low={remaining < 10_000} data-testid="qz-clock">
            {mode === 'practice'
              ? locale === 'es'
                ? 'Práctica sin reloj'
                : 'Untimed practice'
              : formatClock(remaining)}
          </span>
          {!over && mode !== 'watch' && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => apply(giveUp(s))}
              data-testid="qz-giveup"
            >
              <Flag size={16} /> {t('play.giveUp')}
            </button>
          )}
        </div>
      </div>
      <p className="muted">
        {mode === 'practice'
          ? locale === 'es'
            ? 'Completa las respuestas pendientes.'
            : 'Complete the remaining answers.'
          : pickText(q.description, s.lang)}
      </p>
      {(mode === 'practice' || mode === 'friend') && (
        <p className="muted">
          {locale === 'es'
            ? 'Sin guardar ni cambiar tus récords.'
            : 'This round won’t change your save or best scores.'}
        </p>
      )}
      {over && (
        <div className={styles.result} data-testid="qz-result" data-status={s.status}>
          <strong>
            {s.status === 'won'
              ? t('end.won')
              : s.status === 'timeout'
                ? t('end.timeout')
                : t('end.gaveUp')}
          </strong>{' '}
          {mode === 'practice'
            ? foundCount(q, s) + '/' + total(q)
            : t('end.summary', {
                found: foundCount(q, s),
                total: total(q),
                pct: percent(q, s),
                time: formatClock(s.elapsedMs),
                wrong: s.wrong,
              })}
          {(mode === 'play' || mode === 'friend') && (
            <ShareResult
              locale={locale}
              gameId={def.gameId}
              title={t('title') + ' · ' + pickText(q.title, s.lang)}
              heading={foundCount(q, s) + ' / ' + total(q)}
              lines={[s.lang.toUpperCase() + ' · ' + formatClock(s.elapsedMs)]}
              url={gameLink(def.gameId, {
                challenge: q.id,
                order: String(s.seed),
                language: s.lang,
              })}
            />
          )}
          <div className={shared.menuActions}>
            {mode !== 'watch' && s.status !== 'won' && (
              <button
                type="button"
                className="btn"
                data-testid="qz-practice"
                onClick={() => {
                  // Keep all distractors but remove answers already learned, even on a second retry.
                  const missed = { ...q, items: q.items.filter((_, i) => !s.found[i]) };
                  begin(missed, 'practice', newAttempt(missed, s.lang, s.seed));
                }}
              >
                {locale === 'es' ? 'Practicar pendientes' : 'Practice missed answers'} ·{' '}
                {total(q) - foundCount(q, s)}
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                begin(
                  q,
                  mode,
                  mode === 'friend'
                    ? newAttempt(q, s.lang, s.seed)
                    : mode === 'practice'
                      ? newAttempt(q, s.lang, randomSeed() >>> 0)
                      : undefined,
                )
              }
              data-testid="qz-again"
            >
              <Play size={16} /> {t('end.again')}
            </button>
            <button type="button" className="btn" onClick={toMenu} data-testid="qz-menu-btn">
              {t('end.menu')}
            </button>
          </div>
        </div>
      )}
      {body}
      {!over && (
        <div className={shared.controls}>
          <button type="button" className="btn" onClick={toMenu} data-testid="qz-menu-btn">
            {t('end.menu')}
          </button>
        </div>
      )}
    </div>
  );
}
