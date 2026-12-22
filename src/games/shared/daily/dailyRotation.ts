import { Rng } from '../../../core/game-engine/random';

// A fixed category order lets us look up one round without replaying earlier
// days. Shuffle the subjects separately inside each half of a category so
// the last subject of a cycle can't reappear at the start of the next one.
export function dailyRotation<D extends object>(
  groups: (data: D) => number[][],
  gap: number,
  seed: number,
) {
  const cache = new WeakMap<D, ReturnType<typeof prepare>>();
  function prepare(data: D) {
    const initial = new Rng(seed);
    const decks = groups(data)
      .filter((ids) => ids.length)
      .map((ids) => initial.shuffle(ids));
    const size = decks.reduce((sum, deck) => sum + deck.length, 0);
    const order: number[] = [];
    const used = decks.map(() => 0);
    for (let position = 0; position < size; position++) {
      // Prefer the category due to run out first at its share of the
      // schedule. Reserve enough space around both ends of the ring.
      let choice = -1;
      let earliest = Infinity;
      for (const [index, deck] of decks.entries()) {
        if (used[index] === deck.length) continue;
        if (order.slice(1 - gap).includes(index)) continue;
        if (order.slice(0, Math.max(0, position + gap - size)).includes(index)) continue;
        const priority = (used[index]! + 2) / deck.length;
        if (priority < earliest) {
          choice = index;
          earliest = priority;
        }
      }
      if (choice < 0) throw new Error('Insufficient category spacing for daily rotation');
      order.push(choice);
      used[choice]!++;
    }
    function cycle(n: number) {
      const rng = new Rng(seed ^ Math.imul(n + 1, 0x9e3779b9));
      const shuffled = decks.map((deck) => {
        const middle = Math.ceil(deck.length / 2);
        return [...rng.shuffle(deck.slice(0, middle)), ...rng.shuffle(deck.slice(middle))];
      });
      const offsets = decks.map(() => 0);
      return order.map((i) => shuffled[i]![offsets[i]!++]!);
    }
    return { size, cycle, last: -1, items: [] as number[] };
  }
  return (data: D, offset: number) => {
    let rotation = cache.get(data);
    if (!rotation) {
      rotation = prepare(data);
      cache.set(data, rotation);
    }
    const cycle = Math.floor(offset / rotation.size);
    if (cycle !== rotation.last) {
      rotation.last = cycle;
      rotation.items = rotation.cycle(cycle);
    }
    return rotation.items[offset % rotation.size]!;
  };
}
