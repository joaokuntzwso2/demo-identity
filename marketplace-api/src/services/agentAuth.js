import crypto from "node:crypto";
import { config } from "../config.js";

function toBase64Url(buffer) {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function createPkcePair() {
  const codeVerifier = toBase64Url(crypto.randomBytes(32));
  const codeChallenge = toBase64Url(
    crypto.createHash("sha256").update(codeVerifier).digest()
  );

  return { codeVerifier, codeChallenge };
}

async function readJsonOrThrow(res, label) {
  const text = await res.text();

  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  if (!res.ok) {
    throw new Error(
      `${label} failed (${res.status} ${res.statusText}): ${typeof body === "string" ? body : JSON.stringify(body)}`
    );
  }

  return body;
}

export async function getAutonomousAgentAccessToken() {
  const { codeVerifier, codeChallenge } = createPkcePair();

  const authorizeForm = new URLSearchParams();
  authorizeForm.set("client_id", config.agentClientId);
  authorizeForm.set("response_type", "code");
  authorizeForm.set("redirect_uri", config.agentRedirectUri);
  authorizeForm.set("scope", config.agentScopes.join(" "));
  authorizeForm.set("response_mode", "direct");
  authorizeForm.set("resource", config.agentResource);

  /**
   * The official flow shows a code_verifier in the token exchange.
   * We therefore send the standard PKCE challenge pair for the public-client code flow.
   */
  authorizeForm.set("code_challenge", codeChallenge);
  authorizeForm.set("code_challenge_method", "S256");

  const authorizeRes = await fetch(`${config.agentAuthBaseUrl}/oauth2/authorize`, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: authorizeForm
  });

  const authorizeBody = await readJsonOrThrow(authorizeRes, "Agent authorize request");

  const flowId = authorizeBody?.flowId;
  const authenticators = authorizeBody?.nextStep?.authenticators ?? [];
  const selectedAuthenticator = authenticators[0]?.authenticatorId;

  if (!flowId || !selectedAuthenticator) {
    throw new Error(
      `Agent authorize response missing flowId/authenticatorId: ${JSON.stringify(authorizeBody)}`
    );
  }

  const authnRes = await fetch(`${config.agentAuthBaseUrl}/oauth2/authn`, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      flowId,
      selectedAuthenticator: {
        authenticatorId: selectedAuthenticator,
        params: {
          username: config.agentId,
          password: config.agentSecret
        }
      }
    })
  });

  const authnBody = await readJsonOrThrow(authnRes, "Agent authn request");

  const code = authnBody?.code;
  if (!code) {
    throw new Error(`Agent authn response missing authorization code: ${JSON.stringify(authnBody)}`);
  }

  const tokenForm = new URLSearchParams();
  tokenForm.set("grant_type", "authorization_code");
  tokenForm.set("client_id", config.agentClientId);
  tokenForm.set("code", code);
  tokenForm.set("code_verifier", codeVerifier);
  tokenForm.set("redirect_uri", config.agentRedirectUri);
  tokenForm.set("resource", config.agentResource);

  const tokenRes = await fetch(`${config.agentAuthBaseUrl}/oauth2/token`, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: tokenForm
  });

  const tokenBody = await readJsonOrThrow(tokenRes, "Agent token exchange");

  if (!tokenBody?.access_token) {
    throw new Error(`Agent token response missing access_token: ${JSON.stringify(tokenBody)}`);
  }

  return {
    accessToken: tokenBody.access_token,
    tokenType: tokenBody.token_type ?? "Bearer",
    expiresIn: tokenBody.expires_in ?? null,
    scope: tokenBody.scope ?? null
  };
}