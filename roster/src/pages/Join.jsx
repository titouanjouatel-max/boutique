import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

const TITLE = "text-xl font-heading font-semibold";

export default function Join() {
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    // Lien à usage unique : ne jamais le consommer deux fois.
    if (started.current) return;
    started.current = true;

    const fail = (message) => {
      setError(message);
      setStatus("error");
    };

    const accept = async () => {
      const token = new URLSearchParams(window.location.search).get("token");
      if (!token) return fail("Lien d'invitation invalide.");
      if (!(await base44.auth.isAuthenticated())) {
        window.location.href = "/login?returnTo=" + encodeURIComponent("/join?token=" + token);
        return undefined;
      }
      let res;
      try {
        res = await base44.functions.invoke("acceptTeamInvite", { token });
      } catch (err) {
        // Le SDK rejette les réponses 4xx : le message de la fonction est dans err.response.
        res = err.response;
      }
      if (res?.data?.ok) return setStatus("success");
      return fail(res?.data?.error || "Invitation impossible.");
    };

    accept();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md border rounded-xl p-6 text-center space-y-4">
        {status === "loading" && (
          <p className="text-sm text-muted-foreground">Validation de l&apos;invitation…</p>
        )}
        {status === "success" && (
          <>
            <h1 className={TITLE}>Bienvenue dans l&apos;équipe 🎉</h1>
            <p className="text-sm text-muted-foreground">
              Vous avez rejoint l&apos;équipe en tant que membre (lecture seule). Un admin peut
              élargir vos droits.
            </p>
            <Button
              onClick={() => {
                window.location.href = "/app";
              }}
            >
              Accéder à l&apos;espace
            </Button>
          </>
        )}
        {status === "error" && (
          <>
            <h1 className={TITLE}>Invitation invalide</h1>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button asChild variant="outline">
              <Link to="/">Retour</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
