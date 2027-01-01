export type Lang = "es" | "ca" | "en";

export const LANGS: Lang[] = ["es", "ca", "en"];

export type Dimension = {
  id: string;
  es: { name: string; text: string };
  ca: { name: string; text: string };
  en: { name: string; text: string };
};

export const DIMENSIONS: Dimension[] = [
  {
    id: "fisica",
    es: { name: "Física", text: "Cuerpo · movimiento · energía" },
    ca: { name: "Física", text: "Cos · moviment · energia" },
    en: { name: "Physical", text: "Body · movement · energy" },
  },
  {
    id: "mental",
    es: { name: "Mental", text: "Atención · emociones · equilibrio" },
    ca: { name: "Mental", text: "Atenció · emocions · equilibri" },
    en: { name: "Mental", text: "Attention · emotions · balance" },
  },
  {
    id: "social",
    es: { name: "Social", text: "Vínculos · comunidad · entorno" },
    ca: { name: "Social", text: "Vincles · comunitat · entorn" },
    en: { name: "Social", text: "Bonds · community · surroundings" },
  },
  {
    id: "intelectual",
    es: { name: "Intelectual", text: "Conocimiento · curiosidad · criterio" },
    ca: { name: "Intel·lectual", text: "Coneixement · curiositat · criteri" },
    en: { name: "Intellectual", text: "Knowledge · curiosity · judgment" },
  },
  {
    id: "espiritual",
    es: { name: "Espiritual", text: "Sentido · valores · perspectiva" },
    ca: { name: "Espiritual", text: "Sentit · valors · perspectiva" },
    en: { name: "Spiritual", text: "Meaning · values · perspective" },
  },
  {
    id: "financiera",
    es: { name: "Financiera", text: "Recursos · autonomía · sostenibilidad" },
    ca: { name: "Financera", text: "Recursos · autonomia · sostenibilitat" },
    en: { name: "Financial", text: "Resources · autonomy · sustainability" },
  },
];

export const ANGLES = [
  {
    id: "situacion",
    es: { name: "Situación actual", prompt: "¿Qué está ocurriendo ahora?" },
    ca: { name: "Situació actual", prompt: "Què està passant ara?" },
    en: { name: "Current situation", prompt: "What is happening now?" },
  },
  {
    id: "recursos",
    es: { name: "Recursos disponibles", prompt: "¿Con qué cuentas?" },
    ca: { name: "Recursos disponibles", prompt: "Amb què comptes?" },
    en: { name: "Available resources", prompt: "What do you have to work with?" },
  },
  {
    id: "preparacion",
    es: { name: "Preparación", prompt: "¿Qué te ayudaría a responder?" },
    ca: { name: "Preparació", prompt: "Què t'ajudaria a respondre?" },
    en: { name: "Preparation", prompt: "What would help you respond?" },
  },
  {
    id: "desarrollo",
    es: { name: "Desarrollo", prompt: "¿Qué te gustaría cultivar?" },
    ca: { name: "Desenvolupament", prompt: "Què t'agradaria cultivar?" },
    en: { name: "Development", prompt: "What would you like to cultivate?" },
  },
] as const;

export const DIARIO_DIMENSIONS = [
  { name: "Física", text: "Cuerpo, movimiento, salud, descanso y recuperación." },
  { name: "Mental", text: "Pensamiento, emoción, atención y autorregulación." },
  { name: "Social", text: "Vínculos, comunicación, colaboración y entorno." },
  { name: "Intelectual", text: "Conocimiento, aprendizaje, creatividad y criterio." },
  { name: "Espiritual", text: "Valores, sentido, propósito e identidad." },
  { name: "Financiera", text: "Ingresos, gastos, recursos, protección y planificación." },
] as const;

