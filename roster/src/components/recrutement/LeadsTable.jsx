import { useCallback, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import FlyToLeads from "@/components/recrutement/FlyToLeads";
import LeadPostsDialog from "@/components/recrutement/LeadPostsDialog";
import LeadRow from "@/components/recrutement/LeadRow";
import SortableHead from "@/components/recrutement/SortableHead";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const COLUMNS = [
  { field: "username", label: "Compte" },
  { field: "biography", label: "Bio" },
  { field: "external_url", label: "Lien" },
  { field: "followers_count", label: "Abonnés", right: true },
  { field: "follows_count", label: "Abonnements", right: true },
  { field: "posts_count", label: "Publications", right: true },
  { field: "last_post_at", label: "Dernier post" },
  { field: "score", label: "Score", right: true },
];

const TEXT_FIELDS = [
  "username",
  "full_name",
  "biography",
  "external_url",
  "status",
  "reject_reason",
  "business_category",
  "source_handle",
];

function compare(a, b, field) {
  if (TEXT_FIELDS.includes(field)) {
    return String(a[field] || "").localeCompare(String(b[field] || ""), "fr");
  }
  if (field === "last_post_at") {
    const time = (lead) => new Date(lead.last_post_at || 0).getTime() || 0;
    return time(a) - time(b);
  }
  return (a[field] || 0) - (b[field] || 0);
}

export default function LeadsTable({ leads, onAddLead }) {
  const [sort, setSort] = useState({ field: "score", dir: "desc" });
  const [flight, setFlight] = useState(null);
  const [posts, setPosts] = useState({ open: false, lead: null });
  const endFlight = useCallback(() => setFlight(null), []);

  const sorted = useMemo(() => {
    const direction = sort.dir === "asc" ? 1 : -1;
    return [...leads].sort((a, b) => direction * compare(a, b, sort.field));
  }, [leads, sort]);

  const onSort = (field) =>
    setSort((current) => ({
      field,
      dir: current.field === field && current.dir === "desc" ? "asc" : "desc",
    }));

  const add = (lead, rect) => {
    setFlight({
      id: `${lead.id}-${Date.now()}`,
      username: lead.username,
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    onAddLead(lead);
  };

  return (
    <>
      <div className="border rounded-xl overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              {COLUMNS.map(({ field, label, right }) => (
                <SortableHead
                  key={field}
                  field={field}
                  sort={sort}
                  onSort={onSort}
                  className={right ? "text-right" : undefined}
                >
                  {label}
                </SortableHead>
              ))}
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence initial={false}>
              {sorted.map((lead, index) => (
                <LeadRow
                  key={lead.id}
                  lead={lead}
                  index={index}
                  onOpenPosts={() => setPosts({ open: true, lead })}
                  onAdd={onAddLead ? (rect) => add(lead, rect) : undefined}
                />
              ))}
            </AnimatePresence>
          </TableBody>
        </Table>
      </div>
      <FlyToLeads flight={flight} onDone={endFlight} />
      <LeadPostsDialog
        lead={posts.lead}
        open={posts.open}
        onOpenChange={(open) => setPosts((state) => ({ ...state, open }))}
      />
    </>
  );
}
