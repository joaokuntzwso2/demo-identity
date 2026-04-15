import { config } from "../config.js";

function normalizeMultiValue(value, splitPattern) {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(splitPattern)
      .map((v) => v.trim())
      .filter(Boolean);
  }

  return [String(value).trim()].filter(Boolean);
}

export function normalizeRoles(value) {
  return normalizeMultiValue(value, /[,\s]+/).map((v) => v.toLowerCase());
}

export function normalizeScopes(value) {
  return normalizeMultiValue(value, /\s+/);
}

export function getRolesFromClaims(claims) {
  if (!claims) return [];

  const rolesValue =
    claims.groups ??
    claims.roles ??
    claims[config.rolesClaimUri ?? "http://wso2.org/claims/role"];

  return normalizeRoles(rolesValue);
}

export function getScopesFromClaims(claims) {
  if (!claims) return [];

  /**
   * WSO2 and surrounding tooling commonly expose scopes via `scope`.
   * We also tolerate `scp` in case the token shape differs.
   */
  return normalizeScopes(claims.scope ?? claims.scp);
}

export function hasAnyRole(claims, requiredRoles) {
  const actual = getRolesFromClaims(claims);
  const required = requiredRoles.map((r) => String(r).trim().toLowerCase()).filter(Boolean);
  return actual.some((r) => required.includes(r));
}

export function hasAllScopes(claims, requiredScopes) {
  const actual = getScopesFromClaims(claims);
  return requiredScopes.every((s) => actual.includes(s));
}

export function isAgentToken(claims) {
  return String(claims?.aut ?? "").toUpperCase() === "AGENT";
}