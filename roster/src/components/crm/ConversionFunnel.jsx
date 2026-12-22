import { TrendingUp } from "lucide-react";
import DashboardCard from "@/components/crm/DashboardCard";

const FUNNEL_STAGES = ["Contacté", "Répondu", "Appel réservé", "Signé"];

function FunnelAdvice({ contacte, repondu, signed }) {
  const hasEnoughData = contacte >= 5 && signed >= 1;
  if (!hasEnoughData) {
    return (
      <span className="italic">Pas encore assez de données — continue à prospecter !</span>
    );
  }

  const rate = signed / contacte;
  const needed = Math.max(0, Math.ceil(1 / rate) - signed);
  if (needed > 0) {
    const percent = Math.round((repondu / Math.max(contacte, 1)) * 100);
    return (
      <>
        À ton rythme actuel (
        <span className="text-foreground font-semibold">{`${percent}%`}</span> de réponse),
        contacte ~<span className="text-primary font-bold">{needed}</span> profils de plus pour
        signer ta prochaine modèle.
      </>
    );
  }
  return (
    <span className="text-emerald-500 font-medium">Tu es sur la bonne voie — continue !</span>
  );
}

export default function ConversionFunnel({ stageCounts }) {
  const counts = Object.fromEntries(FUNNEL_STAGES.map((s) => [s, stageCounts[s] || 0]));
  const maxCount = Math.max(...Object.values(counts), 1);
  const contacte = counts["Contacté"];

  return (
    <DashboardCard icon={TrendingUp} title="Chemin vers la prochaine signature">
      <div className="space-y-2 mb-4">
        {FUNNEL_STAGES.map((stage) => (
          <div key={stage} className="flex items-center gap-2">
            <span className="w-24 text-right text-[11px] text-muted-foreground">{stage}</span>
            <div className="flex-1 h-6 bg-secondary rounded-full relative overflow-hidden">
              <div
                className="h-full bg-primary/30 rounded-full transition-all"
                style={{ width: `${(counts[stage] / maxCount) * 100}%` }}
              />
              <span className="absolute inset-0 flex items-center text-[11px] font-semibold px-2">
                {counts[stage]}
              </span>
            </div>
            <span className="w-10 text-[10px] text-muted-foreground">
              {contacte ? Math.round((counts[stage] / contacte) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
      <div className="bg-secondary/50 rounded-xl p-3">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <FunnelAdvice
            contacte={contacte}
            repondu={counts["Répondu"]}
            signed={counts["Signé"]}
          />
        </p>
      </div>
    </DashboardCard>
  );
}
