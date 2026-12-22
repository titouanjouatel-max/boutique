import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

const stop = (event) => event.stopPropagation();

export default function DeleteLeadButton({ lead, deleteLead, onDeleted, iconOnly = false }) {
  const dialog = (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {iconOnly ? (
          <Button
            variant="outline"
            size="icon"
            aria-label="Supprimer le lead"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
          >
            <Trash2 />
          </Button>
        ) : (
          <Button
            variant="outline"
            aria-label="Supprimer le lead"
            className="w-full h-9 border-destructive text-destructive hover:text-destructive"
          >
            <Trash2 />
            Supprimer le lead
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent className="app-theme">
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer ce lead ?</AlertDialogTitle>
          <AlertDialogDescription>
            Le lead <span translate="no">{lead.handle}</span> et tout son historique seront
            définitivement supprimés.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={() => deleteLead.mutate(lead.id, { onSuccess: onDeleted })}
          >
            Supprimer
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  if (!iconOnly) return dialog;
  // Ni drag ni ouverture de la carte, y compris depuis le dialogue (portail React).
  return (
    <span onPointerDown={stop} onClick={stop}>
      {dialog}
    </span>
  );
}
