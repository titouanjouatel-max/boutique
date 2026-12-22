import AccountLinkField from "@/components/comptes/AccountLinkField";
import AccountNotesField from "@/components/comptes/AccountNotesField";
import ColumnValueInput from "@/components/comptes/ColumnValueInput";

export default function AccountColumnField({
  column,
  type = "text",
  value,
  onCommit,
  disabled = false,
  suggestions = [],
}) {
  if (type === "link") {
    return <AccountLinkField value={value} onCommit={onCommit} disabled={disabled} />;
  }
  if (column === "Notes") {
    return <AccountNotesField value={value} onCommit={onCommit} disabled={disabled} />;
  }
  return (
    // Le fieldset natif bloque la saisie en lecture seule.
    <fieldset disabled={disabled} className="w-full min-w-0">
      <ColumnValueInput
        value={value}
        placeholder={column}
        suggestions={suggestions}
        onCommit={onCommit}
      />
    </fieldset>
  );
}
