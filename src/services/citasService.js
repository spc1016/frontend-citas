/**
 * Servicio de citas médicas (`citas`).
 *
 * Endpoints de referencia (CONSTITUTION.md):
 * - GET  /dates           (requiere JWT) -> 200 [{ username, date, center, created_at }]
 * - GET  /date/getByUser  (requiere JWT) -> 200 [{ username, date, center, created_at }]
 * - POST /date/getByDay   (requiere JWT): { day* ("DD/MM/YYYY") } -> 200 [...]
 * - POST /date/create     (requiere JWT): { center*, date* ("DD/MM/YYYY HH:00:00") } -> 201 { msg }
 * - POST /date/delete     (requiere JWT): { center*, date* ("DD/MM/YYYY HH:00:00") } -> 200 { msg }
 *
 * TODO: Importar `apiClient` desde `./apiClient` e implementar con `async / await` + `try / catch`.
 */

export async function getAllAppointments() {
  throw new Error("TODO: Implementar getAllAppointments() -> GET /dates");
}

export async function getMyAppointments() {
  throw new Error("TODO: Implementar getMyAppointments() -> GET /date/getByUser");
}

export async function getAppointmentsByDay(day) {
  throw new Error(`TODO: Implementar getAppointmentsByDay(${day}) -> POST /date/getByDay`);
}

export async function createAppointment(appointmentData) {
  throw new Error(`TODO: Implementar createAppointment() con ${JSON.stringify(appointmentData)}`);
}

export async function deleteAppointment(appointmentData) {
  throw new Error(`TODO: Implementar deleteAppointment() con ${JSON.stringify(appointmentData)}`);
}
