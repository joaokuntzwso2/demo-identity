import { config } from "../config";
import { fetchJsonWithToken } from "./apiClient";

export async function callMe(token: string) {
  const url = `${config.apiBaseUrl}${config.apiMePath}`;
  return fetchJsonWithToken(url, token);
}

export async function callAdmin(token: string) {
  const url = `${config.apiBaseUrl}${config.apiAdminPath}`;
  return fetchJsonWithToken(url, token);
}

/**
 * Triggers the deterministic backend admin-only agent run flow.
 *
 * Flow:
 * 1. Signed-in admin user calls marketplace-api
 * 2. marketplace-api invokes the BI/Ballerina inventory agent /run endpoint
 * 3. BI agent authenticates to WSO2 IS as an autonomous AI agent
 * 4. BI agent gets an agent token and calls the protected agent endpoint
 */
export async function runAdminAgentDemo(token: string) {
  const url = `${config.apiBaseUrl}/api/admin/agent-run`;

  return fetchJsonWithToken(url, token, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      action: "inventory_reconcile"
    })
  });
}