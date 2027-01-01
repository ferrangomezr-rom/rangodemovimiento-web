import { DIMENSIONS, type Lang } from "@/lib/map";

/**
 * Motor de «La Lectura».
 * Lógica determinista: cruza las seis puntuaciones del Mapa y devuelve
 * el patrón de hoy, el punto ciego y un único experimento para hoy.
 * Sin IA, sin servidor: todo se calcula en el navegador.
 */

export const MAP_HISTORY_KEY = "rom_map_history";
export const MAP_TOUCHED_KEY = "rom_map_touched";
export const TODAY_BRIDGE_KEY = "rom_today_bridge";

export type MapSnapshot = {
  at: string; // ISO datetime
  scores: number[];
  situation: string;
};

export type PatternId =
  | "untouched"
  | "body_low_rest_ok"
  | "body_ok_rest_low"
  | "body_bottleneck"
  | "bottleneck"
  | "even_low"
  | "even_high"
  | "even_mid";

export type Reading = {
  id: PatternId;
  title: string;
  reading: string;
  blindSpot: string;
  experiment: string;
  supportIndex: number;
  bottleneckIndex: number;
};

type DimText = {
  label: string;
  blind: string;
  experiment: string;
};

type Block = { title: string; reading: string; blind: string; experiment?: string };

type Strings = {
  dims: DimText[];
  listJoin: string;
  untouched: { title: string; reading: string; blind: string; experiment: string };
  bodyLowRestOk: Block;
  bodyOkRestLow: Block;
  bodyBottleneck: Block;
  bottleneck: Block;
  evenLow: Block;
  evenHigh: Block;
  evenMid: Block;
};

