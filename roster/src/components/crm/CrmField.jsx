/** Champ d'un formulaire CRM : libellé discret au-dessus du contrôle. */
export default function CrmField({ label, htmlFor, action, children }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1">
        <label htmlFor={htmlFor} className="text-[11px] text-muted-foreground">
          {label}
        </label>
        {action}
      </div>
      {children}
    </div>
  );
}
