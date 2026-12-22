import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

const MAX_CALLS = 40;

export default function ScanLinksButton({ campaignId, onDone }) {
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(null);

  const scan = async () => {
    setScanning(true);
    setProgress(null);
    let found = 0;
    try {
      for (let call = 0; call < MAX_CALLS; call++) {
        const { data } = await base44.functions.invoke("scanBioLinks", {
          campaign_id: campaignId,
        });
        found += data?.found || 0;
        setProgress({ found, remaining: data?.remaining || 0 });
        if (!data?.remaining || !data?.scanned) break;
      }
    } catch (error) {
      console.error("Analyse des liens interrompue :", error);
    } finally {
      setScanning(false);
      onDone();
    }
  };

  const details = progress
    ? `${progress.found} trouvé(s), ${progress.remaining} restants`
    : "";

  return (
    <Button variant="outline" size="sm" disabled={scanning} onClick={scan}>
      {scanning ? <Loader2 className="animate-spin" /> : <Search />}
      {scanning ? `Analyse… ${details}` : "Chercher les OF"}
    </Button>
  );
}
