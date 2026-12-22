import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import CrmField from "@/components/crm/CrmField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addDays, DEFAULT_FOLLOWUP_DAYS, PLATEFORMES, ymd } from "@/lib/crm";

const EMPTY = { handle: "", plateforme: "Instagram", nombre_abonnes: "", niche: "" };

export default function AddLeadDialog({ createLead }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const name = form.handle.trim();
    if (!name || createLead.isPending) return;
    setError("");
    try {
      await createLead.mutateAsync({
        ...form,
        handle: name.startsWith("@") ? name : `@${name}`,
        stage: "Nouveau",
        date_ajout: ymd(),
        date_prochain_suivi: ymd(addDays(DEFAULT_FOLLOWUP_DAYS)),
      });
      setForm(EMPTY);
      setOpen(false);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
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
          Ajouter un lead
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="app-theme bg-background text-foreground sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>Nouveau lead</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <CrmField label="Handle *" htmlFor="lead-handle">
            <Input
              id="lead-handle"
              autoFocus
              placeholder="@creatrice"
              value={form.handle}
              onChange={(event) => set("handle")(event.target.value)}
            />
          </CrmField>
          <CrmField label="Plateforme" htmlFor="lead-plateforme">
            <Select value={form.plateforme} onValueChange={set("plateforme")}>
              <SelectTrigger id="lead-plateforme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="app-theme bg-popover text-popover-foreground">
                {PLATEFORMES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CrmField>
          <div className="grid grid-cols-2 gap-3">
            <CrmField label="Abonnés" htmlFor="lead-abonnes">
              <Input
                id="lead-abonnes"
                placeholder="12k"
                value={form.nombre_abonnes}
                onChange={(event) => set("nombre_abonnes")(event.target.value)}
              />
            </CrmField>
            <CrmField label="Niche" htmlFor="lead-niche">
              <Input
                id="lead-niche"
                placeholder="Fitness"
                value={form.niche}
                onChange={(event) => set("niche")(event.target.value)}
              />
            </CrmField>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="w-full"
            disabled={!form.handle.trim() || createLead.isPending}
          >
            {createLead.isPending && <Loader2 className="animate-spin" />}
            Ajouter au pipeline
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
