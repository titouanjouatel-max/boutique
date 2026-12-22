import { base44 } from "@/api/base44Client";
import { bulkUpdateAll, listAll, saveColumnOptions } from "@/lib/accountColumnOptionsStore";
import { accountColumns, accountColumnType, accountStatusOptions } from "@/lib/accountColumns";
import { formatTag, parseTag } from "@/lib/tags";

const IDS_PER_QUERY = 100;

/**
 * Enregistre les options d'une colonne « statut » pour toute l'équipe : les
 * valeurs des comptes suivent les options renommées et sont vidées si supprimées.
 */
export default async function saveAccountStatusOptions(
  group,
  column,
  options,
  onAccountsUpdated,
  teamId
) {
  if (!teamId) throw new Error("Enregistrement impossible.");
  const { AccountGroup, SocialAccount } = base44.entities;

  const teamGroups = await listAll(AccountGroup, {
    $or: [{ team_id: teamId }, { created_by_id: teamId }],
  });
  const targets = teamGroups.filter(
    (g) => accountColumns(g).includes(column) && accountColumnType(g, column) === "status"
  );

  const ids = targets.map((g) => g.id);
  const accounts = [];
  for (let i = 0; i < ids.length; i += IDS_PER_QUERY) {
    const group_id = { $in: ids.slice(i, i + IDS_PER_QUERY) };
    accounts.push(...(await listAll(SocialAccount, { group_id })));
  }

  const previous = accountStatusOptions(group, accounts, column);
  const updates = accounts.flatMap((account) => {
    const value = account.custom_fields?.[column];
    if (!value) return [];
    const { label } = parseTag(value);
    const old = previous.find((o) => o.label === label);
    if (!old) return [];
    const option = options.find((o) => o.id === old.id);
    const next = option ? formatTag(option.label, option.color) : "";
    if (next === value) return [];
    return [{ id: account.id, custom_fields: { ...account.custom_fields, [column]: next } }];
  });
  await bulkUpdateAll(SocialAccount, updates, onAccountsUpdated);

  await bulkUpdateAll(
    AccountGroup,
    targets.map((g) => ({
      id: g.id,
      status_options_by_column: { ...g.status_options_by_column, [column]: options },
      ...(column === "Status" ? { status_options: options } : {}),
    }))
  );
  await saveColumnOptions(teamId, column, options);
}
