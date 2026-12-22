import { cn } from "@/lib/utils";

/** Trait d'arborescence : tige verticale + coude vers le contenu. */
export default function TreeBranch({
  children,
  last = false,
  elbowTop = 18,
  compact = false,
  borderClass = "border-border",
  extendStem = false,
  connectTop = false,
  stemBottomClass = "bottom-4",
}) {
  return (
    <div className={cn("relative", compact ? "pl-3" : "pl-6")}>
      {(!last || extendStem) && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-0 border-l",
            connectTop ? "-top-2" : "top-0",
            last ? stemBottomClass : "-bottom-2",
            borderClass
          )}
        />
      )}
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-0 top-0 border-l border-b rounded-bl-lg",
          borderClass,
          compact ? "w-3" : "w-6"
        )}
        style={{ height: elbowTop }}
      />
      {children}
    </div>
  );
}
