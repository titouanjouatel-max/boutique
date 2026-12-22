export const PERMS = [
  { value: "comptes", label: "Gérer les comptes" },
  { value: "leads", label: "Gérer les leads" },
  { value: "recrutement", label: "Gérer le recrutement" },
];

export function isOwner(user) {
  return !!user && (!user.team_id || user.team_id === user.id);
}

export function isTeamAdmin(user) {
  return isOwner(user) || user?.team_role === "admin";
}

export function canEdit(user, key) {
  if (!user) return false;
  if (isTeamAdmin(user)) return true;
  return Array.isArray(user.perms) && user.perms.includes(key);
}

export function displayName(m) {
  return m?.nickname || m?.full_name || m?.email || "—";
}
