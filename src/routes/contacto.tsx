import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ContentPage } from "@/components/platform/content-page";
import { useAccount } from "@/components/platform/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContact } from "@/lib/consultations.functions";
import { pageHead } from "@/lib/institution";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
export const Route = createFileRoute("/contacto")({
  head: () =>
    pageHead(
      "Contacto institucional",
      "Presenta una solicitud de asesoría profesional a WORLD CONNECTOR sobre diálogo, negociación y construcción de paz.",
    ),
  component: ContactPage,
});
function ContactPage() {
  const { user } = useAccount();
  const submit = useServerFn(submitContact);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  return (
    <ContentPage
      eyebrow="CONTACTO INSTITUCIONAL"
      title="Conversemos sobre los desafíos del diálogo."
      intro="Presenta una solicitud de asesoría o colaboración profesional. Evita incluir información sensible en esta primera comunicación."
    >
      {sent ? (
        <div role="status" className="mt-10 border-t pt-8">
          <CheckCircle2 className="text-primary mb-4" />
          <h2 className="editorial-heading text-xl mb-3">Solicitud registrada</h2>
          <p className="text-sm text-muted-foreground leading-7">
            Tu solicitud se ha guardado correctamente. La entrega por correo al equipo aún no está
            configurada; no podemos confirmar una fecha de respuesta.
          </p>
          <Button variant="outline" className="mt-5" onClick={() => setSent(false)}>
            Enviar otra solicitud
          </Button>
        </div>
      ) : (
        <form
          className="mt-10 space-y-5 max-w-[650px]"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!user) return;
            setBusy(true);
            setError("");
            const f = new FormData(e.currentTarget);
            try {
              await submit({
                data: {
                  name: String(f.get("name")),
                  organization: String(f.get("organization")),
                  email: String(f.get("email")),
                  subject: String(f.get("subject")),
                  message: String(f.get("message")),
                },
              });
              setSent(true);
            } catch (err) {
              setError(err instanceof Error ? err.message : "No fue posible enviar la solicitud.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="contact-name" className="field-label">
                Nombre completo
              </label>
              <Input id="contact-name" name="name" required minLength={2} />
            </div>
            <div>
              <label htmlFor="organization" className="field-label">
                Organización o institución
              </label>
              <Input id="organization" name="organization" required minLength={2} />
            </div>
          </div>
          <div>
            <label htmlFor="contact-email" className="field-label">
              Correo institucional
            </label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              required
              defaultValue={user?.email ?? ""}
            />
          </div>
          <div>
            <label htmlFor="subject" className="field-label">
              Asunto
            </label>
            <Input id="subject" name="subject" required minLength={2} />
          </div>
          <div>
            <label htmlFor="contact-message" className="field-label">
              Solicitud de asesoría
            </label>
            <Textarea id="contact-message" name="message" rows={6} required minLength={10} />
          </div>
          <p className="text-[11px] text-muted-foreground leading-6">
            La solicitud queda guardada en la plataforma. No incluyas información clasificada ni
            datos sensibles.
          </p>
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          {user ? (
            <Button disabled={busy}>
              {busy ? "Registrando…" : "Registrar solicitud"}
              <ArrowUpRight />
            </Button>
          ) : (
            <Button asChild>
              <Link to="/auth">
                Iniciar sesión para registrar la solicitud
                <ArrowUpRight />
              </Link>
            </Button>
          )}
        </form>
      )}
    </ContentPage>
  );
}
