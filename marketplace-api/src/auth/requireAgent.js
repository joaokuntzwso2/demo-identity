import { getRolesFromClaims, getScopesFromClaims, isAgentToken } from "./claims.js";

export function requireAgentToken() {
  return (req, res, next) => {
    const claims = req.auth?.claims;
    if (!claims) {
      return res.status(500).json({
        error: "server_error",
        message: "Auth claims missing."
      });
    }

    if (!isAgentToken(claims)) {
      return res.status(403).json({
        error: "forbidden",
        message: "This endpoint only accepts autonomous agent tokens.",
        hint: "Use a WSO2 AI agent token where aut=AGENT.",
        tokenSummary: {
          aut: claims.aut ?? null,
          sub: claims.sub ?? null,
          roles: getRolesFromClaims(claims),
          scopes: getScopesFromClaims(claims)
        }
      });
    }

    return next();
  };
}