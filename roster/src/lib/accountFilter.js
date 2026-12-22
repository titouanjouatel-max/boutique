import { deepAccountIds } from "@/lib/columnSuggestions";
import { descendantIds } from "@/lib/groupTree";

export const UNASSIGNED = "__unassigned__";

export const emptyFilter = { columns: {}, managers: [], search: "" };
export const emptyHidden = { groups: [], tags: [], managers: [] };

const normalize = (text) => String(text || "").trim().toLocaleLowerCase("fr");

export const toggleValue = (list = [], value) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

/** Ids sélectionnés, étendus à tous leurs descendants. */
export function hiddenGroupIds(groups, selectedIds) {
  return new Set(selectedIds.flatMap((id) => descendantIds(id, groups)));
}

export function isFilterActive(f) {
  return (
    f.managers.length > 0 ||
    f.search.trim() !== "" ||
    Object.values(f.columns).some((values) => values.length > 0)
  );
}

export function matchAccount(a, f) {
  if (f.managers.length && !f.managers.includes(a.manager_id || UNASSIGNED)) return false;
  const search = normalize(f.search);
  if (search) {
    const text = [a.handle, ...Object.values(a.custom_fields || {})].join(" ");
    if (!text.toLocaleLowerCase("fr").includes(search)) return false;
  }
  return Object.entries(f.columns).every(
    ([column, values]) => !values.length || values.includes(a.custom_fields?.[column])
  );
}

/** Catégories avec un compte (en profondeur) ou dont le nom correspond, plus leurs ancêtres. */
export function visibleGroups(groups, accounts, search = "") {
  const query = normalize(search);
  const byId = new Map(groups.map((g) => [g.id, g]));
  const visible = new Set();
  groups.forEach((group) => {
    const matches =
      deepAccountIds(group.id, groups, accounts).length > 0 ||
      (query && normalize(group.name).includes(query));
    if (!matches) return;
    let current = group;
    while (current && !visible.has(current.id)) {
      visible.add(current.id);
      current = byId.get(current.parent_id);
    }
  });
  return groups.filter((g) => visible.has(g.id));
}
