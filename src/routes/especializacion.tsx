import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage } from "@/components/platform/content-page";
import { categories, pageHead } from "@/lib/institution";
import { ArrowUpRight } from "lucide-react";
export const Route = createFileRoute("/especializacion")({
  head: () =>
    pageHead(
      "Áreas de especialización",
      "Diez áreas de asesoría técnica en paz, negociación, conflictos, justicia transicional y construcción institucional.",
    ),
  component: () => (
    <ContentPage
      eyebrow="CONOCIMIENTO ESPECIALIZADO"
      title="La paz requiere múltiples perspectivas."
      intro="Un enfoque interdisciplinario para comprender los conflictos, acompañar el diálogo y evaluar las condiciones de acuerdos sostenibles."
    >
      <div className="grid sm:grid-cols-2 gap-x-10 mt-10">
        {categories.map((c, i) => (
          <section className="border-t py-6" key={c.name}>
            <div className="text-xs text-gold mb-3">{String(i + 1).padStart(2, "0")}</div>
            <h2 className="editorial-heading text-lg mb-3">{c.name}</h2>
            <p className="text-xs leading-6 text-muted-foreground">{c.question}</p>
            <Link to="/" className="inline-flex items-center gap-2 text-xs text-primary mt-4">
              Consultar al asesor
              <ArrowUpRight size={13} />
            </Link>
          </section>
        ))}
      </div>
    </ContentPage>
  ),
});
