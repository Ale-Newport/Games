import { expect, test } from 'vitest';
import { bank, describeQuestion } from '../questions';

// Small worked examples independent of both packs' scoring multipliers.
// [measurement, expected result, English unit, Spanish unit]
const examples: Record<string, [number, number, string, string]> = {
  '-1:air-passengers': [1000, 8, 'tonnes', 'toneladas'],
  '0:body-diameter': [1000, 1, 'cm', 'cm'],
  '-1:body-diameter': [900, Math.PI, 'hours', 'horas'],
  '-1:bridge-length': [3, 4, 'steps', 'pasos'],
  '-1:building-height': [30, 10, 'seconds', 'segundos'],
  '-1:city-pop': [100, 150, 'L', 'L'],
  '-1:country-area': [100, 1, 'cm²', 'cm²'],
  '-1:country-pop': [2880, 1, 'days', 'días'],
  '-1:gdp': [525600, 1, 'US$', 'USD'],
  '-1:island-area': [1, 400, 'trees', 'árboles'],
  '-1:lake-area': [1, 1000, 'm³', 'm³'],
  '-1:mountain-elev': [17, 100, 'steps', 'escalones'],
  '-1:river-length': [48, 1, 'days', 'días'],
  '-1:ship-length': [100, 4, 'lengths', 'largos'],
  '2:star-diameter': [2000, 1, 'pixels', 'píxeles'],
  '1:star-diameter': [180000, Math.PI, 'hours', 'horas'],
  '-1:star-diameter': [300000, 1, 'seconds', 'segundos'],
  '-1:tourists': [730, 3, 'rooms', 'habitaciones'],
  '-2:air-passengers': [80, 1, 'trips', 'viajes'],
  '-2:body-diameter': [100, 3.14, 'stations', 'estaciones'],
  '-2:bridge-length': [100, 10, 'L', 'L'],
  '-2:building-height': [100, 12, 'kWh', 'kWh'],
  '-2:city-pop': [5000, 12, 'tonnes', 'toneladas'],
  '-3:city-pop': [1000, 6, 'trips', 'trayectos'],
  '-2:country-area': [1000, 8, 'GB', 'GB'],
  '-2:country-pop': [100, 18, 'trees', 'árboles'],
  '-2:gdp': [125000, 1, 'books', 'libros'],
  '-2:island-area': [10, 3, 'minutes', 'minutos'],
  '-2:lake-area': [8, 3, 'L', 'L'],
  '-2:mountain-elev': [160, 1, 'MJ', 'MJ'],
  '-2:river-length': [10, 120, 'trees', 'árboles'],
  '-2:ship-length': [100, 1200, 'kg', 'kg'],
  '-2:star-diameter': [1250000, 1, 'MB', 'MB'],
  '-3:star-diameter': [250000, 1, 'tiles', 'baldosas'],
  '-2:tourists': [25, 4, 'loads', 'cargas'],
};

test('both packs follow all 35 worked examples and label results in both languages', () => {
  const seen = new Set<string>();
  expect(bank).toHaveLength(10016);
  for (const q of bank) {
    const key = q.variant + ':' + q.kind;
    const [base, result, en, es] = examples[key]!;
    seen.add(key);
    expect(q.answer / q.base / (result / base), q.id).toBeCloseTo(1, 10);
    expect(describeQuestion(q, 'en').unit, q.id).toBe(en);
    expect(describeQuestion(q, 'es').unit, q.id).toBe(es);
  }
  expect(seen).toEqual(new Set(Object.keys(examples)));
  expect(seen.size).toBe(35);
});

// Published values, source URLs and precision are recorded in docs/FERMI_IMPLEMENTATION.md.
const references = [
  ['air-passengers:WB:ESP:air-passengers', 2023, 94101520.461, 3, 'IS.AIR.PSGR'],
  ['country-pop:WB:ESP:country-pop', 2025, 49359198, 3, 'SP.POP.TOTL'],
  ['gdp:WB:ESP:gdp', 2025, 1909685061758.43, 3, 'NY.GDP.MKTP.CD'],
  ['tourists:WB:ESP:tourists', 2020, 36410000, 3, 'ST.INT.ARVL'],
  ['city-pop:Q100', 2020, 675647, 4, 'Q100'],
  ['bridge-length:Q44440:bridge-length', 0, 2737, 4, 'Q44440'],
] as const;
test.each(references)(
  'both packs keep the reviewed baseline for %s',
  (id, year, value, precision, code) => {
    const url = code.startsWith('Q')
      ? 'https://www.wikidata.org/wiki/' + code
      : 'https://data.worldbank.org/indicator/' + code + '?locations=ESP';
    for (const prefix of ['', 'resources:']) {
      expect(bank.find((q) => q.id === prefix + id)).toMatchObject({
        year,
        base: Number(value.toPrecision(precision)),
        url,
      });
    }
  },
);
