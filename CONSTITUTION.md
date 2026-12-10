# Constitución del Proyecto — `frontend-citas` (Opción C: Nivel Avanzado)

- **Versión:** `1.4.0`
- **Fecha de ratificación:** `2026-11-25`
- **Última actualización:** `2026-12-10`
- **Proyecto:** Aplicación Web RESTful para Gestión de Citas Médicas (`frontend-citas` ↔ `api-citas-flask`)

---

## 1. Principios Rectores

### Principio I — Autoría, Aprendizaje Guiado y Defensa en Vivo
El proyecto DEBE ser desarrollado y comprendido íntegramente por el estudiante. El rol del asistente es actuar como **guía y mentor técnico** (explicando arquitectura, revisando código y desbloqueando dudas), evitando implementar funcionalidades completas sin que el alumno comprenda el flujo de datos. Toda función escrita DEBE ser explicable en voz alta durante la defensa en vivo (evento UI → validación → servicio → petición HTTP → respuesta Flask → actualización de estado/DOM).

### Principio II — Cobertura Total de la API
El frontend DEBE integrar el **100% de los endpoints** expuestos por el repositorio `api-citas-flask` (10 endpoints repartidos en `auth`, `usuarios`, `centros` y `citas`). Ningún endpoint existente puede quedar sin soporte en la interfaz ni sin probarse previamente en Swagger.

### Principio III — Arquitectura Modular y Separación de Responsabilidades
El código del frontend DEBE respetar una separación estricta por capas dentro de `src/`:
- **`.jsx`** reservado exclusivamente para archivos con sintaxis JSX (capa visual: `App.jsx`, `main.jsx`, `components/`, `views/`).
- **`.js`** reservado para lógica pura sin JSX (`services/`, `utils/`).
- Ningún componente ni vista DEBE ejecutar llamadas `axios` directas; toda comunicación HTTP DEBE pasar por `src/services/` utilizando la instancia centralizada `apiClient.js`.

### Principio IV — Configuración Externalizada y Autenticación JWT Centralizada
La URL base del backend NUNCA DEBE escribirse de forma literal en los servicios ni componentes; DEBE leerse desde `.env` mediante `import.meta.env.VITE_API_URL`. El envío del token JWT (`Authorization: Bearer <token>`) DEBE gestionarse de forma centralizada en el interceptor de petición de `src/services/apiClient.js`.

### Principio V — Librerías Externas con Valor Real
El proyecto DEBE integrar al menos **3 librerías externas instaladas vía NPM** (sin contar `react`, `react-dom` ni `axios`), cada una resolviendo una necesidad funcional real y verificable en la aplicación. Actualmente se han seleccionado **6 librerías externas** que superan ampliamente este requisito mínimo.

### Principio VI — Rigor en Flujo Asíncrono, Validación y UX
Todas las llamadas a la API DEBEN usar `async / await` dentro de bloques `try / catch`, gestionando estados claros en la interfaz (cargando, lista vacía, éxito y error). Los formularios DEBEN validarse antes de enviarse al backend (`zod`), las fechas DEBEN formatearse de forma consistente (`dayjs`) y las acciones destructivas como cancelar citas DEBEN requerir confirmación explícita del usuario (`sweetalert2`).

### Principio VII — Documentación Técnica Entregable
El proyecto DEBE acompañarse de documentación técnica completa (`DOCUMENTACION_TECNICA.md` o PDF) que detalle arquitectura, requisitos previos, despliegue del backend con Docker, mapa completo de endpoints con ejemplos reales, arquitectura del frontend, justificación de las librerías externas e incidencias resueltas.

---

## 2. Stack Tecnológico y Entorno Confirmado

### Backend (`api-citas-flask`)
- **Despliegue actual:** Local mediante Docker Compose (`api` + `mongodb` + `nginx`).
- **URL Base:** `http://localhost:5001` (proxy inverso Nginx mapeando `5001:80`).
- **Documentación interactiva (Swagger UI):** `http://localhost:5001/apidocs/`
- **Autenticación:** `Flask-JWT-Extended` (cabecera `Authorization: Bearer <access_token>`).
- **CORS:** Habilitado globalmente en el backend (`CORS(app)` en `app/__init__.py`).

