import dotenv from "dotenv";
dotenv.config();

function required(name, value) {
  if (!value || String(value).trim().length === 0) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? "9000"),
  corsOrigin: required("CORS_ORIGIN", process.env.CORS_ORIGIN),

  isServerOrigin: required("IS_SERVER_ORIGIN", process.env.IS_SERVER_ORIGIN),
  isIssuer: required("IS_ISSUER", process.env.IS_ISSUER),
  isJwksUri: required("IS_JWKS_URI", process.env.IS_JWKS_URI),

  isAudiences: String(process.env.IS_AUDIENCES ?? process.env.IS_AUDIENCE ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),

  rolesClaimUri: process.env.ROLES_CLAIM_URI ?? "http://wso2.org/claims/role",
  adminRoles: (process.env.ADMIN_ROLES ?? "admin")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),

  biAgentBaseUrl: required("BI_AGENT_BASE_URL", process.env.BI_AGENT_BASE_URL),

  agentRequiredRoles: (process.env.AGENT_REQUIRED_ROLES ?? "inventory-agent")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),

  agentScopes: String(process.env.AGENT_SCOPES ?? "agent_inventory_read agent_inventory_write")
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
};