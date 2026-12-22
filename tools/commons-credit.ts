// Commons provides presentation HTML. Retain the names and credit strings,
// excluding template styles and the photographer's contact instructions.
export const plain = (html = '') =>
  html
    .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
export const creator = (html = '') => {
  const name = plain(html);
  if (name.startsWith('This Photo was taken by Timothy A. Gonsalves.'))
    return 'Timothy A. Gonsalves';
  return name || 'Unknown author';
};

// The Commons metadata for the arena includes the public-domain tag of the
// building. The photographer's licence is separate. Apply only the reviewed
// combination so changes of author or terms surface in the audit.
export function reviewedCredit(
  file: string,
  reported: { artist: string; license: string; licenseUrl: string; attribution: string },
) {
  const { artist, license, attribution } = reported;
  if (
    file === 'Italy - Verona - Arena.jpg' &&
    artist === 'Arne Müseler' &&
    license === 'Public domain' &&
    !reported.licenseUrl &&
    !attribution
  ) {
    return {
      ...reported,
      license: 'CC BY-SA 3.0 de',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/de/deed.en',
      attribution: 'Arne Müseler / www.arne-mueseler.com',
    };
  }
  if (
    file === 'Nauru satellite.jpg' &&
    artist === 'ARM' &&
    license === 'Public domain' &&
    !attribution
  ) {
    return {
      ...reported,
      attribution:
        "Courtesy: U.S. Department of Energy's Atmospheric Radiation Measurement Program.",
    };
  }
  return reported;
}
