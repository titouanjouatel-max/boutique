import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const STEPS = {
  following: { label: "Recherche des abonnements", seconds: 180 },
  enrich: { label: "Recherche des profils", seconds: 300 },
  adult: { label: "Fetch des liens", seconds: 240 },
  posts: { label: "Analyse de l’activité", seconds: 360 },
};

const sum = (stages) => stages.reduce((total, stage) => total + STEPS[stage].seconds, 0);

export default function CampaignEta({ campaign, className = "" }) {
  const [now, setNow] = useState(() => Date.now());
  const order = campaign.adult_only
    ? ["following", "enrich", "adult", "posts"]
    : ["following", "enrich", "posts"];
  const index = order.indexOf(campaign.stage);
  const active = index >= 0;

  useEffect(() => {
    if (!active) return undefined;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);

  if (!active) return null;

  const { seconds } = STEPS[campaign.stage];
  const label =
    campaign.stage === "following" && campaign.source_type === "followers"
      ? "Recherche des abonnés"
      : STEPS[campaign.stage].label;
  const startedAt = new Date(campaign.stage_started_at || campaign.updated_date || now).getTime();
  const elapsed = Math.max(0, (now - startedAt) / 1000);
  const done = sum(order.slice(0, index)) + seconds * Math.min(elapsed / seconds, 0.92);
  const progress = Math.round((done / sum(order)) * 100);
  const remaining = Math.max(
    seconds - Math.min(elapsed, seconds) + sum(order.slice(index + 1)),
    30
  );
  const eta =
    remaining < 60 ? "moins d’1 min" : `environ ${Math.ceil(remaining / 60)} min restantes`;

  return (
    <div className={cn("w-64 space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{progress}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-[11px] text-muted-foreground">
        Étape {index + 1}/{order.length} · <span>{eta}</span>
      </p>
    </div>
  );
}
