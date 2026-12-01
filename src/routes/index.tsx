import { createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/platform/chat-workspace";
import { pageHead } from "@/lib/institution";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Asistente de paz y asesoría política",
      "Consulta al asesor de WORLD CONNECTOR: análisis neutral de procesos de paz, negociación política y construcción institucional.",
    ),
  component: () => <ChatWorkspace />,
});
