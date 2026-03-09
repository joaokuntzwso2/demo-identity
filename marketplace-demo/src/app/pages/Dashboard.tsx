import React from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "../components/PageLayout";
import { useAuth } from "../auth/useAuth";
import { JsonViewer } from "../components/JsonViewer";
import { Pill } from "../components/Pill";
import { pickClaim } from "../utils/claims";

export function Dashboard() {
  const { signOut, getUserInfo, getRoles } = useAuth();
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = React.useState<any>(null);
  const [roles, setRoles] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [err, setErr] = React.useState<string>("");

  React.useEffect(() => {
    let alive = true;

    (async () => {
      setLoading(true);
      setErr("");
      try {
        const [ui, r] = await Promise.all([getUserInfo(), getRoles()]);
        if (!alive) return;
        setUserInfo(ui);
        setRoles(r);
      } catch (e: any) {
        if (!alive) return;
        setErr(String(e?.message ?? e));
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [getUserInfo, getRoles]);

  const display =
    pickClaim(userInfo, ["displayName", "name", "given_name", "username", "email"]) ?? "Marketplace user";

  const onSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <PageLayout
      title={`Welcome, ${display}`}
      subtitle="This dashboard simulates the signed-in marketplace portal experience."
      right={<Pill tone="good">Authenticated</Pill>}
    >
      <div className="grid2">
        <div className="card">
          <div className="cardTitle">Quick actions</div>
          <div className="muted" style={{ marginTop: 6 }}>
            Explore profile claims, call protected APIs, and validate admin-only access.
          </div>

          <div className="ctaRow" style={{ marginTop: 14 }}>
            <button className="btn btn--primary" onClick={() => navigate("/profile")}>
              View Profile
            </button>
            <button className="btn btn--ghost" onClick={() => navigate("/api")}>
              API Playground
            </button>
            <button className="btn btn--ghost" onClick={() => navigate("/admin")}>
              Admin
            </button>
            <button className="btn btn--danger" onClick={onSignOut}>
              Sign out
            </button>
          </div>

          <div className="divider" />

          <div className="cardTitle">Roles</div>
          <div className="pillRow" style={{ marginTop: 10 }}>
            {loading ? <Pill tone="neutral">Loading roles…</Pill> : null}
            {!loading && roles.length === 0 ? <Pill tone="warn">No roles found in claim</Pill> : null}
            {!loading &&
              roles.map((r) => (
                <Pill key={r}>{r}</Pill>
              ))}
          </div>

          {err ? (
            <div className="callout callout--danger" style={{ marginTop: 12 }}>
              Dashboard load error: {err}
            </div>
          ) : null}

          <div className="hint" style={{ marginTop: 10 }}>
            Admin route requires one of the roles configured in <code>VITE_ADMIN_ROLES</code>.
          </div>
        </div>

        <div className="card">
          <div className="cardTitle">User Info (Basic)</div>
          <div className="muted" style={{ marginTop: 6 }}>
            From OIDC userinfo / ID token mapping via SDK.
          </div>

          {loading ? <div className="skeleton" /> : <JsonViewer data={userInfo} />}
        </div>
      </div>
    </PageLayout>
  );
}