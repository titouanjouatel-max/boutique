import { Download, FileText, History, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/locale";

const ICONS = { note: StickyNote, file: FileText, event: History };

export default function CategoryActivityFeed({ items, loading, onDownload }) {
  const locale = useLocale();

  if (loading || !items.length) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        {loading ? "Chargement…" : "Aucune activité pour cette branche."}
      </p>
    );
  }

  return (
    <div className="max-h-96 space-y-2 overflow-y-auto">
      {items.map((item) => {
        const Icon = ICONS[item.type];
        return (
          <div key={item.id} className="flex gap-3 rounded-lg border bg-card p-3">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p
                translate={item.type === "event" ? undefined : "no"}
                className="whitespace-pre-wrap break-words text-sm"
              >
                {item.type === "file" ? item.file_name : item.message}
              </p>
              <p className="text-xs text-muted-foreground">
                {item.actor_name || "Membre"} ·{" "}
                {new Date(item.created_date).toLocaleString(locale)}
              </p>
            </div>
            {item.type === "file" && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0"
                title="Télécharger"
                aria-label="Télécharger"
                onClick={() => onDownload(item)}
              >
                <Download />
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
