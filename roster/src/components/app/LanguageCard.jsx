import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Label } from "@/components/ui/label";
import { setLanguage } from "@/lib/locale";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { key: "fr", label: "Français" },
  { key: "en", label: "Anglais" },
];

export default function LanguageCard({ user }) {
  const [value, setValue] = useState(user?.language || "fr");

  useEffect(() => {
    setValue(user?.language || "fr");
  }, [user?.language]);

  const select = async (key) => {
    setValue(key);
    await base44.auth.updateMe({ language: key });
    setLanguage(key);
    // Recharge pour réappliquer la traduction du site (active au prompt 14).
    window.location.reload();
  };

  return (
    <div className="border rounded-xl p-4 space-y-3">
      <Label>Langue</Label>
      <p className="text-xs text-muted-foreground">Choisissez la langue d&apos;affichage du site.</p>
      <div className="flex items-center gap-1 rounded-full border p-1 w-fit">
        {LANGUAGES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={value === key}
            onClick={() => select(key)}
            className={cn(
              "px-3 h-8 rounded-full text-xs font-medium transition-colors",
              value === key
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
