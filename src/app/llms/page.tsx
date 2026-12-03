import { headers } from "next/headers";
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  resolvePublicOrigin,
} from "@/lib/llms-builder";
import { LlmsViewerClient } from "@/components/LlmsViewerClient";

export const dynamic = "force-dynamic";

export default async function LlmsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const hdrs = await headers();
  const host = hdrs.get("host");
  const proto = hdrs.get("x-forwarded-proto") || "https";
  const reqUrl = host ? `${proto}://${host}` : undefined;
  const origin = resolvePublicOrigin(reqUrl);

  const [llmsTxt, llmsFullTxt] = await Promise.all([
    buildLlmsTxt(origin),
    buildLlmsFullTxt(origin),
  ]);

  return (
    <LlmsViewerClient
      llmsTxt={llmsTxt}
      llmsFullTxt={llmsFullTxt}
      initialTab={tab === "full" ? "full" : "summary"}
    />
  );
}
