import { useRef, useState } from "react";
import { Paperclip, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function CategoryActivityComposer({ mode, disabled, onNote, onFile }) {
  const inputRef = useRef(null);
  const [text, setText] = useState("");

  if (mode === "file") {
    return (
      <div className="border-b pb-4">
        <input
          ref={inputRef}
          type="file"
          hidden
          onChange={(event) => {
            const [file] = event.target.files;
            event.target.value = "";
            if (file) onFile(file);
          }}
        />
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => inputRef.current.click()}
        >
          <Paperclip />
          Joindre un fichier
        </Button>
      </div>
    );
  }

  const submit = async () => {
    const saved = await onNote(text.trim());
    // En cas d'échec, le texte reste disponible pour réessayer.
    if (saved) setText("");
  };

  return (
    <div className="space-y-2 border-b pb-4">
      <Textarea
        placeholder="Ajouter une note…"
        disabled={disabled}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <Button size="sm" disabled={disabled || !text.trim()} onClick={submit}>
        <Send />
        Ajouter
      </Button>
    </div>
  );
}
