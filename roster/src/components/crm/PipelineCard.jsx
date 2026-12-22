import { format, parseISO, startOfToday } from "date-fns";
import { AlertTriangle, Calendar } from "lucide-react";
import DeleteLeadButton from "@/components/crm/DeleteLeadButton";
import LeadAvatar from "@/components/crm/LeadAvatar";
import { Badge } from "@/components/ui/badge";
import { getDateLocale, useLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";

export default function PipelineCard({ lead, onClick, provided, deleteLead, editable }) {
  useLocale(); // re-rendu au changement de langue
  const followUp = lead.date_prochain_suivi ? parseISO(lead.date_prochain_suivi) : null;
  const late = followUp && followUp < startOfToday() && (lead.stage || "Nouveau") !== "Nouveau";
  const DateIcon = late ? AlertTriangle : Calendar;
  const chips = [lead.nombre_abonnes, lead.niche].filter(Boolean);

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      onClick={() => onClick(lead)}
      className="relative bg-card border rounded-xl p-3 mb-2 cursor-pointer hover:border-primary/30"
    >
      <div className="flex items-start gap-2">
        <LeadAvatar handle={lead.handle} className="w-8 h-8 bg-primary/15 text-xs" />
        <div className="min-w-0 flex-1 space-y-1">
          <p translate="no" className="font-semibold text-sm truncate">
            {lead.handle}
          </p>
          {chips.length > 0 && (
            <div translate="no" className="flex flex-wrap gap-1">
              {chips.map((chip, index) => (
                <span
                  key={index}
                  className="max-w-full truncate rounded bg-secondary px-1.5 py-0.5 text-[10px]"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}
          {followUp && (
            <div
              className={cn(
                "flex items-center gap-1 text-[10px]",
                late ? "text-red-500" : "text-muted-foreground"
              )}
            >
              <DateIcon className="w-3 h-3" />
              {format(followUp, "d MMM", { locale: getDateLocale() })}
              {late && (
                <Badge variant="destructive" className="text-[9px] h-4 px-1">
                  En retard
                </Badge>
              )}
            </div>
          )}
        </div>
      </div>
      {editable && (
        <div className="absolute bottom-2 right-2">
          <DeleteLeadButton lead={lead} deleteLead={deleteLead} iconOnly />
        </div>
      )}
    </div>
  );
}
