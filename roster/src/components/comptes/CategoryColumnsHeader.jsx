import { useRef } from "react";
import AddColumnButton from "@/components/comptes/AddColumnButton";
import ColumnHeaderCell from "@/components/comptes/ColumnHeaderCell";
import { moveItem } from "@/lib/moveItem";

/** En-têtes des colonnes de catégorie d'un parent, alignés sur ses sous-catégories. */
export default function CategoryColumnsHeader({ group, editable, actions }) {
  const dragged = useRef(null);
  const columns = group.category_columns || [];
  const types = group.category_column_types || {};

  return (
    <div className="flex items-center gap-2 border-l-4 border-transparent px-3">
      <div className="flex w-48 shrink-0 items-center gap-1">
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
          Catégories
        </span>
        {editable && (
          <AddColumnButton
            onAdd={(name, type) => actions.createCategoryColumn(group, name, type)}
          />
        )}
      </div>
      <div className="flex min-w-0 items-center text-xs font-medium text-muted-foreground">
        {columns.map((column, index) => (
          <ColumnHeaderCell
            key={column}
            className="group/category-head"
            column={column}
            width={group.category_column_widths?.[column] ?? 128}
            type={types[column]}
            last={index === columns.length - 1}
            editable={editable}
            dragType="text/category-column"
            dragRef={dragged}
            onRename={(name) => actions.renameCategoryColumn(group, column, name)}
            onTypeChange={(type) =>
              actions.updateGroup(group, { category_column_types: { ...types, [column]: type } })
            }
            onResize={(width) => actions.updateCategoryColumnWidth(group, column, width, false)}
            onResizeCommit={(width) =>
              actions.updateCategoryColumnWidth(group, column, width, true)
            }
            onRemove={() =>
              actions.updateGroup(group, { category_columns: columns.filter((c) => c !== column) })
            }
            onDropColumn={(source, target) => {
              const next = moveItem(columns, source, target);
              if (next) actions.reorderCategoryColumns(group, next);
            }}
          />
        ))}
      </div>
      <div className="ml-auto w-24 shrink-0" />
    </div>
  );
}
