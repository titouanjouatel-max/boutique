import { useOutletContext } from "react-router-dom";
import PlanGate from "@/components/app/PlanGate";
import RecruitmentWorkspace from "@/components/crm/RecruitmentWorkspace";

export default function Recrutement() {
  const { user } = useOutletContext() || {};

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-heading font-semibold mb-6">Recrutement</h1>
      <PlanGate user={user} feature="recrutement">
        <RecruitmentWorkspace key={user?.team_id || user?.id} user={user} />
      </PlanGate>
    </div>
  );
}
