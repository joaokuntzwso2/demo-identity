import { useNavigate } from "react-router-dom";
import { PageLayout } from "../components/PageLayout";
import { useAuth } from "../auth/useAuth";
import { Pill } from "../components/Pill";

export function Home() {
  const { isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();

  const onStart = async () => {
    if (isAuthenticated) navigate("/dashboard");
    else await signIn();
  };

  return (
    <div className="heroWrap">
      <div className="heroBg" />
      <PageLayout
        title="A modern identity journey for your web marketplace"
        subtitle="Showcase onboarding, secure sign-in, role-based access, and protected APIs — powered by WSO2 Identity Server 7.2."
        right={<Pill tone="good">CIAM + IAM</Pill>}
      >
        <div className="heroGrid">
          <div className="card card--hero">
            <h2 className="cardTitle">What this demo proves</h2>
            <ul className="list">
              <li>Standards-based SSO for marketplace users (OIDC, PKCE).</li>
              <li>Branded and secure login experience with WSO2 IS 7.2.</li>
              <li>Access tokens to call protected marketplace APIs.</li>
              <li>RBAC: customer vs marketplace admin experiences.</li>
            </ul>

            <div className="ctaRow">
              <button className="btn btn--primary btn--lg" onClick={onStart}>
                {isAuthenticated ? "Go to dashboard" : "Sign in / Sign up"}
              </button>
              <button className="btn btn--ghost btn--lg" onClick={() => navigate("/api")}>
                Explore API playground
              </button>
            </div>

            <div className="hint" style={{ marginTop: 12 }}>
              Tip: enable self-registration and passwordless/MFA in WSO2 IS to enhance the workshop story.
            </div>
          </div>

          <div className="stack">
            <div className="card">
              <div className="cardKicker">Marketplace scenario</div>
              <div className="cardTitle">Buyers, sellers, and admins</div>
              <div className="muted">
                This UI simulates a marketplace portal where users sign in to manage orders, profiles and payments; admins get
                extra tools.
              </div>
              <div className="pillRow">
                <Pill>SSO</Pill>
                <Pill>Profile</Pill>
                <Pill>Tokens</Pill>
                <Pill>RBAC</Pill>
                <Pill>Protected API</Pill>
              </div>
            </div>

            <div className="card">
              <div className="cardKicker">Security narrative</div>
              <div className="cardTitle">Step-up security when needed</div>
              <div className="muted">
                Combine passwordless + conditional MFA to protect high-risk actions (e.g., payouts, address changes, admin
                tools).
              </div>
              <div className="callout">
                Demo idea: log in from a “new device” and require OTP/passkey as step-up MFA.
              </div>
            </div>
          </div>
        </div>
      </PageLayout>
    </div>
  );
}
