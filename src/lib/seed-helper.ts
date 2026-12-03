import { prisma } from "./prisma";
import { runSeed } from "../../prisma/seed";

let seededPromise: Promise<void> | null = null;

export async function ensureSeeded() {
  if (seededPromise) return seededPromise;
  seededPromise = (async () => {
    try {
      const count = await prisma.profile.count({
        where: { consentPublic: true },
      });
      if (count === 0) {
        await runSeed();
      }
    } catch (err) {
      console.error("Auto-seed check failed:", err);
    }
  })();
  return seededPromise;
}
