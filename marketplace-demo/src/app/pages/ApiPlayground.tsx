import React from "react";
import { PageLayout } from "../components/PageLayout";
import { useAuth } from "../auth/useAuth";
import { callAdmin, callMe } from "../api/protectedApi";
import { JsonViewer } from "../components/JsonViewer";
import { Pill } from "../components/Pill";

export function ApiPlayground() {
  const { getAccessToken } = useAuth();

  const [result, setResult] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);
  const [dpop, setDpop] = React.useState(false);

  const run = async (which: "me" | "admin") => {
    setLoading(true);
    setResult(null);

    try {
      const token = await getAccessToken();
      if (!token) {
        setResult({ error: "No access token available. Please sign in again." });
        return;
      }

      if (dpop) {
        // Optional placeholder — do not break the demo.
        // If customer asks: "DPoP can be enabled in IS and implemented in client with proof JWT."
      }

      const res = which === "me" ? await callMe(token) : await callAdmin(token);
      setResult({
        request: {
          endpoint: which === "me" ? "/api/me" : "/api/admin",
          method: "GET",
          auth: "Bearer (access token)"
        },
        response: res
      });
    } catch (e: any) {
      setResult({ error: "Network or client error", details: String(e?.message ?? e) });
    } finally {
      setLoading(false);
    }
  };

  const status = result?.response?.status;
  const statusTone = typeof status === "number" ? (status >= 200 && status < 300 ? "good" : status === 403 ? "warn" : "neutral") : "neutral";

  return (
    <PageLayout
      title="API Playground"
      subtitle="Call marketplace APIs using the access token (RBAC + authorization demo)."
      right={status ? <Pill tone={statusTone as any}>HTTP {status}</Pill> : <Pill>Ready</Pill>}
    >
      <div className="grid2">
        <div className="card">
          <div className="cardTitle">Try endpoints</div>
          <div className="muted" style={{ marginTop: 6 }}>
            <b>/api/me</b> should succeed for any authenticated user. <b>/api/admin</b> should be allowed only for admin roles.
          </div>

          <div className="ctaRow" style={{ marginTop: 14 }}>
            <button className="btn btn--primary" onClick={() => run("me")} disabled={loading}>
              {loading ? "Calling…" : "Call /api/me"}
            </button>
            <button className="btn btn--ghost" onClick={() => run("admin")} disabled={loading}>
              {loading ? "Calling…" : "Call /api/admin"}
            </button>
          </div>

          <label className="checkRow" style={{ marginTop: 12 }}>
            <input type="checkbox" checked={dpop} onChange={e => setDpop(e.target.checked)} />
            <span>Send DPoP proof (optional demo toggle)</span>
          </label>

          <div className="divider" />

          <div className="callout">
            <b>Workshop tip:</b> Use this page to explain tokens, scopes, and how WSO2 IS policies translate into API access.
          </div>
        </div>

        <div className="card">
          <div className="cardTitle">Result</div>
          {result ? <JsonViewer data={result} /> : <div className="emptyState">Run a call to see request/response details.</div>}
        </div>
      </div>
    </PageLayout>
  );
}
