import { Thermometer } from "lucide-react";
import { cn } from "@/lib/utils";

function toneOf(days) {
  if (days >= 7) return { box: "bg-red-500/15 border-red-500/30", text: "text-red-500" };
  if (days >= 4) return { box: "bg-orange-500/15 border-orange-500/30", text: "text-orange-500" };
  return { box: "bg-amber-500/10 border-amber-500/20", text: "text-amber-500" };
}

export default function CoolingLeadsBanner({ overdueCount, maxDaysOverdue, onScrollToFollowUps }) {
  if (!overdueCount) return null;
  const tone = toneOf(maxDaysOverdue);
  const plural = overdueCount > 1 ? "s" : "";

  return (
    <button
      type="button"
      onClick={onScrollToFollowUps}
      className={cn(
        "w-full border rounded-2xl p-4 flex items-center gap-3 text-left hover:brightness-105 transition-all",
        tone.box,
        tone.text
      )}
    >
      <span className="w-10 h-10 shrink-0 rounded-xl bg-background/50 flex items-center justify-center">
        <Thermometer className={cn("w-5 h-5", tone.text)} />
      </span>
      <span className="min-w-0">
        <span className={cn("block text-sm font-semibold", tone.text)}>
          {`${overdueCount} lead${plural} refroidissent — relance-les avant de les perdre`}
        </span>
        <span className="block text-[11px] text-muted-foreground mt-0.5">
          {`${overdueCount} relance${plural} en retard`}
        </span>
      </span>
    </button>
  );
}
