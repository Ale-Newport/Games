import { expect, test } from 'vitest';
import { bank } from '../questions';
import { compareMeasurement } from '../measurements';

const cases = [
  ['building-height:Q45178:building-height', 67, 67],
  ['building-height:Q12512:building-height', 136.6, 136.57],
  ['building-height:Q80813:building-height', 421, 421],
  ['building-height:Q80852:building-height', 492, 492],
  ['building-height:Q317034:building-height', 484, 484],
  ['building-height:Q82425:building-height', 26, 26],
  ['building-height:Q168400:building-height', 600, 600],

  ['building-height:Q29294:building-height', 442.1, 441.96],
  ['building-height:Q83063:building-height', 452, 451.9],
  ['building-height:Q18547:building-height', 632, 632],
  ['building-height:Q16318627:building-height', 300, 300],
  ['building-height:Q83101:building-height', 508, 508],
  ['body-diameter:Q308:body-diameter', 4879, 4879],
  ['building-height:Q12495:building-height', 828, 828],
  ['building-height:Q9188:building-height', 457.2, 443],
  ['building-height:Q11245:building-height', 541.3, 541.3],
  ['building-height:Q57965:building-height', 634, 634],
  ['building-height:Q183536:building-height', 332.6, 333],
  ['building-height:Q18536:building-height', 306, 309.6],
  ['building-height:Q151356:building-height', 368, 368],
  ['building-height:Q180901:building-height', 102, 102],
  ['building-height:Q5317:building-height', 184, 184.4],
  ['building-height:Q2027162:building-height', 192, 192],
  ['country-area:Q16', 9985000, 9984670],
  ['island-area:Q193896', 246, 246.5],
  ['lake-area:Q1066', 82350, 82100],
  ['lake-area:Q1169', 57750, 57800],
  ['lake-area:Q1383', 59600, 59600],
  ['lake-area:Q5492', 25740, 25700],
  ['mountain-elev:Q130018', 6190, 6190],
  ['river-length:Q1653', 2850, 2857],
  ['ship-length:Q191888:ship-length', 345, 345],
  ['star-diameter:Q12975:star-diameter', 2365000, null],
] as const;
test.each(cases)('keeps the original base and compares both models for %s', (id, base, value) => {
  for (const prefix of ['', 'resources:']) {
    const question = bank.find((q) => q.id === prefix + id)!;
    expect(question.base).toBe(base);
    const comparison = compareMeasurement(question)!;
    expect(comparison.value).toBe(value);
    expect(comparison.url).toMatch(/^https:\/\//);
    expect(comparison.es).not.toEqual(comparison.en);
    if (value === null || value === base) expect(comparison.alternative).toBeNull();
    else expect(comparison.alternative! / question.answer).toBeCloseTo(value / base, 10);
  }
});
test('does not attach a comparison to a neighbouring row', () => {
  expect(bank.filter(compareMeasurement)).toHaveLength(cases.length * 2);
});
