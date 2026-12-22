import { calendarGames } from '../../games/shared/daily/packs';
import { DatedGame } from '../../games/shared/daily/Archive';
import { familyOf } from '../../data/families';
import { ShareResult } from '../../components/ShareResult';
import { count } from '../activity';
import type { GameResult } from '../../core/profiles/profile-store';
import { Share2, ArrowLeft, BookOpen, Heart, Maximize, Volume2, VolumeX } from 'lucide-react';
import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Modal } from '../../components/Modal';
import { UI_SOUNDS } from '../../core/audio/audio-engine';
import type { GameManifest, GameModule, GameServices } from '../../core/game-engine/types';
import { pickText } from '../../core/i18n';
import { unwrap, wrap } from '../../core/persistence/versioned';
import { findGame } from '../../games/registry';
import {
  useLocale,
  usePlatform,
  useProfile,
  useReducedMotion,
  useSettings,
  useT,
} from '../platform';
import { gameLink, href } from '../router';
import styles from './GamePage.module.css';

export function GamePage({
  gameId,
  launchParams = {},
}: {
  gameId: string;
  launchParams?: Record<string, string>;
}) {
  const t = useT();
  const registration = findGame(gameId);
  if (!registration) {
    return (
      <div className="page">
        <h1 className="page-title">{t('game.notFound')}</h1>
        <a className="btn" href={href('/library')}>
          <ArrowLeft size={16} /> {t('game.back')}
        </a>
      </div>
    );
  }
  return (
    <LoadedGamePage
      key={gameId + JSON.stringify(launchParams)}
      manifest={registration.manifest}
      load={registration.load}
      launchParams={launchParams}
    />
  );
}

