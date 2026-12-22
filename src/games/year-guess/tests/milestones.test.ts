import { expect, it } from 'vitest';
import { disasterNames } from '../context';
import { DATA } from '../ai-adapter';
import { eventAt } from '../engine';
import { milestones } from '../milestones';
import { yearPairs } from '../comparisons';

const dates: Record<string, number> = {
  Q150995: 1648,
  Q21707860: 2015,
  Q838958: 1998,
  Q182814: 1959,
  Q186444: 1968,
  Q324: 1781,
  Q332: 1846,
  Q339: 1930,
  Q611: 2003,
  Q22133699: 2016,
  Q68: 1945,
  Q1420: 1884,
  Q11442: 1885,
  Q11035: 1876,
  Q5372: 1891,
  Q1734: 1895,
  Q466: 1989,
  Q6368: 1990,
  Q402: 2012,
  Q48584: 1799,
  Q40355642: 2017,
  Q1798567: 1985,
  Q211386: 1906,
  Q26689701: 2016,
  Q27575005: 2016,
  Q867691: 2006,
  Q1348976: 2006,
};

it('binds reviewed events to their original dates and keeps sources out of prompts', () => {
  expect(Object.keys(milestones)).toEqual(Object.keys(dates));
  for (const [id, year] of Object.entries(dates)) {
    const index = DATA.events.findIndex((r) => r[6] === id);
    const event = eventAt(DATA, index);
    const note = milestones[id]!;
    expect(event.year, id).toBe(year);
    expect(event.name).toEqual(note.name);
    expect(event.description).toEqual(note.clue);
    expect(new URL(note.url).protocol).toBe('https:');
    for (const lang of ['en', 'es'] as const) {
      expect(note.clue[lang].length).toBeGreaterThan(15);
      expect(note.name[lang] + ' ' + note.clue[lang]).not.toMatch(/\d|https?:|century|siglo/i);
    }
  }
});

it('clarifies the event on both sides of v1 treaty comparisons without redealing', () => {
  const found = new Set<string>();
  for (let seed = 1; seed <= 20; seed++) {
    const pair = yearPairs(DATA, { seed, set: 7 }).find((p) => p.left.group === 'treaty')!;
    expect(pair.correct).toBe(pair.left.value < pair.right.value ? 0 : 1);
    for (const item of [pair.left, pair.right]) {
      const note = milestones[item.id];
      if (!note) continue;
      expect(item.name).toEqual(note.name);
      found.add(item.id);
    }
  }
  expect(found.size).toBeGreaterThan(0);
});

it('identifies each disaster in both languages without changing archived rows', () => {
  const events = DATA.events.map((_, i) => eventAt(DATA, i)).filter((e) => e.kind === 'disaster');
  expect(events).toHaveLength(183);
  for (const id of Object.keys(disasterNames))
    expect(
      events.some((e) => e.qid === id),
      id,
    ).toBe(true);
  for (const lang of ['en', 'es'] as const) {
    const titles = events.map((e) => e.name[lang].trim().toLowerCase());
    expect(new Set(titles).size).toBe(events.length);
  }
  for (const { qid, name } of events) {
    expect(name.es, qid).not.toEqual(name.en);
    expect(name.es, qid).not.toMatch(/^Terremoto$|^Revuelta$|\bearthquake|Desasatre|Salamas|ñoño/i);
  }
});
