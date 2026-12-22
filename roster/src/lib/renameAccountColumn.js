import { base44 } from "@/api/base44Client";
import {
  ACCOUNT_NAME_COLUMN,
  accountColumns,
  DEFAULT_ACCOUNT_COLUMNS,
  DEFAULT_COLUMN_TYPES,
} from "@/lib/accountColumns";
import { bulkUpdateAll, listAll } from "@/lib/accountColumnOptionsStore";
import { renameKey } from "@/lib/renameKey";

export default async function renameAccountColumn(groupId, oldName, newName, onAccountsUpdated) {
  const { AccountGroup, SocialAccount } = base44.entities;
  const group = await AccountGroup.get(groupId);
  const columns = accountColumns(group);
  if (!columns.includes(oldName)) {
    throw new Error("Cette colonne a changé. Rechargez la page.");
  }
  // « Accounts » est réservé à la colonne du nom, même masquée.
  const taken = [...columns.filter((c) => c !== oldName), ACCOUNT_NAME_COLUMN];
  if (taken.some((c) => c.toLocaleLowerCase() === newName.toLocaleLowerCase())) {
    throw new Error("Une colonne porte déjà ce nom.");
  }

  const accounts = await listAll(SocialAccount, { group_id: groupId });
  if (accounts.some((a) => newName in (a.custom_fields || {}))) {
    throw new Error("Ce nom est déjà associé à des valeurs. Choisissez un autre nom.");
  }

  const updates = accounts
    .filter((a) => oldName in (a.custom_fields || {}))
    .map((a) => ({ id: a.id, custom_fields: renameKey(a.custom_fields, oldName, newName) }));
  await bulkUpdateAll(SocialAccount, updates, onAccountsUpdated);

  const data = {
    columns: (group.columns ?? DEFAULT_ACCOUNT_COLUMNS).map((c) => (c === oldName ? newName : c)),
    column_types: renameKey(
      { ...DEFAULT_COLUMN_TYPES, ...group.column_types },
      oldName,
      newName
    ),
    status_options_by_column: renameKey(group.status_options_by_column, oldName, newName),
    column_widths: renameKey(group.column_widths, oldName, newName),
  };
  await AccountGroup.update(groupId, data);
  return data;
}
