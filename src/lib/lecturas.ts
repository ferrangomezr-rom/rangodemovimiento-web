import { DIMENSIONS } from "@/lib/map";

export type Lectura = {
  title: string;
  author: string;
  href: string;
  use: string;
};

export type LecturaGroup = {
  dimensionId: (typeof DIMENSIONS)[number]["id"];
  lead: string;
  readings: Lectura[];
};

function dimensionName(id: LecturaGroup["dimensionId"]) {
  const dimension = DIMENSIONS.find((item) => item.id === id);
  if (!dimension) throw new Error(`Dimensión desconocida: ${id}`);
  return dimension;
}

export const LECTURAS: LecturaGroup[] = [
  {
    dimensionId: "mental",
    lead: "Atención, emociones y equilibrio. Para cuando, después de mirar el Mapa, quieres detenerte un momento en lo que viste.",
    readings: [
      {
        title: "Meditaciones",
        author: "Marco Aurelio",
        href: "https://es.wikipedia.org/wiki/Meditaciones",
        use: "Si en la dimensión Mental notas que vas en automático, vuelve a este libro para examinar lo que hiciste y cómo respondiste, sin convertirlo en un examen.",
      },
    ],
  },
  {
    dimensionId: "espiritual",
    lead: "Sentido, valores y perspectiva. Para cuando la mirada del Mapa deja una pregunta abierta sobre lo que te importa.",
    readings: [
      {
        title: "El profeta",
        author: "Kahlil Gibran",
        href: "https://es.wikipedia.org/wiki/El_profeta_(obra)",
        use: "Si en la dimensión Espiritual aparece una pregunta de sentido, esta lectura acompaña esa pregunta. No hace falta terminarla ni sacar una conclusión.",
      },
    ],
  },
  {
    dimensionId: "intelectual",
    lead: "Conocimiento, curiosidad y criterio. Para cuando quieres mirar con más calma el orden —o el desorden— que viste.",
    readings: [
      {
        title: "Más allá del orden",
        author: "Jordan B. Peterson",
        href: "https://www.casadellibro.com.co/libro-mas-alla-del-orden/9788408294702/16300791",
        use: "Si en la dimensión Intelectual ves que te falta criterio o que el orden se te escapa, puedes abrir este libro después del Mapa, no antes.",
      },
    ],
  },
];

export function lecturaDimension(group: LecturaGroup) {
  return dimensionName(group.dimensionId);
}