const ES: Strings = {
  listJoin: " y ",
  dims: [
    {
      label: "la dimensión Física",
      blind:
        "El cuerpo suele ser lo primero que se aplaza y lo último que se mira. Como el cansancio llega poco a poco, se confunde con falta de ganas o de disciplina, y se intenta compensar exigiendo más en otras áreas.",
      experiment:
        "Hoy, dale al cuerpo una sola cosa concreta que lleve días pidiendo: una caminata de diez minutos, una comida sin pantalla o acostarte media hora antes. Esta noche, anota en una línea cómo llegaste al final del día.",
    },
    {
      label: "la dimensión Mental",
      blind:
        "Cuando la atención se dispersa, la sensación es de estar haciendo mucho y no avanzar. El ruido tapa lo que pasa, y es fácil responder con más estímulos o más tareas en lugar de parar a mirar.",
      experiment:
        "Hoy, haz una sola cosa durante diez minutos sin el teléfono cerca. Después, escribe qué pensamiento ocupaba más espacio del que merecía.",
    },
    {
      label: "la dimensión Social",
      blind:
        "Los vínculos se descuidan sin que nadie lo note al momento. Estar rodeado de gente o responder mensajes puede parecer presencia, aunque lleves días sin estar de verdad con nadie.",
      experiment:
        "Hoy, habla con una persona que te importe sin hacer nada más a la vez, aunque sean cinco minutos. Fíjate en cómo te quedas después.",
    },
    {
      label: "la dimensión Intelectual",
      blind:
        "Aprender por gusto se aplaza porque nunca es urgente. Consumir información todo el día puede dar la sensación de estar aprendiendo, aunque haga tiempo que no piensas nada con calma.",
      experiment:
        "Hoy, dedica quince minutos a leer o aprender algo porque te interesa, no porque toque. Sin subrayar para nadie.",
    },
    {
      label: "la dimensión Espiritual",
      blind:
        "Cuando el sentido queda en pausa, los días se llenan de tareas y aun así queda una sensación de ir en automático. Es fácil confundir estar ocupado con estar orientado.",
      experiment:
        "Hoy, antes de dormir, escribe una línea: en qué momento de hoy lo que hiciste encajaba con lo que te importa, y en qué momento no.",
    },
    {
      label: "la dimensión Financiera",
      blind:
        "Las cuentas que no se miran no desaparecen: ocupan espacio mental a todas horas. Evitarlas da alivio un rato, pero el ruido sigue ahí y suele salir en forma de cansancio o de decisiones aplazadas.",
      experiment:
        "Hoy, abre tus cuentas durante cinco minutos y mira una sola cosa: un gasto, un recibo o una decisión pendiente. No hace falta resolverla hoy, solo mirarla.",
    },
  ],
  untouched: {
    title: "Todavía no has movido el Mapa",
    reading:
      "Las seis dimensiones están en el punto de partida. Mueve las barras según lo que dice tu semana real, empezando por el cuerpo, y aquí aparecerá la lectura de hoy.",
    blind:
      "Puntuarse de memoria suele salir mejor de lo que fue la semana. Antes de mover nada, piensa en tu descanso, tus conversaciones y tus cuentas de los últimos días.",
    experiment: "Empieza por la dimensión Física: ¿cómo ha estado tu cuerpo estos días? Mueve esa barra primero.",
  },
  bodyLowRestOk: {
    title: "El cuerpo va por detrás",
    reading:
      "Hoy {fisica} ({b}) queda claramente por debajo del resto, que se mantiene alrededor de {restAvg}. Lo que más te sostiene es {support} ({s}). Cuando el cuerpo baja, el cansancio suele notarse después en la atención, la paciencia y las decisiones, aunque lo demás parezca en orden.",
    blind:
      "Es fácil seguir empujando donde ya tienes control y leer el cansancio como falta de ganas o de disciplina. El cuerpo avisa tarde, y mientras tanto se compensa exigiendo más en otras áreas.",
  },
  bodyOkRestLow: {
    title: "El cuerpo sostiene; {low} pide atención",
    reading:
      "Hoy {fisica} ({b}) está entre lo que mejor sostienes, mientras {low} ({l}) queda claramente por debajo. El cuerpo te da base, pero ahí está hoy el punto con más margen. Empujar más en lo físico no va a mover lo que está pasando en ese otro lado.",
    blind:
      "Cuando el cuerpo responde, es fácil medir cómo estás solo por esa parte y no mirar el resto. Así, lo que se descuida en otras áreas pasa desapercibido hasta que pesa.",
  },
  bodyBottleneck: {
    title: "El cuerpo es hoy el cuello de botella",
    reading:
      "Hoy {fisica} ({b}) es la dimensión más baja. Lo que más te sostiene es {support} ({s}). Si el cuerpo está bajo, conviene empezar por ahí: descanso, movimiento y energía condicionan cómo piensas, cómo tratas a los demás y cómo decides.",
    blind:
      "El cuerpo suele ser lo primero que se aplaza y lo último que se mira. Como el cansancio llega poco a poco, se confunde con falta de ganas o de disciplina, y se intenta compensar exigiendo más en otras áreas.",
  },
  bottleneck: {
    title: "{Low} es hoy el punto con más margen",
    reading:
      "Hoy lo que más te sostiene es {support} ({s}), y por debajo del resto queda {low} ({l}). {Fisica} está en {b}. La diferencia no es un fallo: señala dónde se está estrechando tu margen ahora mismo.",
    blind: "",
  },
  evenLow: {
    title: "Hoy casi todo pide bajar el ritmo",
    reading:
      "Las seis dimensiones están bajas y bastante parejas, alrededor de {avg}. No hay un área que destaque ni por arriba ni por abajo. Más que un problema concreto, la foto habla de un desgaste general.",
    blind:
      "Cuando todo pesa a la vez, es fácil intentar arreglarlo todo de golpe con un plan grande. Eso suele agotar más. En días así, lo útil es recuperar base, y la base empieza por el cuerpo.",
    experiment:
      "Hoy no añadas nada. Quita una exigencia y cuida una sola cosa del cuerpo: dormir, comer con calma o moverte un poco. Mañana mira si algo cambia.",
  },
  evenHigh: {
    title: "Hoy el conjunto está sostenido",
    reading:
      "Las seis dimensiones están altas y bastante parejas, alrededor de {avg}. No aparece un punto débil claro. Es un buen momento para observar qué está funcionando y qué lo hace posible.",
    blind:
      "Cuando todo va bien, se deja de mirar. Los puntos ciegos suelen abrirse justo en estas etapas, sin avisar, porque nada obliga a parar.",
    experiment:
      "Hoy, escribe una línea sobre qué está sosteniendo estos días y qué podría romperlo. Mantenlo, no lo cambies.",
  },
  evenMid: {
    title: "Un mapa bastante igualado",
    reading:
      "Las seis dimensiones están en un nivel medio y parecido, alrededor de {avg}. No hay un área que grite. {Fisica} está en {b}. Eso también es información: quizá nada falla, pero tampoco hay nada que estés mirando de cerca.",
    blind:
      "Un mapa plano puede ser estabilidad o puede ser una foto hecha deprisa, puntuando de memoria. La diferencia aparece cuando contrastas cada barra con hechos de tu semana real.",
    experiment:
      "Hoy, elige una dimensión y contrástala con un hecho concreto de esta semana. Si el número no coincide con el hecho, corrígelo.",
  },
};

