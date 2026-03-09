import { config } from "../config.js";

function normalizeRoles(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(v => String(v).trim().toLowerCase()).filter(Boolean);
  if (typeof value === "string") return value.split(/[,\s]+/).map(v => v.trim().toLowerCase()).filter(Boolean);
  return [String(value).trim().toLowerCase()].filter(Boolean);
}

export function requireAnyAdminRole() {
  return (req, res, next) => {
    const claims = req.auth?.claims;
    if (!claims) return res.status(500).json({ error: "server_error", message: "Auth claims missing." });

    const rolesValue =
      claims.groups ??
      claims.roles ??
      claims[config.rolesClaimUri ?? "http://wso2.org/claims/role"];

    const roles = normalizeRoles(rolesValue);
    const ok = roles.some(r => config.adminRoles.includes(r));

    if (!ok) {
      return res.status(403).json({
        error: "forbidden",
        message: "Authenticated but not authorized.",
        requiredAnyOf: config.adminRoles,
        rolesInToken: roles,
        hint: "Check ADMIN_ROLES and which claim key contains marketplace_admin (groups/roles/role URI)."
      });
    }

    return next();
  };
}