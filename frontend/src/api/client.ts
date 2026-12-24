import { getStoredToken, notifyUnauthorized } from "./session";

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
};

type AuthResponse = {
  success?: boolean;
  token?: string;
  message?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function responseMessage(body: unknown, fallback: string) {
  return isRecord(body) && typeof body.message === "string" ? body.message : fallback;
}

async function send(path: string, options: RequestInit) {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  const token = getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(path, { ...options, headers });
  if (response.status === 401) notifyUnauthorized();
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }
  return { response, body };
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { response, body } = await send(path, options);
  if (!response.ok) {
    throw new Error(responseMessage(body, "The request could not be completed."));
  }
  if (!isRecord(body) || body.success !== true || !("data" in body)) {
    throw new Error(responseMessage(body, "The server returned an invalid response."));
  }
  return (body as ApiEnvelope<T>).data;
}

export async function authRequest(path: string, credentials: { email: string; password: string }) {
  const { response, body } = await send(path, {
    method: "POST",
    body: JSON.stringify(credentials),
  });
  if (!response.ok || (isRecord(body) && body.success === false)) {
    throw new Error(responseMessage(body, "Authentication failed."));
  }
  if (!isRecord(body)) throw new Error("The server returned an invalid response.");
  return body as AuthResponse;
}
