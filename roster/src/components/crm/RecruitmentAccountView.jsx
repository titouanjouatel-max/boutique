import AddLeadDialog from "@/components/crm/AddLeadDialog";
import DashboardTab from "@/components/crm/DashboardTab";
import PipelineTab from "@/components/crm/PipelineTab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import useCrmLeads from "@/hooks/use-crm-leads";

export default function RecruitmentAccountView({ user, accountId, editable }) {
  const crm = useCrmLeads(user, accountId);

  return (
    <Tabs defaultValue="dashboard">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <TabsList>
          <TabsTrigger value="dashboard">Tableau de bord</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
        </TabsList>
        {editable && <AddLeadDialog createLead={crm.createLead} />}
      </div>
      <TabsContent value="dashboard">
        <DashboardTab crm={crm} user={user} editable={editable} />
      </TabsContent>
      <TabsContent value="pipeline">
        <PipelineTab crm={crm} editable={editable} />
      </TabsContent>
    </Tabs>
  );
}
