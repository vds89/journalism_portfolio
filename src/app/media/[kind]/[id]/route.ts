import { serveMedia, type MediaKind } from "@/lib/media";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const KINDS: MediaKind[] = ["article", "podcast", "project", "profile", "hero"];

export async function GET(_req: Request, ctx: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await ctx.params;
  if (!KINDS.includes(kind as MediaKind)) return new Response("Non trovato", { status: 404 });
  return serveMedia(kind as MediaKind, "image", id);
}
