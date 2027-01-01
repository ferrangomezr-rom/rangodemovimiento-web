"use client";

import { useEffect, useState } from "react";
import { RangeGeometry } from "@/components/RangeGeometry";
import { readMapFromStorage } from "@/lib/map";

const ORGANIC = [6.4, 4.6, 3.8, 6.8, 5.2, 7.4];

export function HeroRange() {
  const [scores, setScores] = useState(ORGANIC);

  useEffect(() => {
    if (!window.localStorage.getItem("pmS")) return;
    setScores(readMapFromStorage().scores);
  }, []);

  return (
    <div className="hero-range">
      <RangeGeometry scores={scores} breathe followScroll title="Figura del rango de movimiento" />
    </div>
  );
}
