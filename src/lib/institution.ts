export const institution = "WORLD CONNECTOR";
export const contactRecipient = "notifications@worldconnector.com";
export const categories = [
  {
    name: "Procesos de paz",
    question: "¿Cuáles son las etapas fundamentales para diseñar un proceso de paz inclusivo?",
    icon: "peace",
  },
  {
    name: "Negociación y mediación",
    question: "¿Qué condiciones favorecen una mediación política eficaz y neutral?",
    icon: "dialogue",
  },
  {
    name: "Análisis de conflictos",
    question: "¿Cómo elaborar un mapa de actores y causas de un conflicto político?",
    icon: "analysis",
  },
  {
    name: "Justicia transicional",
    question: "¿Cómo se articulan verdad, justicia, reparación y garantías de no repetición?",
    icon: "justice",
  },
  {
    name: "Derecho internacional",
    question:
      "¿Qué principios del derecho internacional humanitario son relevantes para una negociación de paz?",
    icon: "law",
  },
  {
    name: "Experiencias comparadas",
    question:
      "Compara las lecciones de los procesos de paz de Colombia e Irlanda del Norte, indicando fuentes verificables.",
    icon: "world",
  },
  {
    name: "Acuerdos políticos",
    question:
      "¿Qué mecanismos de implementación y seguimiento debe contemplar un acuerdo político?",
    icon: "agreement",
  },
  {
    name: "Construcción institucional",
    question: "¿Qué prioridades institucionales conviene evaluar en un escenario de posconflicto?",
    icon: "institution",
  },
  {
    name: "Reconciliación y posconflicto",
    question: "¿Cómo diseñar una estrategia de reconciliación que incluya a las víctimas?",
    icon: "reconcile",
  },
  {
    name: "Escenarios políticos",
    question:
      "¿Cómo construir escenarios políticos distinguiendo evidencia, hipótesis e incertidumbre?",
    icon: "scenario",
  },
];
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | WORLD CONNECTOR` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | WORLD CONNECTOR` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
