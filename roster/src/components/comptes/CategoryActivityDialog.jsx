import { useState } from "react";
import CategoryActivityComposer from "@/components/comptes/CategoryActivityComposer";
import CategoryActivityFeed from "@/components/comptes/CategoryActivityFeed";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCategoryActivity } from "@/hooks/use-category-activity";

const TABS = [
  { value: "file", label: "Fichiers" },
  { value: "event", label: "Événements" },
  { value: "note", label: "Notes" },
];

export default function CategoryActivityDialog({
  open,
  onOpenChange,
  group,
  groups,
  teamId,
  actorName,
  editable,
}) {
  const [tab, setTab] = useState("file");
  const { items, loading, saving, error, addNote, addFile, download } = useCategoryActivity({
    open,
    group,
    groups,
    teamId,
    actorName,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="app-theme max-w-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>{`Activité · ${group.name}`}</DialogTitle>
          <DialogDescription>Notes, fichiers et événements de toute cette branche.</DialogDescription>
        </DialogHeader>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-3 rounded-xl">
            {TABS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value} className="rounded-lg">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        {editable && tab !== "event" && (
          <CategoryActivityComposer
            key={tab}
            mode={tab}
            disabled={saving}
            onNote={addNote}
            onFile={addFile}
          />
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <CategoryActivityFeed
          items={items.filter((item) => item.type === tab)}
          loading={loading}
          onDownload={download}
        />
      </DialogContent>
    </Dialog>
  );
}
