import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { cleanHandle } from "@/lib/handle";
import { cn } from "@/lib/utils";

export default function AccountNameEditor({ account, onSave, editable = true, className }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const cancelled = useRef(false);
  const handle = cleanHandle(account.handle);

  const start = () => {
    cancelled.current = false;
    setName(handle);
    setEditing(true);
  };

  const save = async () => {
    if (cancelled.current) return;
    setEditing(false);
    const next = cleanHandle(name);
    if (!next || next === handle) return;
    // L'échec est signalé par la page (mise à jour optimiste annulée).
    await Promise.resolve(onSave(account, { handle: next })).catch(() => {});
  };

  if (editing) {
    return (
      <Input
        autoFocus
        aria-label="Nom du compte"
        className="h-6 px-1 text-xs md:text-xs"
        value={name}
        onChange={(event) => setName(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            cancelled.current = true;
            setEditing(false);
          }
        }}
      />
    );
  }

  return (
    <button
      type="button"
      disabled={!editable}
      onClick={start}
      className={cn("block truncate text-left text-xs", className)}
    >
      {handle}
    </button>
  );
}
