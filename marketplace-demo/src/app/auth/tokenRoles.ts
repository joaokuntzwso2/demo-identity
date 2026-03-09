import { jwtDecode } from "jwt-decode";
import { normalizeRoles } from "../utils/roles";

/**
 * Extract roles/groups from a JWT access token payload.
 *
 * Adjust the key priority below to match what YOU see in your access token.
 */
export function extractRolesFromAccessToken(accessToken: string): string[] {
  if (!accessToken) return [];

  // jwtDecode does NOT verify signature (fine for UI gating).
  // Your API must still validate token and enforce authorization.
  const decoded = jwtDecode<Record<string, any>>(accessToken);

  // Try common keys in order.
  const rolesVal =
    decoded.groups ??
    decoded.roles ??
    decoded["http://wso2.org/claims/role"];

  return normalizeRoles(rolesVal);
}