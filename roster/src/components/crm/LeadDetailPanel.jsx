import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowRightLeft, Clock, ExternalLink, MessageSquare, Save, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CrmField from "@/components/crm/CrmField";
import DeleteLeadButton from "@/components/crm/DeleteLeadButton";
import LeadAvatar from "@/components/crm/LeadAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { PLATEFORMES, profileUrl, STAGE_COLORS, stageLabel, STAGES } from "@/lib/crm";
import { getDateLocale, useLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";

const SECTION_TITLE = "text-xs font-semibold uppercase text-muted-foreground";
const NOTE_ICONS = { note: MessageSquare, contact: Clock, stage_change: ArrowRightLeft };

const formOf = (lead) => ({
  handle: lead?.handle || "",
  plateforme: lead?.plateforme || "Instagram",
  nombre_abonnes: lead?.nombre_abonnes || "",
  niche: lead?.niche || "",
  stage: lead?.stage || "Nouveau",
  date_prochain_suivi: lead?.date_prochain_suivi || "",
});

function NoteItem({ note }) {
  const locale = useLocale();
  const Icon = NOTE_ICONS[note.type] || MessageSquare;
  const pattern = locale === "en-US" ? "MMM d, yyyy 'at' HH:mm" : "d MMM yyyy 'à' HH:mm";

  return (
    <div className="flex gap-3 py-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </span>
      <div className="min-w-0">
        <p
          translate={note.type === "note" ? "no" : undefined}
          className="whitespace-pre-wrap break-words text-sm"
        >
          {note.texte}
        </p>
        <p className="text-[11px] text-muted-foreground">
          {format(new Date(note.timestamp || note.created_date), pattern, {
            locale: getDateLocale(),
          })}
        </p>
      </div>
    </div>
  );
}

export default function LeadDetailPanel({
  lead,
  open,
  onClose,
  updateLead,
  deleteLead,
  addNote,
  editable = false,
}) {
  const [form, setForm] = useState(() => formOf(lead));
  const [text, setText] = useState("");
  const leadId = lead?.id;

  // Seulement au changement de lead : une mise à jour n'écrase pas la saisie en cours.
  useEffect(() => {
    setForm(formOf(lead));
    setText("");
  }, [leadId]);

  const { data: notes = [] } = useQuery({
    queryKey: ["crm-notes", leadId],
    queryFn: () => base44.entities.CrmNote.filter({ lead_id: leadId }, "-created_date", 100),
    enabled: !!leadId && open,
  });

  if (!lead) return null;

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));
  const colors = STAGE_COLORS[form.stage];
  const url = profileUrl(form.handle, form.plateforme);

  const save = () => {
    const previous = lead.stage || "Nouveau";
    if (form.stage !== previous) {
      addNote.mutate({
        lead_id: lead.id,
        texte: `Stage modifié : ${previous} → ${form.stage}`,
        type: "stage_change",
      });
    }
    updateLead.mutate({ id: lead.id, data: form });
  };

  const sendNote = () => {
    addNote.mutate({ lead_id: lead.id, texte: text.trim(), type: "note" });
    setText("");
  };

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        aria-describedby={undefined}
        className="app-theme w-full sm:max-w-lg overflow-y-auto p-0"
      >
        <div className="flex items-center gap-3 p-5 border-b">
          <LeadAvatar handle={lead.handle} className="w-12 h-12 bg-primary/20 text-lg" />
          <div className="min-w-0 space-y-1">
            <SheetTitle translate="no" className="truncate">
              {lead.handle}
            </SheetTitle>
            <Badge className={cn("border-0 shadow-none", colors.bg, colors.text)}>
              {stageLabel(form.stage)}
            </Badge>
          </div>
        </div>

        <div className="space-y-6 p-5">
          <section className="space-y-3">
            <h3 className={SECTION_TITLE}>Informations</h3>
            <div className="grid grid-cols-2 gap-3">
              <CrmField
                label="Handle"
                htmlFor="detail-handle"
                action={
                  url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Ouvrir le profil"
                      className="text-primary"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )
                }
              >
                <Input
                  id="detail-handle"
                  className="h-9 text-sm"
                  disabled={!editable}
                  value={form.handle}
                  onChange={(event) => set("handle")(event.target.value)}
                />
              </CrmField>
              <CrmField label="Plateforme" htmlFor="detail-plateforme">
                <Select
                  value={form.plateforme}
                  onValueChange={set("plateforme")}
                  disabled={!editable}
                >
                  <SelectTrigger id="detail-plateforme" className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="app-theme">
                    {PLATEFORMES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CrmField>
              <CrmField label="Abonnés" htmlFor="detail-abonnes">
                <Input
                  id="detail-abonnes"
                  className="h-9 text-sm"
                  disabled={!editable}
                  value={form.nombre_abonnes}
                  onChange={(event) => set("nombre_abonnes")(event.target.value)}
                />
              </CrmField>
              <CrmField label="Niche" htmlFor="detail-niche">
                <Input
                  id="detail-niche"
                  className="h-9 text-sm"
                  disabled={!editable}
                  value={form.niche}
                  onChange={(event) => set("niche")(event.target.value)}
                />
              </CrmField>
              <CrmField label="Stage" htmlFor="detail-stage">
                <Select value={form.stage} onValueChange={set("stage")} disabled={!editable}>
                  <SelectTrigger id="detail-stage" className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="app-theme">
                    {STAGES.map((stage) => (
                      <SelectItem key={stage} value={stage}>
                        {stageLabel(stage)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CrmField>
              <CrmField label="Prochaine relance" htmlFor="detail-relance">
                <Input
                  id="detail-relance"
                  type="date"
                  className="h-9 text-sm"
                  disabled={!editable}
                  value={form.date_prochain_suivi}
                  onChange={(event) => set("date_prochain_suivi")(event.target.value)}
                />
              </CrmField>
            </div>
            {editable && (
              <Button
                className="w-full"
                disabled={!form.handle.trim() || updateLead.isPending}
                onClick={save}
              >
                <Save />
                Sauvegarder
              </Button>
            )}
            {updateLead.isError && (
              <p role="alert" className="text-sm text-destructive">
                Enregistrement impossible.
              </p>
            )}
            {editable && deleteLead && (
              <DeleteLeadButton lead={lead} deleteLead={deleteLead} onDeleted={onClose} />
            )}
          </section>

          <section className="space-y-3">
            <h3 className={SECTION_TITLE}>Historique d&apos;activité</h3>
            {editable && (
              <div className="flex items-end gap-2">
                <Textarea
                  placeholder="Ajouter une note..."
                  className="min-h-[60px] resize-none"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                />
                <Button
                  size="icon"
                  className="shrink-0"
                  aria-label="Ajouter la note"
                  disabled={!text.trim()}
                  onClick={sendNote}
                >
                  <Send />
                </Button>
              </div>
            )}
            {notes.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune activité pour le moment.</p>
            ) : (
              <div className="divide-y">
                {notes.map((note) => (
                  <NoteItem key={note.id} note={note} />
                ))}
              </div>
            )}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
