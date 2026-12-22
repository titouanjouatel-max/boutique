// Classes écrites en toutes lettres pour Tailwind.
export const GROUP_COLORS = {
  none: {
    dot: "bg-muted-foreground/40",
    header: "bg-muted/40",
    body: "",
    border: "border-border",
    edge: "border-l-muted-foreground/50",
    text: "text-foreground",
  },
  red: {
    dot: "bg-red-500",
    header: "bg-muted/40",
    body: "",
    border: "border-red-500",
    edge: "border-l-red-500",
    text: "text-red-600 dark:text-red-400",
  },
  orange: {
    dot: "bg-orange-500",
    header: "bg-muted/40",
    body: "",
    border: "border-orange-500",
    edge: "border-l-orange-500",
    text: "text-orange-600 dark:text-orange-400",
  },
  amber: {
    dot: "bg-amber-500",
    header: "bg-muted/40",
    body: "",
    border: "border-amber-500",
    edge: "border-l-amber-500",
    text: "text-amber-600 dark:text-amber-400",
  },
  green: {
    dot: "bg-green-500",
    header: "bg-muted/40",
    body: "",
    border: "border-green-500",
    edge: "border-l-green-500",
    text: "text-green-600 dark:text-green-400",
  },
  blue: {
    dot: "bg-blue-500",
    header: "bg-muted/40",
    body: "",
    border: "border-blue-500",
    edge: "border-l-blue-500",
    text: "text-blue-600 dark:text-blue-400",
  },
  violet: {
    dot: "bg-violet-500",
    header: "bg-muted/40",
    body: "",
    border: "border-violet-500",
    edge: "border-l-violet-500",
    text: "text-violet-600 dark:text-violet-400",
  },
  pink: {
    dot: "bg-pink-500",
    header: "bg-muted/40",
    body: "",
    border: "border-pink-500",
    edge: "border-l-pink-500",
    text: "text-pink-600 dark:text-pink-400",
  },
};

export const GROUP_COLOR_KEYS = Object.keys(GROUP_COLORS);

export function groupColor(c) {
  return GROUP_COLORS[c] || GROUP_COLORS.none;
}
