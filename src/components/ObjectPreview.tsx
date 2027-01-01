"use client";

import { useEffect, useId, useState } from "react";

export type PreviewPage = {
  src: string;
  alt: string;
  label: string;
};

export function ObjectPreview({
  title,
  pages,
}: {
  title: string;
  pages: PreviewPage[];
}) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const current = pages[index] ?? pages[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "ArrowRight") setIndex((value) => (value + 1) % pages.length);
      if (event.key === "ArrowLeft") setIndex((value) => (value - 1 + pages.length) % pages.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pages.length]);

  if (!current) return null;

  return (
    <div className="preview">
      <div className="preview-tabs" role="tablist" aria-label={title}>
        {pages.map((page, pageIndex) => (
          <button
            key={page.src}
            type="button"
            role="tab"
            aria-selected={pageIndex === index}
            className="preview-tab"
            onClick={() => setIndex(pageIndex)}
          >
            {page.label}
          </button>
        ))}
      </div>
      <button type="button" className="preview-frame" onClick={() => setOpen(true)}>
        <img src={current.src} alt={current.alt} />
        <span>Ver a tamaño completo</span>
      </button>
      {open ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <div className="lightbox-bar">
            <p id={titleId}>
              {title} · {current.label}
            </p>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
              Cerrar
            </button>
          </div>
          <img src={current.src} alt={current.alt} />
          {pages.length > 1 ? (
            <div className="lightbox-nav">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIndex((value) => (value - 1 + pages.length) % pages.length)}
              >
                Anterior
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIndex((value) => (value + 1) % pages.length)}
              >
                Siguiente
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
