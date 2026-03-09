export const config = {
  isServerOrigin: import.meta.env.VITE_IS_SERVER_ORIGIN as string | undefined,
  isClientId: import.meta.env.VITE_IS_CLIENT_ID as string | undefined,
  signInRedirectUrl: import.meta.env.VITE_IS_SIGN_IN_REDIRECT_URL as string | undefined,
  signOutRedirectUrl: import.meta.env.VITE_IS_SIGN_OUT_REDIRECT_URL as string | undefined,
  scopesRaw: import.meta.env.VITE_IS_SCOPES as string | undefined,

  apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string | undefined,
  apiMePath: import.meta.env.VITE_API_ME_PATH as string | undefined,
  apiAdminPath: import.meta.env.VITE_API_ADMIN_PATH as string | undefined,

  rolesClaimUri: import.meta.env.VITE_ROLES_CLAIM_URI as string | undefined,
  adminRolesRaw: import.meta.env.VITE_ADMIN_ROLES as string | undefined
};

export function scopes(): string[] {
  const raw = config.scopesRaw ?? "openid profile email groups";
  return raw.split(/[,\s]+/).map(s => s.trim()).filter(Boolean);
}

export function adminRoles(): string[] {
  const raw = config.adminRolesRaw ?? "admin";
  return raw.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
}
