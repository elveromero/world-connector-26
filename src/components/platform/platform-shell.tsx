import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Home,
  MessagesSquare,
  Layers3,
  Compass,
  ShieldCheck,
  Mail,
  Plus,
  ChevronDown,
  Menu,
  X,
  MessageSquare,
  Trash2,
  LogOut,
  Globe2,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { listThreads, newThread, removeThread } from "@/lib/consultations.functions";
import { useAccount } from "./auth-provider";
import { toast } from "sonner";
const navigation = [
  { to: "/inicio", label: "Inicio", icon: Home },
  { to: "/", label: "Asistente de IA", icon: MessagesSquare },
  { to: "/especializacion", label: "Áreas de especialización", icon: Layers3 },
  { to: "/metodologia", label: "Metodología", icon: Compass },
  { to: "/confiabilidad", label: "Principios y confiabilidad", icon: ShieldCheck },
  { to: "/contacto", label: "Contacto institucional", icon: Mail },
] as const;
export function Brand() {
  return (
    <div className="brand">
      <img src="/world-connector-logo.svg" alt="" />
      <div>
        <div className="brand-name">
          WORLD
          <br />
          CONNECTOR
        </div>
        <div className="brand-caption">DIÁLOGO · DIPLOMACIA · PAZ</div>
      </div>
    </div>
  );
}
export function PlatformShell({ children }: { children: ReactNode }) {
  const { user } = useAccount();
  const location = useLocation();
  const navigate = useNavigate();
  const queries = useQueryClient();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const create = useServerFn(newThread);
  const erase = useServerFn(removeThread);
  const threads = useQuery({
    queryKey: ["threads", user?.id],
    queryFn: () => listThreads(),
    enabled: !!user,
  });
  const authPage = location.pathname.startsWith("/auth");
  if (authPage) return <>{children}</>;
  const activeLabel = location.pathname.startsWith("/consulta/")
    ? "Asistente de IA"
    : (navigation.find((n) => n.to === location.pathname)?.label ?? "Asistente de IA");
  async function makeThread() {
    if (!user) {
      await navigate({ to: "/auth" });
      return;
    }
    setCreating(true);
    try {
      const t = await create();
      await queries.invalidateQueries({ queryKey: ["threads"] });
      setOpen(false);
      await navigate({ to: "/consulta/$threadId", params: { threadId: t.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No fue posible crear la consulta.");
    } finally {
      setCreating(false);
    }
  }
  return (
    <div className="app-shell">
      <aside className={`sidebar-shell ${open ? "mobile-open" : ""}`}>
        <div className="flex items-start justify-between">
          <Link to="/" onClick={() => setOpen(false)} aria-label="WORLD CONNECTOR">
            <Brand />
          </Link>
          {open && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Cerrar menú"
              onClick={() => setOpen(false)}
            >
              <X />
            </Button>
          )}
        </div>
        <div className="mt-9 mb-3 px-3 eyebrow">PLATAFORMA INSTITUCIONAL</div>
        <nav className="space-y-1">
          {navigation.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="nav-link"
              data-active={
                n.to === "/" ? activeLabel === "Asistente de IA" : location.pathname === n.to
              }
            >
              <n.icon size={17} />
              <span>{n.label}</span>
              {n.to === "/" && <span className="ml-auto size-1.5 rounded-full bg-primary" />}
            </Link>
          ))}
        </nav>
        <div className="mt-7 border-t pt-5">
          <div className="flex justify-between items-center px-3">
            <span className="eyebrow">MIS CONVERSACIONES</span>
            <Button
              variant="ghost"
              size="icon-sm"
              title="Nueva conversación"
              aria-label="Nueva conversación"
              disabled={creating}
              onClick={() => void makeThread()}
            >
              <Plus size={15} />
            </Button>
          </div>
        </div>
        <div className="mt-2 flex-1 overflow-y-auto min-h-16">
          {user ? (
            threads.isError ? (
              <p className="px-3 text-xs text-destructive">No se pudo cargar el historial.</p>
            ) : threads.data?.length ? (
              threads.data.map((t) => (
                <div key={t.id} className="flex items-center gap-1 group">
                  <Link
                    to="/consulta/$threadId"
                    params={{ threadId: t.id }}
                    onClick={() => setOpen(false)}
                    className="nav-link min-w-0 flex-1"
                    data-active={location.pathname === `/consulta/${t.id}`}
                  >
                    <MessageSquare size={14} className="shrink-0" />
                    <span className="truncate text-xs">{t.title}</span>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="shrink-0 opacity-60"
                    aria-label={`Eliminar ${t.title}`}
                    title="Eliminar conversación"
                    onClick={async () => {
                      if (!window.confirm("¿Eliminar esta conversación y todos sus mensajes?"))
                        return;
                      try {
                        await erase({ data: { id: t.id } });
                        await queries.invalidateQueries({ queryKey: ["threads"] });
                        if (location.pathname === `/consulta/${t.id}`) await navigate({ to: "/" });
                      } catch {
                        toast.error("No fue posible eliminar la conversación.");
                      }
                    }}
                  >
                    <Trash2 size={13} />
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground px-3 pt-4 leading-6">
                Aún no tienes conversaciones.
              </p>
            )
          ) : (
            <p className="text-xs text-muted-foreground px-3 pt-4 leading-6">
              Inicia sesión para acceder a tu historial privado.
            </p>
          )}
        </div>
        <div className="border-t pt-4">
          <div className="flex gap-2 items-center text-xs text-primary px-3 mb-4">
            <ShieldCheck size={15} />
            <span>Independencia e imparcialidad</span>
          </div>
          {user ? (
            <div className="flex items-center gap-2">
              <span className="size-8 grid place-items-center rounded-full bg-accent text-primary text-xs font-semibold">
                {user.email?.slice(0, 2).toUpperCase() ?? "WC"}
              </span>
              <span className="text-xs truncate flex-1">{user.email}</span>
              <Button
                size="icon-sm"
                variant="ghost"
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                onClick={async () => {
                  await supabase.auth.signOut();
                  await navigate({ to: "/" });
                }}
              >
                <LogOut />
              </Button>
            </div>
          ) : (
            <Button asChild variant="outline" className="w-full text-xs">
              <Link to="/auth">
                Acceso institucional <ArrowUpRight size={14} />
              </Link>
            </Button>
          )}
        </div>
      </aside>
      <main className="min-w-0">
        <header className="workspace-header">
          <div className="desktop-header-label flex gap-3 items-center">
            <span className="text-xs text-muted-foreground">WORLD CONNECTOR</span>
            <span className="text-border">/</span>
            <span className="text-xs font-medium">{activeLabel}</span>
          </div>
          <div className="mobile-brand">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu />
            </Button>
            <span>WORLD CONNECTOR</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Globe2 size={14} /> ES <ChevronDown size={12} />
            </span>
            <Button
              onClick={() => void makeThread()}
              disabled={creating}
              variant="institutional"
              size="sm"
              className="text-xs"
            >
              <Plus size={14} />
              <span>Nueva consulta</span>
            </Button>
          </div>
        </header>
        {children}
        <footer className="flex justify-between flex-wrap gap-3 border-t px-6 py-4 text-[10px] text-muted-foreground">
          <span>© 2026 WORLD CONNECTOR</span>
          <Link to="/confiabilidad">Rigor analítico. Diálogo informado. Paz sostenible.</Link>
        </footer>
      </main>
    </div>
  );
}
