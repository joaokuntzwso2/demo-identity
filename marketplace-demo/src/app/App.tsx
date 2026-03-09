import { NavBar } from "./components/NavBar";
import { AppRoutes } from "./routes";
import { getMissingConfigKeys } from "./utils/validateEnv";
import { ErrorBanner } from "./components/ErrorBanner";

export function App() {
  const missing = getMissingConfigKeys();

  return (
    <div className="appShell">
      <NavBar />

      {missing.length > 0 ? (
        <div className="container" style={{ marginTop: 16 }}>
          <ErrorBanner
            title="Configuration missing"
            message={`Please set these env vars in .env: ${missing.join(", ")}`}
            actions={
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <span className="hint">Tip: copy .env.example to .env and fill values.</span>
              </div>
            }
          />
        </div>
      ) : null}

      <main className="main">
        <AppRoutes />
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <div className="muted">
            Demo theme: <b>MarketSphere</b> • OAuth2/OIDC with WSO2 IS 7.2 • CIAM workshop
          </div>
          <div className="muted">© {new Date().getFullYear()} Demo</div>
        </div>
      </footer>
    </div>
  );
}
