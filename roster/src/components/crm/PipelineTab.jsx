import { useState } from "react";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { Loader2 } from "lucide-react";
import LeadDetailPanel from "@/components/crm/LeadDetailPanel";
import PipelineCard from "@/components/crm/PipelineCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addDays, DEFAULT_FOLLOWUP_DAYS, STAGE_COLORS, stageLabel, STAGES, ymd } from "@/lib/crm";
import { pipelineDropOrder, sortPipelineLeads } from "@/lib/pipelineOrder";
import { cn } from "@/lib/utils";

export default function PipelineTab({ crm, editable = false }) {
  const { leads, updateLead, deleteLead, addNote } = crm;
  const [openId, setOpenId] = useState(null);

  if (crm.isLoading && !crm.search) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        Chargement du pipeline…
      </div>
    );
  }

  const visible = sortPipelineLeads(leads);
  const locked = !editable || updateLead.isPending;

  const onDragEnd = ({ source, destination, draggableId }) => {
    if (locked || !destination) return;
    const sameColumn = destination.droppableId === source.droppableId;
    if (sameColumn && destination.index === source.index) return;
    const lead = leads.find((l) => l.id === draggableId);
    if (!lead) return;

    const from = lead.stage || "Nouveau";
    const stage = destination.droppableId;
    const data = sameColumn ? {} : { stage };
    if (data.stage === "Contacté") {
      data.date_dernier_contact = ymd();
      data.date_prochain_suivi = ymd(addDays(DEFAULT_FOLLOWUP_DAYS));
    }
    updateLead.mutate(
      { id: lead.id, data, order: pipelineDropOrder(leads, visible, lead.id, destination) },
      {
        onSuccess: () => {
          if (sameColumn) return;
          addNote.mutate({
            lead_id: lead.id,
            texte: `Stage modifié : ${from} → ${stage}`,
            type: "stage_change",
          });
        },
      }
    );
  };

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center gap-3">
        <Input
          className="max-w-xs h-9"
          placeholder="Rechercher un handle ou une niche…"
          aria-label="Rechercher un handle ou une niche"
          value={crm.search}
          onChange={(event) => crm.setSearch(event.target.value)}
        />
        {crm.isLoading && <span className="text-sm text-muted-foreground">Recherche…</span>}
      </div>
      {crm.error && (
        <p role="alert" className="text-sm text-destructive">
          Impossible de charger les leads de ce compte.
        </p>
      )}
      {updateLead.isError && (
        <p role="alert" className="text-sm text-destructive">
          Enregistrement impossible.
        </p>
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
          {STAGES.map((stage) => {
            const cards = visible.filter((lead) => (lead.stage || "Nouveau") === stage);
            return (
              <Droppable key={stage} droppableId={stage} isDropDisabled={locked}>
                {(droppable, snapshot) => (
                  <div
                    className={cn(
                      "w-64 shrink-0 rounded-2xl border p-3 bg-secondary/30 flex flex-col",
                      snapshot.isDraggingOver && "bg-primary/5 border-primary/30"
                    )}
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <span className={cn("w-2 h-2 rounded-full", STAGE_COLORS[stage].dot)} />
                      <span className="text-xs font-bold uppercase">{stageLabel(stage)}</span>
                      <span className="ml-auto text-xs text-muted-foreground">
                        {crm.pipelineCounts[stage] || 0}
                      </span>
                    </div>
                    <div
                      ref={droppable.innerRef}
                      {...droppable.droppableProps}
                      className="min-h-16 flex-1"
                    >
                      {cards.map((lead, index) => (
                        <Draggable
                          key={lead.id}
                          draggableId={lead.id}
                          index={index}
                          isDragDisabled={locked}
                        >
                          {(provided) => (
                            <PipelineCard
                              lead={lead}
                              onClick={() => setOpenId(lead.id)}
                              provided={provided}
                              deleteLead={deleteLead}
                              editable={editable}
                            />
                          )}
                        </Draggable>
                      ))}
                      {droppable.placeholder}
                      {cards.length === 0 && !snapshot.isDraggingOver && (
                        <p className="py-4 text-center text-xs text-muted-foreground">Vide</p>
                      )}
                    </div>
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>

      {crm.hasMore && (
        <Button variant="outline" disabled={crm.loadingMore} onClick={() => crm.loadMore()}>
          {crm.loadingMore ? "Chargement…" : "Charger plus de leads"}
        </Button>
      )}

      <LeadDetailPanel
        lead={leads.find((lead) => lead.id === openId)}
        open={!!openId}
        onClose={() => setOpenId(null)}
        updateLead={updateLead}
        deleteLead={deleteLead}
        addNote={addNote}
        editable={editable}
      />
    </div>
  );
}
