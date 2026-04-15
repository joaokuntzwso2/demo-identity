import React from "react";
import { PageLayout } from "../components/PageLayout";
import { useAuth } from "../auth/useAuth";
import { callAdmin } from "../api/protectedApi";
import { JsonViewer } from "../components/JsonViewer";
import { Pill } from "../components/Pill";

export function Admin() {
  const { getAccessToken, getRoles } = useAuth();

  const [roles, setRoles] = React.useState<string[]>([]);
  const [result, setResult] = React.useState<any>(null);
  const [loading, setLoading] = React.useState<boolean>(true);

  React.useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const r = await getRoles();
        const token = await getAccessToken();
        if (!token) {
          throw new Error("No access token available.");
        }

        const res = await callAdmin(token);

        if (!mounted) return;
        setRoles(r);
        setResult(res);
      } catch (e: any) {
        if (!mounted) return;
        setResult({ error: String(e?.message ?? e) });
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [getAccessToken, getRoles]);

  return (
    <PageLayout
      title="Admin Console (Demo)"
      subtitle="Only users with admin roles can access this route."
      right={<Pill tone="good">Admin authorized</Pill>}
    >
      <div className="grid2">
        <div className="card">
          <div className="cardTitle">Your roles</div>
          <div className="pillRow" style={{ marginTop: 10 }}>
            {roles.map((r) => (
              <Pill key={r}>{r}</Pill>
            ))}
          </div>

          <div className="divider" />

          <div className="cardTitle">Admin endpoint response</div>
          {loading ? <div className="skeleton" /> : <JsonViewer data={result} />}
        </div>

        <div className="card">
          <div className="cardTitle">Marketplace admin use cases</div>
          <ul className="list">
            <li>Moderate listings & sellers</li>
            <li>Resolve disputes and fraud</li>
            <li>Approve payouts</li>
            <li>View security alerts (step-up auth triggers)</li>
          </ul>

          <div className="divider" />

          <div className="cardTitle">Admin access story</div>
          <ul className="list">
            <li>Human admin signs in with the usual OIDC user flow.</li>
            <li>RBAC controls access to protected admin capabilities.</li>
            <li>Authorization is enforced server-side based on token claims.</li>
          </ul>

          <div className="callout">
            In the workshop: use this page to explain traditional user and admin access, then move to the Agent page
            to show autonomous non-human identity.
          </div>
        </div>
      </div>
    </PageLayout>
  );
}