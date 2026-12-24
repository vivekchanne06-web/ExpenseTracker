export const AUTH_UNAUTHORIZED_EVENT = "expense-tracker:unauthorized";

const TOKEN_KEY = "expense-tracker-token";
const EMAIL_KEY = "expense-tracker-email";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredEmail() {
  return localStorage.getItem(EMAIL_KEY) ?? "";
}

export function storeSession(token: string, email: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(EMAIL_KEY, email);
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EMAIL_KEY);
}

export function notifyUnauthorized() {
  clearStoredSession();
  window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
}