const CA: Strings = {
  listJoin: " i ",
  dims: [
    {
      label: "la dimensió Física",
      blind:
        "El cos sol ser el primer que s'ajorna i l'últim que es mira. Com que el cansament arriba a poc a poc, es confon amb falta de ganes o de disciplina, i es mira de compensar exigint més en altres àrees.",
      experiment:
        "Avui, dona al cos una sola cosa concreta que fa dies que demana: una caminada de deu minuts, un àpat sense pantalla o anar a dormir mitja hora abans. Aquesta nit, apunta en una línia com has arribat al final del dia.",
    },
    {
      label: "la dimensió Mental",
      blind:
        "Quan l'atenció es dispersa, la sensació és de fer molt i no avançar. El soroll tapa el que passa, i és fàcil respondre amb més estímuls o més tasques en lloc d'aturar-se a mirar.",
      experiment:
        "Avui, fes una sola cosa durant deu minuts sense el telèfon a prop. Després, escriu quin pensament ocupava més espai del que es mereixia.",
    },
    {
      label: "la dimensió Social",
      blind:
        "Els vincles es descuiden sense que ningú ho noti a l'instant. Estar envoltat de gent o respondre missatges pot semblar presència, encara que faci dies que no estàs de debò amb ningú.",
      experiment:
        "Avui, parla amb una persona que t'importi sense fer res més alhora, encara que siguin cinc minuts. Fixa't en com et quedes després.",
    },
    {
      label: "la dimensió Intel·lectual",
      blind:
        "Aprendre per gust s'ajorna perquè mai no és urgent. Consumir informació tot el dia pot donar la sensació d'estar aprenent, encara que faci temps que no penses res amb calma.",
      experiment:
        "Avui, dedica quinze minuts a llegir o aprendre alguna cosa perquè t'interessa, no perquè toca. Sense subratllar per a ningú.",
    },
    {
      label: "la dimensió Espiritual",
      blind:
        "Quan el sentit queda en pausa, els dies s'omplen de tasques i tot i així queda una sensació d'anar en automàtic. És fàcil confondre estar ocupat amb estar orientat.",
      experiment:
        "Avui, abans de dormir, escriu una línia: en quin moment d'avui el que vas fer encaixava amb el que t'importa, i en quin moment no.",
    },
    {
      label: "la dimensió Financera",
      blind:
        "Els comptes que no es miren no desapareixen: ocupen espai mental a totes hores. Evitar-los dona alleujament una estona, però el soroll continua allà i sol sortir en forma de cansament o de decisions ajornades.",
      experiment:
        "Avui, obre els teus comptes durant cinc minuts i mira una sola cosa: una despesa, un rebut o una decisió pendent. No cal resoldre-la avui, només mirar-la.",
    },
  ],
  untouched: {
    title: "Encara no has mogut el Mapa",
    reading:
      "Les sis dimensions són al punt de partida. Mou les barres segons el que diu la teva setmana real, començant pel cos, i aquí apareixerà la lectura d'avui.",
    blind:
      "Puntuar-se de memòria sol sortir millor del que va ser la setmana. Abans de moure res, pensa en el teu descans, les teves converses i els teus comptes dels últims dies.",
    experiment: "Comença per la dimensió Física: com ha estat el teu cos aquests dies? Mou aquesta barra primer.",
  },
  bodyLowRestOk: {
    title: "El cos va al darrere",
    reading:
      "Avui {fisica} ({b}) queda clarament per sota de la resta, que es manté al voltant de {restAvg}. El que més et sosté és {support} ({s}). Quan el cos baixa, el cansament se sol notar després en l'atenció, la paciència i les decisions, encara que la resta sembli en ordre.",
    blind:
      "És fàcil continuar empenyent on ja tens control i llegir el cansament com a falta de ganes o de disciplina. El cos avisa tard, i mentrestant es compensa exigint més en altres àrees.",
  },
  bodyOkRestLow: {
    title: "El cos sosté; {low} demana atenció",
    reading:
      "Avui {fisica} ({b}) és entre el que millor sostens, mentre que {low} ({l}) queda clarament per sota. El cos et dona base, però allà hi ha avui el punt amb més marge. Empènyer més en allò físic no mourà el que està passant en aquest altre costat.",
    blind:
      "Quan el cos respon, és fàcil mesurar com estàs només per aquesta part i no mirar la resta. Així, el que es descuida en altres àrees passa desapercebut fins que pesa.",
  },
  bodyBottleneck: {
    title: "El cos és avui el coll d'ampolla",
    reading:
      "Avui {fisica} ({b}) és la dimensió més baixa. El que més et sosté és {support} ({s}). Si el cos està baix, convé començar per aquí: descans, moviment i energia condicionen com penses, com tractes els altres i com decideixes.",
    blind:
      "El cos sol ser el primer que s'ajorna i l'últim que es mira. Com que el cansament arriba a poc a poc, es confon amb falta de ganes o de disciplina, i es mira de compensar exigint més en altres àrees.",
  },
  bottleneck: {
    title: "{Low} és avui el punt amb més marge",
    reading:
      "Avui el que més et sosté és {support} ({s}), i per sota de la resta queda {low} ({l}). {Fisica} és a {b}. La diferència no és una fallada: assenyala on s'està estrenyent el teu marge ara mateix.",
    blind: "",
  },
  evenLow: {
    title: "Avui gairebé tot demana abaixar el ritme",
    reading:
      "Les sis dimensions són baixes i força iguals, al voltant de {avg}. No hi ha cap àrea que destaqui ni per dalt ni per baix. Més que un problema concret, la foto parla d'un desgast general.",
    blind:
      "Quan tot pesa alhora, és fàcil intentar arreglar-ho tot de cop amb un pla gran. Això sol esgotar més. En dies així, el que serveix és recuperar base, i la base comença pel cos.",
    experiment:
      "Avui no afegeixis res. Treu una exigència i cuida una sola cosa del cos: dormir, menjar amb calma o moure't una mica. Demà mira si alguna cosa canvia.",
  },
  evenHigh: {
    title: "Avui el conjunt està sostingut",
    reading:
      "Les sis dimensions són altes i força iguals, al voltant de {avg}. No apareix cap punt feble clar. És un bon moment per observar què funciona i què ho fa possible.",
    blind:
      "Quan tot va bé, es deixa de mirar. Els punts cecs se solen obrir just en aquestes etapes, sense avisar, perquè res no obliga a aturar-se.",
    experiment: "Avui, escriu una línia sobre què està sostenint aquests dies i què ho podria trencar. Mantén-ho, no ho canviïs.",
  },
  evenMid: {
    title: "Un mapa força igualat",
    reading:
      "Les sis dimensions són en un nivell mitjà i semblant, al voltant de {avg}. No hi ha cap àrea que cridi. {Fisica} és a {b}. Això també és informació: potser res no falla, però tampoc no hi ha res que estiguis mirant de prop.",
    blind:
      "Un mapa pla pot ser estabilitat o pot ser una foto feta de pressa, puntuant de memòria. La diferència apareix quan contrastes cada barra amb fets de la teva setmana real.",
    experiment:
      "Avui, tria una dimensió i contrasta-la amb un fet concret d'aquesta setmana. Si el número no coincideix amb el fet, corregeix-lo.",
  },
};

