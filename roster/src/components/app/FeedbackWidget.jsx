import { useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import FeedbackForm from "@/components/app/FeedbackForm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function FeedbackWidget({ user }) {
  const location = useLocation();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const handleSent = () => {
    setOpen(false);
    toast({
      title: "Merci pour votre retour",
      description: "Votre message a bien été enregistré.",
    });
  };

  return (
    <>
      <button
        type="button"
        aria-label="Envoyer un retour"
        title="Envoyer un retour"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 h-11 w-11 rounded-full bg-primary text-primary-foreground shadow-lg transition-opacity hover:opacity-90 flex items-center justify-center"
      >
        <MessageSquare className="h-5 w-5" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="app-theme">
          <DialogHeader>
            <DialogTitle>Envoyer un retour</DialogTitle>
            <DialogDescription>
              Partagez une recommandation ou signalez un problème.
            </DialogDescription>
          </DialogHeader>
          <FeedbackForm user={user} pagePath={location.pathname} onSent={handleSent} />
        </DialogContent>
      </Dialog>
    </>
  );
}
