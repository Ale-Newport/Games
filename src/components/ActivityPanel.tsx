import { useState } from 'react';
import { activity, optIn } from '../app/activity';
import { useLocale } from '../app/platform';

export function ActivityPanel() {
  const es = useLocale() === 'es';
  const [report, setReport] = useState(activity);
  const [failed, setFailed] = useState(false);
  const days = Object.values(report ?? {});
  const results = days.reduce((n, d) => n + (d.totals?.result ?? 0), 0);
  const copies = days.reduce((n, d) => n + (d.totals?.copy ?? 0), 0);
  const shares = days.reduce((n, d) => n + (d.totals?.nativeShare ?? 0), 0);
  return (
    <details className="panel" style={{ padding: 16, marginBottom: 24 }}>
      <summary style={{ cursor: 'pointer' }}>
        {es ? 'Actividad local opcional' : 'Optional local activity'}
      </summary>
      <p>
        {es
          ? 'Cuenta aperturas, interacciones, resultados y acciones de compartir por juego en este navegador durante 28 días. Incluye todos los perfiles. No se envían datos. Desactiva para borrar.'
          : 'Count visits, game opens, interactions, results and sharing actions for 28 days on this browser across profiles. Nothing is sent. Turn off to erase.'}
      </p>
      <label>
        <input
          type="checkbox"
          checked={!!report}
          onChange={(e) => {
            setFailed(!optIn(e.target.checked));
            setReport(activity());
          }}
        />
        {es ? ' Activar recuentos' : ' Enable counters'}
      </label>
      {failed && <p role="alert">{es ? 'Almacenamiento bloqueado' : 'Storage unavailable'}</p>}
      {report && (
        <>
          <p>
            {es ? 'Días activos' : 'Active days'} {days.length} · {es ? 'Resultados' : 'Results'}{' '}
            {results} · {es ? 'Copias' : 'Copies'} {copies} · {es ? 'Compartidos' : 'Native shares'}{' '}
            {shares}
          </p>
          <button
            className="btn"
            onClick={() => {
              const url = URL.createObjectURL(
                new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
              );
              const a = document.createElement('a');
              a.href = url;
              a.download = 'arcade-activity.json';
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 30000);
            }}
          >
            {es ? 'Guardar informe' : 'Save report'}
          </button>
        </>
      )}
    </details>
  );
}
