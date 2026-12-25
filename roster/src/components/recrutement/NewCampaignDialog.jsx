import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const DEFAULTS = {
  name: "",
  handles: "",
  source_type: "following",
  limit: "300",
  target: "50",
  min: "1000",
  max: "50000",
  active_only: false,
  adult_only: false,
  auto_expand: false,
};

// Bornes appliquées aussi par le serveur (base44/shared/campaignSources.js).
const MIN_FOLLOWERS = 25;
const MAX_FOLLOWERS_TOTAL = 5000;
/** Liste des abonnés + lecture des profils + activité, au tarif Apify sans abonnement. */
const COST_PER_PROFILE = 0.004;

const SWITCHES = [
  {
    key: "active_only",
    label: "Comptes actifs uniquement",
    help: "Élimine les comptes sans post depuis 14 jours.",
  },
  {
    key: "adult_only",
    label: "Liens plateformes pour adultes",
    help: "Ne retient que les leads dont le lien en bio mène à OnlyFans, Fansly, MYM…",
  },
  {
    key: "auto_expand",
    label: "Élargir si objectif non atteint",
    help: "Relance le scraping depuis les meilleurs leads (coûteux). Désactivé par défaut.",
  },
];

const parseHandles = (text) =>
  text
    .split(/[\s,\n]+/)
    .map((handle) => handle.trim().replace(/^@/, ""))
    .filter(Boolean);

const Help = ({ children }) => <p className="text-xs text-muted-foreground">{children}</p>;

export default function NewCampaignDialog({ onCreated }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(DEFAULTS);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const field = (key) => ({
    id: `campaign-${key}`,
    value: form[key],
    onChange: (event) => set(key)(event.target.value),
  });

  const followers = form.source_type === "followers";
  const perSource = Math.floor(Number(form.limit) || 0);
  const total = perSource * Math.max(1, parseHandles(form.handles).length);

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const name = form.name.trim();
    const source_handles = parseHandles(form.handles);
    if (!name || !source_handles.length) {
      setError("Nom et au moins un compte source requis.");
      return;
    }

    if (followers && (perSource < MIN_FOLLOWERS || total > MAX_FOLLOWERS_TOTAL)) {
      setError(
        perSource < MIN_FOLLOWERS
          ? "Analysez au moins 25 abonnés par compte."
          : "Maximum 5000 abonnés par campagne, tous comptes confondus."
      );
      return;
    }

    setSending(true);
    setError("");
    try {
      const campaign = await base44.entities.Campaign.create({
        name,
        source_handles,
        source_type: form.source_type,
        ...(followers ? { max_following_per_handle: perSource } : {}),
        target_leads: Math.min(Math.max(Number(form.target) || 1, 1), 100),
        min_followers: Number(form.min) || 0,
        max_followers: Number(form.max) || 0,
        active_only: form.active_only,
        adult_only: form.adult_only,
        auto_expand: form.auto_expand,
      });
      const res = await base44.functions.invoke("startCampaign", { campaign_id: campaign.id });
      if (res.data?.error) throw new Error(res.data.error);
      setOpen(false);
      setForm((f) => ({ ...f, name: "", handles: "" }));
      onCreated();
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Erreur au lancement");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError("");
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus />
          Nouvelle campagne
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="app-theme bg-background text-foreground max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>Nouvelle campagne de scraping</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="campaign-name">Nom</Label>
            <Input {...field("name")} placeholder="Prospection coachs" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="campaign-handles">Comptes Instagram sources (@)</Label>
            <Textarea {...field("handles")} rows={4} placeholder="@compte1, @compte2" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="campaign-source_type">Profils à analyser</Label>
            <Select value={form.source_type} onValueChange={set("source_type")}>
              <SelectTrigger id="campaign-source_type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="following">Ses abonnements</SelectItem>
                <SelectItem value="followers">Ses abonnés</SelectItem>
              </SelectContent>
            </Select>
            <Help>
              {followers
                ? "On scrape les comptes qui suivent ces comptes. Pour un compte certifié, Instagram n'en montre souvent que 25."
                : "On scrape les comptes suivis par ces comptes."}
            </Help>
          </div>
          {followers && (
            <div className="space-y-2">
              <Label htmlFor="campaign-limit">Abonnés à analyser par compte (max 5000)</Label>
              <Input
                {...field("limit")}
                type="number"
                min={MIN_FOLLOWERS}
                max={MAX_FOLLOWERS_TOTAL}
              />
              <Help>
                {`Coût Apify estimé : environ ${(total * COST_PER_PROFILE).toFixed(2)} $.`}
              </Help>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="campaign-target">Nombre de leads à trouver (max 100)</Label>
            <Input {...field("target")} type="number" min={1} max={100} />
            <Help>La campagne s&apos;arrête dès que l&apos;objectif est atteint.</Help>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="campaign-min">Abonnés min.</Label>
                <Input {...field("min")} type="number" min={0} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="campaign-max">Abonnés max.</Label>
                <Input {...field("max")} type="number" min={0} />
              </div>
            </div>
            <Help>Critère rédhibitoire : hors de la tranche, le lead est éliminé.</Help>
          </div>
          {SWITCHES.map(({ key, label, help }) => (
            <div
              key={key}
              className="flex items-center justify-between gap-3 rounded-lg border p-3"
            >
              <div className="space-y-1">
                <Label htmlFor={`campaign-${key}`}>{label}</Label>
                <Help>{help}</Help>
              </div>
              <Switch id={`campaign-${key}`} checked={form[key]} onCheckedChange={set(key)} />
            </div>
          ))}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={sending}>
              {sending && <Loader2 className="animate-spin" />}
              Lancer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
