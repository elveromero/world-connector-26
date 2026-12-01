import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ChatWorkspace } from "@/components/platform/chat-workspace";
import { loadThread } from "@/lib/consultations.functions";
import { pageHead } from "@/lib/institution";
const options = (id: string) =>
  queryOptions({ queryKey: ["thread", id], queryFn: () => loadThread({ data: { id } }) });
export const Route = createFileRoute("/_authenticated/consulta/$threadId")({
  head: () =>
    pageHead(
      "Consulta privada",
      "Análisis especializado en paz y negociación en tu espacio institucional privado.",
    ),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(options(params.threadId)),
  component: ThreadPage,
  errorComponent: ({ error }) => (
    <div className="content-page">
      <h1>Consulta no disponible</h1>
      <p>{error instanceof Error ? error.message : "No fue posible cargar esta consulta."}</p>
    </div>
  ),
});
function ThreadPage() {
  const { threadId } = Route.useParams();
  const { data } = useSuspenseQuery(options(threadId));
  return (
    <ChatWorkspace
      key={threadId}
      threadId={threadId}
      title={data.title}
      initialMessages={data.messages}
    />
  );
}
