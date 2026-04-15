import { config } from "../config.js";
import { getRolesFromClaims } from "./claims.js";

export function requireAnyRole(requiredRoles) {
  const normalizedRequired = requiredRoles
    .map((r) => String(r).trim().toLowerCase())
    .filter(Boolean);

  return (req, res, next) => {
    const claims = req.auth?.claims;
    if (!claims) {
      return res.status(500).json({
        error: "server_error",
        message: "Auth claims missing."
      });
    }

    const roles = getRolesFromClaims(claims);
    const ok = roles.some((r) => normalizedRequired.includes(r));

    if (!ok) {
      return res.status(403).json({
        error: "forbidden",
        message: "Authenticated but not authorized.",
        requiredAnyOf: normalizedRequired,
        rolesInToken: roles,
        hint: "Check the role assignment in WSO2 IS and ensure roles are included in the access token."
      });
    }

    return next();
  };
}

export function requireAnyAdminRole() {
  return requireAnyRole(config.adminRoles);
}