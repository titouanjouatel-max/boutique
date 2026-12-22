export const STAGES = [
  "Nouveau",
  "Contacté",
  "Répondu",
  "Appel réservé",
  "En négociation",
  "Signé",
  "Perdu",
];

export const PLATEFORMES = ["Instagram", "TikTok", "Autre"];

export const DEFAULT_FOLLOWUP_DAYS = 3;

// Classes écrites en toutes lettres pour Tailwind.
export const STAGE_COLORS = {
  Nouveau: { bg: "bg-blue-500/15", text: "text-blue-500", dot: "bg-blue-500" },
  Contacté: { bg: "bg-amber-500/15", text: "text-amber-500", dot: "bg-amber-500" },
  Répondu: { bg: "bg-purple-500/15", text: "text-purple-500", dot: "bg-purple-500" },
  "Appel réservé": { bg: "bg-cyan-500/15", text: "text-cyan-500", dot: "bg-cyan-500" },
  "En négociation": { bg: "bg-orange-500/15", text: "text-orange-500", dot: "bg-orange-500" },
  Signé: { bg: "bg-emerald-500/15", text: "text-emerald-500", dot: "bg-emerald-500" },
  Perdu: { bg: "bg-red-500/15", text: "text-red-500", dot: "bg-red-500" },
};

export function stageLabel(stage) {
  return stage === "Nouveau" ? "À contacter" : stage;
}

export function addDays(days, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return date;
}

/** "YYYY-MM-DD" en heure locale. */
export function ymd(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function profileUrl(handle, plateforme) {
  const h = String(handle || "").trim().replace(/^@/, "");
  if (!h) return null;
  if (plateforme === "Instagram") return `https://www.instagram.com/${h}`;
  if (plateforme === "TikTok") return `https://www.tiktok.com/@${h}`;
  return null;
}
