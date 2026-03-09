import { config, scopes } from "../config";

/**
 * Config for @asgardeo/auth-react
 * (OIDC Authorization Code + PKCE for SPA)
 */
export const authConfig = {
  signInRedirectURL: config.signInRedirectUrl ?? "",
  signOutRedirectURL: config.signOutRedirectUrl ?? "",
  clientID: config.isClientId ?? "",
  baseUrl: config.isServerOrigin ?? "",
  scope: scopes(),

  /**
   * Recommended defaults for SPAs:
   * - 'sessionStorage' avoids long-lived tokens in localStorage.
   * If you want to demo refresh behavior, you can move to webWorker storage
   * depending on your environment.
   */
  storage: "sessionStorage"
} as const;