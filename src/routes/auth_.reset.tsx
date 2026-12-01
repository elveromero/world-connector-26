import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/institution";
export const Route = createFileRoute("/auth_/reset")({
  head: () =>
    pageHead(
      "Nueva contraseña",
      "Restablece de forma segura la contraseña de tu cuenta WORLD CONNECTOR.",
    ),
  component: ResetPage,
});
function ResetPage() {
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="auth-page">
      <form
        className="auth-panel space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const password = String(new FormData(e.currentTarget).get("password"));
          const { error } = await supabase.auth.updateUser({ password });
          setNotice(
            error
              ? "No se pudo cambiar la contraseña. Solicita un nuevo enlace de recuperación."
              : "Contraseña actualizada. Ya puedes continuar.",
          );
          setBusy(false);
        }}
      >
        <h1 className="editorial-heading text-2xl">Nueva contraseña</h1>
        <label className="field-label" htmlFor="new-password">
          Contraseña nueva
        </label>
        <Input
          id="new-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
        <Button className="w-full" disabled={busy}>
          Guardar contraseña
        </Button>
        {notice && (
          <p role="status" className="text-xs leading-6">
            {notice}
          </p>
        )}
        <Button asChild variant="link">
          <Link to="/">Volver a WORLD CONNECTOR</Link>
        </Button>
      </form>
    </div>
  );
}
