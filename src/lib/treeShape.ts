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

// Orden de las áreas por rama: izquierda de abajo arriba, derecha de abajo arriba.
export const BRANCH_ORDER: { areaId: string; side: -1 | 1; level: number }[] = [
  { areaId: 'fisica', side: -1, level: 0 },
  { areaId: 'deportiva', side: -1, level: 1 },
  { areaId: 'personal', side: -1, level: 2 },
  { areaId: 'mental', side: -1, level: 3 },
  { areaId: 'espiritual', side: -1, level: 4 },
  { areaId: 'familiar', side: -1, level: 5 },
  { areaId: 'creativa', side: 1, level: 0 },
  { areaId: 'intelectual', side: 1, level: 1 },
  { areaId: 'social', side: 1, level: 2 },
  { areaId: 'oficios', side: 1, level: 3 },
  { areaId: 'economica', side: 1, level: 4 },
  { areaId: 'voluntariado', side: 1, level: 5 },
];

export const SHORT_LABELS: Record<string, string> = {
  fisica: 'Cuerpo',
  deportiva: 'Movimiento',
  personal: 'Personal',
  mental: 'Interior',
  espiritual: 'Sentido',
  familiar: 'Familia',
  creativa: 'Escritura',
  intelectual: 'Aprender',
  social: 'Personas',
  oficios: 'Trabajo',
  economica: 'Recursos',
  voluntariado: 'Servicio',
};

function buildBranch(areaId: string, side: -1 | 1, level: number, seed: number): BranchGeom {
  const r = rng(seed);
  const startY = 384 - level * 33;
  const start: Pt = { x: CX + side * 2, y: startY };
  // Ángulo desde la vertical al salir del tronco: abierto abajo, erguido arriba.
  const angle = 80 - level * 9 + (r() - 0.5) * 6;
  const length = 128 - level * 6 + (r() - 0.5) * 10;
  // Punto de control: sale hacia fuera y la punta se levanta (curva orgánica).
  const c: Pt = {
    x: start.x + side * Math.sin(rad(angle)) * length * 0.62,
    y: start.y - Math.cos(rad(angle)) * length * 0.42,
  };
  let tip: Pt = {
    x: start.x + side * Math.sin(rad(angle - 16)) * length,
    y: start.y - Math.cos(rad(angle - 16)) * length * 1.02,
  };
  tip = { x: Math.max(30, Math.min(VB_W - 30, tip.x)), y: tip.y };
  const q = (t: number): Pt => ({
    x: (1 - t) * (1 - t) * start.x + 2 * (1 - t) * t * c.x + t * t * tip.x,
    y: (1 - t) * (1 - t) * start.y + 2 * (1 - t) * t * c.y + t * t * tip.y,
  });
  const tangent = (t: number) => {
    const dx = 2 * (1 - t) * (c.x - start.x) + 2 * t * (tip.x - c.x);
    const dy = 2 * (1 - t) * (c.y - start.y) + 2 * t * (tip.y - c.y);
    return (Math.atan2(side * dx, -dy) * 180) / Math.PI; // grados desde la vertical, hacia fuera
  };
  const strokes: BranchGeom['strokes'] = [
    { d: `M${f(start.x)} ${f(start.y)} Q${f(c.x)} ${f(c.y)} ${f(tip.x)} ${f(tip.y)}`, w: 1.6 - level * 0.08 },
  ];
  const leaves: BranchGeom['leaves'] = [];

  const twigs = [
    { t: 0.42, dir: -1 },
    { t: 0.66, dir: 1 },
    { t: 0.84, dir: -1 },
  ];
  twigs.forEach((tw, i) => {
    const p = q(tw.t);
    const a = tangent(tw.t) + tw.dir * (38 + r() * 10);
    const tl = length * (0.36 - i * 0.06) * (0.9 + r() * 0.2);
    const end: Pt = { x: p.x + side * Math.sin(rad(a)) * tl, y: p.y - Math.cos(rad(a)) * tl };
    strokes.push({ d: curve(p, end, side * tw.dir * 4), w: 0.8 });
    // ramita terciaria corta en las dos primeras
    if (i < 2) {
      const m = along(p, end, 0.55);
      const a2 = a - tw.dir * 32;
      const e2: Pt = { x: m.x + side * Math.sin(rad(a2)) * tl * 0.5, y: m.y - Math.cos(rad(a2)) * tl * 0.5 };
      strokes.push({ d: curve(m, e2, 2), w: 0.6 });
      leaves.push({ x: e2.x, y: e2.y, r: 1.8, a: -a2 * side });
    }
    leaves.push({ x: end.x, y: end.y, r: 2.3, a: -a * side });
    const mid = along(p, end, 0.62);
    leaves.push({ x: mid.x, y: mid.y, r: 1.7, a: -a * side + 35 });
  });
  for (const t of [0.5, 0.74]) {
    const p = q(t);
    leaves.push({ x: p.x, y: p.y - 2, r: 1.8, a: side * 40 });
  }

  const label: Pt = { x: tip.x + side * 12, y: tip.y - 10 };
  const spine: Pt[] = [];
  for (let i = 0; i <= 10; i++) spine.push(q(i / 10));
  return { areaId, side, strokes, leaves, tip, label, spine };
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
  const branches = BRANCH_ORDER.map((b, i) => buildBranch(b.areaId, b.side, b.level, 100 + i * 17));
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
