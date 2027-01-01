"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="shell page">
      <p className="kicker">Interrupción</p>
      <h1>Esta página no ha podido mostrarse.</h1>
      <div className="cta-row">
        <button className="btn btn-primary" type="button" onClick={() => reset()}>
          Reintentar
        </button>
      </div>
    </div>
  );
}
