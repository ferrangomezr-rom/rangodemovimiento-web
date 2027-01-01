"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LANGS, type Lang } from "@/lib/map";

// Anclajes: la primera hoja del cuaderno. Una página permanente para leer,
// añadir, editar y quitar frases propias. Todo se guarda solo en este
// dispositivo. No envía nada a ningún servidor.

const KEY = "romAnclajesV1";
const LEGACY_KEY = "romPrimeraV1";
const PHRASE = "«El alma no teme al mal; teme al ruido»";
const MAX = 160;

type Anchor = { id: string; text: string; createdAt: string };
type Store = { v: 1; items: Anchor[]; seen: boolean; migrated: boolean };

const copy: Record<
  Lang,
  {
    title: string;
    intro: string;
    invite: string;
    suggestions: string[];
    placeholder: string;
    save: string;
    add: string;
    addPlaceholder: string;
    edit: string;
    remove: string;
    cancel: string;
    removed: string;
    undo: string;
    empty: string;
    local: string;
    closeHint: string;
    close: string;
    blocked: string;
    optional: string;
    map: string;
    diary: string;
    tapHint: string;
  }
> = {
  es: {
    title: "Tus anclajes",
    intro: "Tus frases para volver a ti.",
    invite: "Pruébalo: guarda aquí tu anclaje.",
    suggestions: ["Vuelvo a lo que tengo delante.", "Una cosa cada vez.", "Respiro y sigo."],
    placeholder: "Escribe tu anclaje",
    save: "Guardar mi anclaje",
    add: "Añadir",
    addPlaceholder: "Añadir otro anclaje",
    edit: "Guardar",
    remove: "Quitar",
    cancel: "Cancelar",
    removed: "Anclaje quitado.",
    undo: "Deshacer",
    empty: "Todavía no hay anclajes. Añade uno cuando quieras.",
    local: "Se guarda solo en este dispositivo.",
    closeHint: "Puedes cerrar esta pestaña y volver a lo tuyo.",
    close: "Cerrar y volver a lo mío",
    blocked: "Tus anclajes quedan guardados en este dispositivo. Cuando quieras, cierra esta pestaña.",
    optional: "Si te apetece, puedes seguir por aquí:",
    map: "Hacer el Mapa",
    diary: "Abrir el Diario",
    tapHint: "Toca un anclaje para editarlo o quitarlo.",
  },
  ca: {
    title: "Els teus ancoratges",
    intro: "Les teves frases per tornar a tu.",
    invite: "Prova-ho: desa aquí el teu ancoratge.",
    suggestions: ["Torno al que tinc davant.", "Una cosa cada vegada.", "Respiro i continuo."],
    placeholder: "Escriu el teu ancoratge",
    save: "Desar el meu ancoratge",
    add: "Afegir",
    addPlaceholder: "Afegir un altre ancoratge",
    edit: "Desar",
    remove: "Treure",
    cancel: "Cancel·lar",
    removed: "Ancoratge tret.",
    undo: "Desfer",
    empty: "Encara no hi ha ancoratges. Afegeix-ne un quan vulguis.",
    local: "Es desa només en aquest dispositiu.",
    closeHint: "Pots tancar aquesta pestanya i tornar al que feies.",
    close: "Tancar i tornar al que és meu",
    blocked: "Els teus ancoratges queden desats en aquest dispositiu. Quan vulguis, tanca aquesta pestanya.",
    optional: "Si et ve de gust, pots continuar per aquí:",
    map: "Fer el Mapa",
    diary: "Obrir el Diari",
    tapHint: "Toca un ancoratge per editar-lo o treure'l.",
  },
  en: {
    title: "Your anchors",
    intro: "Your sentences to come back to yourself.",
    invite: "Try it: save your anchor here.",
    suggestions: ["I return to what is in front of me.", "One thing at a time.", "I breathe and go on."],
    placeholder: "Write your anchor",
    save: "Save my anchor",
    add: "Add",
    addPlaceholder: "Add another anchor",
    edit: "Save",
    remove: "Remove",
    cancel: "Cancel",
    removed: "Anchor removed.",
    undo: "Undo",
    empty: "No anchors yet. Add one whenever you like.",
    local: "Saved only on this device.",
    closeHint: "You can close this tab and go back to what you were doing.",
    close: "Close and go back to my day",
    blocked: "Your anchors are saved on this device. Close this tab whenever you like.",
    optional: "If you feel like it, you can continue here:",
    map: "Do the Map",
    diary: "Open the Diary",
    tapHint: "Tap an anchor to edit or remove it.",
  },
};

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, MAX);
}

