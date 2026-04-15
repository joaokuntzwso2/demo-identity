import { getScopesFromClaims } from "./claims.js";

export function requireAllScopes(requiredScopes) {
  const normalizedRequired = requiredScopes.map((s) => String(s).trim()).filter(Boolean);

  return (req, res, next) => {
    const claims = req.auth?.claims;
    if (!claims) {
      return res.status(500).json({
        error: "server_error",
        message: "Auth claims missing."
      });
    }

    const scopes = getScopesFromClaims(claims);
    const missing = normalizedRequired.filter((s) => !scopes.includes(s));

    if (missing.length > 0) {
      return res.status(403).json({
        error: "forbidden",
        message: "Token does not contain all required scopes.",
        requiredAllOf: normalizedRequired,
        scopesInToken: scopes,
        missingScopes: missing
      });
    }

    return next();
  };
}