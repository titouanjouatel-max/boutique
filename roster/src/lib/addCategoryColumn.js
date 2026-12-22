import { base44 } from "@/api/base44Client";

const TYPES = ["text", "link", "status"];

export default async function addCategoryColumn(groupId, name, type) {
  const { AccountGroup } = base44.entities;
  const column = name.trim();
  if (!column || !TYPES.includes(type)) throw new Error("Nom ou type de colonne invalide.");

  const group = await AccountGroup.get(groupId);
  const exists = (group.category_columns || []).some(
    (c) => c.toLocaleLowerCase() === column.toLocaleLowerCase()
  );
  if (exists) throw new Error("Une colonne porte déjà ce nom. Choisissez un autre nom.");

  // $addToSet échoue sur un champ null.
  if (group.category_columns == null) {
    await AccountGroup.updateMany(
      { id: groupId, category_columns: null },
      { $set: { category_columns: [] } }
    );
  }
  await AccountGroup.updateMany(
    { id: groupId },
    {
      $addToSet: { category_columns: column },
      $set: { category_column_types: { ...group.category_column_types, [column]: type } },
    }
  );

  const { category_columns, category_column_types } = await AccountGroup.get(groupId);
  return { category_columns, category_column_types };
}
