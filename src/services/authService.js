import apiClient from "./apiClient";
import { clearToken, getToken, setToken } from "../utils/session";

/**
 * Inicia sesión con las credenciales del usuario y guarda el JWT en localStorage.
 * @param {{ username: string, password: string }} credentials
 * @returns {Promise<{ access_token: string }>}
 */
export async function login(credentials) {
  try {
    const { data } = await apiClient.post("/login", credentials);
    if (data?.access_token) {
      setToken(data.access_token);
    }
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudo iniciar sesión. Verifica tus credenciales.";
    throw new Error(message, { cause: error });
  }
}

/**
 * Registra un nuevo usuario en el sistema.
 * @param {{ username: string, password: string, name?: string, lastname?: string, email?: string, phone?: string, date?: string }} userData
 * @returns {Promise<{ msg: string }>}
 */
export async function register(userData) {
  try {
    const { data } = await apiClient.post("/register", userData);
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudo completar el registro. Revisa los datos.";
    throw new Error(message, { cause: error });
  }
}

/**
 * Cierra la sesión eliminando el token JWT almacenado.
 */
export function logout() {
  clearToken();
}

/**
 * Indica si existe un token JWT guardado en la sesión actual.
 * @returns {boolean}
 */
export function isAuthenticated() {
  return Boolean(getToken());
}
