import type { Translator } from '../../../core/i18n';

export interface Credit {
  file: string;
  page: string;
  artist: string;
  license: string;
  licenseUrl: string;
  attribution?: string;
}

/** All media are local thumbnails. Link the original and the supplied licence separately. */
export function PhotoCredit({
  credit,
  t,
  es,
  prefix,
}: {
  credit: Credit;
  t: Translator;
  es: boolean;
  prefix: 'ae' | 'pc';
}) {
  const { artist, license, licenseUrl, page, attribution } = credit;
  return (
    <>
      <a href={page} target="_blank" rel="noreferrer" data-testid={prefix + '-credit'}>
        {t('reveal.photo', { artist, license })}
      </a>
      {licenseUrl && (
        <>
          {' '}
          ·{' '}
          <a
            href={licenseUrl.replace(/^http:/, 'https:')}
            target="_blank"
            rel="noreferrer"
            data-testid={prefix + '-license'}
          >
            {es ? 'Licencia' : 'License'}
          </a>
        </>
      )}
      {attribution && (
        <span data-testid={prefix + '-attribution'}>
          <br />
          {credit.file === 'VVVVVV - The Tomb of Mad Carew.png' ? (
            <a href="http://thelettervsixtim.es/" target="_blank" rel="noreferrer">
              Terry Cavanagh - http://thelettervsixtim.es/
            </a>
          ) : (
            attribution
          )}
        </span>
      )}
    </>
  );
}