function readStore(): Store {
  const empty: Store = { v: 1, items: [], seen: false, migrated: false };
  let store = empty;
  let exists = false;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Store>;
      exists = true;
      store = {
        v: 1,
        items: Array.isArray(parsed.items)
          ? parsed.items
              .filter((item) => item && typeof item.text === "string" && item.text.trim())
              .map((item) => ({
                id: typeof item.id === "string" ? item.id : newId(),
                text: item.text,
                createdAt: typeof item.createdAt === "string" ? item.createdAt : "",
              }))
          : [],
        seen: parsed.seen === true,
        migrated: parsed.migrated === true,
      };
    }
  } catch {
    // datos ilegibles: se empieza vacío sin sobrescribir nada
  }
  if (!store.migrated) {
    // Migra el anclaje único de la primera experiencia, sin borrar la clave anterior.
    try {
      const legacyRaw = window.localStorage.getItem(LEGACY_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw) as { anchor?: unknown };
        if (legacy && typeof legacy.anchor === "string" && legacy.anchor.trim()) {
          const text = clean(legacy.anchor);
          if (!store.items.some((item) => item.text === text)) {
            store = {
              ...store,
              items: [{ id: newId(), text, createdAt: new Date().toISOString() }, ...store.items],
            };
          }
        }
      }
    } catch {
      // clave anterior ilegible: se deja intacta
    }
    store = { ...store, migrated: true };
    if (exists || store.items.length > 0) writeStore(store);
  }
  return store;
}

function writeStore(store: Store) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // sin almacenamiento: sigue funcionando en esta visita
  }
}

function readLang(): Lang {
  try {
    const stored = window.localStorage.getItem("pmL");
    if (stored === "ca" || stored === "en" || stored === "es") return stored;
  } catch {
    // sin almacenamiento
  }
  return "es";
}

