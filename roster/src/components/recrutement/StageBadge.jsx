import { Badge } from "@/components/ui/badge";

const LABELS = {
  draft: "Brouillon",
  following: "En cours…",
  enrich: "En cours…",
  posts: "En cours…",
  adult: "En cours…",
  done: "Terminé",
  error: "Erreur",
};

const VARIANTS = { error: "destructive", done: "default" };

export default function StageBadge({ stage }) {
  return (
    <Badge variant={VARIANTS[stage] || "secondary"} className="whitespace-nowrap">
      {LABELS[stage] || stage}
    </Badge>
  );
}
