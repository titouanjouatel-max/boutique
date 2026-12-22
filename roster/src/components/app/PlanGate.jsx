import { Lock } from "lucide-react";
import { hasFeature } from "@/lib/plans";

export default function PlanGate({ user, feature, children }) {
  if (hasFeature(user, feature)) return children;

  return (
    <div className="py-20 flex flex-col items-center text-center gap-3">
      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
        <Lock className="w-5 h-5 text-muted-foreground" />
      </div>
      <h2 className="text-lg font-heading font-semibold">Fonctionnalité non incluse</h2>
      <p className="text-sm text-muted-foreground max-w-sm">
        Votre offre actuelle ne donne pas accès à cette section. Passez à une offre supérieure pour
        la débloquer.
      </p>
    </div>
  );
}
