/**
 * The theatre: a programme (every scene of every act, with what has been cleared) and the stage — a
 * canvas driven by a fixed-step loop, keyboard and touch controls, hints, and a skip that is only
 * ever the player's own choice. Watch mode plays the routes found by the route finder.
 */
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bot,
  Check,
  Lightbulb,
  Lock,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Ticket,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLatest } from '../../core/game-engine/hooks';
import type { GameServices } from '../../core/game-engine/types';
import { createTranslator } from '../../core/i18n';
import { gameHidden, onGameVisibilityChange } from '../../core/input/game-visibility';
import { isTypingTarget } from '../../core/input/keyboard';
import { createFixedStepLoop } from '../../core/rendering/fixed-step-loop';
import shared from '../shared/sudoku/SudokuGame.module.css';
import { drawShow } from './draw';
import {
  ACT_SIZE,
  HZ,
  VIEW_H,
  VIEW_W,
  newShow,
  resetScene,
  sceneScore,
  skipScene,
  step,
  type Move,
  type Show,
} from './engine';
import { STRINGS } from './i18n';
import { prompterPolicy } from './players';
import {
  TICKET_COUNT,
  earned,
  isDone,
  isOpen,
  isProgress,
  newProgress,
  withCleared,
  withSkipped,
  type Progress,
} from './progress';
import { ACTS, SCENES } from './scenes';
import { SOUNDS } from './sounds';
import styles from './Theatre.module.css';

type Mode = 'menu' | 'play' | 'watch';
type Control = 'left' | 'right' | 'jump';

/** Breakages in one scene before the house offers to skip it. */
export const SKIP_AFTER = 8;

const KEYS: Record<string, Control> = {
  ArrowLeft: 'left',
  a: 'left',
  A: 'left',
  ArrowRight: 'right',
  d: 'right',
  D: 'right',
  ArrowUp: 'jump',
  w: 'jump',
  W: 'jump',
  ' ': 'jump',
};

const actOf = (scene: number) => Math.floor(scene / ACT_SIZE);
const inAct = (scene: number) => (scene % ACT_SIZE) + 1;

/** What the panel round the canvas shows. */
interface Board {
  scene: number;
  tries: number;
  seconds: number;
}
const boardOf = (s: Show): Board => ({
  scene: s.scene,
  tries: s.tries,
  seconds: Math.floor(s.tick / HZ),
});

