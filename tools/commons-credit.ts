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
