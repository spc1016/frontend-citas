import apiClient from "./apiClient";

/**
 * Obtiene el listado de todos los centros médicos disponibles (requiere JWT).
 * @returns {Promise<Array<{ name: string, address: string, phone?: string }>>}
 */
export async function getCenters() {
  try {
    const { data } = await apiClient.get("/centers");
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudieron obtener los centros médicos.";
    throw new Error(message, { cause: error });
  }
}

/**
 * Crea un nuevo centro médico (requiere JWT).
 * @param {{ name: string, address: string, phone?: string }} centerData
 * @returns {Promise<{ msg: string }>}
 */
export async function createCenter(centerData) {
  try {
    const { data } = await apiClient.post("/centers", centerData);
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudo crear el centro médico.";
    throw new Error(message, { cause: error });
  }
}