const EN: Strings = {
  listJoin: " and ",
  dims: [
    {
      label: "the Physical dimension",
      blind:
        "The body is usually the first thing postponed and the last thing looked at. Because tiredness builds slowly, it gets mistaken for a lack of will or discipline, and people try to make up for it by demanding more elsewhere.",
      experiment:
        "Today, give your body one concrete thing it has been asking for: a ten-minute walk, a meal without a screen, or going to bed half an hour earlier. Tonight, write one line about how you reached the end of the day.",
    },
    {
      label: "the Mental dimension",
      blind:
        "When attention scatters, it feels like doing a lot and getting nowhere. Noise covers what is happening, and it is easy to respond with more stimulation or more tasks instead of stopping to look.",
      experiment:
        "Today, do one thing for ten minutes with your phone out of reach. Afterwards, write down which thought took up more room than it deserved.",
    },
    {
      label: "the Social dimension",
      blind:
        "Relationships get neglected without anyone noticing right away. Being around people or answering messages can look like presence, even if you have gone days without really being with anyone.",
      experiment:
        "Today, talk with someone who matters to you without doing anything else at the same time, even for five minutes. Notice how you feel afterwards.",
    },
    {
      label: "the Intellectual dimension",
      blind:
        "Learning for its own sake gets postponed because it is never urgent. Taking in information all day can feel like learning, even if it has been a while since you thought anything through calmly.",
      experiment:
        "Today, spend fifteen minutes reading or learning something because it interests you, not because you have to. No notes for anyone else.",
    },
    {
      label: "the Spiritual dimension",
      blind:
        "When meaning is on pause, days fill up with tasks and still leave a feeling of running on autopilot. It is easy to confuse being busy with being oriented.",
      experiment:
        "Today, before sleeping, write one line: when today did what you did match what matters to you, and when did it not?",
    },
    {
      label: "the Financial dimension",
      blind:
        "Accounts you don't look at don't disappear: they take up mental space all the time. Avoiding them brings relief for a while, but the noise stays and often comes out as tiredness or postponed decisions.",
      experiment:
        "Today, open your accounts for five minutes and look at one thing: an expense, a bill or a pending decision. You don't have to solve it today, just look at it.",
    },
  ],
  untouched: {
    title: "You haven't moved the Map yet",
    reading:
      "The six dimensions are at the starting point. Move the bars according to what your real week says, starting with the body, and today's reading will appear here.",
    blind:
      "Scoring from memory usually comes out better than the week actually was. Before moving anything, think about your sleep, your conversations and your accounts over the last few days.",
    experiment: "Start with the Physical dimension: how has your body been these days? Move that bar first.",
  },
  bodyLowRestOk: {
    title: "The body is falling behind",
    reading:
      "Today {fisica} ({b}) is clearly below the rest, which stays around {restAvg}. What supports you most is {support} ({s}). When the body drops, tiredness tends to show up later in attention, patience and decisions, even if everything else seems in order.",
    blind:
      "It is easy to keep pushing where you already have control and read tiredness as a lack of will or discipline. The body warns late, and meanwhile it gets compensated by demanding more elsewhere.",
  },
  bodyOkRestLow: {
    title: "The body holds; {low} needs attention",
    reading:
      "Today {fisica} ({b}) is among what you hold best, while {low} ({l}) is clearly lower. The body gives you a base, but that is where there is most room today. Pushing harder physically won't move what is happening on that other side.",
    blind:
      "When the body responds, it is easy to judge how you are only by that part and not look at the rest. What gets neglected elsewhere then goes unnoticed until it weighs.",
  },
  bodyBottleneck: {
    title: "The body is today's bottleneck",
    reading:
      "Today {fisica} ({b}) is the lowest dimension. What supports you most is {support} ({s}). If the body is low, it makes sense to start there: rest, movement and energy shape how you think, how you treat others and how you decide.",
    blind:
      "The body is usually the first thing postponed and the last thing looked at. Because tiredness builds slowly, it gets mistaken for a lack of will or discipline, and people try to make up for it by demanding more elsewhere.",
  },
  bottleneck: {
    title: "{Low} is where there is most room today",
    reading:
      "Today what supports you most is {support} ({s}), and below the rest is {low} ({l}). {Fisica} is at {b}. The difference is not a failure: it shows where your room is narrowing right now.",
    blind: "",
  },
  evenLow: {
    title: "Today almost everything asks you to slow down",
    reading:
      "The six dimensions are low and fairly even, around {avg}. No area stands out, high or low. More than a specific problem, the picture speaks of general wear.",
    blind:
      "When everything weighs at once, it is easy to try to fix it all at once with a big plan. That usually drains more. On days like this, what helps is recovering a base, and the base starts with the body.",
    experiment:
      "Today, don't add anything. Drop one demand and take care of one thing for your body: sleep, eat calmly or move a little. Tomorrow, see if anything changes.",
  },
  evenHigh: {
    title: "Today the whole is holding",
    reading:
      "The six dimensions are high and fairly even, around {avg}. No clear weak point appears. It is a good moment to observe what is working and what makes it possible.",
    blind:
      "When everything goes well, people stop looking. Blind spots tend to open precisely in these periods, without warning, because nothing forces you to stop.",
    experiment: "Today, write one line about what is sustaining these days and what could break it. Keep it, don't change it.",
  },
  evenMid: {
    title: "A fairly even map",
    reading:
      "The six dimensions are at a similar, middle level, around {avg}. No area is calling out. {Fisica} is at {b}. That is information too: maybe nothing is failing, but nothing is being looked at closely either.",
    blind:
      "A flat map can be stability, or it can be a picture made in a hurry, scored from memory. The difference shows when you check each bar against facts from your real week.",
    experiment:
      "Today, pick one dimension and check it against one concrete fact from this week. If the number doesn't match the fact, correct it.",
  },
};

