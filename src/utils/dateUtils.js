/**
 * Utilidades de formateo y parseo de fechas con `dayjs`.
 *
 * Formatos requeridos por la API (CONSTITUTION.md):
 * - Fecha de nacimiento / filtro por día: "DD/MM/YYYY"
 * - Fecha y hora de cita: "DD/MM/YYYY HH:00:00"
 *
 * TODO: Importar `dayjs` (y plugins como `customParseFormat` si se necesitan).
 */

export function formatToApiDate(dateInput) {
  // TODO: Formatear a "DD/MM/YYYY" usando dayjs
  return String(dateInput ?? "");
}

export function formatToApiDateTime(dateTimeInput) {
  // TODO: Formatear a "DD/MM/YYYY HH:00:00" usando dayjs
  return String(dateTimeInput ?? "");
}
