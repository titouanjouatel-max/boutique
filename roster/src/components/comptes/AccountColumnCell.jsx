import { cn } from "@/lib/utils";

/** Cellule d'une colonne de compte ; on peut y déposer un en-tête pour réorganiser. */
export default function AccountColumnCell({ column, width, last, onColumnDrop, children }) {
  const isColumn = (event) => event.dataTransfer.types.includes("text/account-column");

  return (
    <div
      style={{ width }}
      className={cn("flex h-8 shrink-0 items-center border-l px-2", last && "border-r")}
      onDragOver={(event) => isColumn(event) && event.preventDefault()}
      onDrop={(event) => {
        if (!isColumn(event)) return;
        event.preventDefault();
        onColumnDrop?.(event.dataTransfer.getData("text/account-column"), column);
      }}
    >
      {children}
    </div>
  );
}