const STRINGS: Record<Lang, Strings> = { es: ES, ca: CA, en: EN };

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function round1(value: number, lang: Lang): string {
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return lang === "en" ? text : text.replace(".", ",");
}

function clampScore(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 5;
  return Math.min(10, Math.max(1, Math.round(number)));
}

export function normalizeScores(scores: unknown): number[] {
  const list = Array.isArray(scores) ? scores : [];
  return Array.from({ length: 6 }, (_, index) => clampScore(list[index] ?? 5));
}

export function readMap(scoresInput: number[], lang: Lang, touched = true): Reading {
  const t = STRINGS[lang] ?? ES;
  const scores = normalizeScores(scoresInput);
  const body = scores[0] ?? 5;
  const rest = scores.slice(1);
  const avg = scores.reduce((sum, value) => sum + value, 0) / scores.length;
  const restAvg = rest.reduce((sum, value) => sum + value, 0) / rest.length;
  const max = Math.max(...scores);
  const min = Math.min(...scores);
  const spread = max - min;

  // Lo que sostiene: la puntuación más alta; en empate, la dimensión anterior (el cuerpo primero).
  let supportIndex = 0;
  scores.forEach((value, index) => {
    if (value > (scores[supportIndex] ?? 0)) supportIndex = index;
  });
  // Cuello de botella: la puntuación más baja; si el cuerpo empata como más baja, el cuerpo es el ancla.
  let bottleneckIndex = 0;
  scores.forEach((value, index) => {
    if (value < (scores[bottleneckIndex] ?? 10)) bottleneckIndex = index;
  });

  const lowTies = scores
    .map((value, index) => ({ value, index }))
    .filter((item) => item.value === min)
    .map((item) => t.dims[item.index]?.label ?? "");
  const lowLabel =
    lowTies.length > 1 && lowTies.length < 6
      ? lowTies.slice(0, -1).join(", ") + t.listJoin + lowTies[lowTies.length - 1]
      : (t.dims[bottleneckIndex]?.label ?? "");

  const fisica = t.dims[0]?.label ?? "";
  const values = {
    fisica,
    Fisica: capitalize(fisica),
    b: body,
    restAvg: round1(restAvg, lang),
    avg: round1(avg, lang),
    support: t.dims[supportIndex]?.label ?? "",
    s: scores[supportIndex] ?? 5,
    low: lowLabel,
    Low: capitalize(lowLabel),
    l: min,
  };

  const dim = t.dims[bottleneckIndex] ?? t.dims[0]!;

  const make = (id: PatternId, block: Block, blind: string, experiment: string): Reading => ({
    id,
    title: fill(block.title, values),
    reading: fill(block.reading, values),
    blindSpot: blind,
    experiment,
    supportIndex,
    bottleneckIndex,
  });

  if (!touched && scores.every((value) => value === 5)) {
    return make("untouched", t.untouched, t.untouched.blind, t.untouched.experiment);
  }

  // Un mapa solo es «igualado» si ninguna dimensión se separa más de un punto.
  // Con dos puntos de diferencia ya hay una dimensión que queda por debajo, y el movimiento debe apuntar ahí.
  if (spread <= 1) {
    if (avg <= 4) return make("even_low", t.evenLow, t.evenLow.blind, t.evenLow.experiment ?? "");
    if (avg >= 7.5) return make("even_high", t.evenHigh, t.evenHigh.blind, t.evenHigh.experiment ?? "");
    // Nivel medio y parecido: si una sola dimensión queda un punto por debajo, el movimiento es el suyo; si no, el del cuerpo.
    const lowest = scores.filter((value) => value === min).length;
    const midExperiment =
      spread === 1 && (lowest === 1 || body !== min) ? dim.experiment : t.dims[0]!.experiment;
    return make("even_mid", t.evenMid, t.evenMid.blind, midExperiment);
  }

  if (body <= restAvg - 2 && restAvg >= 5) {
    return make("body_low_rest_ok", t.bodyLowRestOk, t.bodyLowRestOk.blind, t.dims[0]!.experiment);
  }

  if (body >= restAvg + 2 && min <= body - 3) {
    return make("body_ok_rest_low", t.bodyOkRestLow, t.bodyOkRestLow.blind, dim.experiment);
  }

  if (bottleneckIndex === 0) {
    return make("body_bottleneck", t.bodyBottleneck, t.bodyBottleneck.blind, t.dims[0]!.experiment);
  }

  return make("bottleneck", t.bottleneck, dim.blind, dim.experiment);
}

