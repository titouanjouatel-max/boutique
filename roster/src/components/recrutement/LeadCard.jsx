import { useState } from "react";
import { ExternalLink, Link2 } from "lucide-react";
import LeadPostsDialog from "@/components/recrutement/LeadPostsDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Image } from "@/components/ui/image";
import { proxyImage } from "@/lib/imgProxy";
import { safeHref } from "@/lib/safeUrl";

export default function LeadCard({ lead }) {
  const [open, setOpen] = useState(false);
  const href = safeHref(lead.external_url);

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-start gap-3">
        <Image
          src={proxyImage(lead.profile_pic_url, 96) || undefined}
          className="w-12 h-12 rounded-full"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <a
              href={`https://instagram.com/${lead.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium truncate hover:underline"
            >
              {`@${lead.username}`}
            </a>
            <Badge variant={lead.status === "kept" ? "default" : "secondary"}>
              {lead.score || 0}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground truncate">{lead.full_name}</p>
        </div>
      </div>
      <p className="text-sm line-clamp-3 whitespace-pre-wrap">{lead.biography}</p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>
          {lead.followers_count || 0} abonnés · {lead.posts_count || 0} posts
        </span>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            <Link2 className="w-3 h-3" />
            lien en bio
          </a>
        )}
      </div>
      {lead.reject_reason && <p className="text-xs text-destructive">{lead.reject_reason}</p>}
      {lead.posts_fetched && (
        <>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            <ExternalLink />
            Voir les publications
          </Button>
          <LeadPostsDialog lead={lead} open={open} onOpenChange={setOpen} />
        </>
      )}
    </Card>
  );
}
