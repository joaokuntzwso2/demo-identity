export type ApiResult = {
  status: number;
  headers: Record<string, string>;
  body: any;
  rawText?: string;
};

export async function fetchJsonWithToken(
  input: RequestInfo,
  token: string,
  init?: RequestInit
): Promise<ApiResult> {
  const res = await fetch(input, {
    method: init?.method ?? "GET",
    ...init,
    headers: {
      "Accept": "application/json",
      "Authorization": `Bearer ${token}`,
      ...(init?.headers ?? {})
    }
  });

  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => (headers[k] = v));

  const contentType = res.headers.get("content-type") ?? "";
  let body: any = null;
  let rawText: string | undefined = undefined;

  if (contentType.includes("application/json")) {
    try {
      body = await res.json();
    } catch {
      body = null;
    }
  } else {
    rawText = await res.text();
    body = rawText;
  }

  return { status: res.status, headers, body, rawText };
}