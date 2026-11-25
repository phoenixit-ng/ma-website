// Point sets the particle cloud morphs between. Each comes from the school emblem:
// the seal's rings, the cube, the star, and a sphere for the quiet moments.

export const SHAPES = ["rings", "cube", "star", "sphere"] as const;
export type Shape = (typeof SHAPES)[number];

/** Small seeded generator, so a shape is identical on every call and every device. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;

type Maker = (index: number, count: number, random: () => number) => [number, number, number];

const makers: Record<Shape, Maker> = {
  // Five rings, each tilted a little further than the last, like a gyroscope.
  rings: (index, _count, random) => {
    const ring = index % 5;
    const radius = 0.36 + ring * 0.16;
    const angle = random() * TAU;
    const tilt = ring * 0.62;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * Math.cos(tilt), Math.sin(angle) * radius * Math.sin(tilt)];
  },
  // Mostly edges, some faces, so the cube reads as a drawn object.
  cube: (_index, _count, random) => {
    const half = 0.58;
    const point: [number, number, number] = [
      (random() * 2 - 1) * half,
      (random() * 2 - 1) * half,
      (random() * 2 - 1) * half,
    ];
    const onEdge = random() < 0.7;
    const axis = Math.floor(random() * 3);
    for (let i = 0; i < 3; i++) {
      const pin = onEdge ? i !== axis : i === axis;
      if (pin) point[i] = random() < 0.5 ? -half : half;
    }
    return point;
  },
  // A five-point star outline in two layers.
  star: (index, _count, random) => {
    const segment = index % 10;
    const t = random();
    const a0 = segment * (TAU / 10) - Math.PI / 2;
    const a1 = a0 + TAU / 10;
    const r0 = segment % 2 ? 0.36 : 0.9;
    const r1 = segment % 2 ? 0.9 : 0.36;
    return [
      Math.cos(a0) * r0 * (1 - t) + Math.cos(a1) * r1 * t,
      Math.sin(a0) * r0 * (1 - t) + Math.sin(a1) * r1 * t,
      (index % 2 ? 0.22 : -0.22) + (random() * 2 - 1) * 0.03,
    ];
  },
  // Evenly spread points on a sphere (Fibonacci lattice).
  sphere: (index, count) => {
    const y = 1 - (index / Math.max(1, count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = index * 2.39996323;
    return [Math.cos(angle) * radius * 0.8, y * 0.8, Math.sin(angle) * radius * 0.8];
  },
};

const cache = new Map<string, Float32Array>();

/** `count` points as xyz triples, every coordinate within [-1, 1]. */
export function shapePoints(shape: Shape, count: number): Float32Array {
  const key = `${shape}:${count}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const random = mulberry32(SHAPES.indexOf(shape) * 7919 + 17);
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const [x, y, z] = makers[shape](i, count, random);
    points[i * 3] = x;
    points[i * 3 + 1] = y;
    points[i * 3 + 2] = z;
  }
  cache.set(key, points);
  return points;
}
