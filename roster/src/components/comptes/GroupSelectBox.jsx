import SelectBox from "@/components/comptes/SelectBox";
import { deepAccountIds } from "@/lib/columnSuggestions";

/** Case d'une catégorie : (dé)coche tous les comptes de sa branche. */
export default function GroupSelectBox({ group, groups, accounts, selection }) {
  const ids = deepAccountIds(group.id, groups, accounts);
  const count = ids.filter((id) => selection.has(id)).length;

  return (
    <SelectBox
      checked={ids.length > 0 && count === ids.length}
      indeterminate={count > 0 && count < ids.length}
      onChange={(on) => selection.setMany(ids, on)}
    />
  );
}
