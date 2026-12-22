import { ERROR_EN } from "@/lib/i18nErrors";
import { EXTRA_EN } from "@/lib/i18nExtra";
import { FR_PATTERNS, SOURCE_FR } from "@/lib/i18nFrench";
import { EXTRA_PATTERNS } from "@/lib/i18nPatterns";

/** Libellés principaux, français → anglais. */
export const EN = {
  "Connexion": "Log in",
  "Espace client": "Client space",
  "Recrutement": "Recruitment",
  "Comptes": "Accounts",
  "Compte": "Account",
  "Retours": "Feedback",
  "Équipe": "Team",
  "Mon compte": "My account",
  "Déconnexion": "Log out",
  "Mode clair": "Light mode",
  "Mode sombre": "Dark mode",
  "Pseudo": "Nickname",
  "Langue": "Language",
  "Français": "French",
  "Anglais": "English",
  "Enregistrer": "Save",
  "Enregistré": "Saved",
  "Enregistrement…": "Saving…",
  "Sauvegarder": "Save",
  "Annuler": "Cancel",
  "Supprimer": "Delete",
  "Renommer": "Rename",
  "Ajouter": "Add",
  "Ajout…": "Adding…",
  "Créer": "Create",
  "Création…": "Creating…",
  "Modifier la couleur": "Change color",
  "Envoyer": "Send",
  "Envoi…": "Sending…",
  "Copier": "Copy",
  "Copié": "Copied",
  "Retour": "Back",
  "Réessayer": "Try again",
  "Appliquer": "Apply",
  "Déplacer": "Move",
  "Replier": "Collapse",
  "Déplier": "Expand",
  "Sélectionner": "Select",
  "Oui": "Yes",
  "Non": "No",
  "Chargement…": "Loading…",
  "Recherche…": "Searching…",
  "Rechercher": "Search",
  "Nom": "Name",
  "Couleur": "Color",
  "Texte": "Text",
  "Lien": "Link",
  "Statut": "Status",
  "Colonne": "Column",
  "Valeur": "Value",
  "Groupes": "Groups",
  "Catégorie": "Category",
  "Catégories": "Categories",
  "Responsable": "Manager",
  "Responsables": "Managers",
  "Fichiers": "Files",
  "Événements": "Events",
  "Liste": "List",
  "Tableaux": "Boards",
  "Espaces": "Spaces",
  "Espace de travail": "Workspace",
  "Membre": "Member",
  "Propriétaire": "Owner",
  "Rôle": "Role",
  "Tableau de bord": "Dashboard",
  "Campagnes": "Campaigns",
  "Compte de recrutement": "Recruitment account",
  "Nouveau compte de recrutement": "New recruitment account",
  "Compte de recrutement 1": "Recruitment account 1",
  "Nouveau": "New",
  "Contacté": "Contacted",
  "Répondu": "Replied",
  "Appel réservé": "Call booked",
  "En négociation": "In negotiation",
  "Signé": "Signed",
  "Perdu": "Lost",
  "Contactés": "Contacted",
  "Signés": "Signed",
  "À contacter": "To contact",
  "Contactée": "Contacted",
  "Signée": "Signed",
  "Autre": "Other",
  "Plateforme": "Platform",
  "Abonnés": "Followers",
  "Abonnements": "Following",
  "Publications": "Posts",
  "Dernier post": "Last post",
  "Retenus": "Kept",
  "Écarté": "Excluded",
  "Relancé": "Followed up",
  "Brouillon": "Draft",
  "En cours…": "In progress…",
  "Terminé": "Done",
  "Erreur": "Error",
  "Motif": "Reason",
  "Vérifié": "Verified",
  "Recommandation": "Suggestion",
  "Informations": "Information",
  "Vide": "Empty",
  "En retard": "Overdue",
  "Lancer": "Launch",
  "Rafraîchir": "Refresh",
};

const s = (n) => (n === "1" ? "" : "s");

