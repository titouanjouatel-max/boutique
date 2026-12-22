import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function FeedbackForm({ user, pagePath, onSent }) {
  const [type, setType] = useState("recommendation");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!message.trim() || !user) return;
    setError("");
    setSending(true);
    try {
      await base44.entities.Feedback.create({
        type,
        message: message.trim(),
        page_path: pagePath,
        team_id: user.team_id || user.id,
      });
    } catch {
      setError("Le message n’a pas pu être envoyé. Réessayez.");
      return;
    } finally {
      setSending(false);
    }
    setMessage("");
    onSent();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Select value={type} onValueChange={setType}>
        <SelectTrigger aria-label="Type de retour">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="app-theme">
          <SelectItem value="recommendation">Recommandation</SelectItem>
          <SelectItem value="bug">Signaler un bug</SelectItem>
        </SelectContent>
      </Select>
      <Textarea
        placeholder="Décrivez votre retour…"
        rows={5}
        maxLength={2000}
        required
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={sending || !message.trim()}>
        {sending ? "Envoi…" : "Envoyer"}
      </Button>
    </form>
  );
}
