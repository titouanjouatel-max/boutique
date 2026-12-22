import { base44 } from "@/api/base44Client";

/** La catégorie puis ses ancêtres, jusqu'à la racine. */
export function categoryAncestorIds(groupId, groups) {
  const ids = [];
  let current = groups.find((g) => g.id === groupId);
  while (current && !ids.includes(current.id)) {
    ids.push(current.id);
    const { parent_id } = current;
    current = parent_id ? groups.find((g) => g.id === parent_id) : null;
  }
  return ids.length ? ids : [groupId];
}

export async function recordCategoryEvent({
  groupId,
  groups,
  teamId,
  actorName,
  eventType,
  message,
  targetName,
}) {
  const group = groups.find((g) => g.id === groupId);
  if (!group) return;
  await base44.entities.CategoryActivity.create({
    group_id: groupId,
    ancestor_ids: categoryAncestorIds(groupId, groups),
    board_id: group.board_id,
    team_id: teamId,
    type: "event",
    event_type: eventType,
    message,
    target_name: targetName || group.name,
    actor_name: actorName,
  });
}
