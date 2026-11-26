/**
 * Helpers puros para gestión de sesión y token JWT en `localStorage`.
 *
 * Nota: `apiClient.js` lee `localStorage.getItem("token")`.
 */

const TOKEN_KEY = "token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}
