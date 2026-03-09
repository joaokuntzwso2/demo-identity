import React from "react";
import { PageLayout } from "../components/PageLayout";
import { useAuth } from "../auth/useAuth";
import { JsonViewer } from "../components/JsonViewer";
import { maskToken } from "../utils/mask";
import { jwtDecode } from "jwt-decode";

type AnyJwt = Record<string, any>;

export function Profile() {
  const { getUserInfo, getAccessToken } = useAuth();

  const [userInfo, setUserInfo] = React.useState<any>(null);
  const [accessToken, setAccessToken] = React.useState<string>("");
  const [decodedAccessToken, setDecodedAccessToken] = React.useState<any>(null);
  const [loading, setLoading] = React.useState<boolean>(true);

  const load = async () => {
    setLoading(true);
    try {
      const ui = await getUserInfo();
      const at = await getAccessToken();

      let decoded: AnyJwt | null = null;

      if (at) {
        try {
          decoded = jwtDecode<AnyJwt>(at);
        } catch {
          decoded = { error: "Access token is not a JWT or failed to decode." };
        }
      }

      setUserInfo(ui);
      setAccessToken(at ?? "");
      setDecodedAccessToken(decoded);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <PageLayout
      title="Profile & Claims"
      subtitle="Displaying decoded ACCESS token (JWT)."
      right={
        <button className="btn btn--ghost" onClick={load} disabled={loading}>
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      }
    >
      <div className="grid2">
        <div className="card">
          <div className="cardTitle">Basic User Info</div>
          <div className="muted" style={{ marginTop: 6 }}>
            From OIDC userinfo / SDK.
          </div>
          {loading ? <div className="skeleton" /> : <JsonViewer data={userInfo} />}
        </div>

        <div className="card">
          <div className="cardTitle">Access Token (JWT)</div>
          <div className="muted" style={{ marginTop: 6 }}>
            Masked for safety. Used for API authorization.
          </div>

          <div className="tokenRow">
            <div className="tokenLabel">Access Token</div>
            <div className="tokenValue" title={maskToken(accessToken)}>
              {maskToken(accessToken)}
            </div>
          </div>

          <div className="divider" />

          <div className="cardTitle">Decoded Access Token</div>
          {decodedAccessToken ? (
            <JsonViewer data={decodedAccessToken} />
          ) : (
            <div className="callout">Access token not available.</div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}