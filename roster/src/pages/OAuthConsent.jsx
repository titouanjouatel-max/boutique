// Consentement OAuth du serveur MCP pour clients IA. Volontairement non routée dans src/App.jsx.
import { useCallback, useEffect, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { AuthError } from "@/components/AuthFields";
import { Button } from "@/components/ui/button";
import { appParams } from "@/lib/app-params";

const INVALID_LINK = "This authorization link is invalid or has expired.";
const LOAD_FAILED = "Could not load this authorization request. Please try again.";
const RECONNECT =
  "This authorization can no longer be completed. Reconnect from your AI client to try again.";
const SUBMIT_FAILED = "Could not complete authorization. Please try again.";
const RECONNECT_STATUSES = [400, 403, 404, 409];

function mcpFetch(path, options = {}) {
  return fetch(`/api/apps/${appParams.appId}/mcp/${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(appParams.token ? { Authorization: `Bearer ${appParams.token}` } : {}),
    },
  });
}

function redirectToLogin(loginPath, ctx) {
  const here = `${window.location.pathname}?ctx=${encodeURIComponent(ctx)}`;
  let url = new URL("/login", window.location.origin);
  try {
    const candidate = new URL(loginPath || "/login", window.location.origin);
    if (/^https?:$/.test(candidate.protocol)) url = candidate;
  } catch {
    // login_path illisible : on garde /login.
  }
  url.searchParams.set("returnTo", here);
  url.searchParams.set("from_url", here);
  window.location.href = url.toString();
}

export default function OAuthConsent() {
  const ctx = new URLSearchParams(window.location.search).get("ctx");
  // loading | ready | approved | denied | reconnect | error
  const [status, setStatus] = useState("loading");
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(null);

  const client = info?.client_name || "An AI client";
  const app = info?.app_name || "this app";
  const tools = info?.tools || [];

  const load = useCallback(async () => {
    if (!ctx) {
      setError(INVALID_LINK);
      setStatus("error");
      return;
    }
    try {
      const response = await mcpFetch(`consent-info?handle=${encodeURIComponent(ctx)}`);
      const data = await response.json().catch(() => ({}));
      if (response.status === 401 || (response.ok && data.authenticated === false)) {
        redirectToLogin(data.login_path, ctx);
        return;
      }
      if (!response.ok) {
        setError(RECONNECT_STATUSES.includes(response.status) ? INVALID_LINK : LOAD_FAILED);
        setStatus("error");
        return;
      }
      setInfo(data);
      setStatus("ready");
    } catch {
      setError(LOAD_FAILED);
      setStatus("error");
    }
  }, [ctx]);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (action) => {
    setError("");
    setSubmitting(action);
    try {
      const response = await mcpFetch("authorize-grant", {
        method: "POST",
        body: JSON.stringify({ ctx, action }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        redirectToLogin(data.login_path || info?.login_path, ctx);
        return;
      }
      if (RECONNECT_STATUSES.includes(response.status)) {
        setStatus("reconnect");
        return;
      }
      if (!response.ok) throw new Error(SUBMIT_FAILED);
      setStatus(action === "approve" ? "approved" : "denied");
      if (data.redirect_url) window.location.href = data.redirect_url;
    } catch {
      setError(SUBMIT_FAILED);
    } finally {
      setSubmitting(null);
    }
  };

  if (status === "loading") {
    return (
      <AuthLayout icon={ShieldCheck} title="Authorize access">
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading…
        </p>
      </AuthLayout>
    );
  }

  if (status === "error") {
    return (
      <AuthLayout icon={ShieldCheck} title="Authorize access">
        <p role="alert" className="text-sm text-destructive text-center">
          {error}
        </p>
      </AuthLayout>
    );
  }

  if (status === "reconnect") {
    return (
      <AuthLayout icon={ShieldCheck} title="Reconnect required">
        <p className="text-sm text-muted-foreground text-center">{RECONNECT}</p>
      </AuthLayout>
    );
  }

  if (status === "approved" || status === "denied") {
    return (
      <AuthLayout
        icon={ShieldCheck}
        title={status === "approved" ? "Access granted" : "Access denied"}
      >
        <p className="text-sm text-muted-foreground text-center">
          {`You can return to ${client} and close this window.`}
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={ShieldCheck}
      title="Authorize access"
      subtitle={`${client} wants to access ${app} on your behalf`}
    >
      <AuthError>{error}</AuthError>
      {tools.length > 0 ? (
        <div className="space-y-2 text-sm">
          <p>{`It will be able to use these tools in ${app}:`}</p>
          <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
            {tools.map((tool) => {
              const name = typeof tool === "string" ? tool : tool.title || tool.name;
              return <li key={name}>{name}</li>;
            })}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No tools requested</p>
      )}
      <div className="flex gap-3 mt-6">
        <Button
          variant="outline"
          className="flex-1 h-12"
          disabled={!!submitting}
          onClick={() => decide("deny")}
        >
          {submitting === "deny" && <Loader2 className="w-4 h-4 animate-spin" />}
          Deny
        </Button>
        <Button className="flex-1 h-12" disabled={!!submitting} onClick={() => decide("approve")}>
          {submitting === "approve" && <Loader2 className="w-4 h-4 animate-spin" />}
          Approve
        </Button>
      </div>
    </AuthLayout>
  );
}