const TWO_MINUTE_STEPS: Record<Lang, string[]> = {
  es: [
    "Ponte de pie y mueve cada articulación, de los tobillos al cuello, sin prisa.",
    "Cierra los ojos y cuenta diez respiraciones lentas, sin hacer nada más.",
    "Escribe a alguien en quien hayas pensado esta semana y dile por qué.",
    "Lee una página de algo que tengas a mano y apunta la frase que te quedes.",
    "Sal fuera o asómate a una ventana y mira dos minutos sin el móvil.",
    "Mira en tu banco cuánto has gastado esta semana, solo para saberlo, sin juzgarte.",
  ],
  ca: [
    "Posa't dret i mou cada articulació, dels turmells al coll, sense pressa.",
    "Tanca els ulls i compta deu respiracions lentes, sense fer res més.",
    "Escriu a algú en qui hagis pensat aquesta setmana i digues-li per què.",
    "Llegeix una pàgina d'alguna cosa que tinguis a mà i apunta la frase amb què et quedis.",
    "Surt a fora o aboca't a una finestra i mira durant dos minuts sense el mòbil.",
    "Mira al banc quant has gastat aquesta setmana, només per saber-ho, sense jutjar-te.",
  ],
  en: [
    "Stand up and move each joint, from your ankles to your neck, without rushing.",
    "Close your eyes and count ten slow breaths, without doing anything else.",
    "Write to someone you've thought about this week and tell them why.",
    "Read a page of something you have nearby and jot down the sentence you want to keep.",
    "Go outside or look out of a window for two minutes without your phone.",
    "Check your bank to see how much you've spent this week, just to know, without judging yourself.",
  ],
};

