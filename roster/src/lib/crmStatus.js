export const CRM_STATUSES = [
  { value: "a_contacter", label: "À contacter" },
  { value: "contactee", label: "Contactée" },
  { value: "call", label: "Call" },
  { value: "signee", label: "Signée" },
];

export const CRM_ORDER = CRM_STATUSES.map((s) => s.value);

export function crmLabel(v) {
  return CRM_STATUSES.find((s) => s.value === v)?.label || "À contacter";
}
