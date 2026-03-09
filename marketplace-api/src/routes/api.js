import express from "express";
import { requireAuth } from "../auth/requireAuth.js";
import { requireAnyAdminRole } from "../auth/requireRole.js";

export const apiRouter = express.Router();

apiRouter.get("/api/me", requireAuth(), (req, res) => {
  const c = req.auth.claims;

  res.json({
    ok: true,
    type: "marketplace_user",
    user: {
      sub: c.sub,
      username: c.username ?? c.preferred_username ?? c.email ?? "user",
      email: c.email ?? null
    },
    tokenMeta: {
      iss: c.iss,
      aud: c.aud,
      exp: c.exp,
      iat: c.iat
    }
  });
});

apiRouter.get("/api/admin", requireAuth(), requireAnyAdminRole(), (req, res) => {
  const c = req.auth.claims;

  res.json({
    ok: true,
    type: "marketplace_admin",
    message: "Admin access granted. Moderate listings, approve payouts, and view disputes.",
    audit: {
      sub: c.sub,
      iss: c.iss,
      iat: c.iat
    }
  });
});