export const SITUATIONS = [
  { id: "ordinary", es: "Un día ordinario", ca: "Un dia ordinari", en: "An ordinary day" },
  { id: "pressure", es: "Bajo presión", ca: "Sota pressió", en: "Under pressure" },
  { id: "setback", es: "Después de un revés", ca: "Després d'un revés", en: "After a setback" },
  {
    id: "conversation",
    es: "En una conversación difícil",
    ca: "En una conversa difícil",
    en: "In a difficult conversation",
  },
  { id: "start", es: "Cuando empiezo algo", ca: "Quan començo alguna cosa", en: "When I start something" },
  { id: "unseen", es: "Cuando nadie mira", ca: "Quan ningú mira", en: "When no one is watching" },
] as const;

export type SituationId = (typeof SITUATIONS)[number]["id"];

export const DEFAULT_SCORES = [5, 5, 5, 5, 5, 5];
export const EMPTY_NOTES = ["", "", "", "", ""];

type Copy = {
  kicker: string;
  title: string;
  lede: string;
  minutes: string;
  privacy: string;
  situationLabel: string;
  situationHelp: string;
  noteLabel: string;
  notePlaceholder: string;
  reset: string;
  resetWarn: string;
  resetYes: string;
  resetNo: string;
  copySummary: string;
  copiedSummary: string;
  share: string;
  copiedLink: string;
  copyFail: string;
  close: string;
  openDiary: string;
  howTo: string;
  howToBody: string;
  startWhere: string;
  dimensions: string;
  large: string;
  largeClose: string;
  nextStep: string;
  nextDiary: string;
  nextDiaryBody: string;
  nextObjects: string;
  nextObjectsBody: string;
  nextVoice: string;
  clinical: string;
  feedbackTitle: string;
  ratingLabel: string;
  commentLabel: string;
  commentPlaceholder: string;
  emailLabel: string;
  includeScores: string;
  send: string;
  sending: string;
  thanks: string;
  feedbackError: string;
  privacyBefore: string;
  contactWord: string;
  privacyAfter: string;
  needComment: string;
  needRating: string;
  readout: string;
};

