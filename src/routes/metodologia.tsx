import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, ContentSection } from "@/components/platform/content-page";
import { pageHead } from "@/lib/institution";
const principles = [
  [
    "Rigor analítico",
    "Delimitamos la pregunta, identificamos sus supuestos y distinguimos la evidencia de las inferencias. Las recomendaciones incorporan riesgos, alternativas y limitaciones.",
  ],
  [
    "Imparcialidad",
    "No promovemos partidos, ideologías ni posiciones de los actores de un conflicto. Exponemos perspectivas relevantes sin presentar opiniones como hechos.",
  ],
  [
    "Evidencia verificable",
    "Las afirmaciones deben apoyarse en fuentes identificables. Cuando la información es insuficiente, contradictoria o no está actualizada, lo señalamos expresamente.",
  ],
  [
    "Perspectiva comparada",
    "Contrastamos experiencias internacionales atendiendo a sus diferencias históricas, jurídicas e institucionales. Una experiencia no se traslada automáticamente a otro contexto.",
  ],
  [
    "Tratamiento responsable de la información",
    "El historial se separa por usuario y requiere acceso a una cuenta. No deben introducirse datos sensibles, secretos de Estado ni información clasificada.",
  ],
  [
    "Enfoque institucional",
    "La herramienta aporta apoyo técnico a profesionales y organizaciones. La decisión y la evaluación final corresponden a personas competentes.",
  ],
];
export const Route = createFileRoute("/metodologia")({
  head: () =>
    pageHead(
      "Metodología de análisis",
      "Rigor, imparcialidad, evidencia verificable y perspectiva comparada en la metodología de WORLD CONNECTOR.",
    ),
  component: () => (
    <ContentPage
      eyebrow="NUESTRO ENFOQUE"
      title="Rigor para comprender. Criterio para decidir."
      intro="El análisis útil no elimina la complejidad: la hace comprensible, explicita sus incertidumbres y permite evaluar opciones con responsabilidad."
    >
      {principles.map(([title, text]) => (
        <ContentSection key={title} title={title ?? ""}>
          <p>{text}</p>
        </ContentSection>
      ))}
    </ContentPage>
  ),
});
