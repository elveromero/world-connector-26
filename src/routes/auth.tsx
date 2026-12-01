import { useState, useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Brand } from "@/components/platform/platform-shell";
import { useAccount } from "@/components/platform/auth-provider";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { pageHead } from "@/lib/institution";
export const Route = createFileRoute("/auth")({
  head: () =>
    pageHead(
      "Acceso institucional",
      "Accede a tu cuenta privada de WORLD CONNECTOR y conserva tus conversaciones especializadas.",
    ),
  component: AuthPage,
});
function AuthPage() {
  const { user } = useAccount();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (user) {
      void navigate({ to: "/" });
    }
  }, [user, navigate]);
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) setError("No fue posible iniciar sesión. Inténtalo de nuevo.");
    } catch {
      setError("No fue posible conectar el acceso.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-panel">
        <Link to="/">
          <Brand />
        </Link>
        <h1 className="editorial-heading text-2xl mt-8 mb-3">
          {mode === "signup"
            ? "Crea tu cuenta privada"
            : mode === "reset"
              ? "Recupera tu acceso"
              : "Acceso institucional"}
        </h1>
        <p className="text-xs leading-6 text-muted-foreground mb-6">
          {mode === "reset"
            ? "Recibirás un enlace seguro para cambiar tu contraseña."
            : "Tus conversaciones, reunidas en un espacio personal."}
        </p>
        {notice && (
          <p role="status" className="bg-accent text-primary text-xs leading-6 p-3 mb-4">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="text-destructive text-xs leading-6 mb-4">
            {error}
          </p>
        )}
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            setNotice("");
            setBusy(true);
            const form = new FormData(e.currentTarget);
            const email = String(form.get("email"));
            const password = String(form.get("password") ?? "");
            try {
              if (mode === "reset") {
                const r = await supabase.auth.resetPasswordForEmail(email, {
                  redirectTo: `${window.location.origin}/auth/reset`,
                });
                if (r.error) throw r.error;
                setNotice(
                  "Si existe una cuenta con este correo, recibirás un enlace para restablecer la contraseña.",
                );
              } else if (mode === "signup") {
                const r = await supabase.auth.signUp({
                  email,
                  password,
                  options: { emailRedirectTo: window.location.origin },
                });
                if (r.error) throw r.error;
                setNotice("Revisa tu correo y confirma tu cuenta antes de iniciar sesión.");
              } else {
                const r = await supabase.auth.signInWithPassword({ email, password });
                if (r.error) throw r.error;
                await navigate({ to: "/" });
              }
            } catch (err) {
              setError(
                err instanceof Error && err.message.includes("Invalid login")
                  ? "El correo o la contraseña no son correctos."
                  : err instanceof Error && err.message.includes("Email not confirmed")
                    ? "Confirma tu cuenta desde el enlace enviado a tu correo."
                    : "No fue posible completar la solicitud. Revisa los datos e inténtalo de nuevo.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <div>
            <label className="field-label" htmlFor="email">
              Correo electrónico
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="nombre@institucion.org"
            />
          </div>
          {mode !== "reset" && (
            <div>
              <label className="field-label" htmlFor="password">
                Contraseña
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
            </div>
          )}
          <Button variant="institutional" className="w-full" disabled={busy}>
            {busy
              ? "Procesando…"
              : mode === "signup"
                ? "Crear cuenta"
                : mode === "reset"
                  ? "Enviar enlace"
                  : "Iniciar sesión"}
          </Button>
        </form>
        {mode !== "reset" && (
          <>
            <div className="flex gap-3 items-center my-5 text-[10px] text-muted-foreground">
              <span className="h-px flex-1 bg-border" />O CONTINÚA CON
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="space-y-2">
              <Button
                variant="google"
                className="w-full"
                disabled={busy}
                onClick={() => void social("google")}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                Continuar con Google
              </Button>
              <Button
                variant="outline"
                className="w-full"
                disabled={busy}
                onClick={() => void social("lovable")}
              >
                <LovableMark />
                Continuar con Lovable
              </Button>
            </div>
          </>
        )}
        <div className="mt-5 text-center">
          <Button
            variant="link"
            size="sm"
            className="text-xs"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setNotice("");
              setError("");
            }}
          >
            {mode === "login" ? "¿No tienes cuenta? Regístrate" : "Volver al inicio de sesión"}
          </Button>
          {mode === "login" && (
            <Button
              variant="link"
              className="text-xs text-muted-foreground"
              size="sm"
              onClick={() => {
                setMode("reset");
                setNotice("");
                setError("");
              }}
            >
              Olvidé mi contraseña
            </Button>
          )}
        </div>
        <p className="text-[10px] text-muted-foreground leading-5 border-t mt-5 pt-4">
          No compartas información clasificada ni datos sensibles.{" "}
          <Link to="/confiabilidad" className="underline">
            Consulta nuestros límites y el tratamiento del historial.
          </Link>
        </p>
      </div>
    </div>
  );
}