export const copy: Record<Lang, Copy> = {
  es: {
    kicker: "Mapa ROM",
    title: "Mapa ROM",
    lede: "Explora tu preparación. Seis dimensiones conectadas. Empieza por donde estés.",
    minutes: "2 minutos · sin registro",
    privacy:
      "Tu mapa se guarda solo en este navegador y no lo envío a ningún sitio. Las notas se quedan aquí. Puedes borrarlo con «Empezar de nuevo».",
    situationLabel: "Situación",
    situationHelp: "Puntúa esta situación, no tu vida entera.",
    noteLabel: "Nota",
    notePlaceholder: "Opcional. Se queda en este navegador.",
    reset: "Empezar de nuevo",
    resetWarn: "Se borrará este mapa de este navegador.",
    resetYes: "Borrar",
    resetNo: "Cancelar",
    copySummary: "Copiar resumen",
    copiedSummary: "Resumen copiado",
    share: "Compartir enlace",
    copiedLink: "Enlace copiado",
    copyFail: "No se pudo copiar desde el navegador.",
    close: "El Mapa te da la foto. El Diario de Movimientos te da el gesto de cada día.",
    openDiary: "Abrir el Diario de Movimientos",
    howTo: "Cómo utilizarlo",
    howToBody:
      "No necesitas completar todo el mapa ni hacerlo de una sola vez. Úsalo para reconocer tu punto de partida, observar los recursos que ya tienes y descubrir qué merece atención.",
    startWhere: "Empieza por donde estés",
    dimensions: "Las 6 dimensiones",
    large: "Las 6 dimensiones en grande",
    largeClose: "Volver a la lectura",
    nextStep: "El paso siguiente",
    nextDiary: "Abrir el Diario de Movimientos",
    nextDiaryBody: "Pasa de la claridad del mapa a un gesto de cada día.",
    nextObjects: "Ver objetos físicos",
    nextObjectsBody: "El Mapa desplegable y el Diario de Movimientos, en papel.",
    nextVoice: "Leer escritos",
    clinical: "No es una puntuación ni un diagnóstico. Explora una dimensión, varias o las conexiones entre ellas.",
    feedbackTitle: "Ayuda a mejorar esta herramienta",
    ratingLabel: "Valoración",
    commentLabel: "Comentario",
    commentPlaceholder: "Qué te ha servido y qué falla.",
    emailLabel: "Email (opcional)",
    includeScores: "Incluir las puntuaciones de las seis dimensiones, sin notas",
    send: "Enviar",
    sending: "Enviando…",
    thanks: "Gracias, recibido.",
    feedbackError:
      "No se pudo enviar ahora mismo. Inténtalo de nuevo o escríbeme desde Contacto.",
    privacyBefore:
      "Usaré estos datos solo para mejorar la herramienta. Si dejas tu email, el mensaje deja de ser anónimo. Puedes pedirme que lo elimine desde ",
    contactWord: "Contacto",
    privacyAfter: ".",
    needComment: "Escribe un comentario para enviarlo.",
    needRating: "Elige una valoración.",
    readout: "Lectura",
  },
  ca: {
    kicker: "Mapa ROM",
    title: "Mapa ROM",
    lede: "Explora la teva preparació. Sis dimensions connectades. Comença per on siguis.",
    minutes: "2 minuts · sense registre",
    privacy:
      "El teu mapa es guarda només en aquest navegador i no l'envio enlloc. Les notes es queden aquí. Pots esborrar-lo amb «Tornar a començar».",
    situationLabel: "Situació",
    situationHelp: "Puntua aquesta situació, no la teva vida sencera.",
    noteLabel: "Nota",
    notePlaceholder: "Opcional. Es queda en aquest navegador.",
    reset: "Tornar a començar",
    resetWarn: "S'esborrarà aquest mapa d'aquest navegador.",
    resetYes: "Esborrar",
    resetNo: "Cancel·lar",
    copySummary: "Copiar el resum",
    copiedSummary: "Resum copiat",
    share: "Compartir l'enllaç",
    copiedLink: "Enllaç copiat",
    copyFail: "No s'ha pogut copiar des del navegador.",
    close: "El Mapa et dona la foto. El Diari de Moviments et dona el gest de cada dia.",
    openDiary: "Obrir el Diari de Moviments",
    howTo: "Com utilitzar-lo",
    howToBody:
      "No cal completar tot el mapa ni fer-ho d'una sola vegada. Fes-lo servir per reconèixer el teu punt de partida, observar els recursos que ja tens i descobrir què mereix atenció.",
    startWhere: "Comença per on siguis",
    dimensions: "Les 6 dimensions",
    large: "Les 6 dimensions en gran",
    largeClose: "Tornar a la lectura",
    nextStep: "El pas següent",
    nextDiary: "Obrir el Diari de Moviments",
    nextDiaryBody: "Passa de la claredat del mapa a un gest de cada dia.",
    nextObjects: "Veure objectes físics",
    nextObjectsBody: "El Mapa desplegable i el Diari de Moviments, en paper.",
    nextVoice: "Llegir escrits",
    clinical: "No és una puntuació ni un diagnòstic. Explora una dimensió, diverses o les connexions entre elles.",
    feedbackTitle: "Ajuda a millorar aquesta eina",
    ratingLabel: "Valoració",
    commentLabel: "Comentari",
    commentPlaceholder: "Què t'ha servit i què falla.",
    emailLabel: "Email (opcional)",
    includeScores: "Incloure les puntuacions de les sis dimensions, sense notes",
    send: "Enviar",
    sending: "Enviant…",
    thanks: "Gràcies, rebut.",
    feedbackError:
      "No s'ha pogut enviar ara mateix. Torna-ho a provar o escriu-me des de Contacte.",
    privacyBefore:
      "Faré servir aquestes dades només per millorar l'eina. Si deixes el teu email, el missatge deixa de ser anònim. Em pots demanar que l'elimini des de ",
    contactWord: "Contacte",
    privacyAfter: ".",
    needComment: "Escriu un comentari per enviar-lo.",
    needRating: "Tria una valoració.",
    readout: "Lectura",
  },
  en: {
    kicker: "ROM Map",
    title: "ROM Map",
    lede: "Explore your preparation. Six connected dimensions. Start where you are.",
    minutes: "2 minutes · no account",
    privacy:
      "Your map is saved only in this browser and I don't send it anywhere. Notes stay here. You can delete it with “Start over”.",
    situationLabel: "Situation",
    situationHelp: "Score this situation, not your whole life.",
    noteLabel: "Note",
    notePlaceholder: "Optional. It stays in this browser.",
    reset: "Start over",
    resetWarn: "This map will be deleted from this browser.",
    resetYes: "Delete",
    resetNo: "Cancel",
    copySummary: "Copy summary",
    copiedSummary: "Summary copied",
    share: "Share link",
    copiedLink: "Link copied",
    copyFail: "The browser could not copy it.",
    close: "The Map gives you the picture. The Movement Journal gives you the gesture of each day.",
    openDiary: "Open the Movement Journal",
    howTo: "How to use it",
    howToBody:
      "You do not need to complete the whole map, or do it in one sitting. Use it to recognize your starting point, notice the resources you already have, and see what deserves attention.",
    startWhere: "Start where you are",
    dimensions: "The 6 dimensions",
    large: "The 6 dimensions, large",
    largeClose: "Back to the reading",
    nextStep: "The next step",
    nextDiary: "Open the Movement Journal",
    nextDiaryBody: "Turn the map’s clarity into a daily gesture.",
    nextObjects: "See the physical objects",
    nextObjectsBody: "The fold-out Map and the Movement Journal, on paper.",
    nextVoice: "Read the writings",
    clinical: "It is not a score or a diagnosis. Explore one dimension, several, or the connections between them.",
    feedbackTitle: "Help improve this tool",
    ratingLabel: "Rating",
    commentLabel: "Comment",
    commentPlaceholder: "What helped, and what doesn't.",
    emailLabel: "Email (optional)",
    includeScores: "Include the six dimension scores, without notes",
    send: "Send",
    sending: "Sending…",
    thanks: "Thanks, received.",
    feedbackError: "Could not send right now. Try again or write to me from Contact.",
    privacyBefore:
      "I will use this data only to improve the tool. If you leave your email, the message is no longer anonymous. You can ask me to delete it from ",
    contactWord: "Contact",
    privacyAfter: ".",
    needComment: "Write a comment to send it.",
    needRating: "Choose a rating.",
    readout: "Reading",
  },
};

