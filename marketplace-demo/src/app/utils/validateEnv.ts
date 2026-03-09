import { config } from "../config";

export function getMissingConfigKeys(): string[] {
  const required: Array<[string, unknown]> = [
    ["VITE_IS_SERVER_ORIGIN", config.isServerOrigin],
    ["VITE_IS_CLIENT_ID", config.isClientId],
    ["VITE_IS_SIGN_IN_REDIRECT_URL", config.signInRedirectUrl],
    ["VITE_IS_SIGN_OUT_REDIRECT_URL", config.signOutRedirectUrl],
    ["VITE_API_BASE_URL", config.apiBaseUrl],
    ["VITE_API_ME_PATH", config.apiMePath],
    ["VITE_API_ADMIN_PATH", config.apiAdminPath],
    ["VITE_ROLES_CLAIM_URI", config.rolesClaimUri],
    ["VITE_ADMIN_ROLES", config.adminRolesRaw]
  ];

  return required.filter(([, v]) => !v || String(v).trim().length === 0).map(([k]) => k);
}
