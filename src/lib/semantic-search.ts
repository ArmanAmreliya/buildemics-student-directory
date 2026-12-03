import type { PublicProfileDTO } from "./types";

const CONCEPT_MAP: Record<string, string[]> = {
  climate: ["climate", "carbon", "emission", "solar", "sustainability", "aqi", "air quality", "weather", "environmental", "ecology", "water", "urban heat", "renewable"],
  environment: ["climate", "environmental", "sustainability", "water", "soil", "forest", "pollution", "aqi"],
  ai: ["ai", "artificial intelligence", "machine learning", "ml", "deep learning", "neural", "nlp", "llm", "computer vision", "pytorch", "tensorflow", "transformer"],
  ml: ["machine learning", "ml", "ai", "pytorch", "tensorflow", "scikit-learn", "regression", "classification"],
  biotech: ["biotech", "biotechnology", "biology", "crispr", "gene", "genomics", "protein", "diagnostic", "medical", "healthcare", "cell"],
  health: ["health", "healthcare", "medical", "diagnostic", "disease", "patient", "clinical", "mental health", "biotech"],
  robotics: ["robotics", "robot", "arduino", "ros", "embedded", "sensor", "drone", "autonomous", "hardware", "iot", "raspberry pi"],
  space: ["space", "astronomy", "astrophysics", "exoplanet", "satellite", "orbit", "nasa", "isro", "telescope"],
  physics: ["physics", "quantum", "optics", "mechanics", "astrophysics", "simulation"],
  web: ["web", "react", "next.js", "typescript", "javascript", "node.js", "frontend", "fullstack"],
  education: ["education", "edtech", "learning", "tutor", "student", "accessibility", "literacy"],
  finance: ["finance", "economics", "fintech", "market", "microfinance", "policy"],
};

const STOP_WORDS = new Set([
  "students", "student", "who", "did", "with", "for", "and", "the", "that", "have",
  "built", "research", "project", "projects", "in", "on", "of", "a", "an", "to", "using",
]);

export function semanticSearchProfiles(
  profiles: PublicProfileDTO[],
  query: string
): PublicProfileDTO[] {
  const trimmed = query.trim();
  if (!trimmed) return profiles;

  const lowerQuery = trimmed.toLowerCase();
  const rawTokens = lowerQuery
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

  // Expand query tokens with semantic concept synonyms
  const expandedTerms = new Set<string>(rawTokens);
  for (const token of rawTokens) {
    for (const [concept, synonyms] of Object.entries(CONCEPT_MAP)) {
      if (token === concept || synonyms.some((s) => s.includes(token) || token.includes(s))) {
        synonyms.forEach((s) => expandedTerms.add(s));
      }
    }
  }

  const scored = profiles
    .map((profile) => {
      const projectText = profile.projects
        .map((p) => `${p.title} ${p.description} ${p.tags.join(" ")} ${p.category}`)
        .join(" ")
        .toLowerCase();
      const skillsText = profile.skills.join(" ").toLowerCase();
      const subjectsText = profile.subjects.join(" ").toLowerCase();
      const headlineText = `${profile.headline} ${profile.bio}`.toLowerCase();
      const metaText = `${profile.name} ${profile.school ?? ""} ${profile.grade ?? ""} ${profile.location}`.toLowerCase();

      let score = 0;
      const matchedTerms: string[] = [];

      // Exact phrase boost
      const fullBlob = `${metaText} ${headlineText} ${skillsText} ${subjectsText} ${projectText}`;
      if (fullBlob.includes(lowerQuery)) {
        score += 25;
      }

      for (const term of expandedTerms) {
        const isDirect = rawTokens.includes(term);
        const weight = isDirect ? 1.0 : 0.55;

        if (skillsText.includes(term)) {
          score += 10 * weight;
          if (!matchedTerms.includes(term)) matchedTerms.push(term);
        }
        if (subjectsText.includes(term)) {
          score += 9 * weight;
          if (!matchedTerms.includes(term)) matchedTerms.push(term);
        }
        if (projectText.includes(term)) {
          score += 8 * weight;
          if (!matchedTerms.includes(term)) matchedTerms.push(term);
        }
        if (headlineText.includes(term)) {
          score += 7 * weight;
          if (!matchedTerms.includes(term)) matchedTerms.push(term);
        }
        if (metaText.includes(term)) {
          score += 5 * weight;
        }
      }

      // Featured researchers get a slight tie-breaker boost when scores are close
      if (score > 0 && profile.isBuildemicsResearcher) {
        score += 1.5;
      }

      const matchReason =
        matchedTerms.length > 0
          ? `Matches: ${matchedTerms.slice(0, 3).join(", ")}`
          : undefined;

      return {
        ...profile,
        relevanceScore: score,
        matchReason,
      };
    })
    .filter((p) => (p.relevanceScore ?? 0) > 0)
    .sort((a, b) => (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0));

  return scored;
}