export function isLang(value: string | null | undefined): value is Lang {
  return value === "es" || value === "ca" || value === "en";
}

export function situationLabel(id: string, lang: Lang): string {
  const found = SITUATIONS.find((item) => item.id === id);
  return found ? found[lang] : SITUATIONS[0][lang];
}

function joinNames(names: string[], lang: Lang): string {
  if (names.length <= 1) return names[0] ?? "";
  const conj = lang === "en" ? "and" : lang === "ca" ? "i" : "y";
  if (names.length === 2) return `${names[0]} ${conj} ${names[1]}`;
  return `${names.slice(0, -1).join(", ")} ${conj} ${names[names.length - 1]}`;
}

export function summarySentence(lang: Lang, situation: string, scores: number[]): string {
  const names = DIMENSIONS.map((dim) => dim[lang].name);
  const max = Math.max(...scores);
  const min = Math.min(...scores);
  if (max === min) {
    if (lang === "ca") {
      return `En «${situation}», les sis dimensions estan al mateix punt (${max}). El Diari mostra si aquest rang es mou.`;
    }
    if (lang === "en") {
      return `In “${situation}”, all six dimensions sit at the same point (${max}). The Journal shows whether that range moves.`;
    }
    return `En «${situation}», las seis dimensiones están en el mismo punto (${max}). El Diario muestra si ese rango se mueve.`;
  }
  const high = joinNames(
    names.filter((_, index) => scores[index] === max),
    lang,
  );
  const low = joinNames(
    names.filter((_, index) => scores[index] === min),
    lang,
  );
  if (lang === "ca") {
    return `En «${situation}», el marge més ample és ${high} (${max}). La resposta s'estreny a ${low} (${min}).`;
  }
  if (lang === "en") {
    return `In “${situation}”, the widest margin is ${high} (${max}). The response narrows at ${low} (${min}).`;
  }
  return `En «${situation}», el margen más amplio está en ${high} (${max}). La respuesta se estrecha en ${low} (${min}).`;
}

