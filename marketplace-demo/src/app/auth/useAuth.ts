import { useCallback, useMemo } from "react";
import { useAuthContext } from "@asgardeo/auth-react";
import { jwtDecode } from "jwt-decode";
import { config } from "../config";
import { normalizeRoles } from "../utils/roles";

type AnyJwt = Record<string, any>;

export function useAuth() {
  const auth = useAuthContext();

  // auth state
  const isAuthenticated = !!auth.state?.isAuthenticated;
  const isLoading = !!auth.state?.isLoading;

  // actions
  const signIn = auth.signIn;
  const signOut = auth.signOut;

  // profile and tokens — make stable
  const getUserInfo = useCallback(async () => {
    return await auth.getBasicUserInfo();
  }, [auth]);

  const getAccessToken = useCallback(async () => {
    return await auth.getAccessToken();
  }, [auth]);

  const getIdToken = useCallback(async () => {
    const fn = (auth as any).getIDToken;
    if (typeof fn !== "function") return "";
    return (await fn()) ?? "";
  }, [auth]);

  const getDecodedIdToken = useCallback(async () => {
    const fn = (auth as any).getDecodedIDToken;
    if (typeof fn !== "function") return null;
    return await fn();
  }, [auth]);

  /**
   * Roles from JWT ACCESS TOKEN (preferred for your case).
   * This works because you confirmed roles/groups are present in the JWT access token.
   *
   * NOTE: jwtDecode does not validate signatures; use for UI gating only.
   * Your API must still enforce authorization with token validation.
   */
  const getRoles = useCallback(async (): Promise<string[]> => {
    // 1) Try from access token first
    const token = await auth.getAccessToken();
    if (token) {
      try {
        const decoded = jwtDecode<AnyJwt>(token);

        // Adjust priority based on what you actually configured in IS:
        // - If your JWT access token has "groups": use that.
        // - If it has "roles": use that.
        // - If it has the URI claim: use that.
        const fromToken =
          decoded.groups ??
          decoded.roles ??
          decoded[config.rolesClaimUri ?? "http://wso2.org/claims/role"];

        const roles = normalizeRoles(fromToken);
        if (roles.length > 0) return roles;
      } catch {
        // If token isn't a JWT or decode fails, fall back below.
      }
    }

    // 2) Fallback to userinfo/basic user info (may be empty in your case)
    const user = await auth.getBasicUserInfo();
    const fromGroups = (user as any)?.groups;

    const claimKey = config.rolesClaimUri ?? "http://wso2.org/claims/role";
    const fromRoleUri = (user as any)?.[claimKey];

    return normalizeRoles(fromGroups ?? fromRoleUri);
  }, [auth]);

  const displayName = useMemo(() => auth.state?.username ?? "", [auth.state?.username]);

  // Return a stable object so consumers don't rerender unnecessarily
  return useMemo(
    () => ({
      isAuthenticated,
      isLoading,
      displayName,

      signIn,
      signOut,

      getUserInfo,
      getAccessToken,
      getIdToken,
      getDecodedIdToken,
      getRoles
    }),
    [
      isAuthenticated,
      isLoading,
      displayName,
      signIn,
      signOut,
      getUserInfo,
      getAccessToken,
      getIdToken,
      getDecodedIdToken,
      getRoles
    ]
  );
}