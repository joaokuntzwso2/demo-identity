import { useNavigate } from "react-router-dom";
import { PageLayout } from "../components/PageLayout";
import { useAuth } from "../auth/useAuth";

export function Forbidden() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <PageLayout
      title="403 — Forbidden"
      subtitle="You’re signed in, but your account does not have permission to access this area."
    >
      <div className="card">
        <div className="twoCol">
          <div>
            <div className="callout callout--danger">
              Admin features are restricted to marketplace staff roles (e.g., <code>admin</code>).
            </div>

            <div className="ctaRow" style={{ marginTop: 14 }}>
              <button className="btn btn--primary" onClick={() => navigate("/dashboard")}>
                Back to Dashboard
              </button>
              <button className="btn btn--ghost" onClick={() => navigate("/")}>
                Home
              </button>
              <button
                className="btn btn--danger"
                onClick={async () => {
                  await signOut();
                  navigate("/");
                }}
              >
                Sign out
              </button>
            </div>
          </div>

          <div className="panel">
            <div className="panelTitle">Workshop talking point</div>
            <div className="muted">
              This is RBAC in action. WSO2 IS roles/groups map to permissions and control both UI and API access.
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