export function Anclajes() {
  const [ready, setReady] = useState(false);
  const [lang, setLang] = useState<Lang>("es");
  const [store, setStore] = useState<Store>({ v: 1, items: [], seen: false, migrated: false });
  const [firstDraft, setFirstDraft] = useState("");
  const [addDraft, setAddDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [removed, setRemoved] = useState<{ item: Anchor; index: number } | null>(null);
  const [closeTried, setCloseTried] = useState(false);

  useEffect(() => {
    setLang(readLang());
    setStore(readStore());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) document.documentElement.lang = lang;
  }, [ready, lang]);

  const t = copy[lang];

  function update(next: Store) {
    setStore(next);
    writeStore(next);
  }

  function changeLang(next: Lang) {
    setLang(next);
    try {
      window.localStorage.setItem("pmL", next);
    } catch {
      // sin almacenamiento
    }
  }

  function add(text: string) {
    const value = clean(text);
    if (!value) return;
    update({
      ...store,
      seen: true,
      items: [...store.items, { id: newId(), text: value, createdAt: new Date().toISOString() }],
    });
    setRemoved(null);
  }

  function saveEdit() {
    const value = clean(editDraft);
    if (!value || !editingId) return;
    update({ ...store, items: store.items.map((item) => (item.id === editingId ? { ...item, text: value } : item)) });
    setEditingId(null);
  }

  function remove(id: string) {
    const index = store.items.findIndex((item) => item.id === id);
    if (index < 0) return;
    setRemoved({ item: store.items[index], index });
    update({ ...store, seen: true, items: store.items.filter((item) => item.id !== id) });
    setEditingId(null);
  }

  function undo() {
    if (!removed) return;
    const items = [...store.items];
    items.splice(Math.min(removed.index, items.length), 0, removed.item);
    update({ ...store, items });
    setRemoved(null);
  }

  function tryClose() {
    try {
      window.close();
    } catch {
      // Muchos navegadores no permiten cerrar una pestaña abierta por la persona.
    }
    window.setTimeout(() => setCloseTried(true), 250);
  }

  if (!ready) return <section className="primera anclajes" aria-busy="true" />;

  const firstVisit = !store.seen && store.items.length === 0;

  const exit = (
    <div className="primera-exit anclajes-exit">
      {closeTried ? <p className="primera-close-hint">{t.blocked}</p> : null}
      {!closeTried ? (
        <button type="button" className="btn btn-secondary" onClick={tryClose}>
          {t.close}
        </button>
      ) : null}
      <p className="primera-optional">{t.optional}</p>
      <p className="primera-links">
        <Link href="/self-check">{t.map}</Link>
        <span aria-hidden="true">·</span>
        <Link href="/diario-rom#hoy">{t.diary}</Link>
      </p>
    </div>
  );

  return (
    <section className="primera anclajes">
      <div className="primera-top">
        <div className="lang primera-lang" role="group" aria-label="Idioma">
          {LANGS.map((item) => (
            <button key={item} type="button" aria-pressed={lang === item} onClick={() => changeLang(item)}>
              {item.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {firstVisit ? (
        <div className="primera-stage primera-stage-form anclajes-first">
          <h1 className="primera-phrase anclajes-phrase">{PHRASE}</h1>
          <p className="anclajes-invite">{t.invite}</p>
          <div className="primera-options" role="group" aria-label={t.invite}>
            {t.suggestions.map((item) => (
              <button
                key={item}
                type="button"
                className="primera-option"
                aria-pressed={firstDraft === item}
                onClick={() => setFirstDraft(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="anclaje-primero">
            {t.placeholder}
          </label>
          <textarea
            id="anclaje-primero"
            className="primera-input anclajes-first-input"
            rows={2}
            maxLength={MAX}
            placeholder={t.placeholder}
            value={firstDraft}
            onChange={(event) => setFirstDraft(event.target.value)}
          />
          <div className="primera-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!firstDraft.trim()}
              onClick={() => {
                add(firstDraft);
                setFirstDraft("");
              }}
            >
              {t.save}
            </button>
          </div>
          <p className="primera-local">{t.local}</p>
          {exit}
        </div>
      ) : (
        <div className="primera-stage primera-stage-form anclajes-list-stage">
          {/* La cita del alma y, debajo, las opciones: como en la primera visita. */}
          <h1 className="primera-phrase anclajes-phrase">{PHRASE}</h1>
          <p className="anclajes-invite">{t.invite}</p>
          <div className="primera-options" role="group" aria-label={t.invite}>
            {t.suggestions.map((item) => (
              <button
                key={item}
                type="button"
                className="primera-option"
                aria-pressed={addDraft === item}
                onClick={() => setAddDraft(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <h2 className="anclajes-title anclajes-title-return">{t.title}</h2>
          <p className="primera-help anclajes-intro">{t.intro}</p>

          {store.items.length === 0 ? (
            <p className="anclajes-empty">{t.empty}</p>
          ) : (
            <ul className="anclajes-list">
              {store.items.map((item) => (
                <li key={item.id} className="anclajes-item">
                  {editingId === item.id ? (
                    <div className="primera-edit anclajes-edit">
                      <label className="sr-only" htmlFor={"editar-" + item.id}>
                        {t.title}
                      </label>
                      <textarea
                        id={"editar-" + item.id}
                        value={editDraft}
                        maxLength={MAX}
                        rows={2}
                        autoFocus
                        onChange={(event) => setEditDraft(event.target.value)}
                      />
                      <div className="primera-actions anclajes-edit-actions">
                        <button type="button" className="btn btn-primary" onClick={saveEdit} disabled={!editDraft.trim()}>
                          {t.edit}
                        </button>
                        <button type="button" className="btn-text" onClick={() => setEditingId(null)}>
                          {t.cancel}
                        </button>
                        <button type="button" className="btn-text anclajes-remove" onClick={() => remove(item.id)}>
                          {t.remove}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="anclajes-text"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditDraft(item.text);
                      }}
                    >
                      {item.text}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {removed ? (
            <p className="anclajes-undo" role="status">
              {t.removed}{" "}
              <button type="button" className="btn-text" onClick={undo}>
                {t.undo}
              </button>
            </p>
          ) : store.items.length > 0 ? (
            <p className="anclajes-tap">{t.tapHint}</p>
          ) : null}

          <form
            className="anclajes-add"
            onSubmit={(event) => {
              event.preventDefault();
              add(addDraft);
              setAddDraft("");
            }}
          >
            <label className="sr-only" htmlFor="anclaje-nuevo">
              {t.addPlaceholder}
            </label>
            <input
              id="anclaje-nuevo"
              className="primera-input"
              type="text"
              maxLength={MAX}
              placeholder={t.addPlaceholder}
              value={addDraft}
              onChange={(event) => setAddDraft(event.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={!addDraft.trim()}>
              {t.add}
            </button>
          </form>
          <p className="primera-local">{t.local}</p>
          {exit}
        </div>
      )}
    </section>
  );
}
