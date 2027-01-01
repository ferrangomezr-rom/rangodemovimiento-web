function points(cx: number, cy: number, radius: number, scale = 1) {
  return Array.from({ length: 6 }, (_, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
    return `${cx + Math.cos(angle) * radius * scale},${cy + Math.sin(angle) * radius * scale}`;
  }).join(" ");
}

export function MapSheet() {
  const rings = [0.35, 0.62, 1];
  const values = [0.8, 0.55, 0.38, 0.66, 0.46, 0.72];
  const poly = values
    .map((value, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
      const radius = 78 * value;
      return `${120 + Math.cos(angle) * radius},${92 + Math.sin(angle) * radius}`;
    })
    .join(" ");
  return (
    <div className="object-art sheet" aria-hidden="true">
      <svg viewBox="0 0 240 168">
        {rings.map((scale) => (
          <polygon
            key={scale}
            points={points(120, 92, 78, scale)}
            fill="none"
            stroke="var(--ink)"
            strokeOpacity={scale === 1 ? 0.85 : 0.28}
            strokeWidth="1.2"
          />
        ))}
        {Array.from({ length: 6 }, (_, index) => {
          const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
          return (
            <line
              key={index}
              x1="120"
              y1="92"
              x2={120 + Math.cos(angle) * 78}
              y2={92 + Math.sin(angle) * 78}
              stroke="var(--ink)"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
          );
        })}
        <polygon points={poly} fill="var(--olive)" fillOpacity="0.35" stroke="var(--olive)" strokeWidth="1.6" />
        <circle cx="120" cy="92" r="2.5" fill="var(--terracotta)" />
      </svg>
      <div className="sheet-foot">
        <strong>Mapa ROM</strong>
        <span>Seis dimensiones</span>
      </div>
    </div>
  );
}

export function DiaryBook() {
  return (
    <div className="object-art book" aria-hidden="true">
      <div className="book-spine" />
      <div className="book-cover">
        <span className="book-kicker">Copia 1</span>
        <strong>Diario de Movimientos</strong>
        <span className="book-rule">Página a página.</span>
      </div>
    </div>
  );
}
