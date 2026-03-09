export function maskToken(token?: string | null): string {
  if (!token) return "";
  if (token.length <= 20) return `${token.slice(0, 6)}…`;
  return `${token.slice(0, 12)}…${token.slice(-6)}`;
}
