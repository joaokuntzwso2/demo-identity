import { Link } from "react-router-dom";
import { PageLayout } from "../components/PageLayout";

export function NotFound() {
  return (
    <PageLayout title="404 — Page not found" subtitle="The page you requested doesn’t exist.">
      <div className="card">
        <div className="emptyState">
          <div style={{ fontSize: 48, fontWeight: 800 }}>404</div>
          <div className="muted" style={{ marginTop: 6 }}>
            Go back to the marketplace home.
          </div>
          <div style={{ marginTop: 14 }}>
            <Link className="btn btn--primary" to="/">
              Home
            </Link>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
