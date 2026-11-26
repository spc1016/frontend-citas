/**
 * Servicio de centros médicos (`centros`).
 *
 * Endpoints de referencia (CONSTITUTION.md):
 * - GET  /centers (requiere JWT) -> 200 [{ name, address, phone }]
 * - POST /centers (requiere JWT): { name*, address*, phone } -> 201 { msg } / 409 / 422
 *
 * TODO: Importar `apiClient` desde `./apiClient` e implementar con `async / await` + `try / catch`.
 */

export async function getCenters() {
  throw new Error("TODO: Implementar getCenters() -> GET /centers");
}

export async function createCenter(centerData) {
  throw new Error(`TODO: Implementar createCenter() con ${JSON.stringify(centerData)}`);
}
