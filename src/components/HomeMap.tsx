"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ObjectPreview } from "@/components/ObjectPreview";
import { RangeGeometry } from "@/components/RangeGeometry";
import { DIMENSIONS, emptyMap, readMapFromStorage, writeMapToStorage, type MapState } from "@/lib/map";

export function HomeMap() {
  const [state, setState] = useState<MapState>(emptyMap);
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const loaded = readMapFromStorage();
    stateRef.current = loaded;
    setState(loaded);
    setReady(true);
  }, []);

  function setScore(index: number, value: number) {
    if (!ready) return;
    const scores = stateRef.current.scores.slice();
    scores[index] = value;
    const next = { ...stateRef.current, scores };
    stateRef.current = next;
    setState(next);
    writeMapToStorage(next);
  }

  const labels = DIMENSIONS.map((dimension) => dimension.es.name);
  const sheets = [
    {
      src: "/objetos/mapa-rom-mensual-portada.webp",
      alt: "Portada de la propuesta del Mapa ROM mensual en tríptico: «MAPA ROM · Un mes. Ábrelo una vez por semana.»",
      label: "Portada",
    },
    {
      src: "/objetos/mapa-rom-mensual-interior.webp",
      alt: "Interior de la propuesta del Mapa ROM mensual en tríptico: cómo estás cada semana, qué se repite y qué se conecta, y un movimiento cada semana.",
      label: "Interior",
    },
  ];

  return (
    <section className="shell fold" aria-labelledby="mapa-ahora">
      <div className="fold-copy">
        <p className="kicker">Mapa ROM</p>
        <h2 id="mapa-ahora">Mira dónde estás.</h2>
        <p className="section-lead">Toca las barras y mira cómo cambia la forma. Es tu foto de hoy.</p>
      </div>
      <div className="fold-stage">
        <div className="fold-geo">
          <RangeGeometry scores={state.scores} labels={labels} title="Figura de las seis dimensiones" />
        </div>
        <div className="fold-sliders">
          {DIMENSIONS.map((dimension, index) => (
            <div className="fold-row" key={dimension.id}>
              <label htmlFor={`home-${dimension.id}`}>{dimension.es.name}</label>
              <input
                id={`home-${dimension.id}`}
                className="slider"
                type="range"
                min={1}
                max={10}
                step={1}
                value={state.scores[index]}
                aria-valuemin={1}
                aria-valuemax={10}
                aria-valuenow={state.scores[index]}
                aria-valuetext={`${dimension.es.name}: ${state.scores[index]}`}
                onChange={(event) => setScore(index, Number(event.target.value))}
              />
              <span>{state.scores[index]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="home-sheet">
        <div>
          <p className="kicker">Mapa ROM · en papel · propuesta en preparación</p>
          <h3>El Mapa mensual, en tríptico.</h3>
          <p className="section-lead">
            Una hoja para el mes, que se abre una vez por semana: cómo estás, qué se repite y qué se
            conecta, y un movimiento para la semana. Aquí se muestran la portada y el interior de la propuesta.
            Todavía sin imprimir.
          </p>
          <p className="home-sheet-link">
            <Link className="text-link" href="/self-check">
              Hacer el Mapa ROM
            </Link>
            <Link className="text-link" href="/el-diario">
              Ver las propuestas en papel
            </Link>
          </p>
        </div>
        <ObjectPreview title="Mapa ROM" pages={sheets} />
      </div>
    </section>
  );
}
