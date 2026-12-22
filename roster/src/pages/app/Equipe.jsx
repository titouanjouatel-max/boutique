import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import InviteBox from "@/components/team/InviteBox";
import MemberRow from "@/components/team/MemberRow";
import { isTeamAdmin } from "@/lib/team";

export default function Equipe() {
  const { user } = useOutletContext() || {};
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const canManage = isTeamAdmin(user);

  const load = useCallback(async () => {
    try {
      const res = await base44.functions.invoke("listTeamMembers", {});
      setMembers(res.data?.members || []);
    } catch (error) {
      console.error("Chargement de l'équipe impossible :", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Mises à jour optimistes : en cas d'échec, on recharge l'état réel du serveur.
  const update = (payload) =>
    base44.functions.invoke("updateTeamMember", payload).catch((error) => {
      console.error("Modification du membre impossible :", error);
      return load();
    });

  const onChange = (member, changes) => {
    setMembers((list) => list.map((m) => (m.id === member.id ? { ...m, ...changes } : m)));
    return update({ member_id: member.id, ...changes });
  };

  const onRemove = (member) => {
    setMembers((list) => list.filter((m) => m.id !== member.id));
    return update({ member_id: member.id, remove: true });
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-semibold mb-1">Équipe</h1>
        <p className="text-sm text-muted-foreground">
          Les membres partagent votre vue. Par défaut en lecture seule : passez-les admin ou
          donnez-leur des permissions par catégorie.
        </p>
      </div>

      {canManage && <InviteBox />}

      {loading ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : (
        <div className="space-y-3">
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              canManage={canManage}
              onChange={onChange}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
