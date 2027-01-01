import { BRANCH_TO_MAP, MAP_AREAS, SHORT_LABELS, mapAreaOf } from './mapAreas';
export { SHORT_LABELS, BRANCH_TO_MAP, MAP_AREAS, mapAreaOf };
// Geometría determinista del árbol vivo. Se genera por código, siempre igual.

export const VB_W = 360;
export const VB_H = 600;

export type Pt = { x: number; y: number };

export type BranchGeom = {
  areaId: string;
  side: -1 | 1;
  /** Trazo principal y ramitas secundarias, con su grosor relativo. */
  strokes: { d: string; w: number }[];
  leaves: { x: number; y: number; r: number; a: number }[];
  tip: Pt;
  /** Puntos de la rama principal, del tronco a la punta (para las zonas de toque). */
  spine: Pt[];
  /** Punto de la etiqueta y lado. */
  label: Pt;
};

export type TreeGeom = {
  trunk: string[];
  roots: { d: string; w: number; depth: number }[];
  rootDust: { x: number; y: number; r: number }[];
  branches: BranchGeom[];
  base: Pt;
  heart: Pt;
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Curva cuadrática suave de a a b, arqueada hacia un lado. */
function curve(a: Pt, b: Pt, bend: number): string {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return `M${f(a.x)} ${f(a.y)} Q${f(cx)} ${f(cy)} ${f(b.x)} ${f(b.y)}`;
}

function along(a: Pt, b: Pt, t: number): Pt {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

const CX = 180;
const TRUNK_TOP = 196;
const TRUNK_BASE = 404;

// Tres áreas del Mapa a cada lado del núcleo, en disposición simétrica.
// De arriba abajo: izquierda Física, Social, Espiritual; derecha Mental, Intelectual, Financiera.
const TREE_LAYOUT: { mapId: string; side: -1 | 1; tier: number }[] = [
  { mapId: 'espiritual', side: -1, tier: 0 },
  { mapId: 'social', side: -1, tier: 1 },
  { mapId: 'fisica', side: -1, tier: 2 },
  { mapId: 'financiera', side: 1, tier: 0 },
  { mapId: 'intelectual', side: 1, tier: 1 },
  { mapId: 'mental', side: 1, tier: 2 },
];

// level par e impar pertenecen a la misma pareja; el par es la rama inferior.
export const BRANCH_ORDER: { areaId: string; side: -1 | 1; level: number }[] = TREE_LAYOUT.flatMap((l) => {
  const area = MAP_AREAS.find((a) => a.id === l.mapId)!;
  return [
    { areaId: area.branches[1], side: l.side, level: l.tier * 2 },
    { areaId: area.branches[0], side: l.side, level: l.tier * 2 + 1 },
  ];
});

// Coordenadas en distancia al centro. Las dos ramas de una pareja comparten el inicio hasta fork.
const TIERS = [
  { start: 390, fork: [44, 370], lower: [80, 357], upper: [80, 323], labelX: 92 },
  { start: 326, fork: [40, 281], lower: [80, 261], upper: [80, 227], labelX: 92 },
  { start: 252, fork: [25, 185], lower: [80, 160], upper: [63, 125], labelX: 92 },
] as const;

export type GroupLabel = { mapId: string; name: string; side: -1 | 1; x: number; y: number };

export const GROUP_LABELS: GroupLabel[] = TREE_LAYOUT.map((l) => {
  const t = TIERS[l.tier];
  return {
    mapId: l.mapId,
    name: MAP_AREAS.find((a) => a.id === l.mapId)!.name,
    side: l.side,
    x: 180 + l.side * t.labelX,
    y: t.upper[1] - 28,
  };
});

function quad(a: Pt, c: Pt, b: Pt, t: number): Pt {
  return {
    x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
    y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
  };
}

function buildBranch(areaId: string, side: -1 | 1, level: number, seed: number): BranchGeom {
  const r = rng(seed);
  const tier = Math.floor(level / 2);
  const upper = level % 2 === 1;
  const t = TIERS[tier];
  const start: Pt = { x: CX + side * 2, y: t.start };
  const fork: Pt = { x: CX + side * t.fork[0], y: t.fork[1] };
  const stemControl: Pt = {
    x: CX + side * t.fork[0] * 0.42,
    y: t.start - (t.start - t.fork[1]) * 0.12,
  };
  const end = upper ? t.upper : t.lower;
  const tip: Pt = { x: CX + side * end[0], y: end[1] };
  // La pareja se abre desde el mismo punto: una rama hacia fuera y otra hacia arriba.
  const c: Pt = upper
    ? { x: fork.x + (tip.x - fork.x) * 0.18, y: tip.y + (fork.y - tip.y) * 0.30 }
    : { x: fork.x + (tip.x - fork.x) * 0.55, y: fork.y + (tip.y - fork.y) * 0.35 };

  const q = (u: number): Pt => quad(fork, c, tip, u);
  const tangent = (u: number) => {
    const dx = 2 * (1 - u) * (c.x - fork.x) + 2 * u * (tip.x - c.x);
    const dy = 2 * (1 - u) * (c.y - fork.y) + 2 * u * (tip.y - c.y);
    return (Math.atan2(side * dx, -dy) * 180) / Math.PI;
  };
  const strokes: BranchGeom['strokes'] = [
    {
      d: `M${f(start.x)} ${f(start.y)} Q${f(stemControl.x)} ${f(stemControl.y)} ${f(fork.x)} ${f(fork.y)} Q${f(c.x)} ${f(c.y)} ${f(tip.x)} ${f(tip.y)}`,
      w: 1.65 - level * 0.08,
    },
  ];
  const leaves: BranchGeom['leaves'] = [];
  const length = 76;

  const twigs = [
    { t: 0.18, dir: upper ? -1 : 1 },
    { t: 0.58, dir: upper ? -1 : 1 },
    { t: 0.82, dir: upper ? 1 : -1 },
  ];
  twigs.forEach((tw, i) => {
    const p = q(tw.t);
    const a = tangent(tw.t) + tw.dir * (32 + r() * 10);
    const tl = length * (0.30 - i * 0.04) * (0.9 + r() * 0.2);
    const endTwig: Pt = { x: p.x + side * Math.sin(rad(a)) * tl, y: p.y - Math.cos(rad(a)) * tl };
    strokes.push({ d: curve(p, endTwig, side * tw.dir * 3), w: 0.8 });
    if (i < 2) {
      const m = along(p, endTwig, 0.55);
      const a2 = a - tw.dir * 32;
      const e2: Pt = { x: m.x + side * Math.sin(rad(a2)) * tl * 0.5, y: m.y - Math.cos(rad(a2)) * tl * 0.5 };
      strokes.push({ d: curve(m, e2, 2), w: 0.6 });
      leaves.push({ x: e2.x, y: e2.y, r: 1.8, a: -a2 * side });
    }
    leaves.push({ x: endTwig.x, y: endTwig.y, r: 2.3, a: -a * side });
    const mid = along(p, endTwig, 0.62);
    leaves.push({ x: mid.x, y: mid.y, r: 1.7, a: -a * side + 35 });
  });
  // Una ramita en el tramo común para dar continuidad orgánica.
  if (upper) {
    const p = quad(start, stemControl, fork, 0.65);
    const a = tier === 2 ? 12 : tier === 1 ? 25 : 115;
    const e: Pt = { x: p.x + side * Math.sin(rad(a)) * 22, y: p.y - Math.cos(rad(a)) * 22 };
    strokes.push({ d: curve(p, e, side * 3), w: 0.7 });
    leaves.push({ x: e.x, y: e.y, r: 1.9, a: -a * side });
  }
  for (const u of [0.4, 0.9]) {
    const p = q(u);
    leaves.push({ x: p.x, y: p.y - 2, r: 1.8, a: side * 40 });
  }

  const label: Pt = { x: CX + side * t.labelX, y: tip.y - 6 };
  const spine: Pt[] = [
    start,
    quad(start, stemControl, fork, 0.5),
    fork,
    ...Array.from({ length: 8 }, (_, i) => q((i + 1) / 8)),
  ];
  return { areaId, side, tip, label, spine, strokes, leaves };
}

function buildRoots(growth: number) {
  const roots: TreeGeom['roots'] = [];
  const dust: TreeGeom['rootDust'] = [];
  const r = rng(7);
  const scale = 0.78 + 0.22 * growth;
  const base: Pt = { x: CX, y: TRUNK_BASE };

  const grow = (p: Pt, angle: number, len: number, depth: number, w: number) => {
    const end: Pt = { x: p.x + Math.sin(rad(angle)) * len, y: p.y + Math.cos(rad(angle)) * len };
    if (end.y > VB_H - 8) return;
    roots.push({ d: curve(p, end, (r() - 0.5) * 8), w, depth });
    if (depth >= 3) {
      dust.push({ x: end.x, y: end.y + 3, r: 0.9 + r() * 0.7 });
      dust.push({ x: end.x + (r() - 0.5) * 8, y: end.y + 7 + r() * 4, r: 0.6 + r() * 0.5 });
      return;
    }
    const spread = 16 + r() * 12;
    grow(end, angle - spread, len * (0.7 + r() * 0.08), depth + 1, w * 0.7);
    grow(end, angle + spread * 0.8, len * (0.68 + r() * 0.1), depth + 1, w * 0.7);
    if (depth === 0) grow(end, angle + (r() - 0.5) * 8, len * 0.72, depth + 1, w * 0.7);
  };

  const mains = [-62, -38, -16, 0, 17, 39, 63];
  for (const a of mains) grow(base, a + (r() - 0.5) * 4, 46 * scale, 0, 1.4);
  return { roots, dust };
}

let cache: { key: number; geom: TreeGeom } | null = null;

export function buildTree(growth: number): TreeGeom {
  const key = Math.round(growth * 20);
  if (cache && cache.key === key) return cache.geom;
  // Misma semilla a izquierda y derecha: el árbol queda simétrico.
  const branches = BRANCH_ORDER.map((b) => buildBranch(b.areaId, b.side, b.level, 100 + b.level * 17));
  const { roots, dust } = buildRoots(key / 20);
  const geom: TreeGeom = {
    trunk: [
      `M${CX - 5} ${TRUNK_BASE} C${CX - 4} ${TRUNK_BASE - 60} ${CX - 3} ${TRUNK_TOP + 60} ${CX - 2} ${TRUNK_TOP}`,
      `M${CX + 5} ${TRUNK_BASE} C${CX + 4} ${TRUNK_BASE - 60} ${CX + 3} ${TRUNK_TOP + 60} ${CX + 2} ${TRUNK_TOP}`,
      `M${CX} ${TRUNK_BASE - 4} C${CX + 1} ${TRUNK_BASE - 70} ${CX - 1} ${TRUNK_TOP + 70} ${CX} ${TRUNK_TOP + 6}`,
    ],
    roots,
    rootDust: dust,
    branches,
    base: { x: CX, y: TRUNK_BASE },
    heart: { x: CX, y: 318 },
  };
  cache = { key, geom };
  return geom;
}
