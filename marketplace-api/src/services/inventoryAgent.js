import { config } from "../config.js";
import { getAutonomousAgentAccessToken } from "./agentAuth.js";

async function readJsonOrThrow(res, label) {
  const text = await res.text();

  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  if (!res.ok) {
    throw new Error(
      `${label} failed (${res.status} ${res.statusText}): ${typeof body === "string" ? body : JSON.stringify(body)}`
    );
  }

  return body;
}

export async function runInventoryAgentDemo() {
  const token = await getAutonomousAgentAccessToken();

  const res = await fetch(`${config.apiSelfBaseUrl}/api/agent/inventory/reconcile`, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Authorization": `Bearer ${token.accessToken}`
    }
  });

  const body = await readJsonOrThrow(res, "Agent API invocation");

  return {
    tokenMeta: {
      tokenType: token.tokenType,
      expiresIn: token.expiresIn,
      scopeResponse: token.scope
    },
    protectedCall: body
  };
}