### Frontend (`frontend-citas`)
- **Framework y Bundler:** React `^19.3.1` (`react`, `react-dom`) + Vite `^8.3.6` (JavaScript).
- **Cliente HTTP:** Axios `^1.21.1` *(no cuenta para el mínimo de 3 librerías externas)*.
- **Variables de entorno (`.env`):** `VITE_API_URL=http://localhost:5001`.
- **Librerías externas obligatorias vía NPM (6 instaladas):**
  1. `dayjs` (`^1.11.23`) — Formateo, parseo y manejo de fechas (`DD/MM/YYYY` y `DD/MM/YYYY HH:00:00`).
  2. `sweetalert2` (`^11.26.26`) — Modales de confirmación explícita para acciones destructivas (cancelación de citas).
  3. `sonner` (`^2.0.8`) — Notificaciones *toast* ligeras y no bloqueantes para feedback de éxito, información y error.
  4. `lucide-react` (`^1.80.0`) — Iconografía limpia para botones, navegación y estados.
  5. `zod` (`^4.6.7`) — Validación de esquemas en formularios antes de enviar peticiones `POST`.
  6. `tailwindcss` + `@tailwindcss/vite` (`^4.3.5`) — Framework CSS *utility-first* integrado en Vite con tokens de diseño en `src/index.css`.

### Estructura de Carpetas del Frontend (`frontend-citas/`)
```text
frontend-citas/
├── .env
├── CONSTITUTION.md
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── services/        # apiClient.js, authService.js, centrosService.js, citasService.js, usuariosService.js
    ├── components/      # Componentes reutilizables (.jsx)
    ├── views/           # Vistas principales (.jsx)
    ├── utils/           # Helpers puros: fechas, validadores zod, helpers de sesión (.js)
    └── index.css        # Entrada de Tailwind CSS v4 y tokens @theme
```

---

## 3. Contrato Completo de Endpoints (`api-citas-flask`)

Todos los endpoints marcados con **JWT** requieren la cabecera `Authorization: Bearer <access_token>`.

| # | Módulo | Método | Endpoint | JWT | Body / Parámetros JSON | Respuesta esperada | Integrado |
| :-: | :--- | :-: | :--- | :-: | :--- | :--- | :-: |
| 1 | Auth | `POST` | `/register` | No | `{ username*, password*, name, lastname, email, phone, date ("DD/MM/YYYY") }` | `201` `{ msg }` | [x] |
| 2 | Auth | `POST` | `/login` | No | `{ username*, password* }` | `200` `{ access_token }` / `401` | [x] |
| 3 | Usuarios | `GET` | `/profile` | Sí | Ninguno | `200` `{ username, name, lastname, email, phone, date }` | [x] |
| 4 | Centros | `GET` | `/centers` | Sí | Ninguno | `200` `[{ name, address, phone }]` | [x] |
| 5 | Centros | `POST` | `/centers` | Sí | `{ name*, address*, phone }` | `201` `{ msg }` / `409` / `422` | [x] |
| 6 | Citas | `GET` | `/dates` | Sí | Ninguno | `200` `[{ username, date, center, created_at }]` | [x] |
| 7 | Citas | `GET` | `/date/getByUser` | Sí | Ninguno | `200` `[{ username, date, center, created_at }]` | [x] |
| 8 | Citas | `POST` | `/date/getByDay` | Sí | `{ day* ("DD/MM/YYYY") }` | `200` `[{ username, date, center, created_at }]` | [x] |
| 9 | Citas | `POST` | `/date/create` | Sí | `{ center*, date* ("DD/MM/YYYY HH:00:00") }` | `201` `{ msg }` / `400` / `409` / `422` | [x] |
| 10 | Citas | `POST` | `/date/delete` | Sí | `{ center*, date* ("DD/MM/YYYY HH:00:00") }` | `200` `{ msg }` / `401` / `404` | [x] |

