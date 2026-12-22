import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Input } from "@/components/ui/input";
import { formatTag, parseTag, TAG_DOTS, tagClass } from "@/lib/tags";
import { cn } from "@/lib/utils";

const MAX_SUGGESTIONS = 6;

export default function ColumnValueInput({ value, placeholder, suggestions = [], onCommit }) {
  const inputRef = useRef(null);
  const [text, setText] = useState("");
  const [color, setColor] = useState("slate");
  // Position de l'input tant que les suggestions / l'aperçu sont affichés.
  const [anchor, setAnchor] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    const tag = parseTag(value || "");
    setText(tag.label);
    setColor(tag.color);
  }, [value]);

  // Les éléments `fixed` ne suivent pas l'input : on les ferme au défilement.
  const floating = !!(anchor || preview);
  useEffect(() => {
    if (!floating) return undefined;
    const close = () => {
      setAnchor(null);
      setPreview(null);
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [floating]);

  const commit = (label, c) => {
    const next = label.trim() ? formatTag(label.trim(), c) : "";
    if (next !== (value || "")) onCommit(next);
  };

  const matches = suggestions
    .filter(
      (s) =>
        s !== value &&
        parseTag(s).label.toLocaleLowerCase().includes(text.trim().toLocaleLowerCase())
    )
    .slice(0, MAX_SUGGESTIONS);
  const colored = text && color !== "slate";
  const rect = () => inputRef.current.getBoundingClientRect();

  return (
    <div
      className="w-full"
      onMouseEnter={() => {
        // Pas d'aperçu pendant la saisie : il masquerait le curseur.
        if (text && document.activeElement !== inputRef.current) setPreview(rect());
      }}
      onMouseLeave={() => setPreview(null)}
    >
      <Input
        ref={inputRef}
        translate="no"
        aria-label={placeholder}
        autoComplete="off"
        value={text}
        className={cn(
          "h-6 px-1.5 text-xs md:text-xs shadow-none",
          colored && tagClass(color),
          preview && "opacity-0"
        )}
        onChange={(event) => {
          setText(event.target.value);
          setAnchor(rect());
        }}
        onFocus={() => {
          setPreview(null);
          setAnchor(rect());
        }}
        onBlur={() => {
          setAnchor(null);
          commit(text, color);
        }}
        onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
      />

      {preview && text && (
        <div
          translate="no"
          aria-hidden="true"
          className={cn(
            "pointer-events-none fixed z-50 w-max whitespace-pre-wrap break-words rounded-md border px-1.5 py-1 text-xs shadow-md",
            colored ? tagClass(color) : "bg-background"
          )}
          style={{
            left: preview.left,
            top: preview.top,
            minWidth: preview.width,
            maxWidth: Math.max(preview.width, window.innerWidth - preview.left - 16),
          }}
        >
          {text}
        </div>
      )}

      {anchor &&
        matches.length > 0 &&
        createPortal(
          <div
            translate="no"
            className="app-theme fixed z-50 rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
            style={{ left: anchor.left, top: anchor.bottom + 4, width: anchor.width }}
          >
            {matches.map((raw) => {
              const tag = parseTag(raw);
              return (
                <button
                  key={raw}
                  type="button"
                  className="flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-xs hover:bg-accent"
                  onMouseDown={(event) => {
                    event.preventDefault();
                    setText(tag.label);
                    setColor(tag.color);
                    setAnchor(null);
                    commit(tag.label, tag.color);
                  }}
                >
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", TAG_DOTS[tag.color])} />
                  <span className="truncate">{tag.label}</span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
