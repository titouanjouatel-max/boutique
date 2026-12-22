import { EyeOff, X } from "lucide-react";
import HideOptionSection from "@/components/comptes/HideOptionSection";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { valueLabel } from "@/lib/accountColumns";
import { emptyHidden, toggleValue, UNASSIGNED } from "@/lib/accountFilter";
import { displayName } from "@/lib/team";

const groupOption = (g) => ({ value: g.id, label: g.name });

export default function AccountHideFilter({ groups, accounts, members, value, onChange }) {
  const count = value.groups.length + value.tags.length + value.managers.length;
  const tags = [
    ...new Set(accounts.flatMap((a) => Object.values(a.custom_fields || {})).filter(Boolean)),
  ];
  const toggle = (key) => (v) => onChange({ ...value, [key]: toggleValue(value[key], v) });

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <EyeOff />
          Masquer{count > 0 && ` (${count})`}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="app-theme w-64 max-h-96 space-y-2 overflow-y-auto p-2">
        <HideOptionSection
          title="Groupes"
          options={groups.filter((g) => !g.parent_id).map(groupOption)}
          selected={value.groups}
          onToggle={toggle("groups")}
        />
        <HideOptionSection
          title="Catégories"
          options={groups.filter((g) => g.parent_id).map(groupOption)}
          selected={value.groups}
          onToggle={toggle("groups")}
        />
        <HideOptionSection
          title="Tags"
          options={tags.map((raw) => ({ value: raw, label: valueLabel(raw) }))}
          selected={value.tags}
          onToggle={toggle("tags")}
        />
        <HideOptionSection
          title="Responsables"
          options={[
            { value: UNASSIGNED, label: "Sans responsable" },
            ...members.map((m) => ({ value: m.id, label: displayName(m) })),
          ]}
          selected={value.managers}
          onToggle={toggle("managers")}
        />
        {count > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => onChange(emptyHidden)}
          >
            <X />
            Tout afficher
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
