export function MapRetry({ retry }: { retry: () => void }) {
  const es = document.documentElement.lang === 'es';
  return (
    <div role="alert">
      <p>{es ? 'No se pudo cargar el mapa.' : 'The map could not load.'}</p>
      <button type="button" className="btn" onClick={retry} data-testid="map-retry">
        {es ? 'Reintentar' : 'Try again'}
      </button>
    </div>
  );
}
