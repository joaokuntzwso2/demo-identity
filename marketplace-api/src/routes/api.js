import express from "express";
import { requireAuth } from "../auth/requireAuth.js";
import { requireAnyAdminRole, requireAnyRole } from "../auth/requireRole.js";
import { requireAllScopes } from "../auth/requireScope.js";
import { requireAgentToken } from "../auth/requireAgent.js";
import { getRolesFromClaims, getScopesFromClaims } from "../auth/claims.js";
import { config } from "../config.js";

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
      iat: c.iat,
      aut: c.aut ?? null,
      scope: getScopesFromClaims(c),
      roles: getRolesFromClaims(c)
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

apiRouter.post(
  "/api/admin/agent-chat",
  requireAuth(),
  requireAnyAdminRole(),
  async (req, res) => {
    try {
      const message = String(
        req.body?.message ?? "Reconcile inventory now and summarize the result."
      );
      const sessionId = String(req.body?.sessionId ?? "admin-demo");

      const upstream = await fetch(`${config.biAgentBaseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          sessionId,
          message
        })
      });

      const text = await upstream.text();

      res.status(upstream.status);
      res.type(upstream.headers.get("content-type") ?? "application/json");
      res.send(text);
    } catch (e) {
      res.status(500).json({
        error: "bi_agent_proxy_failed",
        message: "Failed to invoke the BI inventory agent.",
        details: String(e?.message ?? e)
      });
    }
  }
);

apiRouter.post(
  "/api/agent/inventory/reconcile",
  requireAuth(),
  requireAgentToken(),
  requireAnyRole(config.agentRequiredRoles),
  requireAllScopes(config.agentScopes),
  (req, res) => {
    const c = req.auth.claims;
    const roles = getRolesFromClaims(c);
    const scopes = getScopesFromClaims(c);

    res.json({
      ok: true,
      type: "autonomous_agent_operation",
      message: "Inventory agent access granted. Marketplace inventory reconciliation completed.",
      agent: {
        sub: c.sub,
        aut: c.aut ?? null,
        iss: c.iss,
        aud: c.aud,
        roles,
        scopes
      },
      actions: [
        "Pulled low-stock SKUs for seller review",
        "Flagged 2 stale listings for moderation review",
        "Prepared restock recommendations for the operations team"
      ],
      enforcement: {
        requiredAut: "AGENT",
        requiredRoles: config.agentRequiredRoles,
        requiredScopes: config.agentScopes
      },
      audit: {
        iat: c.iat,
        exp: c.exp
      }
    });
  }
);