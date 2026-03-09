import { verifyAccessTokenJwt } from "./verifyJwt.js";

export function requireAuth() {
  return async (req, res, next) => {
    try {
      const authz = req.header("authorization") ?? "";
      const match = authz.match(/^Bearer\s+(.+)$/i);

      if (!match) {
        return res.status(401).json({
          error: "unauthorized",
          message: "Missing or invalid Authorization header. Expected: Bearer <token>"
        });
      }

      const token = match[1].trim();
      const { payload } = await verifyAccessTokenJwt(token);

      req.auth = { token, claims: payload };
      return next();
    } catch (e) {
      return res.status(401).json({
        error: "unauthorized",
        message: "Access token verification failed",
        details: String(e?.message ?? e)
      });
    }
  };
}