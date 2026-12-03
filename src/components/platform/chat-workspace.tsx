import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  Handshake,
  Scale,
  Globe2,
  Network,
  Landmark,
  ShieldCheck,
  BookOpen,
  Copy,
  Download,
  ChevronDown,
  Check,
  LockKeyhole,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Tool, ToolHeader, ToolContent } from "@/components/ai-elements/tool";
import { useAccount } from "./auth-provider";
import { newThread } from "@/lib/consultations.functions";
import { listFreeModels } from "@/lib/free-models.functions";
import { preferredModel } from "@/lib/free-models";
import { categories } from "@/lib/institution";
import { messageText, streamEventSchema, type ConsultationMessage } from "@/lib/chat-contract";
import { supabase } from "@/integrations/supabase/client";
import hall from "@/assets/diplomacy-hall.png.asset.json";
const icons = [Handshake, Network, Globe2, Scale, Landmark, BookOpen];
export function ChatWorkspace({
  threadId,
  initialMessages = [],
  title,
}: {
  threadId?: string;
  initialMessages?: ConsultationMessage[];
  title?: string;
}) {
  const { user } = useAccount();
  const navigate = useNavigate();
  const queries = useQueryClient();
  const create = useServerFn(newThread);
  const [messages, setMessages] = useState<ConsultationMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming" | "error">("ready");
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState("");
  const fetchModels = useServerFn(listFreeModels);
  const catalog = useQuery({ queryKey: ["free-models"], queryFn: () => fetchModels(), staleTime: 300_000 });
  const freeModels = catalog.data?.models ?? [];
  const [model, setModel] = useState(preferredModel);
  useEffect(() => {
    const saved = localStorage.getItem("free-model");
    if (saved) setModel(saved);
  }, []);
  const chosenModel = freeModels.some((m) => m.id === model) ? model : (freeModels[0]?.id ?? "");
  const catalogError = catalog.isError
    ? "No se pudo consultar el catálogo de modelos gratuitos. Revisa tu conexión."
    : (catalog.data?.error ?? "");
  const textarea = useRef<HTMLTextAreaElement | null>(null);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => {
    textarea.current?.focus({ preventScroll: true });
    return () => {
      /* Leaving the page does not automatically repeat or abort inference. */
    };
  }, [threadId]);
  const busy = status === "submitted" || status === "streaming";
  async function send(text: string) {
    if (!text.trim() || busy) return;
    if (user && !chosenModel) {
      setError(catalogError || "No hay modelos gratuitos disponibles ahora. Inténtalo más tarde.");
      return;
    }
    if (!user) {
      sessionStorage.setItem("pending-consultation", text);
      await navigate({ to: "/auth" });
      return;
    }
    let active = threadId;
    if (!active) {
      try {
        const t = await create();
        active = t.id;
        sessionStorage.setItem(`draft-${t.id}`, text);
        await queries.invalidateQueries({ queryKey: ["threads"] });
        await navigate({ to: "/consulta/$threadId", params: { threadId: t.id } });
        return;
      } catch {
        toast.error("No fue posible iniciar la conversación.");
        return;
      }
    }
    setError("");
    setInput("");
    setStatus("submitted");
    textarea.current?.focus({ preventScroll: true });
    const assistantId = crypto.randomUUID();
    const question: ConsultationMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text }],
    };
    setMessages((prev) => [...prev, question]);
    const controller = new AbortController();
    abort.current = controller;
    let textBuffer = "";
    const assistant: ConsultationMessage = { id: assistantId, role: "assistant", parts: [] };
    const update = () => {
      const value = { ...assistant, parts: [...assistant.parts] };
      setMessages((prev) =>
        prev.some((m) => m.id === assistantId)
          ? prev.map((m) => (m.id === assistantId ? value : m))
          : [...prev, value],
      );
    };
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) throw new Error("Inicia sesión de nuevo para continuar.");
      const response = await fetch("/api/consult", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ threadId: active, text, model: chosenModel }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const failure = await response.json();
        throw new Error(
          typeof failure.error === "string"
            ? failure.error
            : "No fue posible procesar la consulta.",
        );
      }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No se recibió una respuesta.");
      const decoder = new TextDecoder();
      let buffer = "";
      let completed = false;
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        let index = buffer.indexOf("\n");
        while (index >= 0) {
          const line = buffer.slice(0, index);
          buffer = buffer.slice(index + 1);
          index = buffer.indexOf("\n");
          if (!line.trim()) continue;
          const event = streamEventSchema.parse(JSON.parse(line));
          if (event.type === "delta") {
            setStatus("streaming");
            textBuffer += event.text;
            assistant.parts = assistant.parts.filter((p) => p.type !== "text");
            assistant.parts.push({ type: "text", text: textBuffer });
            update();
          }
          if (event.type === "tool") {
            assistant.parts = assistant.parts.filter((p) => p.type !== "dynamic-tool");
            assistant.parts.unshift({
              type: "dynamic-tool",
              toolName: "Consulta de fuentes",
              toolCallId: assistantId + "-search",
              state: event.state,
              input: text,
              output:
                event.state === "output-available"
                  ? "Búsqueda finalizada. Las referencias citadas aparecen debajo del análisis."
                  : "",
            });
            update();
          }
          if (event.type === "source") {
            assistant.parts.push(event.source);
            update();
          }
          if (event.type === "error") throw new Error(event.message);
          if (event.type === "done") completed = true;
        }
      }
      if (!completed)
        throw new Error("El análisis no se completó. La consulta permanece en el historial.");
      setStatus("ready");
      await queries.invalidateQueries({ queryKey: ["threads"] });
      await queries.invalidateQueries({ queryKey: ["thread", active] });
    } catch (e) {
      if (controller.signal.aborted) {
        setError("Análisis detenido. El texto parcial no se ha guardado.");
        setStatus("ready");
      } else {
        setError(e instanceof Error ? e.message : "No fue posible completar la consulta.");
        setStatus("error");
      }
    } finally {
      abort.current = null;
      textarea.current?.focus({ preventScroll: true });
    }
  }
  const sendDraft = useEffectEvent((text: string) => {
    void send(text);
  });
  useEffect(() => {
    if (!threadId) {
      const pending = sessionStorage.getItem("pending-consultation");
      if (pending) {
        sessionStorage.removeItem("pending-consultation");
        setInput(pending);
      }
      return;
    }
    const draft = sessionStorage.getItem(`draft-${threadId}`);
    if (draft) {
      sessionStorage.removeItem(`draft-${threadId}`);
      sendDraft(draft);
      textarea.current?.focus({ preventScroll: true });
    }
    // Effect events read the current sender without resending on status changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);
  async function download(message: ConsultationMessage) {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF();
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(16);
    pdf.text("WORLD CONNECTOR", 20, 22);
    pdf.setFontSize(10);
    const sources = message.parts
      .filter((p) => p.type === "source-url")
      .map((p) => `${p.title}: ${p.url}`)
      .join("\n");
    const lines: string[] = pdf.splitTextToSize(
      messageText(message).replace(/[#*`]/g, "") +
        "\n\nFUENTES\n" +
        sources +
        "\n\nApoyo analítico de IA. Requiere revisión profesional.",
      170,
    );
    let y = 35;
    for (const line of lines) {
      if (y > 275) {
        pdf.addPage();
        y = 22;
      }
      pdf.text(line, 20, y);
      y += 5;
    }
    pdf.save("WORLD-CONNECTOR-analisis.pdf");
  }
  return (
    <div className="workspace-body">
      {messages.length === 0 ? (
        <>
          <section className="institutional-cover">
            <img src={hall.url} alt="Sala de diálogo diplomático; imagen conceptual" />
            <div className="cover-content">
              <div className="cover-eyebrow">ASESORÍA POLÍTICA & CONSTRUCCIÓN DE PAZ</div>
              <h1>WORLD CONNECTOR</h1>
              <div className="editorial-heading text-[25px] leading-[1.45]">
                Inteligencia estratégica para
                <br className="hidden lg:block" /> la construcción de paz.
              </div>
              <p>
                Conocimiento y análisis especializado para acompañar el diálogo, la negociación y la
                construcción de acuerdos.
              </p>
            </div>
          </section>
          <div className="assurance-row">
            <span>
              <ShieldCheck />
              Imparcialidad política
            </span>
            <span>
              <BookOpen />
              Fuentes verificables
            </span>
            <span>
              <Globe2 />
              Perspectiva internacional
            </span>
            <span>
              <LockKeyhole />
              Acceso privado al historial
            </span>
          </div>
          <section className="chat-welcome">
            <img
              className="agent-logo"
              src="/world-connector-logo.svg"
              alt="Asesor WORLD CONNECTOR"
            />
            <h2>Un espacio para el diálogo informado.</h2>
            <p>¿Sobre qué tema te gustaría consultar?</p>
            <div className="topic-grid">
              {categories.slice(0, expanded ? 10 : 6).map((c, i) => {
                const Icon = icons[i % icons.length] ?? Globe2;
                return (
                  <Button
                    key={c.name}
                    variant="ghost"
                    className="topic-button"
                    onClick={() => {
                      setInput(c.question);
                      textarea.current?.focus({ preventScroll: true });
                    }}
                  >
                    <div className="flex gap-3 items-center min-w-0">
                      <span className="topic-icon">
                        <Icon size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="topic-label">{c.name}</div>
                        <div className="topic-subtitle">
                          {
                            [
                              "Diálogo y acuerdos sostenibles",
                              "Facilitación y diplomacia",
                              "Actores, causas y dinámicas",
                              "Verdad, justicia y reparación",
                              "Marco jurídico y humanitario",
                              "Lecciones de otros procesos",
                            ][i % 6]
                          }
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight size={13} className="text-muted-foreground shrink-0" />
                  </Button>
                );
              })}
            </div>
            <Button
              variant="link"
              size="sm"
              className="text-[11px] mt-3 text-muted-foreground"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Ver menos áreas" : "Explorar todas las áreas"}
              <ChevronDown size={12} />
            </Button>
          </section>
        </>
      ) : (
        <>
          <div className="flex justify-between items-center mb-6">
            <div>
              <div className="eyebrow">CONSULTA ESTRATÉGICA</div>
              <h1 className="editorial-heading text-xl mt-2 break-words">
                {title ?? "Diálogo con el asesor"}
              </h1>
            </div>
            <ShieldCheck size={19} className="text-primary shrink-0" />
          </div>
          <Conversation className="transcript">
            <ConversationContent>
              {messages.map((message) => (
                <Message key={message.id} from={message.role} className="transcript-message">
                  <MessageContent>
                    {message.role === "assistant" && (
                      <div className="flex items-center gap-2 mb-3">
                        <img src="/world-connector-logo.svg" alt="" className="size-6" />
                        <span className="eyebrow">ASESOR WORLD CONNECTOR</span>
                      </div>
                    )}
                    {message.parts.map((part, i) =>
                      part.type === "text" ? (
                        <MessageResponse key={i}>{part.text}</MessageResponse>
                      ) : part.type === "dynamic-tool" ? (
                        <Tool defaultOpen={false} key={i}>
                          <ToolHeader
                            type="dynamic-tool"
                            toolName={part.toolName}
                            state={part.state}
                            title="Consulta de fuentes"
                          />
                          <ToolContent>
                            <p className="text-xs text-muted-foreground">
                              {part.state === "input-available"
                                ? "Consultando fuentes externas…"
                                : (part.output ?? part.errorText)}
                            </p>
                          </ToolContent>
                        </Tool>
                      ) : (
                        <a
                          key={part.sourceId}
                          href={part.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="source-link my-2"
                        >
                          <BookOpen size={13} className="shrink-0" />
                          {part.title}
                          <ArrowUpRight size={12} className="shrink-0 ml-auto" />
                        </a>
                      ),
                    )}
                  </MessageContent>
                  {message.role === "assistant" && messageText(message) && (
                    <div className="flex gap-1 items-center">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title="Copiar análisis"
                        aria-label="Copiar análisis"
                        onClick={async () => {
                          await navigator.clipboard.writeText(messageText(message));
                          setCopied(message.id);
                        }}
                      >
                        {copied === message.id ? <Check /> : <Copy />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title="Descargar análisis PDF"
                        aria-label="Descargar análisis PDF"
                        onClick={() => void download(message)}
                      >
                        <Download />
                      </Button>
                      <span className="text-[10px] text-muted-foreground ml-2">
                        Revisión profesional recomendada
                      </span>
                    </div>
                  )}
                </Message>
              ))}
              {status === "submitted" && (
                <div className="flex items-center gap-3 text-xs text-muted-foreground max-w-[820px] mx-auto">
                  <img src="/world-connector-logo.svg" alt="" className="size-6" />
                  <Shimmer>Preparando el análisis…</Shimmer>
                </div>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
        </>
      )}
      <div className="composer-area">
        {error && (
          <div
            role="alert"
            className="text-xs leading-6 text-destructive bg-destructive/5 border border-destructive/20 p-3 mb-3"
          >
            {error}
          </div>
        )}
        <PromptInput onSubmit={({ text }) => send(text)} className="consultation-composer">
          <PromptInputTextarea
            ref={textarea}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Formula tu consulta sobre paz, negociación o política internacional…"
            aria-label="Tu consulta"
          />
          <PromptInputFooter>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <ShieldCheck size={13} />
              <span>Asesor especializado en paz</span>
            </div>
            <select
              aria-label="Modelo gratuito"
              className="max-w-[12rem] truncate border border-border bg-background px-2 py-1 text-[11px] text-foreground"
              value={chosenModel}
              disabled={busy || catalog.isPending || freeModels.length === 0}
              onChange={(e) => {
                setModel(e.target.value);
                localStorage.setItem("free-model", e.target.value);
              }}
            >
              {catalog.isPending && <option value="">Cargando modelos…</option>}
              {!catalog.isPending && freeModels.length === 0 && <option value="">Sin modelos gratuitos</option>}
              {freeModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <PromptInputSubmit
              status={status}
              disabled={!busy && !input.trim()}
              onStop={() => abort.current?.abort()}
              aria-label={busy ? "Detener análisis" : "Enviar consulta"}
            >
              {busy ? undefined : <ArrowUp size={17} />}
            </PromptInputSubmit>
          </PromptInputFooter>
        </PromptInput>
        <div className="legal-note">
          Apoyo técnico de IA; no sustituye el criterio profesional. No introduzcas información
          clasificada ni datos sensibles.
          <br />
          <Link
            to="/confiabilidad"
            className="underline underline-offset-2 inline-flex gap-1 items-center"
          >
            <Info size={10} /> Capacidades, fuentes y limitaciones
          </Link>
          {!user && (
            <span>
              {" "}
              ·{" "}
              <Link to="/auth" className="text-primary underline">
                Inicia sesión para consultar
              </Link>
            </span>
          )}
        </div>
      </div>
      <div className="mt-3 mb-1 text-center text-[10px] text-muted-foreground">
        El conocimiento al servicio del diálogo y la cooperación.
      </div>
    </div>
  );
}