export function summaryText(
  lang: Lang,
  situationId: string,
  scores: number[],
  notes: string[],
  angles?: string[][],
): string {
  const situation = situationLabel(situationId, lang);
  const lines = [
    lang === "en" ? "ROM Map" : "Mapa ROM",
    `${copy[lang].situationLabel}: ${situation}`,
    "",
    summarySentence(lang, situation, scores),
    "",
  ];
  DIMENSIONS.forEach((dim, index) => {
    lines.push(`${dim[lang].name}: ${scores[index] ?? 5}`);
    const row = angles?.[index];
    if (row) {
      ANGLES.forEach((angle, angleIndex) => {
        const value = row[angleIndex]?.trim();
        if (value) lines.push(`${angle[lang].name}: ${value}`);
      });
    } else {
      const note = notes[index]?.trim();
      if (note) lines.push(`${copy[lang].noteLabel}: ${note}`);
    }
  });
  return lines.join("\n");
}

export type MapState = {
  lang: Lang;
  situation: SituationId;
  scores: number[];
  notes: string[];
  angles: string[][];
};

function emptyAngles(): string[][] {
  return Array.from({ length: 6 }, () => ["", "", "", ""]);
}

export function emptyMap(): MapState {
  return {
    lang: "es",
    situation: "ordinary",
    scores: [...DEFAULT_SCORES],
    notes: [...EMPTY_NOTES, ""],
    angles: emptyAngles(),
  };
}

function clampScore(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 5;
  return Math.min(10, Math.max(1, Math.round(number)));
}

export function readMapFromStorage(): MapState {
  const base = emptyMap();
  if (typeof window === "undefined") return base;
  try {
    const hash = window.location.hash.replace("#", "");
    const storedLang = window.localStorage.getItem("pmL");
    if (isLang(hash)) base.lang = hash;
    else if (isLang(storedLang)) base.lang = storedLang;

    const situation = window.localStorage.getItem("pmSit");
    if (SITUATIONS.some((item) => item.id === situation)) {
      base.situation = situation as SituationId;
    }

    const raw = window.localStorage.getItem("pmS");
    if (raw) {
      const parsed = JSON.parse(raw) as { scores?: unknown; notes?: unknown };
      if (Array.isArray(parsed.scores) && parsed.scores.length === 6) {
        base.scores = parsed.scores.map(clampScore);
      }
      if (Array.isArray(parsed.notes)) {
        const notes = parsed.notes;
        base.notes = Array.from({ length: 6 }, (_, index) => {
          const note = notes[index];
          return typeof note === "string" ? note.slice(0, 500) : "";
        });
      }
      const storedAngles = (parsed as { angles?: unknown }).angles;
      if (Array.isArray(storedAngles)) {
        base.angles = Array.from({ length: 6 }, (_, index) => {
          const row = storedAngles[index];
          return Array.from({ length: 4 }, (_, angle) => {
            const value = Array.isArray(row) ? row[angle] : "";
            return typeof value === "string" ? value.slice(0, 500) : "";
          });
        });
      } else {
        base.angles = base.notes.map((note) => [note, "", "", ""]);
      }
    }
  } catch {
    return emptyMap();
  }
  return base;
}

export function writeMapToStorage(state: MapState) {
  window.localStorage.setItem(
    "pmS",
    JSON.stringify({ scores: state.scores, notes: state.notes, angles: state.angles }),
  );
  window.localStorage.setItem("pmSit", state.situation);
  window.localStorage.setItem("pmL", state.lang);
}

export function clearMapStorage(lang: Lang) {
  window.localStorage.removeItem("pmS");
  window.localStorage.removeItem("pmSit");
  window.localStorage.setItem("pmL", lang);
}
