export async function extractTextFromFile(
  buffer: Buffer,
  fileName: string
): Promise<string> {
  const lower = fileName.toLowerCase();

  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    return buffer.toString("utf8").trim();
  }

  if (lower.endsWith(".pdf")) {
    try {
      // Import internal parser to avoid pdf-parse's debug test-file read on index import
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require("pdf-parse/lib/pdf-parse.js");
      const data = await pdfParse(buffer);
      if (data?.text && data.text.trim().length > 0) {
        return data.text.trim();
      }
    } catch (err) {
      console.error("PDF parse error:", err);
    }
  }

  // Fallback: attempt UTF-8 readable extraction
  const fallbackText = buffer
    .toString("utf8")
    .replace(/[^\x20-\x7E\n\r\t]/g, " ")
    .replace(/\s{3,}/g, " ")
    .trim();

  return fallbackText.slice(0, 15000);
}
