import { motion } from "framer-motion";
import { ExternalLink, Images, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell } from "@/components/ui/table";
import { proxyImage } from "@/lib/imgProxy";
import { useLocale } from "@/lib/locale";
import { safeHref } from "@/lib/safeUrl";

const LINK_TITLES = ["link", "links", "🔗"];

const isLinkTitle = (title) => LINK_TITLES.includes(String(title).trim().toLowerCase());

function formatDate(value, locale) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString(locale) : "—";
}

export default function LeadRow({ lead, index, onOpenPosts, onAdd }) {
  const locale = useLocale();
  const count = (value) => (value || 0).toLocaleString(locale);
  const externalHref = safeHref(lead.external_url);
  const adultHref = lead.adult_platform ? safeHref(lead.adult_url) : null;

  return (
    <motion.tr
      layout
      exit={{ opacity: 0, scaleY: 0.2 }}
      transition={{ duration: 0.35, ease: "easeIn" }}
      className="border-b hover:bg-muted/50"
    >
      <TableCell className="text-xs text-muted-foreground">{index + 1}</TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          {lead.profile_pic_url ? (
            <img
              src={proxyImage(lead.profile_pic_url, 96)}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-9 h-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="w-9 h-9 shrink-0 rounded-full bg-muted" />
          )}
          <div className="min-w-0">
            <a
              href={`https://instagram.com/${lead.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium hover:underline"
            >
              {`@${lead.username}`}
            </a>
            <div className="text-xs text-muted-foreground">{lead.full_name}</div>
          </div>
        </div>
      </TableCell>
      <TableCell className="min-w-[200px] max-w-xs">
        <p className="text-xs text-muted-foreground line-clamp-3 whitespace-pre-wrap">
          {lead.biography || "—"}
        </p>
      </TableCell>
      <TableCell className="max-w-[220px]">
        <div className="flex flex-col items-start gap-1">
          {externalHref ? (
            <a
              href={externalHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1 text-xs text-primary hover:underline"
            >
              <ExternalLink className="w-3 h-3 shrink-0" />
              <span className="truncate">{lead.external_url.replace(/^https?:\/\//, "")}</span>
            </a>
          ) : (
            "—"
          )}
          {adultHref && (
            <a
              href={adultHref}
              target="_blank"
              rel="noopener noreferrer"
              title={lead.adult_via ? `Trouvé via ${lead.adult_via}` : "Lien direct"}
            >
              <Badge className="bg-pink-600 text-white hover:bg-pink-600/90">
                {lead.adult_platform}
              </Badge>
            </a>
          )}
          {(lead.highlight_titles || []).filter(isLinkTitle).map((title, i) => (
            <Badge key={i} variant="secondary">
              À la une : {title}
            </Badge>
          ))}
        </div>
      </TableCell>
      <TableCell className="text-right">{count(lead.followers_count)}</TableCell>
      <TableCell className="text-right">{count(lead.follows_count)}</TableCell>
      <TableCell className="text-right">{count(lead.posts_count)}</TableCell>
      <TableCell>{formatDate(lead.last_post_at, locale)}</TableCell>
      <TableCell className="text-right">
        {lead.status === "rejected" ? (
          <span className="text-xs text-muted-foreground">{lead.reject_reason || "Écarté"}</span>
        ) : (
          <Badge className="whitespace-nowrap">{lead.score || 0} pts</Badge>
        )}
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-1">
          {lead.posts_fetched && (
            <Button
              variant="ghost"
              size="icon"
              title="Voir les publications"
              onClick={onOpenPosts}
            >
              <Images className="w-4 h-4" />
            </Button>
          )}
          {onAdd && (
            <Button
              variant="outline"
              size="icon"
              title="Envoyer vers Leads management"
              onClick={(event) => onAdd(event.currentTarget.getBoundingClientRect())}
            >
              <Plus className="w-4 h-4" />
            </Button>
          )}
        </div>
      </TableCell>
    </motion.tr>
  );
}
