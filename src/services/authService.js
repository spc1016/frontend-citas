/**
 * Servicio de autenticación (`auth`).
 *
 * Endpoints de referencia (CONSTITUTION.md):
 * - POST /register (sin JWT): { username*, password*, name, lastname, email, phone, date ("DD/MM/YYYY") } -> 201 { msg }
 * - POST /login    (sin JWT): { username*, password* } -> 200 { access_token } / 401
 *
 * TODO: Importar `apiClient` desde `./apiClient` e implementar con `async / await` + `try / catch`.
 */

export async function login(credentials) {
  throw new Error(`TODO: Implementar login() con ${JSON.stringify(credentials)}`);
}

export async function register(userData) {
  throw new Error(`TODO: Implementar register() con ${JSON.stringify(userData)}`);
}

export function logout() {
  // TODO: Eliminar el token JWT de localStorage
}

export function isAuthenticated() {
  // TODO: Comprobar si existe un token válido en localStorage
  return false;
}