function LoadedGamePage({
  manifest,
  load,
  launchParams,
}: {
  manifest: GameManifest;
  load: () => Promise<GameModule>;
  launchParams: Record<string, string>;
}) {
  const t = useT();
  const locale = useLocale();
  const settings = useSettings();
  const reducedMotion = useReducedMotion();
  const profile = useProfile();
  const platform = usePlatform();
  const [module, setModule] = useState<GameModule | null>(null);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const [share, setShare] = useState<GameResult | null | undefined>(undefined);
  const [includeResult, setIncludeResult] = useState(false);
  const recentResult = useRef<GameResult | null>(null);
  const interacted = useRef(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const id = manifest.id;
  const title = pickText(manifest.title, locale);
  const es = locale === 'es';
  const shareLabel = es ? 'Compartir juego' : 'Share game';
  const outcomes = es
    ? {
        win: 'Victoria',
        loss: 'Derrota',
        draw: 'Empate',
        complete: 'Completado',
        fail: 'Sin completar',
      }
    : { win: 'Win', loss: 'Loss', draw: 'Draw', complete: 'Completed', fail: 'Unfinished' };
  const firstInput = () => {
    if (interacted.current) return;
    interacted.current = true;
    count('firstInput', id);
  };

  useEffect(() => {
    let cancelled = false;
    load().then(
      (m) => {
        if (!cancelled) {
          count('open', id);
          setModule(m);
        }
      },
      (error: Error) => {
        if (!cancelled) {
          count('error', id);
          setLoadError(error);
        }
      },
    );
    platform.profiles.recordOpened(id);
    return () => {
      cancelled = true;
    };
  }, [id, load, platform.profiles, attempt]);

  useEffect(() => {
    document.title = `${title} · ${t('brand.name')}`;
    return () => {
      document.title = t('brand.name');
    };
  }, [title, t]);

  const services = useMemo<GameServices>(() => {
    const { profiles, audio, toasts } = platform;
    return {
      locale,
      reducedMotion,
      colorblind: settings.colorblind,
      profileName: profiles.getProfile().name,
      launchParams,
      playSound: (sound) => audio.play(sound),
      recordResult: (result) => {
        recentResult.current = result;
        count('result', id);
        if (result.mode === 'daily') count('dailyResult', id);
        return profiles.recordResult(id, result, manifest.scoring?.lowerIsBetter ?? false);
      },
      getStats: () => profiles.getProfile().stats[id],
      unlockAchievement: (achievementId) => {
        const def = manifest.achievements.find((a) => a.id === achievementId);
        if (!def) throw new Error(`Unknown achievement ${achievementId} for ${id}`);
        if (profiles.unlockAchievement(id, achievementId)) {
          toasts.push({
            kind: 'achievement',
            title: t('achievement.unlocked'),
            body: pickText(def.title, locale),
          });
          audio.play(UI_SOUNDS.achievement);
        }
      },
      isAchievementUnlocked: (achievementId) =>
        Boolean(profiles.getProfile().achievements[id]?.[achievementId]),
      saveSlot: (spec) => ({
        load: async () => {
          const decoded = unwrap(spec, await profiles.readSave(id));
          if (!decoded.ok && decoded.reason !== 'missing')
            console.warn(`Discarding ${id} save: ${decoded.reason}`);
          return decoded.ok ? decoded.data : null;
        },
        save: (data) => profiles.writeSave(id, wrap(spec, data)),
        update: (change) => profiles.updateSave(id, spec, change),
        clear: () => profiles.clearSave(id),
      }),
    };
  }, [platform, locale, reducedMotion, settings.colorblind, id, manifest, t, launchParams]);

  const favorite = profile.favorites.includes(id);
  const Rules = module?.Rules;
  const Game = module?.Game;

  return (
    <div className={styles.page}>
      <div className={styles.bar}>
        <a href={href('/library')} className="btn btn-ghost" aria-label={t('game.back')}>
          <ArrowLeft size={18} />
          <span className={styles.hideSm}>{t('game.back')}</span>
        </a>
        <h1 className={styles.title}>
          <span className={styles.number}>#{String(manifest.number).padStart(3, '0')}</span> {title}
        </h1>
        <div className={styles.actions}>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-label={shareLabel}
            onClick={() => {
              setIncludeResult(false);
              setShare(recentResult.current);
            }}
          >
            <Share2 size={17} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-pressed={favorite}
            aria-label={favorite ? t('card.unfavorite') : t('card.favorite')}
            onClick={() => platform.profiles.toggleFavorite(id)}
          >
            <Heart
              size={18}
              fill={favorite ? 'currentColor' : 'none'}
              color={favorite ? '#ff5d8f' : 'currentColor'}
            />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            aria-label={settings.sound ? t('game.sound.on') : t('game.sound.off')}
            onClick={() => platform.settings.update({ sound: !settings.sound })}
          >
            {settings.sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          {manifest.fullscreen && (
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              aria-label={t('game.fullscreen')}
              onClick={() => void stageRef.current?.requestFullscreen?.()}
            >
              <Maximize size={18} />
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => setRulesOpen(true)}
            disabled={!Rules}
            aria-label={t('game.help')}
          >
            <BookOpen size={16} />
            <span className={styles.hideSm}>{t('game.help')}</span>
          </button>
        </div>
      </div>
      <div
        ref={stageRef}
        onPointerDownCapture={firstInput}
        onKeyDownCapture={firstInput}
        className={styles.stage}
        data-testid="game-stage"
      >
        {loadError ? (
          <div className={styles.status} role="alert">
            <p>{t('game.error')}</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setLoadError(null);
                setAttempt((n) => n + 1);
              }}
            >
              {t('game.reload')}
            </button>
          </div>
        ) : !Game ? (
          <div className={styles.status} aria-busy="true">
            <span className={styles.spinner} aria-hidden="true" />
            {t('game.loading')}
          </div>
        ) : (
          <GameErrorBoundary message={t('game.error')} retry={t('game.reload')}>
            {calendarGames.has(id) ? (
              <DatedGame id={id} Game={Game} services={services} />
            ) : (
              <Game services={services} />
            )}
          </GameErrorBoundary>
        )}
      </div>
      <Modal
        open={rulesOpen || share !== undefined}
        title={share !== undefined ? shareLabel : `${t('game.rules')} — ${title}`}
        onClose={() => {
          setRulesOpen(false);
          setShare(undefined);
        }}
        closeLabel={t('common.close')}
        size="lg"
      >
        {share !== undefined ? (
          <>
            {share ? (
              <label className={styles.resultOption}>
                <input
                  type="checkbox"
                  checked={includeResult}
                  onChange={(event) => setIncludeResult(event.currentTarget.checked)}
                />
                {es
                  ? 'Incluir el último resultado de esta sesión'
                  : 'Include the latest result from this session'}
              </label>
            ) : (
              <p>{pickText(manifest.tagline, locale)}</p>
            )}
            {import.meta.env.PROD && (
              <p>
                <a href={`./guide/${familyOf(id)?.id ?? id}/${es ? 'es/' : ''}`}>
                  {es ? 'Guía y juegos relacionados' : 'Guide and related games'}
                </a>
              </p>
            )}
            <ShareResult
              key={includeResult ? 'with-result' : 'game-only'}
              gameId={id}
              title={title}
              locale={locale}
              heading={share && includeResult ? outcomes[share.outcome] : 'Arcade AI Lab'}
              lines={
                share && includeResult
                  ? [
                      ...(share.score !== undefined
                        ? [
                            (manifest.scoring
                              ? pickText(manifest.scoring.label, locale)
                              : es
                                ? 'Puntos'
                                : 'Score') +
                              ' · ' +
                              share.score.toLocaleString(locale),
                          ]
                        : []),
                      ...(share.timeMs !== undefined
                        ? [(share.timeMs / 1000).toLocaleString(locale) + ' s']
                        : []),
                    ]
                  : []
              }
              url={gameLink(id)}
              gameLink
            />
          </>
        ) : (
          Rules && <Rules locale={locale} />
        )}
      </Modal>
    </div>
  );
}

class GameErrorBoundary extends Component<
  { children: ReactNode; message: string; retry: string },
  { error: Error | null; key: number }
> {
  override state = { error: null as Error | null, key: 0 };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Game crashed', error, info.componentStack);
  }

  override render() {
    if (this.state.error) {
      return (
        <div className={styles.status} role="alert">
          <p>{this.props.message}</p>
          <button
            type="button"
            className="btn"
            onClick={() => this.setState((s) => ({ error: null, key: s.key + 1 }))}
          >
            {this.props.retry}
          </button>
        </div>
      );
    }
    return (
      <div key={this.state.key} className={styles.gameRoot}>
        {this.props.children}
      </div>
    );
  }
}
