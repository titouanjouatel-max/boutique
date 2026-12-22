import { useState } from "react";
import RecruitmentAccountSelector from "@/components/crm/RecruitmentAccountSelector";
import RecruitmentAccountView from "@/components/crm/RecruitmentAccountView";
import { teamIdOf } from "@/hooks/use-crm-leads";
import { DEFAULT_RECRUITMENT_ACCOUNT } from "@/lib/recruitmentAccounts";
import { canEdit } from "@/lib/team";

export default function RecruitmentWorkspace({ user }) {
  const teamId = teamIdOf(user);
  const storageKey = `recruitment-selected-${teamId}`;
  const editable = canEdit(user, "leads");

  const [selected, setSelected] = useState(() => {
    const id = localStorage.getItem(storageKey);
    const name = localStorage.getItem(`${storageKey}-name`);
    return id && name ? { id, name } : DEFAULT_RECRUITMENT_ACCOUNT;
  });

  const select = ({ id, name }) => {
    setSelected({ id, name });
    localStorage.setItem(storageKey, id);
    localStorage.setItem(`${storageKey}-name`, name);
  };

  return (
    <>
      <RecruitmentAccountSelector
        teamId={teamId}
        selected={selected}
        onSelect={select}
        editable={editable}
      />
      <RecruitmentAccountView
        key={selected.id}
        user={user}
        accountId={selected.id}
        editable={editable}
      />
    </>
  );
}
