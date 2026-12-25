/**
 * Finds a route through every scene of Trapdoor Theatre with the real rules, and writes them to
 * src/games/trapdoor-theatre/routes.ts (the computer player and the tests replay them).
 *
 *   npx tsx tools/solve-theatre.ts [--scenes 1,2,10-18] [--jobs 8] [--limit seconds] [--write]
 *
 * It is a breadth-first search over what a hand can do: one of six moves held for a tenth of a
 * second, everything that hurts drawn 2 px wider than it is. Scenes are shared among processes.
 */
import { fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import {
  ACTIONS,
  advance,
  cloneShow,
  newShow,
  type Move,
  type Show,
} from '../src/games/trapdoor-theatre/engine';
import { MACRO, MOVE_CODES, routeMove } from '../src/games/trapdoor-theatre/route-code';
import { rookiePolicy } from '../src/games/trapdoor-theatre/rookie';
import { SCENES } from '../src/games/trapdoor-theatre/scenes';

const NERVE = 2;
const LAYER = 2000;
const MAX_LAYERS = 150;
/** Layers searched after the first way in, to choose the most forgiving of several. */
const EXTRA_LAYERS = 4;
const CANDIDATES = 40;

interface Found {
  scene: number;
  plain: string | null;
  ticket: string | null;
  /** Share of 40 replays with every key change up to 2 ticks early or late that still ring. */
  slack: number;
  rookie: { deaths: number; cleared: boolean };
  ms: number;
}

function key(s: Show, beat: number, waits: boolean): number {
  let a = 2166136261;
  let b = 5381;
  const mix = (v: number) => {
    a = Math.imul(a ^ (v | 0), 16777619);
    b = (Math.imul(b, 33) + (v | 0)) | 0;
  };
  const h = s.hero;
  mix(Math.round(h.x / 5));
  mix(Math.round(h.y / 5));
  mix(Math.round(h.vx / 1.2));
  mix(Math.round(h.vy / 1.5));
  mix((h.ground ? 1 : 0) + (h.held ? 2 : 0) + (s.ticket ? 4 : 0) + (h.facing > 0 ? 8 : 0));
  mix(s.mods.g * 100 + (s.mods.mirror ? 10 : 0) + s.mods.jumps);
  for (const g of s.given) mix(g >= 0 ? 1 : 0);
  for (const p of s.pieces) {
    mix(p.on ? 1 : 0);
    if (p.osc || p.chase) continue;
    mix(Math.round(p.x / 8));
    mix(Math.round(p.y / 8));
  }
  if (waits) mix(Math.floor(h.still / 6));
  // Waiting is a move of its own where something keeps time.
  mix(Math.floor(s.tick / beat));
  return (a >>> 0) * 2097152 + ((b >>> 0) & 2097151);
}

export function solve(scene: number, wantTicket: boolean): [string, number] | null {
  const def = SCENES[scene]!;
  // How finely waiting counts: a lot where something keeps time, less where only a shadow does.
  const beats =
    Object.values(def.props ?? {}).some((p) => p.osc || p.blink) ||
    !!def.bell?.osc ||
    !!(def.mods?.tilt || def.mods?.gust || def.mods?.hop);
  const beat = beats ? 12 : def.mods?.echo || def.mods?.twin ? 30 : 60;
  const waits = !!def.cues?.some((c) => c.on.t === 'still');
  const start = newShow(scene, scene);
  start.intro = 0;
  let layer: Show[] = [start];
  let back: number[] = [0];
  const parents: Int32Array[] = [];
  const moves: Uint8Array[] = [];
  const seen = new Set<number>();
  const ways: string[] = [];
  let left = MAX_LAYERS;
  while (left-- > 0 && layer.length && ways.length < CANDIDATES) {
    const next: Show[] = [];
    const from: number[] = [];
    const by: number[] = [];
    for (let i = 0; i < layer.length; i++) {
      for (let m = 0; m < ACTIONS.length; m++) {
        const s = cloneShow(layer[i]!);
        for (let k = 0; k < MACRO && !s.dying && !s.clearing; k++) advance(s, ACTIONS[m]!, NERVE);
        if (s.dying) continue;
        if (s.clearing) {
          if (wantTicket && !s.ticket) continue;
          let code = MOVE_CODES[m]!;
          let at = back[i]!;
          for (let d = parents.length - 1; d >= 0; d--) {
            code = MOVE_CODES[moves[d]![at]!]! + code;
            at = parents[d]![at]!;
          }
          if (!ways.length) left = EXTRA_LAYERS;
          if (ways.length < CANDIDATES) ways.push(code);
          continue;
        }
        const id = key(s, beat, waits);
        if (seen.has(id)) continue;
        seen.add(id);
        next.push(s);
        from.push(back[i]!);
        by.push(m);
      }
    }
    // Too many to follow: half of the room goes to those furthest into the scene's cues, the rest
    // to an even spread of all of them (they come out in a stable order).
    let pick = next.map((_, i) => i);
    if (pick.length > LAYER) {
      const spread = (from: number[], n: number) =>
        from.length <= n
          ? from
          : Array.from({ length: n }, (_, i) => from[Math.floor((i * from.length) / n)]!);
      const cues = next.map((s) => s.given.filter((g) => g >= 0).length + (s.ticket ? 1 : 0));
      const most = Math.max(...cues.slice(0, 50_000));
      const ahead = pick.filter((i) => cues[i] === most);
      pick = [...new Set([...spread(ahead, LAYER / 2), ...spread(pick, LAYER / 2)])];
    }
    layer = pick.map((i) => next[i]!);
    parents.push(Int32Array.from(pick, (i) => from[i]!));
    moves.push(Uint8Array.from(pick, (i) => by[i]!));
    back = pick.map((_, i) => i);
  }
  let best: [string, number] | null = null;
  for (const way of ways) {
    const slack = slackOf(scene, way);
    if (!best || slack > best[1]) best = [way, slack];
  }
  return best;
}

/** Share of 40 replays that still ring the bell with every key change up to 2 ticks off. */
function slackOf(scene: number, route: string): number {
  let x = 12345 + scene;
  const draw = () => {
    x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff;
    return ((x >> 12) % 5) - 2;
  };
  let ok = 0;
  for (let n = 0; n < 40; n++) if (replay(scene, route, draw)) ok++;
  return ok / 40;
}

/** Whether a route still rings the bell when each key change comes up to 2 ticks early or late. */
function replay(scene: number, route: string, shift: (i: number) => number): boolean {
  const s = newShow(scene, scene);
  s.intro = 0;
  const offsets = [...route].map((_, i) => shift(i));
  for (let t = 0; t < route.length * MACRO + 60; t++) {
    let i = Math.floor(t / MACRO);
    if (i + 1 < route.length && t >= (i + 1) * MACRO + Math.min(0, offsets[i + 1]!)) i++;
    else if (i > 0 && i < route.length && t < i * MACRO + Math.max(0, offsets[i]!)) i--;
    advance(s, routeMove(route, i * MACRO));
    if (s.dying) return false;
    if (s.clearing) return true;
  }
  return false;
}

/** What one process does: a route (with or without the ticket), and the plain one's rookie. */
interface Task {
  scene: number;
  ticket: boolean;
}

interface Done {
  route: string | null;
  slack: number;
  rookie: Found['rookie'];
  ms: number;
}

function inspect({ scene, ticket }: Task): Done {
  const t0 = Date.now();
  const best = solve(scene, ticket);
  let s = newShow(scene, scene);
  for (let t = 0; !ticket && t < 60 * 25 && !s.over && !s.deaths; t++) {
    const move: Move = rookiePolicy(s);
    s = cloneShow(s);
    advance(s, move);
  }
  return {
    route: best?.[0] ?? null,
    slack: best?.[1] ?? 0,
    rookie: { deaths: s.deaths, cleared: s.cleared > 0 },
    ms: Date.now() - t0,
  };
}

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? undefined : process.argv[i + 1];
};