export function lowestArea(scoresInput: number[], lang: Lang): { index: number; name: string; step: string } {
  const scores = normalizeScores(scoresInput);
  let index = 0;
  scores.forEach((value, i) => {
    if (value < scores[index]!) index = i;
  });
  return { index, name: DIMENSIONS[index]![lang].name, step: (TWO_MINUTE_STEPS[lang] ?? TWO_MINUTE_STEPS.es)[index] ?? "" };
}

export function dimensionName(index: number, lang: Lang): string {
  return DIMENSIONS[index]?.[lang].name ?? "";
}

/* ---------- Historial local ---------- */

export function readMapHistory(): MapSnapshot[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MAP_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
      .filter((item) => typeof item.at === "string" && !Number.isNaN(Date.parse(item.at)))
      .map((item) => ({
        at: item.at as string,
        scores: normalizeScores(item.scores),
        situation: typeof item.situation === "string" ? item.situation : "ordinary",
      }))
      .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  } catch {
    return [];
  }
}

function minuteKey(iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return date.getFullYear() + "-" + date.getMonth() + "-" + date.getDate() + " " + date.getHours() + ":" + date.getMinutes();
}

export function sameScores(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

/**
 * Guarda una foto del Mapa. Si la última foto es del mismo minuto, se sustituye
 * en lugar de duplicarla. Devuelve el historial resultante.
 */
export function saveMapSnapshot(scores: number[], situation: string, now = new Date()): MapSnapshot[] {
  const history = readMapHistory();
  const snapshot: MapSnapshot = { at: now.toISOString(), scores: normalizeScores(scores), situation };
  const last = history[history.length - 1];
  if (last && minuteKey(last.at) === minuteKey(now)) {
    history[history.length - 1] = snapshot;
  } else {
    history.push(snapshot);
  }
  const trimmed = history.slice(-60);
  try {
    window.localStorage.setItem(MAP_HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // Sin almacenamiento disponible: la lectura sigue funcionando.
  }
  return trimmed;
}

/**
 * Foto anterior con la que comparar: la última guardada, salvo que esa última
 * sea la foto de esta misma visita (guardada hoy con las mismas puntuaciones).
 */
export function previousSnapshot(history: MapSnapshot[], current: number[], now = new Date()): MapSnapshot | null {
  if (history.length === 0) return null;
  const last = history[history.length - 1]!;
  const sameDay = new Date(last.at).toDateString() === now.toDateString();
  const lastIsCurrent = sameDay && sameScores(last.scores, normalizeScores(current));
  if (lastIsCurrent) return history.length >= 2 ? history[history.length - 2]! : null;
  return last;
}

export function formatSnapshotDate(iso: string, lang: Lang): string {
  const date = new Date(iso);
  const locale = lang === "ca" ? "ca" : lang === "en" ? "en-GB" : "es";
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(date);
}

/* ---------- Puente Mapa → Hoy ---------- */

export type TodayBridge = {
  at: string;
  lang: Lang;
  scores: number[];
  patternId: PatternId;
  title: string;
  experiment: string;
};

export function writeTodayBridge(bridge: TodayBridge) {
  try {
    window.localStorage.setItem(TODAY_BRIDGE_KEY, JSON.stringify(bridge));
  } catch {
    // Sin almacenamiento: el Diario simplemente no mostrará el recordatorio.
  }
}

export function readTodayBridge(): TodayBridge | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(TODAY_BRIDGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed.at !== "string" || typeof parsed.title !== "string" || typeof parsed.experiment !== "string") {
      return null;
    }
    const lang: Lang = parsed.lang === "ca" || parsed.lang === "en" ? parsed.lang : "es";
    return {
      at: parsed.at,
      lang,
      scores: normalizeScores(parsed.scores),
      patternId: (typeof parsed.patternId === "string" ? parsed.patternId : "even_mid") as PatternId,
      title: parsed.title,
      experiment: parsed.experiment,
    };
  } catch {
    return null;
  }
}

