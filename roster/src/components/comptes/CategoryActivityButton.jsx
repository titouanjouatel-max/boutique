import { useState } from "react";
import { MessageCirclePlus } from "lucide-react";
import CategoryActivityDialog from "@/components/comptes/CategoryActivityDialog";
import { Button } from "@/components/ui/button";

export default function CategoryActivityButton(props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0"
        title="Notes, fichiers et activité"
        aria-label="Notes, fichiers et activité"
        onClick={() => setOpen(true)}
      >
        <MessageCirclePlus />
      </Button>
      {open && <CategoryActivityDialog {...props} open onOpenChange={setOpen} />}
    </>
  );
}
