import { buildTree, GROUP_LABELS, SHORT_LABELS, VB_H, VB_W } from "@/lib/treeShape";

/**
 * Árbol vivo de ROMA, llevado a la web como motivo visual.
 * Misma geometría que la app (src/lib/treeShape.ts). Decorativo: no representa
 * datos de nadie. Algunas ramas se encienden en dorado y respiran despacio.
 */
const GOLD = "232, 190, 116";
const GOLD_SOFT = "214, 170, 104";
const LIT = new Set(["familiar", "espiritual", "deportiva", "social", "creativa"]);
const SPROUT = new Set(["deportiva", "creativa"]);

export function LivingTreeMark({ className, decorative = false }: { className?: string; decorative?: boolean }) {
  const geom = buildTree(0.6);
  const rootTone = 0.35 + 0.4 * 0.6;

  return (
    <svg
      className={["living-tree", className].filter(Boolean).join(" ")}
      viewBox={decorative ? ("30 80 300 520") : ("-34 -8 428 608")}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      focusable={decorative ? false : undefined}
      aria-label={decorative ? undefined : "Árbol vivo de ROMA: el núcleo en el centro y doce ramas, dos por cada una de las seis áreas del Mapa."}
    >
      <defs>
        <radialGradient id="lt-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`rgba(${GOLD}, 0.22)`} />
          <stop offset="55%" stopColor={`rgba(${GOLD}, 0.06)`} />
          <stop offset="100%" stopColor={`rgba(${GOLD}, 0)`} />
        </radialGradient>
        <radialGradient id="lt-ground" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`rgba(${GOLD_SOFT}, 0.16)`} />
          <stop offset="100%" stopColor={`rgba(${GOLD_SOFT}, 0)`} />
        </radialGradient>
        <filter id="lt-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>

      <ellipse className="lt-ground" cx={geom.base.x} cy={geom.base.y + 70} rx={150} ry={90} fill="url(#lt-ground)" />

      <g className="lt-halo">
        <circle cx={geom.heart.x} cy={geom.heart.y} r={96} fill="url(#lt-halo)" />
        {[62, 46, 31].map((r, i) => (
          <circle
            key={r}
            cx={geom.heart.x}
            cy={geom.heart.y}
            r={r}
            fill="none"
            stroke={`rgba(${GOLD_SOFT}, ${0.16 + i * 0.08})`}
            strokeWidth={0.6}
          />
        ))}
      </g>

      <g className="lt-roots">
        {geom.roots.map((r, i) => (
          <path
            key={"r" + i}
            d={r.d}
            pathLength={1}
            stroke={`rgba(${GOLD_SOFT}, ${Math.max(0.08, rootTone - r.depth * 0.1).toFixed(3)})`}
            strokeWidth={r.w}
            strokeLinecap="round"
            fill="none"
            style={{ animationDelay: `${0.9 + r.depth * 0.35}s` }}
          />
        ))}
        {geom.rootDust.map((p, i) => (
          <circle key={"d" + i} cx={p.x} cy={p.y} r={p.r} fill={`rgba(${GOLD_SOFT}, ${(0.12 + rootTone * 0.35).toFixed(3)})`} />
        ))}
      </g>

      <g className="lt-trunk">
        {geom.trunk.map((d, i) => (
          <path
            key={"t" + i}
            d={d}
            pathLength={1}
            stroke={`rgba(226, 206, 170, ${i === 2 ? 0.35 : 0.7})`}
            strokeWidth={i === 2 ? 0.6 : 1.1}
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>

      {geom.branches.map((b, index) => {
        const lit = LIT.has(b.areaId);
        const sprout = SPROUT.has(b.areaId);
        const delay = 0.5 + index * 0.12;
        const stroke = lit ? `rgba(${GOLD}, 0.92)` : "rgba(170, 176, 186, 0.34)";
        return (
          <g
            key={b.areaId}
            className={lit ? "lt-branch is-lit" : "lt-branch"}
            style={{ ["--d" as string]: `${delay}s`, ["--p" as string]: `${(index % 5) * 1.3}s` }}
          >
            {lit ? (
              <g className="lt-branch-glow" filter="url(#lt-glow)">
                {b.strokes.map((s, i) => (
                  <path key={i} d={s.d} pathLength={1} stroke={`rgba(${GOLD}, 0.55)`} strokeWidth={s.w * 3.2} fill="none" strokeLinecap="round" />
                ))}
              </g>
            ) : null}
            {b.strokes.map((s, i) => (
              <path
                key={i}
                d={s.d}
                pathLength={1}
                stroke={stroke}
                strokeWidth={lit ? s.w * 1.15 : s.w}
                fill="none"
                strokeLinecap="round"
                style={{ animationDelay: `${delay + i * 0.08}s` }}
              />
            ))}
            {b.leaves.map((l, i) => (
              <ellipse
                key={"l" + i}
                cx={l.x}
                cy={l.y}
                rx={l.r * 1.5}
                ry={l.r * 0.75}
                transform={`rotate(${l.a} ${l.x} ${l.y})`}
                fill={lit ? `rgba(${GOLD}, 0.85)` : "rgba(170, 176, 186, 0.32)"}
                style={{ animationDelay: `${delay + 0.9}s` }}
              />
            ))}
            {sprout ? (
              <g className="lt-sprout" transform={`translate(${b.tip.x} ${b.tip.y - 4})`}>
                <circle r={13} fill={`rgba(${GOLD}, 0.1)`} />
                <circle r={7.5} fill={`rgba(${GOLD}, 0.2)`} />
                <path d="M0 4 C0 0 0 -3 0 -6" stroke="#f6dfa6" strokeWidth={0.9} fill="none" strokeLinecap="round" />
                <ellipse cx={-3.5} cy={-8} rx={4} ry={1.9} fill="#f3d79a" transform="rotate(-35 -3.5 -8)" />
                <ellipse cx={4} cy={-10} rx={4.2} ry={2} fill="#fbe9bd" transform="rotate(30 4 -10)" />
                <circle cx={b.side * 1.5} cy={-11.5} r={1.5} fill="#fff6dc" />
              </g>
            ) : null}
            {!decorative ? (
              <>
            <line
              x1={b.tip.x + b.side * 4}
              y1={b.tip.y - 2}
              x2={b.label.x + (b.side < 0 ? -2 : 2)}
              y2={b.label.y + 4}
              stroke={lit ? `rgba(${GOLD}, 0.5)` : "rgba(170,176,186,0.22)"}
              strokeWidth={0.6}
            />
            <text
              className="lt-label"
              x={b.label.x + b.side * 4}
              y={b.label.y + 2}
              textAnchor={b.side < 0 ? "end" : "start"}
              fill={lit ? "rgb(236, 206, 150)" : "rgba(176, 180, 188, 0.62)"}
            >
              {SHORT_LABELS[b.areaId] ?? b.areaId}
            </text>
              </>
            ) : null}
          </g>
        );
      })}
      {!decorative
        ? GROUP_LABELS.map((g) => (
            <text key={g.mapId} className="lt-group-label" x={g.x + g.side * 4} y={g.y + 2} textAnchor={g.side < 0 ? "end" : "start"} fill="rgba(214, 200, 174, 0.62)">
              {g.name.toUpperCase()}
            </text>
          ))
        : null}
    </svg>
  );
}
