import { Navigate, useLocation } from "react-router-dom";
import { PageLayout } from "../components/PageLayout";
import { useAuth } from "../auth/useAuth";

export function Login() {
  const { isAuthenticated, signIn, isLoading } = useAuth();
  const location = useLocation() as any;

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onContinue = async () => {
    await signIn();
  };

  return (
    <PageLayout
      title="Continue to secure sign-in"
      subtitle="You’ll be redirected to the WSO2 Identity Server login experience configured for your marketplace."
    >
      <div className="card">
        <div className="twoCol">
          <div>
            <div className="cardTitle">Sign in / Sign up</div>
            <div className="muted" style={{ marginTop: 8 }}>
              Use the hosted login page. If self-registration is enabled, choose “Create account”.
            </div>

            {location?.state?.from ? (
              <div className="callout" style={{ marginTop: 12 }}>
                You tried to access: <b>{location.state.from}</b>
              </div>
            ) : null}


            <div className="ctaRow" style={{ marginTop: 14 }}>
              <button className="btn btn--primary btn--lg" onClick={onContinue} disabled={isLoading}>
                {isLoading ? "Redirecting…" : "Continue"}
              </button>
              <a className="btn btn--ghost btn--lg" href="/">
                Back
              </a>
            </div>
          </div>

          <div className="panel">
            <div className="panelTitle">Workshop talking points</div>
            <ul className="list">
              <li>OIDC Authorization Code + PKCE (SPA best practice).</li>
              <li>Adaptive auth + step-up MFA (policy-driven).</li>
              <li>Branding and communications templates.</li>
              <li>My Account self-service to reduce support load.</li>
            </ul>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
