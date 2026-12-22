import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/lib/locale";
import { isTeamAdmin } from "@/lib/team";

export default function Feedback() {
  const { user } = useOutletContext() || {};
  const locale = useLocale();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const allowed = isTeamAdmin(user);
  const teamId = user?.team_id || user?.id;

  useEffect(() => {
    if (!allowed || !teamId) return;
    base44.entities.Feedback.filter({ team_id: teamId }, "-created_date")
      .then(setItems)
      .catch((error) => console.error("Chargement des retours impossible :", error))
      .finally(() => setLoading(false));
  }, [allowed, teamId]);

  if (!user) return <div className="p-6 text-sm text-muted-foreground">Chargement…</div>;
  if (!allowed) return <div className="p-6">Cette page est réservée aux administrateurs.</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-6">
      <div>
        <h1 className="text-2xl font-heading font-semibold">Retours utilisateurs</h1>
        <p className="text-sm text-muted-foreground">
          Recommandations et bugs signalés dans l’application.
        </p>
      </div>
      {loading && <p className="text-sm text-muted-foreground">Chargement…</p>}
      {!loading && items.length === 0 && (
        <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
          Aucun retour pour le moment.
        </div>
      )}
      {!loading && items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => (
            <article key={item.id} className="rounded-lg border bg-card p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {item.type === "bug" ? (
                  <Badge variant="destructive">Bug</Badge>
                ) : (
                  <Badge variant="secondary">Recommandation</Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  {item.page_path} · {new Date(item.created_date).toLocaleString(locale)}
                </span>
              </div>
              <p translate="no" className="whitespace-pre-wrap text-sm">
                {item.message}
              </p>
              {item.created_by && (
                <p className="mt-3 text-xs text-muted-foreground">Envoyé par {item.created_by}</p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
