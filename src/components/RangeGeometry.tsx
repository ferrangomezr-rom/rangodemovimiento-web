"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  scores?: number[];
  labels?: string[];
  breathe?: boolean;
  followScroll?: boolean;
  title?: string;
};

const DEFAULT = [6.2, 4.8, 3.6, 6.4, 5.1, 7.2];

function point(index: number, distance: number, cx: number, cy: number) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
  return [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance] as const;
}

export function RangeGeometry({
  scores = DEFAULT,
  labels,
  breathe = false,
  followScroll = false,
  title,
}: Props) {
  const scoreKey = scores.join(",");
  const [shown, setShown] = useState(scores);
  const [turn, setTurn] = useState(0);
  const shownRef = useRef(scores);
  const scoresRef = useRef(scores);
  scoresRef.current = scores;

  useEffect(() => {
    const target = scoresRef.current;
    const from = shownRef.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 320);
      const eased = 1 - (1 - t) ** 3;
      const next = target.map((score, index) => (from[index] ?? score) + (score - (from[index] ?? score)) * eased);
      shownRef.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [scoreKey]);

  useEffect(() => {
    if (!followScroll) return;
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setTurn((window.scrollY / max) * 10);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [followScroll]);

  const cx = 220;
  const cy = 210;
  const radius = 118;
  const rings = [0.28, 0.52, 0.76, 1];
  const values = shown.length === 6 ? shown : DEFAULT;
  const shape = values
    .map((score, index) => point(index, (Math.min(10, Math.max(1, score)) / 10) * radius, cx, cy).join(","))
    .join(" ");

  return (
    <svg
      className={breathe ? "range-geo is-breathing" : "range-geo"}
      viewBox="0 0 440 420"
      role="img"
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g
        className="range-geo-turn"
        transform={followScroll ? `rotate(${turn} 220 210)` : undefined}
      >
        <g className="range-geo-breathe">
          {rings.map((scale) => (
            <polygon
              key={scale}
              points={Array.from({ length: 6 }, (_, index) => point(index, radius * scale, cx, cy).join(",")).join(" ")}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity={scale === 1 ? 0.34 : 0.12}
              strokeWidth={scale === 1 ? 1.2 : 0.8}
            />
          ))}
          {Array.from({ length: 6 }, (_, index) => {
            const [x, y] = point(index, radius, cx, cy);
            return <line key={index} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--ink)" strokeOpacity="0.16" />;
          })}
          <polygon points={shape} fill="var(--olive)" fillOpacity="0.28" stroke="var(--olive)" strokeWidth="1.6" strokeLinejoin="round" />
          {values.map((score, index) => {
            const [x, y] = point(index, (score / 10) * radius, cx, cy);
            return <circle key={index} cx={x} cy={y} r="3.2" fill="var(--ink)" />;
          })}
          <circle cx={cx} cy={cy} r="2.4" fill="var(--terracotta)" />
        </g>
      </g>
      {labels?.map((label, index) => {
        const [x, y] = point(index, 152, cx, cy);
        const anchor = x < cx - 12 ? "end" : x > cx + 12 ? "start" : "middle";
        return (
          <text key={label} className="radar-label" x={x} y={y} textAnchor={anchor} dominantBaseline="middle">
            {label}
          </text>
        );
      })}
    </svg>
  );
}
