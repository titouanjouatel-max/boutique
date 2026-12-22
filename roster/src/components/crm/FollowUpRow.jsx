import { differenceInCalendarDays, parseISO, startOfToday } from "date-fns";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import LeadAvatar from "@/components/crm/LeadAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { STAGE_COLORS, stageLabel } from "@/lib/crm";
import { cn } from "@/lib/utils";

const DAY_MS = 86400000;

export default function FollowUpRow({
  lead,
  onMarkContacted,
  onSelect,
  buttonLabel = "Contacté",
  editable = false,
}) {
  const today = startOfToday();
  const stage = lead.stage || "Nouveau";
  const colors = STAGE_COLORS[stage] || STAGE_COLORS.Nouveau;
  const daysOverdue = lead.date_prochain_suivi
    ? differenceInCalendarDays(today, parseISO(lead.date_prochain_suivi))
    : 0;
  const daysSinceContact = lead.date_dernier_contact
    ? // Date lue en UTC : un contact du jour donnerait -1 à l'est de Greenwich.
      Math.max(0, Math.floor((today - new Date(lead.date_dernier_contact)) / DAY_MS))
    : null;

  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-secondary/50 hover:bg-secondary/80 transition-all">
      <button
        type="button"
        onClick={() => onSelect(lead)}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
      >
        <LeadAvatar handle={lead.handle} className="w-9 h-9 bg-primary/20 text-xs" />
        <span className="min-w-0 space-y-1">
          <span className="flex items-center gap-2">
            <span translate="no" className="font-semibold text-sm truncate">
              {lead.handle}
            </span>
            {daysOverdue > 0 && (
              <span className="flex shrink-0 items-center gap-1 text-[10px] text-red-500 font-medium">
                <AlertTriangle className="w-3 h-3" />
                {`${daysOverdue}j en retard`}
              </span>
            )}
          </span>
          <span className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className={cn("text-[10px] px-2 py-0 border-0", colors.bg, colors.text)}
            >
              {stageLabel(stage)}
            </Badge>
            {daysSinceContact !== null && stage !== "Nouveau" && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                {`${daysSinceContact}j depuis contact`}
              </span>
            )}
          </span>
        </span>
      </button>
      {editable && (
        <Button
          size="sm"
          className="text-xs shrink-0 gap-1.5 whitespace-nowrap"
          onClick={(event) => {
            event.stopPropagation();
            onMarkContacted(lead);
          }}
        >
          <CheckCircle2 />
          {buttonLabel}
        </Button>
      )}
    </div>
  );
}
