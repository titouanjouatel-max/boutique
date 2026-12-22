import AccountColumnField from "@/components/comptes/AccountColumnField";
import { cn } from "@/lib/utils";

/** Valeurs d'une sous-catégorie pour les colonnes définies par son parent (`owner`). */
export default function CategoryColumns({ group, owner, editable, actions }) {
  if (!owner) return null;
  const columns = owner.category_columns || [];

  return columns.map((column, index) => (
    <div
      key={column}
      style={{ width: owner.category_column_widths?.[column] ?? 128 }}
      className={cn(
        "flex h-8 shrink-0 items-center border-l px-2",
        index === columns.length - 1 && "border-r",
        !editable && "pointer-events-none"
      )}
    >
      <AccountColumnField
        column={column}
        type={owner.category_column_types?.[column] || "text"}
        value={group.category_fields?.[column] || ""}
        disabled={!editable}
        onCommit={(value) =>
          actions.updateGroup(group, {
            category_fields: { ...group.category_fields, [column]: value },
          })
        }
      />
    </div>
  ));
}
