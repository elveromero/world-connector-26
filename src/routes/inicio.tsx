import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ContentSection } from "@/components/platform/content-page";
import { ArrowUpRight, Handshake, Globe2, Scale } from "lucide-react";
import { pageHead } from "@/lib/institution";
import hall from "@/assets/diplomacy-hall.png.asset.json";
export const Route = createFileRoute("/inicio")({
  head: () =>
    pageHead(
      "Asesoría política internacional",
      "WORLD CONNECTOR: inteligencia estratégica para el diálogo, la negociación política y la construcción de paz.",
    ),
  component: HomePage,
});
function HomePage() {
  return (
    <>
      <section className="institutional-cover min-h-[420px]">
        <img src={hall.url} alt="Sala de diálogo internacional; imagen conceptual" />
        <div className="cover-content pt-14">
          <div className="cover-eyebrow">DIÁLOGO · DIPLOMACIA · PAZ</div>
          <h1>WORLD CONNECTOR</h1>
          <div className="editorial-heading text-[28px] leading-relaxed mb-4">
            Inteligencia estratégica para la construcción de paz.
          </div>
          <p>
            Conocimiento, análisis y asesoría especializada para acompañar procesos de diálogo,
            negociación política y construcción de paz en escenarios nacionales e internacionales.
          </p>
          <Button asChild variant="secondary" className="mt-6">
            <Link to="/">
              Consultar al asistente de IA
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <div className="content-page pt-10">
        <div className="eyebrow">UNA PERSPECTIVA INSTITUCIONAL E INDEPENDIENTE</div>
        <ContentSection title="Conectar perspectivas. Construir acuerdos.">
          <p>
            WORLD CONNECTOR es una plataforma de asesoría política internacional orientada a
            gobiernos, Estados, organizaciones e instituciones que participan en procesos de paz.
            Nuestro propósito es contribuir a un diálogo informado, mediante análisis técnico,
            evidencia y comprensión de las distintas perspectivas.
          </p>
        </ContentSection>
        <div className="grid sm:grid-cols-3 gap-8 mt-10">
          {[
            [
              Handshake,
              "Diálogo y negociación",
              "Condiciones, actores y mecanismos para facilitar acuerdos.",
            ],
            [
              Globe2,
              "Perspectiva internacional",
              "Experiencias comparadas y marcos multilaterales.",
            ],
            [
              Scale,
              "Paz e institucionalidad",
              "Justicia transicional, reconciliación y gobernabilidad.",
            ],
          ].map(([Icon, title, text], i) => {
            const IconComponent = i === 0 ? Handshake : i === 1 ? Globe2 : Scale;
            return (
              <section key={String(title)}>
                <IconComponent className="text-primary mb-4" />
                <h2 className="text-sm font-semibold mb-2">{String(title)}</h2>
                <p className="text-xs text-muted-foreground leading-6">{String(text)}</p>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