> **Nota técnica importante sobre verbos HTTP (para documentación y defensa):**
> El backend expone `/date/delete` mediante `POST` (borrado lógico marcando `cancel: 1`) y `/date/getByDay` mediante `POST` con cuerpo JSON en lugar de `DELETE` o `GET` con query params. El frontend DEBE respetar exactamente los métodos y formatos de fecha (`DD/MM/YYYY` y `DD/MM/YYYY HH:00:00`) definidos por la API, y documentar esta particularidad en la memoria técnica.

---

## 4. Estado Actual del Proyecto y Hoja de Ruta

### Completado hasta ahora
- [x] **Fase 1:** Backend levantado en local con Docker Compose (`http://localhost:5001`), Swagger verificado (`/apidocs/`) y flujo JWT probado.
- [x] **Fase 2.1:** Proyecto `frontend-citas` creado con Vite + React.
- [x] **Fase 2.2:** Estructura modular creada en `src/` (`services`, `components`, `views`, `utils`, `styles`) y `.env` configurado con `VITE_API_URL=http://localhost:5001`.
- [x] **Fase 2.3:** Instalados `axios` y las 4 librerías externas (`dayjs`, `sweetalert2`, `lucide-react`, `zod`) verificadas en `package.json`.
- [x] **Fase 3 (inicio):** Creado y validado `src/services/apiClient.js` con `baseURL` desde `.env` e interceptor automático de token JWT.

### Pendiente (Próximos pasos en orden)
- [x] **Fase 3 — Capa de Servicios:**
  - `src/services/authService.js` (`/login`, `/register`, `logout`, `isAuthenticated`)
  - `src/services/usuariosService.js` (`/profile`)
  - `src/services/centrosService.js` (`GET /centers`, `POST /centers`)
  - `src/services/citasService.js` (`/dates`, `/date/getByUser`, `/date/getByDay`, `/date/create`, `/date/delete`)
- [x] **Fase 3.5 — Utilidades (`src/utils/`):**
  - Formateadores de fecha con `dayjs` (`DD/MM/YYYY` y `DD/MM/YYYY HH:00:00`)
  - Esquemas de validación con `zod` para registro, login, centros y citas
- [x] **Fase 4 — Interfaz de Usuario (`src/views/` y `src/components/`):**
  - [x] Vistas de Login / Registro y protección de rutas/vistas autenticadas (`LoginView.jsx`, `ProtectedRoute.jsx`)
  - [x] Vista de Perfil (`/profile`)
  - [x] Gestión de Centros (listado + creación)
  - [x] Gestión de Citas (mis citas, todas las citas, filtro por día, crear cita, cancelar cita con `sweetalert2`)
- [x] **Fase 5 — Documentación Técnica:** Redactar documentación técnica completa en `README.md` (con capturas en `docs/img/`) siguiendo los 7 apartados exigidos.
- [ ] **Fase 6 — Preparación de Defensa:** Practicar trazabilidad de acciones y diagnóstico rápido con DevTools (`Console` + `Network`).

---

## 5. Gobernanza y Mantenimiento de esta Constitución

- **Actualización de contexto:** Al completar cada hito (nuevo servicio, nueva vista o decisión técnica relevante), se DEBE actualizar la tabla de endpoints (Sección 3) y el checklist de estado (Sección 4) de este documento.
- **Versionado semántico:**
  - `MAJOR`: Cambios estructurales en el stack o principios obligatorios.
  - `MINOR`: Nuevos principios, librerías o hitos de fase completados.
  - `PATCH`: Ajustes menores de redacción o actualización de checkboxes.
- **Cumplimiento en defensa:** Antes de dar por finalizada cualquier fase, se verificará que no existan URLs hardcodeadas, que los 10 endpoints estén cubiertos y que cada archivo siga la separación `.jsx` (UI) vs `.js` (lógica).
