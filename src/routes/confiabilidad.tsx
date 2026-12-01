import { createFileRoute } from "@tanstack/react-router";
import { ContentPage, ContentSection } from "@/components/platform/content-page";
import { pageHead } from "@/lib/institution";
export const Route = createFileRoute("/confiabilidad")({
  head: () =>
    pageHead(
      "Principios, fuentes y limitaciones",
      "Conoce cómo WORLD CONNECTOR diferencia fuentes externas, conocimiento general, incertidumbre y límites de su asistente.",
    ),
  component: () => (
    <ContentPage
      eyebrow="TRANSPARENCIA Y RESPONSABILIDAD"
      title="La confianza empieza por reconocer los límites."
      intro="El asistente es una herramienta de apoyo técnico y analítico. No reemplaza a asesores políticos, diplomáticos, juristas ni negociadores profesionales."
    >
      <ContentSection title="Imparcialidad política">
        <p>
          El asistente no favorece partidos, gobiernos, ideologías ni actores armados. Distingue
          hechos documentados, interpretaciones, hipótesis y recomendaciones, y expone perspectivas
          relevantes cuando existe controversia.
        </p>
      </ContentSection>
      <ContentSection title="Jerarquía de fuentes">
        <ol className="list-decimal pl-5 space-y-3">
          <li>
            <strong>Institucionales y oficiales.</strong> Naciones Unidas, OEA, Unión Europea,
            tribunales internacionales, Banco Mundial e instituciones nacionales competentes.
          </li>
          <li>
            <strong>Académicas.</strong> Universidades reconocidas, revistas revisadas por pares y
            centros de investigación.
          </li>
          <li>
            <strong>Organizaciones especializadas.</strong> International Crisis Group, SIPRI,
            Institute for Economics & Peace, IISS y organizaciones reconocidas de derechos humanos.
          </li>
          <li>
            <strong>Medios de comunicación.</strong> Fuentes complementarias para acontecimientos
            recientes, no sustitutos de la evidencia primaria.
          </li>
        </ol>
      </ContentSection>
      <ContentSection title="Qué se ha consultado y qué no">
        <p>
          Las referencias enlazadas bajo una respuesta corresponden a citas devueltas por la
          búsqueda externa. El conocimiento general del modelo no se considera por sí mismo
          evidencia verificada. La consulta de una fuente no garantiza su exactitud: contrasta
          siempre el documento original y su fecha.
        </p>
        <p className="mt-4">
          La base de conocimiento institucional aún no contiene documentos. Ninguna respuesta debe
          presentarse como basada en documentos internos recuperados. La incorporación de un corpus
          institucional y su validación documental están pendientes.
        </p>
      </ContentSection>
      <ContentSection title="Límites del análisis">
        <ul className="list-disc pl-5 space-y-2">
          <li>Puede contener errores, información incompleta o desactualizada.</li>
          <li>
            No tiene capacidad de confirmar por sí mismo todos los acontecimientos en tiempo real.
          </li>
          <li>No garantiza resultados políticos o negociadores.</li>
          <li>No es una fuente de autoridad jurídica definitiva.</li>
          <li>Las recomendaciones requieren revisión profesional antes de aplicarse.</li>
        </ul>
        <p className="mt-4">
          Cuando la evidencia no permite una conclusión, el asistente debe abstenerse de formularla
          y señalar la limitación.
        </p>
      </ContentSection>
      <ContentSection title="Privacidad, historial y datos sensibles">
        <p>
          Las conversaciones se guardan en tu cuenta privada y solo se pueden consultar desde una
          sesión autorizada. Puedes eliminar cada conversación desde el historial; se eliminan
          también sus mensajes de la aplicación. No se ha definido una eliminación automática por
          antigüedad. El tratamiento de copias de seguridad depende de las condiciones de Lovable
          Cloud.
        </p>
        <p className="mt-4">
          El contenido de la consulta y el historial necesario se envían al servicio de IA para
          generar respuestas; no activamos un proceso propio de entrenamiento con las
          conversaciones. Esto no equivale a una garantía absoluta sobre los proveedores. No
          introduzcas información clasificada, secretos de Estado ni datos personales o políticos
          sensibles. Deben revisarse las condiciones de los proveedores y la política institucional
          antes de un despliegue con información sensible.
        </p>
      </ContentSection>
    </ContentPage>
  ),
});