export function hasStoredMap(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return Boolean(window.localStorage.getItem("pmS"));
  } catch {
    return false;
  }
}

export function isMapTouched(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MAP_TOUCHED_KEY) === "1";
  } catch {
    return false;
  }
}

export function markMapTouched() {
  try {
    window.localStorage.setItem(MAP_TOUCHED_KEY, "1");
  } catch {
    // ignorar
  }
}

/* ---------- Llegada del Mapa al Diario ---------- */

export const BRIDGE_APPLIED_KEY = "rom_today_bridge_applied";
const ARRIVAL_KEY = "rom_diary_arrival";
const DIARY_LEFT_KEY = "rom_diary_left";

type DiaryArrival = { at: string; returned: boolean };

/** Se llama al pulsar «Llevar este movimiento a Hoy». */
export function markDiaryArrival(at: string) {
  if (typeof window === "undefined") return;
  try {
    const arrival: DiaryArrival = { at, returned: false };
    window.sessionStorage.setItem(ARRIVAL_KEY, JSON.stringify(arrival));
    window.sessionStorage.removeItem(DIARY_LEFT_KEY);
  } catch {
    // Sin almacenamiento de sesión: el Diario mostrará la pregunta como antes.
  }
}

function readArrival(): DiaryArrival | null {
  try {
    const raw = window.sessionStorage.getItem(ARRIVAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DiaryArrival>;
    if (typeof parsed.at !== "string") return null;
    return { at: parsed.at, returned: parsed.returned === true };
  } catch {
    return null;
  }
}

function isReload() {
  try {
    const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    return entry?.type === "reload";
  } catch {
    return false;
  }
}

/**
 * Decide si la pregunta «¿Cómo fue este movimiento?» debe esperar.
 * Espera mientras la persona acaba de llegar desde el Mapa, también si recarga.
 * Cuando sale del Diario y vuelve en la misma sesión, deja de esperar.
 */
export function shouldDeferEvidence(moveAt: string): boolean {
  if (typeof window === "undefined") return false;
  const arrival = readArrival();
  if (!arrival || arrival.at !== moveAt) return false;
  if (arrival.returned) return false;
  let left = false;
  try {
    left = window.sessionStorage.getItem(DIARY_LEFT_KEY) === arrival.at;
  } catch {
    left = false;
  }
  if (left && !isReload()) {
    try {
      window.sessionStorage.setItem(ARRIVAL_KEY, JSON.stringify({ at: arrival.at, returned: true }));
      window.sessionStorage.removeItem(DIARY_LEFT_KEY);
    } catch {
      // ignorar
    }
    return false;
  }
  return true;
}

/** Marca que se salió del Diario, para reconocer el regreso posterior. */
export function markDiaryLeft() {
  if (typeof window === "undefined") return;
  const arrival = readArrival();
  if (!arrival || arrival.returned) return;
  try {
    window.sessionStorage.setItem(DIARY_LEFT_KEY, arrival.at);
  } catch {
    // ignorar
  }
}

export function readAppliedBridge(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(BRIDGE_APPLIED_KEY);
  } catch {
    return null;
  }
}

export function writeAppliedBridge(at: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BRIDGE_APPLIED_KEY, at);
  } catch {
    // ignorar
  }
}
