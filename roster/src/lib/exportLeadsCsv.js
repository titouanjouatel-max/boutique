import { translate } from "@/lib/i18n";
import { getLanguage } from "@/lib/locale";

const COLUMNS = [
  ["username", "Compte"],
  ["full_name", "Nom"],
  ["biography", "Bio"],
  ["external_url", "Lien"],
  ["followers_count", "Abonnés"],
  ["follows_count", "Abonnements"],
  ["posts_count", "Publications"],
  ["last_post_at", "Dernier post"],
  ["score", "Score"],
  ["status", "Statut"],
  ["reject_reason", "Motif"],
  ["is_verified", "Vérifié"],
  ["is_business", "Business"],
  ["business_category", "Catégorie"],
  ["source_handle", "Source"],
];

const cell = (v) => `"${String(v ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;

export function exportLeadsCsv(leads, filename = "leads") {
  const header = COLUMNS.map(([, label]) => cell(translate(label, getLanguage()) || label));
  const rows = leads.map((lead) => COLUMNS.map(([key]) => cell(lead[key])));
  const csv = "\uFEFF" + [header, ...rows].map((row) => row.join(",")).join("\n");

  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename.replace(/[^\w-]+/g, "_")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
