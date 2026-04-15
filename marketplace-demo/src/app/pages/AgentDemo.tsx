import React from "react";
import { PageLayout } from "../components/PageLayout";
import { useAuth } from "../auth/useAuth";
import { runAdminAgentDemo } from "../api/protectedApi";
import { JsonViewer } from "../components/JsonViewer";
import { Pill } from "../components/Pill";

export function AgentDemo() {
  const { getAccessToken } = useAuth();

  const [agentResult, setAgentResult] = React.useState<any>(null);
  const [agentLoading, setAgentLoading] = React.useState<boolean>(false);

  const onRunAgentDemo = async () => {
    setAgentLoading(true);
    setAgentResult(null);

    try {
      const token = await getAccessToken();
      if (!token) {
        setAgentResult({
          error: "No access token available. Please sign in again."
        });
        return;
      }

      const message = "Reconcile inventory now and summarize the result for the demo audience.";
      const res = await runAdminAgentDemo(token, message);

      setAgentResult({
        request: {
          endpoint: "/api/admin/agent-chat",
          method: "POST",
          auth: "Bearer (admin user access token)",
          body: {
            sessionId: "admin-demo",
            message
          }
        },
        response: res
      });
    } catch (e: any) {
      setAgentResult({
        error: "Failed to run BI autonomous agent demo",
        details: String(e?.message ?? e)
      });
    } finally {
      setAgentLoading(false);
    }
  };

  return (
    <PageLayout
      title="Agentic Identity Demo"
      subtitle="Run the BI-hosted autonomous inventory agent secured by WSO2 Identity Server."
      right={<Pill tone="good">Agent enabled</Pill>}
    >
      <div className="grid2">
        <div className="card">
          <div className="cardTitle">Run inventory agent</div>
          <div className="muted" style={{ marginTop: 6 }}>
            This action triggers the Ballerina agent, which authenticates to WSO2 Identity Server as an autonomous AI
            agent, receives an agent token, and calls an agent-only API protected by token type, roles, and scopes.
          </div>

          <div className="ctaRow" style={{ marginTop: 14 }}>
            <button
              className="btn btn--primary"
              onClick={onRunAgentDemo}
              disabled={agentLoading}
            >
              {agentLoading ? "Running agent…" : "Run inventory agent"}
            </button>
          </div>

          <div className="divider" />

          <div className="cardTitle">What this demonstrates</div>
          <ul className="list">
            <li>The agent has its own identity in WSO2 Identity Server.</li>
            <li>The agent authenticates with its own credentials.</li>
            <li>The API enforces token validity, role membership, and scopes.</li>
            <li>The admin user triggers the workflow, but the agent acts with its own governed identity.</li>
          </ul>

          <div className="callout">
            Demo tip: remove the agent role or API scopes in WSO2 Identity Server and rerun to show authorization
            failure in real time.
          </div>
        </div>

        <div className="card">
          <div className="cardTitle">Agent run result</div>
          {agentResult ? (
            <JsonViewer data={agentResult} />
          ) : (
            <div className="emptyState">
              Run the autonomous inventory agent to see the complete request and response flow.
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}