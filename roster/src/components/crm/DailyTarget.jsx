import { useState } from "react";
import { Check, Edit3, Target } from "lucide-react";
import DashboardCard from "@/components/crm/DashboardCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const DEFAULT_TARGET = 5;
const RADIUS = 32;
const CIRC = 2 * Math.PI * RADIUS;

function CircularProgress({ value, max, label, empty = false }) {
  const pct = empty || max <= 0 ? 0 : Math.min((value / max) * 100, 100);
  const done = !empty && max > 0 && value >= max;
  const circle = { cx: 40, cy: 40, r: RADIUS, fill: "none", strokeWidth: 6 };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
          <circle {...circle} className="stroke-secondary" />
          {!empty && (
            <circle
              {...circle}
              className={done ? "stroke-emerald-500" : "stroke-primary"}
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC - (pct / 100) * CIRC}
              style={{ transition: "stroke-dashoffset 0.6s ease" }}
            />
          )}
        </svg>
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center text-xl font-black",
            empty && "text-muted-foreground",
            done && "text-emerald-500"
          )}
        >
          {empty ? "—" : value}
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground text-center leading-tight whitespace-pre-line">
        {label}
      </p>
    </div>
  );
}

export default function DailyTarget({ relancesToday, totalRelancesDue, userId, accountId }) {
  const storageKey =
    "crm_daily_target_" + (userId || "anon") + (accountId === "default" ? "" : "_" + accountId);
  const [target, setTarget] = useState(
    () => Number(localStorage.getItem(storageKey)) || DEFAULT_TARGET
  );
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const startEditing = () => {
    setDraft(String(target));
    setEditing(true);
  };
  const save = () => {
    const next = Math.max(1, parseInt(draft, 10) || DEFAULT_TARGET);
    setTarget(next);
    localStorage.setItem(storageKey, String(next));
    setEditing(false);
  };

  const reached =
    relancesToday >= target && totalRelancesDue > 0 && relancesToday >= totalRelancesDue;

  return (
    <DashboardCard icon={Target} title="Objectif du jour">
      <div className="flex items-center justify-center gap-8 mb-4">
        <CircularProgress
          value={relancesToday}
          max={target}
          label={`Leads contactés\nsur ${target}`}
        />
        <CircularProgress
          value={relancesToday}
          max={totalRelancesDue}
          empty={totalRelancesDue === 0}
          label={
            totalRelancesDue === 0
              ? "Aucune relance due"
              : `Relances effectuées\n(${totalRelancesDue} dues aujourd'hui)`
          }
        />
      </div>
      <div className="flex items-center justify-center gap-1">
        {editing ? (
          <>
            <Input
              type="number"
              min="1"
              autoFocus
              aria-label="Objectif de contacts par jour"
              className="w-16 h-7 text-sm text-center"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Valider l'objectif"
              className="h-7 w-7 text-emerald-500 hover:text-emerald-500"
              onClick={save}
            >
              <Check />
            </Button>
          </>
        ) : (
          <button
            type="button"
            onClick={startEditing}
            className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
          >
            <Edit3 className="w-3 h-3" />
            {`Objectif : ${target} contacts/jour`}
          </button>
        )}
      </div>
      {reached && (
        <div className="mt-3 flex justify-center">
          <span className="text-xs font-semibold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full">
            Objectif atteint ✓
          </span>
        </div>
      )}
    </DashboardCard>
  );
}
