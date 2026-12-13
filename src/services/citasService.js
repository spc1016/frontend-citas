import apiClient from "./apiClient";

/**
 * Obtiene todas las citas médicas registradas (requiere JWT).
 * @returns {Promise<Array<{ username: string, date: string, center: string, created_at: string }>>}
 */
export async function getAllAppointments() {
  try {
    const { data } = await apiClient.get("/dates");
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudieron obtener todas las citas.";
    throw new Error(message, { cause: error });
  }
}

/**
 * Obtiene las citas del usuario autenticado (requiere JWT).
 * @returns {Promise<Array<{ username: string, date: string, center: string, created_at: string }>>}
 */
export async function getMyAppointments() {
  try {
    const { data } = await apiClient.get("/date/getByUser");
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudieron obtener tus citas.";
    throw new Error(message, { cause: error });
  }
}

/**
 * Filtra las citas de un día concreto usando POST según el contrato de la API (requiere JWT).
 * @param {string} day - Fecha en formato "DD/MM/YYYY"
 * @returns {Promise<Array<{ username: string, date: string, center: string, created_at: string }>>}
 */
export async function getAppointmentsByDay(day) {
  try {
    const { data } = await apiClient.post("/date/getByDay", { day });
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudieron filtrar las citas por día.";
    throw new Error(message, { cause: error });
  }
}

/**
 * Crea una nueva cita médica (requiere JWT).
 * @param {{ center: string, date: string }} appointmentData - `date` en formato "DD/MM/YYYY HH:00:00"
 * @returns {Promise<{ msg: string }>}
 */
export async function createAppointment(appointmentData) {
  try {
    const { data } = await apiClient.post("/date/create", appointmentData);
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudo crear la cita médica.";
    throw new Error(message, { cause: error });
  }
}

/**
 * Cancela una cita existente mediante POST (borrado lógico en backend, requiere JWT).
 * @param {{ center: string, date: string }} appointmentData - `date` en formato "DD/MM/YYYY HH:00:00"
 * @returns {Promise<{ msg: string }>}
 */
export async function deleteAppointment(appointmentData) {
  try {
    const { data } = await apiClient.post("/date/delete", appointmentData);
    return data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.response?.data?.msg ||
      "No se pudo cancelar la cita médica.";
    throw new Error(message, { cause: error });
  }
}
