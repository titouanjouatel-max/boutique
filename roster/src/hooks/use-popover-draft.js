import { useState } from "react";

/**
 * Brouillon édité dans un popover : réinitialisé à l'ouverture, bloqué pendant
 * l'envoi, fermé après succès.
 */
export default function usePopoverDraft(readValue) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(readValue);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onOpenChange = (next) => {
    if (saving) return;
    if (next) {
      setDraft(readValue());
      setError("");
    }
    setOpen(next);
  };

  const save = async (commit) => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await commit();
      setOpen(false);
    } catch {
      setError("Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  return { open, onOpenChange, draft, setDraft, error, setError, saving, save };
}
