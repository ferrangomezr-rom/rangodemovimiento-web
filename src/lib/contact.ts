import type { Lang } from "@/lib/map";

export const TOPIC_LABELS: Record<string, string> = {
  talk: "Charla o entrevista",
  athlete: "Proyecto atleta",
  map: "Sobre el Mapa o el Diario",
  other: "Otro",
};

type Card = { title: string; body: string };
type Topic = { id: string; label: string };

type ContactCopy = {
  kicker: string;
  title: string;
  lede: string;
  reply: string;
  cards: Card[];
  name: string;
  email: string;
  preferred: string;
  preferredEs: string;
  preferredCa: string;
  topic: string;
  topics: Topic[];
  message: string;
  messagePlaceholder: string;
  send: string;
  sending: string;
  success: string;
  error: string;
  invalid: string;
  privacy: string;
};

export const contactCopy: Record<Lang, ContactCopy> = {
  es: {
    kicker: "Contacto",
    title: "Escríbeme",
    lede: "Para una charla, un proyecto deportivo o una nota sobre el Mapa y el Diario.",
    reply: "Te respondo en 24 horas.",
    cards: [
      {
        title: "Charlas y conversaciones",
        body: "Me interesa el formato cercano: charlas, entrevistas, encuentros donde se pueda hablar con honestidad de lo que importa.",
      },
      {
        title: "Proyecto atleta",
        body: "Estoy construyendo un portfolio deportivo competitivo en running y resistencia. Si tienes un evento, un reto o una marca con la que tenga sentido colaborar, escríbeme.",
      },
      {
        title: "Sobre el Mapa y el Diario",
        body: "Cuéntame qué te ha servido y qué falla.",
      },
    ],
    name: "Nombre",
    email: "Email",
    preferred: "Idioma preferido",
    preferredEs: "Castellano",
    preferredCa: "Català",
    topic: "Tema",
    topics: [
      { id: "talk", label: "Charla o entrevista" },
      { id: "athlete", label: "Proyecto atleta" },
      { id: "map", label: "Sobre el Mapa o el Diario" },
      { id: "other", label: "Otro" },
    ],
    message: "Mensaje",
    messagePlaceholder: "Escribe aquí.",
    send: "Enviar",
    sending: "Enviando…",
    success: "Mensaje enviado. Te respondo en 24 horas.",
    error: "No se pudo enviar ahora mismo. Inténtalo de nuevo.",
    invalid: "Revisa el nombre, el email y el mensaje.",
    privacy: "Uso tu nombre y email solo para responderte.",
  },
  ca: {
    kicker: "Contacte",
    title: "Escriu-me",
    lede: "Per a una xerrada, un projecte esportiu o una nota sobre el Mapa i el Diari.",
    reply: "Et responc en 24 hores.",
    cards: [
      {
        title: "Xerrades i converses",
        body: "M'interessa el format proper: xerrades, entrevistes, trobades on es pugui parlar amb honestedat del que importa.",
      },
      {
        title: "Projecte atleta",
        body: "Estic construint un portfolio esportiu competitiu en running i resistència. Si tens un esdeveniment, un repte o una marca amb què tingui sentit col·laborar, explica'm.",
      },
      {
        title: "Sobre el Mapa i el Diari",
        body: "Explica'm què t'ha servit i què falla.",
      },
    ],
    name: "Nom",
    email: "Email",
    preferred: "Idioma preferit",
    preferredEs: "Castellà",
    preferredCa: "Català",
    topic: "Tema",
    topics: [
      { id: "talk", label: "Xerrada o entrevista" },
      { id: "athlete", label: "Projecte atleta" },
      { id: "map", label: "Sobre el Mapa o el Diari" },
      { id: "other", label: "Altre" },
    ],
    message: "Missatge",
    messagePlaceholder: "Explica'm què vols.",
    send: "Enviar",
    sending: "Enviant…",
    success: "Missatge enviat. Et responc en 24 hores.",
    error: "No s'ha pogut enviar ara mateix. Torna-ho a provar.",
    invalid: "Revisa el nom, l'email i el missatge.",
    privacy: "Faig servir el teu nom i email només per respondre't.",
  },
  en: {
    kicker: "Contact",
    title: "Write to me",
    lede: "For a talk, a sports project, or a note about the Map and the Journal.",
    reply: "I'll reply within 24 hours.",
    cards: [
      {
        title: "Talks and conversations",
        body: "I care about a close format: talks, interviews, meetings where what matters can be said honestly.",
      },
      {
        title: "Athlete project",
        body: "I'm building a competitive portfolio in running and endurance. If you have an event, a challenge, or a brand where a collaboration makes sense, write to me.",
      },
      {
        title: "About the Map and the Journal",
        body: "Tell me what helped and what doesn't.",
      },
    ],
    name: "Name",
    email: "Email",
    preferred: "Preferred language",
    preferredEs: "Spanish",
    preferredCa: "Catalan",
    topic: "Topic",
    topics: [
      { id: "talk", label: "Talk or interview" },
      { id: "athlete", label: "Athlete project" },
      { id: "map", label: "About the Map or the Journal" },
      { id: "other", label: "Other" },
    ],
    message: "Message",
    messagePlaceholder: "Write here.",
    send: "Send",
    sending: "Sending…",
    success: "Message sent. I'll reply within 24 hours.",
    error: "Could not send right now. Try again.",
    invalid: "Check the name, email, and message.",
    privacy: "I use your name and email only to reply to you.",
  },
};