export function Theatre({ services }: { services: GameServices }) {
  const { locale } = services;
  const lang = locale === 'es' ? 1 : 0;
  const t = useMemo(() => createTranslator(STRINGS, locale), [locale]);
  const servicesRef = useLatest(services);
  const slot = useMemo(
    () => services.saveSlot<Progress>({ schema: 1, validate: isProgress }),
    [services],
  );
  // A link may open a scene, or start watching.
  const [first] = useState<{ mode: Mode; show: Show | null }>(() => {
    const asked = Number(services.launchParams.scene) - 1;
    const scene = Number.isInteger(asked) && SCENES[asked] ? asked : null;
    const watch = services.launchParams.mode === 'watch';
    return watch || scene !== null
      ? { mode: watch ? 'watch' : 'play', show: newShow(scene ?? 0, SCENES.length - 1) }
      : { mode: 'menu', show: null };
  });
  const [mode, setMode] = useState<Mode>(first.mode);
  const [progress, setProgress] = useState<Progress>(newProgress);
  const [board, setBoard] = useState<Board>(() => boardOf(first.show ?? newShow()));
  const [paused, setPaused] = useState(false);
  const [hint, setHint] = useState(false);
  /** An act about to begin (its card is up), or the end of the show. */
  const [card, setCard] = useState<number | 'end' | null>(() => {
    const scene = first.show?.scene ?? 1;
    return first.mode === 'play' && scene % ACT_SIZE === 0 ? actOf(scene) : null;
  });
  const [run, setRun] = useState(0);
  const [said, setSaid] = useState('');

  const showRef = useRef<Show | null>(first.show);
  const heldRef = useRef(new Set<Control>());
  // Presses since the last tick, so a tap shorter than one still counts.
  const tappedRef = useRef(new Set<Control>());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const goRef = useRef<HTMLButtonElement | null>(null);
  const progressRef = useRef(progress);
  const stopRef = useLatest(paused || card !== null);
  const modeRef = useLatest(mode);

  const keep = (next: Progress) => {
    progressRef.current = next;
    setProgress(next);
    void slot.save(next);
  };
  const letGo = () => {
    heldRef.current.clear();
    tappedRef.current.clear();
  };

  const begin = (m: 'play' | 'watch', scene: number) => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const show = newShow(scene, SCENES.length - 1);
    showRef.current = show;
    letGo();
    setMode(m);
    setBoard(boardOf(show));
    setPaused(false);
    setHint(false);
    setCard(m === 'play' && scene % ACT_SIZE === 0 ? actOf(scene) : null);
    setRun((r) => r + 1);
  };

  useEffect(() => {
    let gone = false;
    void slot.load().then((d) => {
      if (gone || !d) return;
      progressRef.current = d;
      setProgress(d);
    });
    return () => {
      gone = true;
    };
  }, [slot]);

  useEffect(() => {
    if (card !== null || paused) {
      letGo();
      goRef.current?.focus();
    }
  }, [card, paused]);

  /** Notes what a tick changed: breakages, a cleared scene, the end. */
  const follow = (prev: Show, next: Show) => {
    const svc = servicesRef.current;
    for (const e of next.events) {
      const sound = SOUNDS[e];
      if (sound) svc.playSound(sound);
    }
    const played = modeRef.current === 'play';
    if (played && next.deaths > prev.deaths)
      progressRef.current = { ...progressRef.current, breaks: progressRef.current.breaks + 1 };
    if (next.cleared === prev.cleared) return;
    const { scene, tries, tick, ticket } = prev;
    setSaid(t('cleared', { name: SCENES[scene]!.name[lang] }));
    setHint(false);
    if (played) {
      const saved = withCleared(progressRef.current, scene, { breaks: tries, ticks: tick, ticket });
      keep({ ...saved, at: next.scene });
      svc.recordResult({
        outcome: 'complete',
        score: sceneScore(tries, tick, ticket),
        timeMs: Math.round((tick / HZ) * 1000),
        mode: `act-${actOf(scene) + 1}`,
      });
      for (const id of earned(saved, scene, tries)) svc.unlockAchievement(id);
      if (!next.over && actOf(next.scene) !== actOf(scene)) setCard(actOf(next.scene));
    }
    if (next.over) setCard('end');
  };
  const followRef = useLatest(follow);

  // The fixed-step loop of the current run.
  useEffect(() => {
    if (mode === 'menu') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    let last = '';
    const loop = createFixedStepLoop({
      hz: HZ,
      update: () => {
        const s = showRef.current;
        if (!s || s.over || stopRef.current) return;
        let move: Move;
        if (modeRef.current === 'watch') move = prompterPolicy(s);
        else {
          const on = (c: Control) => heldRef.current.has(c) || tappedRef.current.has(c);
          const side = on('left') === on('right') ? '' : on('left') ? 'left' : 'right';
          move = on('jump') ? (side ? `${side}-jump` : 'jump') : side || 'idle';
          tappedRef.current.clear();
        }
        const next = step(s, move);
        showRef.current = next;
        followRef.current(s, next);
      },
      render: () => {
        const s = showRef.current;
        if (!s) return;
        if (ctx && canvas) {
          // Sharp on any screen: the bitmap follows the size it is shown at.
          const shown = canvas.clientWidth * (window.devicePixelRatio || 1);
          const scale = Math.max(1, Math.min(3, Math.ceil((shown / VIEW_W) * 2) / 2));
          const width = Math.round(VIEW_W * scale);
          if (canvas.width !== width) {
            canvas.width = width;
            canvas.height = Math.round(VIEW_H * scale);
          }
          ctx.setTransform(scale, 0, 0, scale, 0, 0);
          drawShow(ctx, s, { reducedMotion: servicesRef.current.reducedMotion });
        }
        const b = boardOf(s);
        const key = `${b.scene}/${b.tries}/${b.seconds}`;
        if (key !== last) {
          last = key;
          setBoard(b);
        }
      },
    });
    const sync = () => {
      if (gameHidden()) {
        loop.stop();
        letGo();
        if (modeRef.current === 'play') setPaused(true);
      } else loop.start();
    };
    const off = onGameVisibilityChange(sync);
    const blur = () => {
      letGo();
      if (modeRef.current === 'play') setPaused(true);
    };
    window.addEventListener('blur', blur);
    sync();
    return () => {
      off();
      window.removeEventListener('blur', blur);
      loop.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, run]);

  const retry = () => {
    if (!showRef.current || showRef.current.over) return;
    showRef.current = resetScene(showRef.current);
    letGo();
    setPaused(false);
  };

  useEffect(() => {
    if (mode === 'menu') return;
    const onButton = (e: KeyboardEvent) =>
      e.target instanceof Element && e.target.closest('button,a,summary') !== null;
    const down = (e: KeyboardEvent) => {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        isTypingTarget(e.target) ||
        document.querySelector('dialog[open]')
      )
        return;
      if (e.key === ' ' && onButton(e)) return;
      const c = KEYS[e.key];
      if (c && !stopRef.current && modeRef.current === 'play') {
        if (!e.repeat) tappedRef.current.add(c);
        heldRef.current.add(c);
        e.preventDefault();
        return;
      }
      if (e.repeat || card !== null) return;
      const k = e.key.toLowerCase();
      if (k === 'p' || k === 'escape') setPaused((p) => !p);
      else if (k === 'r') retry();
      else if (k === 'h' && modeRef.current === 'play') setHint((h) => !h);
      else return;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      const c = KEYS[e.key];
      if (!c) return;
      heldRef.current.delete(c);
      if (!onButton(e)) e.preventDefault();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, card]);

  const toMenu = () => {
    const s = showRef.current;
    if (mode === 'play' && s) keep({ ...progressRef.current, at: s.scene });
    showRef.current = null;
    setMode('menu');
    setCard(null);
  };
  const skip = () => {
    const s = showRef.current;
    if (!s || s.scene >= s.last) return;
    const next = skipScene(s);
    showRef.current = next;
    keep({ ...withSkipped(progressRef.current, s.scene), at: next.scene });
    setHint(false);
    setBoard(boardOf(next));
    if (actOf(next.scene) !== actOf(s.scene)) setCard(actOf(next.scene));
  };

  const cleared = Object.keys(progress.done).length;
  const totals = {
    n: cleared,
    m: SCENES.length,
    t: progress.tickets.length,
    k: TICKET_COUNT,
    b: progress.breaks,
  };

  if (mode === 'menu') {
    const started = cleared > 0 || progress.skipped.length > 0 || progress.at > 0;
    return (
      <div className={styles.menu} data-testid="td-menu">
        <div className={`${shared.menuCard} ${styles.programme}`}>
          <h2 className={shared.menuTitle}>{t('title')}</h2>
          <p className="muted">{t('subtitle')}</p>
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => begin('play', started ? progress.at : 0)}
              data-testid="td-start"
            >
              <Play size={16} />{' '}
              {started
                ? t('continue', { a: actOf(progress.at) + 1, s: inAct(progress.at) })
                : t('play')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => begin('watch', 0)}
              data-testid="td-watch"
            >
              <Bot size={16} /> {t('watch')}
            </button>
          </div>
          <p className={shared.hintText} data-testid="td-totals">
            {t('totals', totals)}
          </p>
          <div className={styles.acts}>
            {ACTS.map((act, a) => (
              <section key={a} className={styles.act} aria-label={t('act', { a: a + 1 })}>
                <h3>
                  <span>{t('act', { a: a + 1 })}</span> {act.name[lang]}
                </h3>
                <div className={styles.scenes}>
                  {act.scenes.map((scene, i) => {
                    const index = a * ACT_SIZE + i;
                    const open = isOpen(progress, index);
                    const done = isDone(progress, index);
                    const skipped = progress.skipped.includes(index);
                    const found = progress.tickets.includes(index);
                    const label = t(
                      done
                        ? 'scene.done'
                        : skipped
                          ? 'scene.skipped'
                          : open
                            ? 'scene.open'
                            : 'scene.locked',
                      {
                        a: a + 1,
                        s: i + 1,
                        name: scene.name[lang],
                        n: progress.done[index]?.breaks ?? 0,
                      },
                    );
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={!open}
                        className={`${styles.scene} ${done ? styles.done : ''} ${skipped ? styles.skipped : ''}`}
                        aria-label={found ? `${label}, ${t('scene.ticket')}` : label}
                        title={open ? scene.name[lang] : undefined}
                        onClick={() => begin('play', index)}
                        data-testid={`td-scene-${index + 1}`}
                      >
                        {open ? i + 1 : <Lock size={12} />}
                        {done && <Check size={10} className={styles.tick} />}
                        {found && <Ticket size={10} className={styles.found} />}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const scene = SCENES[board.scene]!;
  const press = (c: Control, on: boolean) => {
    if (on && !stopRef.current) {
      heldRef.current.add(c);
      tappedRef.current.add(c);
    } else heldRef.current.delete(c);
  };
  const pad = (c: Control, Icon: typeof ArrowLeft) => (
    <button
      type="button"
      className={`${styles.padBtn} ${c === 'jump' ? styles.jump : ''}`}
      aria-label={t(c)}
      onPointerDown={(e) => {
        e.preventDefault();
        press(c, true);
      }}
      onPointerUp={() => press(c, false)}
      onPointerLeave={() => press(c, false)}
      onPointerCancel={() => press(c, false)}
      onContextMenu={(e) => e.preventDefault()}
      data-testid={`td-pad-${c}`}
    >
      <Icon size={26} />
    </button>
  );

  return (
    <div className={shared.play} data-testid="td-table">
      <div className={styles.sign}>
        <span data-testid="td-place">
          {t('place', { a: actOf(board.scene) + 1, s: inAct(board.scene) })}
        </span>
        <strong data-testid="td-name">{scene.name[lang]}</strong>
      </div>
      <div className={styles.hud} data-testid="td-hud">
        <span>
          {t('hud.scene')} <strong data-testid="td-hud-scene">{board.scene + 1}/108</strong>
        </span>
        <span>
          {t('hud.breaks')} <strong data-testid="td-hud-breaks">{board.tries}</strong>
        </span>
        <span>
          {t('hud.time')} <strong>{board.seconds}</strong>
        </span>
        <span>
          {t('hud.tickets')} <strong>{`${progress.tickets.length}/${TICKET_COUNT}`}</strong>
        </span>
      </div>
      <div className={styles.stage}>
        <canvas
          ref={canvasRef}
          width={VIEW_W}
          height={VIEW_H}
          className={styles.canvas}
          role="img"
          aria-label={t('canvas', { name: scene.name[lang] })}
          data-testid="td-canvas"
        />
        {card !== null && card !== 'end' && (
          <div className={styles.overlay} data-testid="td-act-card">
            <p className={styles.kicker}>{t('act.next', { a: card + 1 })}</p>
            <p className={styles.big}>{ACTS[card]!.name[lang]}</p>
            <p>{ACTS[card]!.about[lang]}</p>
            <button
              ref={goRef}
              type="button"
              className="btn btn-primary"
              onClick={() => setCard(null)}
              data-testid="td-act-go"
            >
              <Play size={16} /> {t('act.go')}
            </button>
          </div>
        )}
        {card === 'end' && (
          <div className={styles.overlay} data-testid="td-end">
            <p className={styles.big}>{t('end.title')}</p>
            <p>{mode === 'watch' ? t('end.watch') : t('end.text', totals)}</p>
            <button ref={goRef} type="button" className="btn btn-primary" onClick={toMenu}>
              {t('menu')}
            </button>
          </div>
        )}
        {paused && card === null && (
          <div className={styles.overlay} data-testid="td-paused">
            <p className={styles.big}>{t('paused')}</p>
            <button
              ref={goRef}
              type="button"
              className="btn btn-primary"
              onClick={() => setPaused(false)}
              data-testid="td-resume"
            >
              <Play size={16} /> {t('resume')}
            </button>
          </div>
        )}
      </div>
      <p className="visually-hidden" role="status">
        {said}
      </p>
      {hint && (
        <p className={styles.hint} role="status" data-testid="td-hint-text">
          <Lightbulb size={14} /> {scene.hint[lang]}
        </p>
      )}
      {mode === 'watch' && <p className={shared.hintText}>{t('watching')}</p>}
      {mode === 'play' && (
        <div className={styles.pad}>
          <div>
            {pad('left', ArrowLeft)}
            {pad('right', ArrowRight)}
          </div>
          {pad('jump', ArrowUp)}
        </div>
      )}
      <div className={shared.controls}>
        {mode === 'play' && (
          <button
            type="button"
            className="btn"
            aria-pressed={hint}
            onClick={() => setHint((h) => !h)}
            data-testid="td-hint"
          >
            <Lightbulb size={16} /> {t('hint')}
          </button>
        )}
        <button
          type="button"
          className="btn"
          disabled={card !== null}
          onClick={() => setPaused((p) => !p)}
          data-testid="td-pause"
        >
          {paused ? <Play size={16} /> : <Pause size={16} />} {paused ? t('resume') : t('pause')}
        </button>
        <button type="button" className="btn" onClick={retry} data-testid="td-retry">
          <RotateCcw size={16} /> {t('retry')}
        </button>
        <button type="button" className="btn" onClick={toMenu} data-testid="td-to-menu">
          {t('menu')}
        </button>
        {mode === 'play' && board.tries >= SKIP_AFTER && board.scene < SCENES.length - 1 && (
          <button type="button" className="btn" onClick={skip} data-testid="td-skip">
            <SkipForward size={16} /> {t('skip')}
          </button>
        )}
      </div>
      {mode === 'play' && (
        <p
          className={`${shared.hintText} ${styles.note} ${board.tries >= SKIP_AFTER ? '' : styles.keys}`}
        >
          {board.tries >= SKIP_AFTER ? t('skip.note') : t('keys')}
        </p>
      )}
    </div>
  );
}
