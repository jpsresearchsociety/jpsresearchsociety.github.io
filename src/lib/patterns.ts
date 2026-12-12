// Draws the pictures the site makes by itself: the one beside an article that
// has no figure, and the network in the home page hero. Each subject has its own
// kind of drawing, and each article gets its own version of it. The same article
// always gets the same drawing. Colors come from src/styles/theme.css.
import { rosette } from './rosette';

type Random = () => number;
interface Point {
  x: number;
  y: number;
}

export const WIDTH = 320;
export const HEIGHT = 240;

/** Random numbers that are always the same for the same text. */
export function randomFrom(text: string): Random {
  let state = 2166136261;
  for (const letter of text) state = Math.imul(state ^ letter.charCodeAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (value: number) => +value.toFixed(1);
const between = (random: Random, low: number, high: number) => low + random() * (high - low);
const path = (d: string, width = 1, extra = '') => `<path d="${d}" stroke-width="${width}"${extra}/>`;
const line = (points: Point[], close = false) =>
  `M${points.map(({ x, y }) => `${n(x)} ${n(y)}`).join('L')}${close ? 'Z' : ''}`;
const circle = ({ x, y }: Point, r: number, solid = false) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"${solid ? ' fill="#fff" stroke="none"' : ''}/>`;
/** Dots drawn as one path, which keeps the file small. */
const dots = (points: Point[], size: number) =>
  points.length ? path(points.map(({ x, y }) => `M${n(x)} ${n(y)}h0`).join(''), size, ' stroke-linecap="round"') : '';

/** Points spread out evenly but not in a grid, joined to their nearest neighbors. */
export function network(random: Random, width: number, height: number, count: number, chance = (_: Point) => 1) {
  const points: Point[] = [];
  while (points.length < count) {
    let best: Point = { x: 0, y: 0 };
    let bestGap = -1;
    for (let i = 0; i < 12; i++) {
      const point = { x: random() * width, y: random() * height };
      const gap = Math.min(1e6, ...points.map((other) => Math.hypot(other.x - point.x, other.y - point.y)));
      if (gap * chance(point) > bestGap) [best, bestGap] = [point, gap * chance(point)];
    }
    points.push(best);
  }
  const links = new Set<string>();
  points.forEach((point, index) => {
    points
      .map((other, i) => ({ i, gap: Math.hypot(other.x - point.x, other.y - point.y) }))
      .sort((a, b) => a.gap - b.gap)
      .slice(1, 4)
      .forEach(({ i }) => links.add([index, i].sort((a, b) => a - b).join(' ')));
  });
  return { points, links: [...links].map((link) => link.split(' ').map((i) => points[+i])) };
}

const motifs: Record<string, (random: Random) => string> = {
  // Seeds in a sunflower.
  biology(random) {
    const center = { x: between(random, 90, 230), y: between(random, 80, 160) };
    const gap = between(random, 5.6, 7);
    const sizes: Point[][] = [[], [], [], []];
    for (let i = 1; i < 1500; i++) {
      const r = gap * Math.sqrt(i);
      const angle = i * 2.39996;
      const point = { x: center.x + r * Math.cos(angle), y: center.y + r * Math.sin(angle) };
      if (point.x < -5 || point.x > WIDTH + 5 || point.y < -5 || point.y > HEIGHT + 5) continue;
      sizes[Math.min(3, Math.floor(r / 40))].push(point);
    }
    return sizes.map((points, i) => dots(points, 1.5 + i * 0.95)).join('');
  },

  // Rings of atoms.
  chemistry(random) {
    const size = 31;
    const turn = between(random, 0, 60);
    let bonds = '';
    let atoms = '';
    for (let row = -5; row <= 5; row++) {
      for (let column = -5; column <= 5; column++) {
        if (random() < 0.24) continue;
        const center = { x: size * Math.sqrt(3) * (column + (row & 1) / 2), y: size * 1.5 * row };
        const corner = (i: number, r: number) => ({
          x: center.x + r * Math.sin((i * Math.PI) / 3),
          y: center.y + r * Math.cos((i * Math.PI) / 3),
        });
        bonds += line([0, 1, 2, 3, 4, 5].map((i) => corner(i, size)), true);
        if (random() < 0.45) for (const i of [0, 2, 4]) bonds += line([corner(i, size * 0.78), corner(i + 1, size * 0.78)]);
        if (random() < 0.4) atoms += circle(corner(Math.floor(random() * 6), size), 4.5, true);
      }
    }
    return `<g transform="translate(160 120) rotate(${n(turn)})">${path(bonds, 1.3)}${atoms}</g>`;
  },

  // Waves from two places, crossing.
  physics(random) {
    const sources = [
      { x: between(random, 40, 130), y: between(random, 60, 180) },
      { x: between(random, 190, 290), y: between(random, 60, 180) },
    ];
    const step = between(random, 11, 14);
    return sources
      .map((source) => Array.from({ length: 26 }, (_, i) => circle(source, 4 + i * step)).join('') + circle(source, 3, true))
      .join('');
  },

  'computer-science'(random) {
    const { points, links } = network(random, WIDTH + 40, HEIGHT + 40, 44);
    const body = path(links.map((link) => line(link)).join(''), 1) + points.map((p) => circle(p, between(random, 1.8, 5), true)).join('');
    return `<g transform="translate(-20 -20)">${body}</g>`;
  },

  // Straight lines that make a curve, like the cables of a bridge.
  engineering(random) {
    const bend = between(random, 0.7, 1.15);
    const count = Math.round(between(random, 18, 32));
    const fan = (flipX: boolean, flipY: boolean) =>
      Array.from({ length: count + 1 }, (_, i) => {
        const t = i / count;
        const x = (v: number) => (flipX ? WIDTH - v : v);
        const y = (v: number) => (flipY ? HEIGHT - v : v);
        return line([{ x: x(0), y: y(t * HEIGHT) }, { x: x((1 - t) * WIDTH * bend), y: y(0) }]);
      }).join('');
    const flip = random() < 0.5;
    return path(fan(flip, false) + fan(!flip, true), 0.9);
  },

  mathematics(random) {
    const rings = rosette(1 + Math.floor(random() * 9), 1 + Math.floor(random() * 9));
    const center = `translate(${n(between(random, 110, 210))} ${n(between(random, 90, 150))}) scale(1.75)`;
    const drawn = rings.flatMap((ring, index) => [
      `<path id="r${index}" d="${ring.path}"/>`,
      ...Array.from(
        { length: ring.copies - 1 },
        (_, i) => `<use href="#r${index}" transform="rotate(${((i + 1) * ring.step).toFixed(2)})"/>`,
      ),
    ]);
    return `<g transform="${center}" stroke-width="0.4">${drawn.join('')}</g>`;
  },

  // Branching nerve cells.
  'neuroscience-and-psychology'(random) {
    const widths: Record<string, string> = {};
    const grow = (from: Point, angle: number, length: number, level: number) => {
      const to = { x: from.x + Math.cos(angle) * length, y: from.y + Math.sin(angle) * length };
      const bend = angle + between(random, -0.5, 0.5);
      const middle = { x: from.x + Math.cos(bend) * length * 0.55, y: from.y + Math.sin(bend) * length * 0.55 };
      widths[level] = `${widths[level] ?? ''}M${n(from.x)} ${n(from.y)}Q${n(middle.x)} ${n(middle.y)} ${n(to.x)} ${n(to.y)}`;
      if (level < 5) {
        grow(to, angle - between(random, 0.2, 0.65), length * between(random, 0.66, 0.84), level + 1);
        grow(to, angle + between(random, 0.2, 0.65), length * between(random, 0.66, 0.84), level + 1);
      }
    };
    const cells = [
      { x: between(random, 70, 120), y: between(random, 70, 170) },
      { x: between(random, 220, 265), y: between(random, 70, 170) },
    ];
    for (const cell of cells) for (let i = 0, a = random() * 6; i < 5; i++) grow(cell, a + i * 1.257, between(random, 26, 38), 0);
    return Object.entries(widths).map(([level, d]) => path(d, [3.4, 2.4, 1.7, 1.2, 0.9, 0.7][+level], ' stroke-linecap="round"')).join('') +
      cells.map((cell) => circle(cell, 8, true)).join('');
  },

  // Heartbeat traces, one above the other.
  'medicine-and-health'(random) {
    const shift = between(random, 70, 140);
    return Array.from({ length: 13 }, (_, row) => {
      const base = 14 + row * 18;
      const beat = shift + Math.sin(row * between(random, 0.4, 0.55)) * 34;
      const tall = between(random, 22, 46);
      const points = [-120, 0, 120].flatMap((offset) => {
        const x = beat + offset + (offset > 0 ? 12 : 0);
        return [[-26, 0], [-19, -5], [-12, 0], [-6, 4], [0, -tall], [6, tall * 0.36], [11, 0], [24, -8], [36, 0]].map(([dx, dy]) => ({ x: x + dx, y: base + dy }));
      });
      return path(line([{ x: -10, y: base }, ...points, { x: 330, y: base }]), 1.1, ' stroke-linejoin="round"');
    }).join('');
  },

  // A map with height lines.
  'environmental-science'(random) {
    const hill = (center: Point, levels: number, step: number) => {
      const waves = [2, 3, 5].map((k) => ({ k, size: between(random, 0.05, 0.2) / Math.sqrt(k - 1), start: random() * 6 }));
      return Array.from({ length: levels }, (_, level) => {
        const radius = 7 + level * step;
        const points = Array.from({ length: 64 }, (_, i) => {
          const angle = (i / 64) * Math.PI * 2;
          const bump = waves.reduce((sum, { k, size, start }) => sum + size * Math.sin(k * angle + start + level * 0.05), 1);
          return { x: center.x + radius * bump * 1.2 * Math.cos(angle), y: center.y + radius * bump * Math.sin(angle) };
        });
        return path(line(points, true), level % 4 === 0 ? 1.9 : 0.9, ' stroke-linejoin="round"');
      }).join('');
    };
    return hill({ x: between(random, 80, 240), y: between(random, 70, 170) }, 24, 10.5);
  },

  // A crowd: many dots, some groups larger than others.
  'social-sciences'(random) {
    const groups = [0, 1, 2].map(() => ({ x: random() * WIDTH, y: random() * HEIGHT, reach: between(random, 45, 85) }));
    const sizes: Point[][] = Array.from({ length: 7 }, () => []);
    for (let row = 0; row < 13; row++) {
      for (let column = 0; column < 17; column++) {
        const point = { x: column * 20 + (row % 2) * 10 - 4, y: row * 19 + 6 };
        const pull = groups.reduce((sum, g) => sum + Math.exp(-((Math.hypot(point.x - g.x, point.y - g.y) / g.reach) ** 2)), 0);
        sizes[Math.min(6, Math.round(pull * 5 + random() * 0.8))].push(point);
      }
    }
    return sizes.map((points, i) => dots(points, 2.4 + i * 2.1)).join('');
  },
};

/** A picture for an article, in white lines on a clear background. */
export function articlePattern(subjectSlug: string, articleId: string) {
  const draw = motifs[subjectSlug] ?? motifs.mathematics;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" ` +
    `fill="none" stroke="#fff" opacity="0.72">${draw(randomFrom(articleId))}</svg>`
  );
}
