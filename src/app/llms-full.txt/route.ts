import { NextResponse } from "next/server";
import { buildLlmsFullTxt, resolvePublicOrigin } from "@/lib/llms-builder";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const accept = req.headers.get("accept") || "";
  const isRaw = url.searchParams.get("raw") === "1";

  if (!isRaw && accept.includes("text/html")) {
    return NextResponse.redirect(new URL("/llms?tab=full", req.url));
  }

  const origin = resolvePublicOrigin(req.url);
  const content = await buildLlmsFullTxt(origin);

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=60",
    },
  });
}
