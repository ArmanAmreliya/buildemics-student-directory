import { NextResponse } from "next/server";
import { buildLlmsTxt, resolvePublicOrigin } from "@/lib/llms-builder";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const accept = req.headers.get("accept") || "";
  const isRaw = url.searchParams.get("raw") === "1";

  // Serve themed viewer to human browsers while keeping pure text/plain for AI crawlers & curl
  if (!isRaw && accept.includes("text/html")) {
    return NextResponse.redirect(new URL("/llms", req.url));
  }

  const origin = resolvePublicOrigin(req.url);
  const content = await buildLlmsTxt(origin);

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=60",
    },
  });
}
