import AddLeadDialog from "@/components/crm/AddLeadDialog";
import DashboardTab from "@/components/crm/DashboardTab";
import PipelineTab from "@/components/crm/PipelineTab";
import CampaignsTab from "@/components/recrutement/CampaignsTab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import useCrmLeads from "@/hooks/use-crm-leads";
import { CAMPAIGNS_ENABLED } from "@/lib/features";

export default function RecruitmentAccountView({ user, accountId, editable }) {
  const crm = useCrmLeads(user, accountId);

  return (
    <Tabs defaultValue="dashboard">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <TabsList>
          <TabsTrigger value="dashboard">Tableau de bord</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          {CAMPAIGNS_ENABLED && <TabsTrigger value="campagnes">Campagnes</TabsTrigger>}
        </TabsList>
        {editable && <AddLeadDialog createLead={crm.createLead} />}
      </div>
      <TabsContent value="dashboard">
        <DashboardTab crm={crm} user={user} editable={editable} />
      </TabsContent>
      <TabsContent value="pipeline">
        <PipelineTab crm={crm} editable={editable} />
      </TabsContent>
      {CAMPAIGNS_ENABLED && (
        <TabsContent value="campagnes">
          <CampaignsTab user={user} />
        </TabsContent>
      )}
    </Tabs>
  );
}
