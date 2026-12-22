import { useRef } from "react";
import { X } from "lucide-react";
import ColumnNameEditor from "@/components/comptes/ColumnNameEditor";
import ColumnResizeHandle from "@/components/comptes/ColumnResizeHandle";
import ColumnTypeMenu from "@/components/comptes/ColumnTypeMenu";
import { cn } from "@/lib/utils";

/**
 * En-tête d'une colonne : nom, type, largeur, suppression, réorganisation.
 * `dragRef` retient la colonne en cours de glissement, commune à toute la ligne.
 */
export default function ColumnHeaderCell({
  column,
  width,
  type,
  last,
  editable,
  renamable = editable,
  reorderable = editable,
  dragType,
  dragRef,
  className,
  onRename,
  onTypeChange,
  onResize,
  onResizeCommit,
  onRemove,
  onDropColumn,
}) {
  const cellRef = useRef(null);

  return (
    <div
      ref={cellRef}
      draggable={reorderable}
      title={reorderable ? "Glisser pour réorganiser" : undefined}
      style={{ width }}
      className={cn(
        "relative flex h-6 shrink-0 items-center justify-center gap-1 border-l px-2",
        last && "border-r",
        reorderable && "cursor-grab",
        className
      )}
      onDragStart={(event) => {
        // Jamais depuis un champ de saisie : la sélection de texte reste possible.
        if (cellRef.current.contains(document.activeElement?.closest?.("input") || null)) {
          event.preventDefault();
          return;
        }
        event.stopPropagation();
        dragRef.current = column;
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData(dragType, column);
      }}
      onDragEnd={() => {
        dragRef.current = null;
      }}
      onDragOver={(event) => {
        if (reorderable && dragRef.current) event.preventDefault();
      }}
      onDrop={(event) => {
        if (!reorderable || !dragRef.current) return;
        const source = dragRef.current;
        dragRef.current = null;
        event.preventDefault();
        onDropColumn(source, column);
      }}
    >
      <ColumnNameEditor name={column} editable={renamable} onRename={onRename} />
      {editable && (
        <>
          <ColumnTypeMenu value={type} onChange={onTypeChange} />
          <button
            type="button"
            draggable={false}
            title="Supprimer la colonne"
            aria-label={`Supprimer la colonne ${column}`}
            onClick={onRemove}
            className="shrink-0 text-muted-foreground opacity-0 hover:text-destructive focus-visible:opacity-100 group-hover/col:opacity-100 group-hover/category-head:opacity-100"
          >
            <X className="w-3 h-3" />
          </button>
          <ColumnResizeHandle width={width} onResize={onResize} onCommit={onResizeCommit} />
        </>
      )}
    </div>
  );
}
