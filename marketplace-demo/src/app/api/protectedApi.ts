import { config } from "../config";
import { fetchJsonWithToken } from "./apiClient";

export async function callMe(token: string) {
  const url = `${config.apiBaseUrl}${config.apiMePath}`;
  return fetchJsonWithToken(url, token);
}

export async function callAdmin(token: string) {
  const url = `${config.apiBaseUrl}${config.apiAdminPath}`;
  return fetchJsonWithToken(url, token);
}
