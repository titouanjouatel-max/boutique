import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import CampaignEta from "@/components/recrutement/CampaignEta";
import StageBadge from "@/components/recrutement/StageBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function CampaignCard({ campaign, onDelete }) {
  return (
    <Link to={`/app/recrutement/${campaign.id}`} className="block">
      <Card className="h-full p-4 hover:border-primary/40 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-heading font-medium truncate">{campaign.name}</div>
            <div className="text-xs text-muted-foreground truncate">
              <span>
                {campaign.source_type === "followers" ? "Abonnés de" : "Abonnements de"}
              </span>{" "}
              {(campaign.source_handles || []).map((h) => `@${h}`).join(", ")}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <StageBadge stage={campaign.stage} />
            <CampaignEta campaign={campaign} />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Supprimer la campagne"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onDelete(campaign);
              }}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="flex gap-2 mt-3">
          <Badge variant="secondary">{campaign.leads_found || 0} trouvés</Badge>
          <Badge variant="secondary">{campaign.leads_kept || 0} retenus</Badge>
        </div>
      </Card>
    </Link>
  );
}
