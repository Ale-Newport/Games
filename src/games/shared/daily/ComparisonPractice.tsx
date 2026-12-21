import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRightLeft, Check, X } from 'lucide-react';
import { gameLink } from '../../../app/router';
import { ShareResult } from '../../../components/ShareResult';
import { randomSeed } from '../../../core/game-engine/random';
import type { Locale } from '../../../core/i18n';
import shared from '../sudoku/SudokuGame.module.css';
import {
  comparisonCode,
  readComparison,
  SET_COUNT,
  type ComparisonCode,
  type Pair,
} from './comparisons';
import styles from './ComparisonPractice.module.css';

function fresh() {
  return { seed: randomSeed() >>> 0, set: 0 };
}
export function ComparisonStart({
  locale,
  raw,
  start,
}: {
  locale: Locale;
  raw?: string;
  start: (code: ComparisonCode) => void;
}) {
  const invite = readComparison(raw);
  const es = locale === 'es';
  return (
    <section className={styles.start}>
      {raw !== undefined && !invite && (
        <p role="status">
          {es
            ? 'Enlace de comparación no válido. Puedes jugar una serie nueva.'
            : 'Invalid comparison link. You can play a new set.'}
        </p>
      )}
      <button
        type="button"
        className={invite ? 'btn btn-primary' : 'btn'}
        onClick={() => start(invite ?? fresh())}
        data-testid="compare-start"
      >
        <ArrowRightLeft size={17} aria-hidden />
        {invite
          ? es
            ? 'Comparar los pares compartidos'
            : 'Play shared pairs'
          : es
            ? 'Comparar diez pares'
            : 'Compare ten pairs'}
      </button>
      <p className={shared.hintText}>
        {es
          ? 'Ocho series de práctica sin repetir. No afectan a tus partidas ni a tus récords.'
          : 'Eight practice sets without repeats. Your saves and records stay untouched.'}
      </p>
    </section>
  );
}

export function ComparisonPractice<D>({
  code,
  start,
  exit,
  locale,
  id,
  title,
  data,
  deal,
  question,
  format,
  gap,
  onAnswer,
}: {
  code: ComparisonCode;
  start: (c: ComparisonCode) => void;
  exit: () => void;
  locale: Locale;
  id: string;
  title: string;
  data: D;
  deal: (data: D, c: ComparisonCode) => Pair[];
  question: (group: string) => string;
  format: (n: number) => string;
  gap: (pair: Pair) => string;
  onAnswer: (correct: boolean) => void;
}) {
  const es = locale === 'es';
  const pairs = useMemo(() => deal(data, code), [data, code, deal]);
  const [round, setRound] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [round]);
  const score = picks.filter((p, i) => pairs[i]!.correct === p).length;
  const pair = pairs[round];
  const locked = picks.length > round;
  const label = (es ? 'Serie ' : 'Set ') + (code.set + 1) + (es ? ' de ' : ' of ') + SET_COUNT;
  const menu = (
    <button type="button" className="btn" onClick={exit} data-testid="compare-menu">
      {es ? 'Volver al menú' : 'Back to menu'}
    </button>
  );
  if (!pair) {
    const misses = pairs.filter((p, i) => p.correct !== picks[i]);
    return (
      <div className={shared.menu}>
        <div className={shared.menuCard}>
          <h2 className={shared.menuTitle} tabIndex={-1} ref={heading}>
            {label}
          </h2>
          <strong className={styles.total} data-testid="compare-total">
            {score} / {pairs.length}
          </strong>
          {misses.length > 0 ? (
            <details>
              <summary>
                {es ? 'Revisar errores' : 'Review mistakes'} ({misses.length})
              </summary>
              <ol className={styles.review}>
                {misses.map((p) => (
                  <li key={p.left.id}>
                    <strong>{question(p.left.group)}</strong>
                    {[p.left, p.right].map((item, i) => (
                      <div key={item.id}>
                        {i === p.correct ? '✓ ' : ''}
                        {item.name[locale]} · {format(item.value)}
                      </div>
                    ))}
                  </li>
                ))}
              </ol>
            </details>
          ) : (
            <p>{es ? '¡Diez aciertos!' : 'A perfect ten!'}</p>
          )}
          <ShareResult
            gameId={id}
            title={title + ' · ' + label}
            heading={score + ' / ' + pairs.length}
            lines={[picks.map((p, i) => (pairs[i]!.correct === p ? '🟩' : '⬛')).join('')]}
            locale={locale}
            url={gameLink(id, { compare: comparisonCode(code) })}
          />
          <div className={shared.menuActions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                start(code.set + 1 < SET_COUNT ? { ...code, set: code.set + 1 } : fresh())
              }
              data-testid="compare-again"
            >
              {code.set + 1 < SET_COUNT
                ? es
                  ? 'Siguiente serie'
                  : 'Next set'
                : es
                  ? 'Barajar nuevos pares'
                  : 'Shuffle new pairs'}
            </button>
            {menu}
          </div>
        </div>
      </div>
    );
  }
  const won = locked && picks[round] === pair.correct;
  return (
    <div className={shared.menu}>
      <div className={shared.menuCard} data-testid="compare-play">
        <div className={styles.bar}>
          <span>{label}</span>
          <span>
            {round + 1} / {pairs.length}
          </span>
          <span>
            {es ? 'Aciertos' : 'Score'} · {score}
          </span>
        </div>
        <progress
          className={styles.progress}
          max={pairs.length}
          value={picks.length}
          aria-label={es ? 'Respuestas' : 'Answered'}
        />
        <h2 className={shared.menuTitle} tabIndex={-1} ref={heading}>
          {question(pair.left.group)}
        </h2>
        {[pair.left, pair.right].map((item, i) => {
          const correct = i === pair.correct;
          return (
            <button
              type="button"
              className={styles.choice}
              key={item.id}
              data-testid={'compare-' + i}
              disabled={locked}
              data-result={locked ? (correct ? 'correct' : 'wrong') : undefined}
              onClick={() => {
                if (locked) return;
                setPicks([...picks, i]);
                onAnswer(correct);
              }}
            >
              <span>{i === 0 ? 'A' : 'B'}</span>
              <strong>{item.name[locale]}</strong>
              {locked && (
                <b>
                  {format(item.value)}
                  {correct ? <Check size={18} /> : <X size={18} />}
                </b>
              )}
            </button>
          );
        })}
        <div role="status" data-testid="compare-feedback">
          {locked && (
            <>
              <strong>
                {won
                  ? es
                    ? '¡Correcto!'
                    : 'Correct!'
                  : (es ? 'Respuesta correcta' : 'Correct answer') +
                    ' · ' +
                    (pair.correct === 0 ? 'A' : 'B')}
              </strong>
              <p>{gap(pair)}</p>
            </>
          )}
        </div>
        {locked && (
          <div className={shared.menuActions}>
            {[pair.left, pair.right].map((item, i) => (
              <a
                key={item.id}
                href={'https://www.wikidata.org/wiki/' + item.id}
                target="_blank"
                rel="noreferrer"
              >
                {es ? 'Fuente' : 'Source'} {i === 0 ? 'A' : 'B'}
              </a>
            ))}
          </div>
        )}
        <div className={shared.menuActions}>
          {locked && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setRound(round + 1)}
              data-testid="compare-next"
            >
              {round === pairs.length - 1
                ? es
                  ? 'Resultados'
                  : 'Results'
                : es
                  ? 'Siguiente par'
                  : 'Next pair'}
            </button>
          )}
          {menu}
        </div>
      </div>
    </div>
  );
}
