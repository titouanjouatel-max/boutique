// Valeurs de colonnes encodées "label" ou "label::couleur".
// Classes écrites en toutes lettres pour Tailwind.
export const TAG_COLORS = {
  slate: "bg-muted text-slate-400 border-slate-500",
  red: "bg-muted text-red-400 border-red-500",
  orange: "bg-muted text-orange-400 border-orange-500",
  amber: "bg-muted text-amber-400 border-amber-500",
  green: "bg-muted text-green-400 border-green-500",
  blue: "bg-muted text-blue-400 border-blue-500",
  violet: "bg-muted text-violet-400 border-violet-500",
  pink: "bg-muted text-pink-400 border-pink-500",
};

export const TAG_DOTS = {
  slate: "bg-slate-400",
  red: "bg-red-500",
  orange: "bg-orange-500",
  amber: "bg-amber-500",
  green: "bg-green-500",
  blue: "bg-blue-500",
  violet: "bg-violet-500",
  pink: "bg-pink-500",
};

export const TAG_COLOR_KEYS = Object.keys(TAG_COLORS);

export function parseTag(raw) {
  const [label, color] = String(raw).split("::");
  return { label, color: TAG_COLOR_KEYS.includes(color) ? color : "slate" };
}

export function formatTag(label, color) {
  return !color || color === "slate" ? label : `${label}::${color}`;
}

export function tagClass(color) {
  return TAG_COLORS[color] || TAG_COLORS.slate;
}
