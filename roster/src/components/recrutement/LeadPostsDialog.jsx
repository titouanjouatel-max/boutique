import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { proxyImage } from "@/lib/imgProxy";
import { safeHref } from "@/lib/safeUrl";

export default function LeadPostsDialog({ lead, open, onOpenChange }) {
  const [posts, setPosts] = useState(null);
  const leadId = lead?.id;

  useEffect(() => {
    if (!open || !leadId) return undefined;
    let active = true;
    setPosts(null);
    base44.entities.LeadPost.filter({ lead_id: leadId }, "-posted_at", 20)
      .catch(() => [])
      .then((rows) => active && setPosts(rows));
    return () => {
      active = false;
    };
  }, [open, leadId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="app-theme bg-background text-foreground max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle>
            {`@${lead?.username || ""}`}
            <span> — publications</span>
          </DialogTitle>
        </DialogHeader>
        {!posts ? (
          <p className="text-sm text-muted-foreground">Chargement…</p>
        ) : posts.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune publication récupérée.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {posts.map((post) => (
              <a
                key={post.id}
                href={safeHref(post.url) || undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="block space-y-1"
              >
                <img
                  src={proxyImage(post.thumbnail_url, 400) || undefined}
                  alt={post.caption || ""}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-square rounded-md object-cover bg-muted"
                />
                <Badge variant="secondary" className="text-[10px]">
                  {post.is_carousel ? "Carrousel" : post.post_type}
                </Badge>
              </a>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
