import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatTag, parseTag, TAG_COLOR_KEYS, TAG_DOTS, tagClass } from "@/lib/tags";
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

  const commit = (label, c, meta) => {
    const next = label.trim() ? formatTag(label.trim(), c) : "";
    // L'échec est signalé par la page (mise à jour optimiste annulée).
    if (next !== (value || "")) Promise.resolve(onCommit(next, meta)).catch(() => {});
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
      className="group/tag relative w-full"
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
          "h-6 pl-1.5 pr-5 text-xs md:text-xs shadow-none disabled:opacity-100",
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

      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            title="Couleur"
            aria-label="Couleur"
            onMouseEnter={() => setPreview(null)}
            className={cn(
              "absolute right-1.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full opacity-0 focus-visible:opacity-100 group-focus-within/tag:opacity-100 group-hover/tag:opacity-100 disabled:hidden",
              TAG_DOTS[color]
            )}
          />
        </PopoverTrigger>
        <PopoverContent align="end" className="app-theme flex w-auto gap-2 p-2">
          {TAG_COLOR_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              title={key}
              aria-label={key}
              aria-pressed={key === color}
              onClick={() => {
                setColor(key);
                commit(text, key, { colorOnly: true, color: key });
              }}
              className={cn(
                "h-4 w-4 rounded-full",
                TAG_DOTS[key],
                key === color && "ring-2 ring-foreground ring-offset-1"
              )}
            />
          ))}
        </PopoverContent>
      </Popover>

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
