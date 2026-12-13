import apiClient from "./apiClient";

/**
 * Obtiene el perfil del usuario autenticado (requiere JWT en cabecera).
 * @returns {Promise<{ username: string, name: string, lastname: string, email: string, phone: string, date: string }>}
 */
export async function getProfile() {
  try {
    const { data } = await apiClient.get("/profile");
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudo cargar el perfil del usuario.";
    throw new Error(message, { cause: error });
  }
}