const PATTERNS = [
  [/^(\d+) compte(s?)$/, (_, n) => `${n} account${s(n)}`],
  [/^(\d+) sélectionné(s?)$/, (_, n) => `${n} selected`],
  [/^Ajouté le (.+)$/, (_, date) => `Added on ${date}`],
  [/^Gérer (.+)$/, (_, name) => `Manage ${name}`],
  [
    /^Le lead (.+) et tout son historique seront définitivement supprimés\.$/,
    (_, lead) => `Lead ${lead} and its entire history will be permanently deleted.`,
  ],
  [/^Activité · (.+)$/, (_, name) => `Activity · ${name}`],
  [
    /^(\d+) catégorie(s?) · (\d+) compte(s?)$/,
    (_, categories, _s, accounts) =>
      `${categories} categor${categories === "1" ? "y" : "ies"} · ${accounts} account${s(accounts)}`,
  ],
  [/^Catégorie « (.+) » ajoutée$/, (_, name) => `Category “${name}” added`],
  [/^Catégorie « (.+) » modifiée$/, (_, name) => `Category “${name}” updated`],
  [
    /^Catégorie « (.+) » et son contenu supprimés$/,
    (_, name) => `Category “${name}” and its contents deleted`,
  ],
  [/^Catégorie « (.+) » déplacée$/, (_, name) => `Category “${name}” moved`],
  [/^Compte @(.+) ajouté$/, (_, handle) => `Account @${handle} added`],
  [/^Compte @(.+) modifié$/, (_, handle) => `Account @${handle} updated`],
  [/^Compte @(.+) supprimé$/, (_, handle) => `Account @${handle} deleted`],
  [
    /^Couleur du tag « (.+) » modifiée pour (\d+) compte(s?)$/,
    (_, tag, n) => `Tag “${tag}” color updated for ${n} account${s(n)}`,
  ],
  [/^(\d+) compte(s?) supprimé(s?)$/, (_, n) => `${n} account${s(n)} deleted`],
  [
    /^Colonne « (.+) » renommée en « (.+) »$/,
    (_, before, after) => `Column “${before}” renamed to “${after}”`,
  ],
  // Événements de l'historique : les noms de comptes y sont enregistrés sans « @ ».
  [/^Compte (.+) ajouté$/, (_, handle) => `Account ${handle} added`],
  [/^Compte (.+) modifié$/, (_, handle) => `Account ${handle} updated`],
  [/^Compte (.+) supprimé$/, (_, handle) => `Account ${handle} deleted`],
  // Libellé accessible du bouton de suppression d'une colonne.
  [
    /^Supprimer la colonne (.+)$/,
    (_, name) => `Delete column ${translate(name) || name}`,
  ],
];

const STAGE_CHANGE = /^Stage modifié : (.+) → (.+)$/;

const normalize = (text) =>
  text.trim().replace(/\s+/g, " ").replace(/[’‘]/g, "'").replace(/\.\.\./g, "…");

const toMap = (entries) => new Map(entries.map(([key, value]) => [normalize(key), value]));

const dictionaries = {
  en: toMap([
    ...Object.entries(SOURCE_FR).map(([en, fr]) => [fr, en]),
    ...Object.entries({ ...EN, ...EXTRA_EN, ...ERROR_EN }),
  ]),
  fr: toMap(Object.entries(SOURCE_FR)),
};

/** Traduction de `text` vers `language`, ou null si elle est inconnue. */
export function translate(text, language = "en") {
  const value = normalize(text);
  if (!value) return null;

  const exact = dictionaries[language]?.get(value);
  if (exact) return exact;

  const stage = language === "en" && value.match(STAGE_CHANGE);
  if (stage) {
    const [, a, b] = stage;
    return `Stage changed: ${translate(a) || a} → ${translate(b) || b}`;
  }

  const patterns = language === "fr" ? FR_PATTERNS : [...EXTRA_PATTERNS, ...PATTERNS];
  const found = patterns.find(([pattern]) => pattern.test(value));
  return found ? value.replace(...found) : null;
}
