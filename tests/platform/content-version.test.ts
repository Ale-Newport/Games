import { expect, it } from 'vitest';
it('pins the source order used by v1 invitations and saves', async () => {
  const { readFile } = await import('node:fs/promises');
  const { createHash } = await import('node:crypto');
  const raw = await readFile(
    new URL('../../src/games/order-of-magnitude/questions.json', import.meta.url),
  );
  expect(createHash('sha256').update(raw).digest('hex')).toBe(
    '7e3a893f6b42d13a490356f9c7c0b0258887d6d33f2774f4b4451f704f0cc17b',
  );
});
