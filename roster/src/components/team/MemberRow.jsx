import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { displayName, PERMS } from "@/lib/team";

export default function MemberRow({ member, canManage, onChange, onRemove }) {
  const isOwner = member.team_role === "owner";
  const isAdmin = member.team_role === "admin";
  const perms = member.perms || [];

  const togglePerm = (value, checked) =>
    onChange(member, {
      perms: checked ? [...perms, value] : perms.filter((p) => p !== value),
    });

  return (
    <div className="border rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">{displayName(member)}</p>
          <p className="text-xs text-muted-foreground truncate">{member.email}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {isOwner && <Badge>Propriétaire</Badge>}
          {!isOwner && canManage && (
            <>
              <Select
                value={member.team_role}
                onValueChange={(team_role) => onChange(member, { team_role })}
              >
                <SelectTrigger className="h-8 w-32 text-xs" aria-label="Rôle">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="membre">Membre</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Retirer de l'équipe"
                onClick={() => onRemove(member)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}
          {!isOwner && !canManage && (
            <Badge variant="secondary">{isAdmin ? "Admin" : "Membre"}</Badge>
          )}
        </div>
      </div>
      {!isOwner && (
        <div className="flex flex-wrap gap-4">
          {PERMS.map(({ value, label }) => (
            <label key={value} className="flex items-center gap-2 text-xs text-muted-foreground">
              <Switch
                checked={isAdmin || perms.includes(value)}
                disabled={!canManage || isAdmin}
                onCheckedChange={(checked) => togglePerm(value, checked)}
              />
              {label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