if (process.env.THEATRE_WORKER) {
  process.on('message', (task: Task) => process.send!(inspect(task)));
} else {
  const wanted = arg('--scenes')
    ? arg('--scenes')!
        .split(',')
        .flatMap((p) => {
          const [a, b = a] = p.split('-').map(Number);
          return Array.from({ length: b! - a! + 1 }, (_, i) => a! + i - 1);
        })
    : SCENES.map((_, i) => i);
  const jobs = Number(arg('--jobs') ?? Math.max(1, cpus().length - 2));
  // Results are kept by what they depend on, so only changed scenes are searched again.
  const rules = ['engine.ts', 'rookie.ts', 'route-code.ts']
    .map((f) => readFileSync(`src/games/trapdoor-theatre/${f}`, 'utf8'))
    .concat(readFileSync(import.meta.filename, 'utf8'))
    .join('');
  const cacheFile = '.cache/theatre-routes.json';
  mkdirSync('.cache', { recursive: true });
  const cache: Record<string, Done> = existsSync(cacheFile)
    ? JSON.parse(readFileSync(cacheFile, 'utf8'))
    : {};
  const stamp = ({ scene, ticket }: Task) => {
    const { name: _n, hint: _h, ...set } = SCENES[scene]!;
    return createHash('sha1')
      .update(rules)
      .update(JSON.stringify([ticket, set]))
      .digest('hex');
  };
  const limit = Number(arg('--limit') ?? 60) * 1000;
  const lost: Done = { route: null, slack: 0, rookie: { deaths: 0, cleared: false }, ms: limit };
  const got = new Map<string, Done>();
  const id = (task: Task) => `${task.scene}${task.ticket ? 't' : ''}`;
  const queue = wanted
    .flatMap((scene) =>
      [false, ...(SCENES[scene]!.ticket ? [true] : [])].map((ticket) => ({ scene, ticket })),
    )
    .filter((task) => {
      const hit = cache[stamp(task)];
      if (hit) got.set(id(task), hit);
      return !hit;
    });
  await Promise.all(
    Array.from({ length: jobs }, async () => {
      while (queue.length) {
        const task = queue.shift()!;
        const worker = fork(import.meta.filename, [], {
          env: { ...process.env, THEATRE_WORKER: '1' },
          execArgv: process.execArgv,
        });
        const done = await new Promise<Done | null>((resolve) => {
          const timer = setTimeout(() => resolve(null), limit);
          worker.once('message', (m) => {
            clearTimeout(timer);
            resolve(m as Done);
          });
          worker.send(task);
        });
        worker.kill();
        got.set(id(task), done ?? lost);
        if (!done) continue;
        cache[stamp(task)] = done;
        writeFileSync(cacheFile, JSON.stringify(cache));
      }
    }),
  );
  const found: Found[] = wanted.map((scene) => {
    const plain = got.get(`${scene}`)!;
    const ticket = got.get(`${scene}t`);
    return { ...plain, scene, plain: plain.route, ticket: ticket?.route ?? null };
  });
  found.sort((a, b) => a.scene - b.scene);
  for (const f of found) {
    const def = SCENES[f.scene]!;
    const flags = [
      f.plain ? '' : f.ms >= limit ? 'TIME-OUT' : 'NO ROUTE',
      def.ticket && !f.ticket ? 'NO TICKET' : '',
      f.rookie.cleared ? 'rookie clears it' : f.rookie.deaths ? '' : 'rookie stuck',
      f.plain && f.slack < 0.3 ? 'tight' : '',
    ].filter(Boolean);
    const seconds = f.plain ? ((f.plain.length * MACRO) / 60).toFixed(1) : '—';
    console.log(
      `${String(f.scene + 1).padStart(3)} ${def.name[0].padEnd(24)} ${seconds.padStart(5)}s slack ${f.slack.toFixed(2)} ${String(Math.round(f.ms / 100) / 10).padStart(5)}s ${flags.join(' · ')}`,
    );
  }
  const bad = found.filter((f) => !f.plain || (SCENES[f.scene]!.ticket && !f.ticket));
  console.log(`${found.length - bad.length}/${found.length} scenes solved`);
  if (process.argv.includes('--write')) {
    if (bad.length || found.length !== SCENES.length) throw new Error('Not every scene is solved');
    const lines = (pick: (f: Found) => string | null) =>
      found.map((f) => `  ${JSON.stringify(pick(f))},`.replaceAll('"', "'")).join('\n');
    writeFileSync(
      'src/games/trapdoor-theatre/routes.ts',
      `/**\n * One route to the bell for every scene, found by tools/solve-theatre.ts with the real rules (do\n * not edit; run it again after changing a scene). Each letter is a move held for a tenth of a second.\n */\nexport const ROUTES: readonly string[] = [\n${lines((f) => f.plain)}\n];\n\n/** Routes that also pick up the golden ticket (null where a scene has none). */\nexport const TICKET_ROUTES: readonly (string | null)[] = [\n${lines((f) => f.ticket).replaceAll("'null'", 'null')}\n];\n`,
    );
  }
}
