import { base44 } from "@/api/base44Client";
import {
  ACCOUNT_NAME_COLUMN,
  accountColumns,
  DEFAULT_ACCOUNT_COLUMNS,
  DEFAULT_COLUMN_TYPES,
} from "@/lib/accountColumns";
import { renameKey } from "@/lib/renameKey";

const PAGE = 500;

async function readAccounts(groupId) {
  const accounts = [];
  let page;
  do {
    page = await base44.entities.SocialAccount.filter(
      { group_id: groupId },
      "id",
      PAGE,
      accounts.length
    );
    accounts.push(...page);
  } while (page.length === PAGE);
  return accounts;
}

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

  const accounts = await readAccounts(groupId);
  if (accounts.some((a) => newName in (a.custom_fields || {}))) {
    throw new Error("Ce nom est déjà associé à des valeurs. Choisissez un autre nom.");
  }

  const updates = accounts
    .filter((a) => oldName in (a.custom_fields || {}))
    .map((a) => ({ id: a.id, custom_fields: renameKey(a.custom_fields, oldName, newName) }));
  for (let i = 0; i < updates.length; i += PAGE) {
    const batch = updates.slice(i, i + PAGE);
    await SocialAccount.bulkUpdate(batch);
    onAccountsUpdated(batch);
  }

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
