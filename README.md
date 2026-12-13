# `frontend-citas` — Aplicación Web RESTful para Gestión de Citas Médicas

Frontend desarrollado con **React + Vite** que integra el **100% de los endpoints (10/10)** expuestos por la API RESTful [`api-citas-flask`](https://github.com/andriufit/api-citas-flask) con autenticación **JWT**, validación declarativa de formularios, formateo estricto de fechas y confirmación explícita en acciones destructivas.

---

## Tabla de Contenidos
1. [Arquitectura General del Sistema](#1-arquitectura-general-del-sistema)
2. [Requisitos Previos](#2-requisitos-previos)
3. [Instalación y Despliegue (Backend Docker + Frontend Vite)](#3-instalación-y-despliegue-backend-docker--frontend-vite)
4. [Mapa Completo de Endpoints (10/10) y Ejemplos Reales](#4-mapa-completo-de-endpoints-1010-y-ejemplos-reales)
5. [Arquitectura del Frontend (`frontend-citas`)](#5-arquitectura-del-frontend-frontend-citas)
6. [Justificación de las Librerías Externas (NPM)](#6-justificación-de-las-librerías-externas-npm)
7. [Capturas de Funcionamiento](#7-capturas-de-funcionamiento)
8. [Incidencias Resueltas Durante el Desarrollo](#8-incidencias-resueltas-durante-el-desarrollo)

---

## 1. Arquitectura General del Sistema

La aplicación sigue una arquitectura cliente-servidor desacoplada basada en **REST + JSON + JWT**:

```mermaid
flowchart LR
    U["Usuario (Navegador)"] --> FE["frontend-citas (React 19 + Vite :5173)"]
    FE -- "HTTP/JSON + Authorization: Bearer JWT" --> NGX["Nginx Proxy Inverso (:5001 -> :80)"]
    NGX --> API["api-citas-flask (Flask + Flask-JWT-Extended)"]
    API --> DB[("MongoDB")]
```

- **Frontend (`frontend-citas`):** SPA en React `^19.3.1` empaquetada con Vite `^8.3.6` ejecutándose en `http://localhost:5173`.
- **Backend (`api-citas-flask`):** Desplegado con Docker Compose (`api` + `mongodb` + `nginx`), accesible en `http://localhost:5001` (proxy inverso `nginx/1.31.10` mapeando `5001:80`).
- **Autenticación:** Stateless mediante **JWT** (`Flask-JWT-Extended`). El token obtenido en `POST /login` se guarda en `localStorage` y se inyecta automáticamente en todas las peticiones a través del interceptor de `src/services/apiClient.js`.
- **CORS:** Habilitado globalmente en Flask (`CORS(app)`), devolviendo `Access-Control-Allow-Origin: http://localhost:5173`.

---

## 2. Requisitos Previos

- **Node.js** `>= 18` y **NPM**
- **Docker** y **Docker Compose** (para levantar `api-citas-flask` + MongoDB + Nginx)
- **Git**
- Navegador moderno con **DevTools** (`F12`) para inspección de red y consola

---

## 3. Instalación y Despliegue (Backend Docker + Frontend Vite)

### 3.1 Despliegue del Backend (`api-citas-flask`)
Desde el directorio del repositorio del backend:

```bash
docker compose up -d
```

Verificación rápida:
- **URL Base de la API:** `http://localhost:5001`
- **Documentación interactiva (Swagger / Flasgger):** `http://localhost:5001/apidocs/`
- **Usuario de prueba inicial (migración `001_init_clinica.py`):** `admin` / `admin123`

![Swagger UI de api-citas-flask](docs/img/01-swagger.png)

### 3.2 Configuración y Arranque del Frontend (`frontend-citas`)
1. Clonar el repositorio e instalar dependencias:
   ```bash
   npm install
   ```
2. Crear el archivo `.env` en la raíz copiando `.env.example` (`.env` está excluido en `.gitignore`):
   ```env
   VITE_API_URL=http://localhost:5001
   ```
3. Arrancar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
4. Abrir en el navegador: `http://localhost:5173`.

### 3.3 Comandos de Verificación
```bash
npm run lint   # Comprueba reglas de ESLint 10 y React Hooks v7 (0 errores)
npm run build  # Genera el bundle de producción en dist/
```

---

## 4. Mapa Completo de Endpoints (10/10) y Ejemplos Reales

Todos los endpoints marcados con **JWT: Sí** requieren la cabecera `Authorization: Bearer <access_token>`.

| # | Módulo | Método | Endpoint | JWT | Servicio Frontend | Vista |
| :-: | :--- | :-: | :--- | :-: | :--- | :--- |
| 1 | Auth | `POST` | `/register` | No | `authService.register()` | `LoginView.jsx` |
| 2 | Auth | `POST` | `/login` | No | `authService.login()` | `LoginView.jsx` |
| 3 | Usuarios | `GET` | `/profile` | Sí | `usuariosService.getProfile()` | `ProfileView.jsx` |
| 4 | Centros | `GET` | `/centers` | Sí | `centrosService.getCenters()` | `CentersView.jsx` |
| 5 | Centros | `POST` | `/centers` | Sí | `centrosService.createCenter()` | `CentersView.jsx` |
| 6 | Citas | `GET` | `/dates` | Sí | `citasService.getAllAppointments()` | `AppointmentsView.jsx` |
| 7 | Citas | `GET` | `/date/getByUser` | Sí | `citasService.getMyAppointments()` | `AppointmentsView.jsx` |
| 8 | Citas | `POST` | `/date/getByDay` | Sí | `citasService.getAppointmentsByDay()` | `AppointmentsView.jsx` |
| 9 | Citas | `POST` | `/date/create` | Sí | `citasService.createAppointment()` | `AppointmentsView.jsx` |
| 10 | Citas | `POST` | `/date/delete` | Sí | `citasService.deleteAppointment()` | `AppointmentsView.jsx` |

> **Notas técnicas importantes del contrato de la API:**
> - **Verbos HTTP no convencionales:** El backend expone `/date/delete` mediante `POST` (borrado lógico marcando `cancel: 1` en MongoDB) y `/date/getByDay` mediante `POST` con cuerpo JSON en lugar de `DELETE` o `GET` con query params. El frontend respeta exactamente estos verbos y formatos.
> - **Formatos de fecha estrictos:** `"DD/MM/YYYY"` para registro y filtro por día; `"DD/MM/YYYY HH:00:00"` (siempre horas en punto) para crear y cancelar citas.
> - **Control de acceso sin roles:** Todos los endpoints privados usan únicamente `@jwt_required()`, sin distinción de roles (cualquier usuario autenticado puede acceder a todas las vistas).

### Ejemplos de Petición y Respuesta

#### Autenticación (`POST /login` y `POST /register`)
```json
// POST /login -> Request
{
  "username": "admin",
  "password": "admin123"
}

// 200 OK -> Response
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

```json
// POST /register -> Request
{
  "username": "sergio",
  "password": "password123",
  "name": "Sergio",
  "lastname": "Peralvarez",
  "email": "sergio@example.com",
  "phone": "600123456",
  "date": "15/05/1998"
}

// 201 Created -> Response
{
  "msg": "Usuario creado correctamente"
}
```

#### Perfil (`GET /profile`)
```json
// 200 OK -> Response
{
  "username": "admin",
  "name": "Admin",
  "lastname": "User",
  "email": "admin@example.com",
  "phone": "123456789",
  "date": "01/01/1980"
}
```

#### Centros (`GET /centers` y `POST /centers`)
```json
// POST /centers -> Request
{
  "name": "Clínica 1",
  "address": "Calle 1",
  "phone": "900111222"
}

// 201 Created -> Response
{
  "msg": "Centro creado correctamente"
}
```

#### Citas (`POST /date/create`, `POST /date/getByDay`, `POST /date/delete`)
```json
// POST /date/create -> Request
{
  "center": "Centro de Salud Madrid Norte",
  "date": "18/09/2026 09:00:00"
}

// 201 Created -> Response
{
  "msg": "Cita creada correctamente"
}
```

```json
// POST /date/getByDay -> Request
{
  "day": "18/09/2026"
}

// 200 OK -> Response
[
  {
    "username": "admin",
    "center": "Centro de Salud Madrid Norte",
    "date": "18/09/2026 09:00:00",
    "created_at": "30/11/2026 16:08:53"
  }
]
```

```json
// POST /date/delete -> Request
{
  "center": "Centro de Salud Madrid Norte",
  "date": "18/09/2026 09:00:00"
}

// 200 OK -> Response
{
  "msg": "Cita cancelada correctamente"
}
```

---

## 5. Arquitectura del Frontend (`frontend-citas`)

El proyecto aplica una separación estricta por responsabilidades y extensiones de archivo:
- **`.jsx`** reservado exclusivamente para la capa visual (`App.jsx`, `main.jsx`, `components/`, `views/`).
- **`.js`** reservado para lógica pura sin JSX (`services/`, `utils/`).
- Ningún componente ni vista invoca `axios` directamente; toda petición pasa por `src/services/` y la instancia centralizada `apiClient.js`.

```text
frontend-citas/
├── .env                  # Variables locales (ignorado en Git)
├── .env.example          # Plantilla de variables de entorno
├── CONSTITUTION.md       # Principios rectores y hoja de ruta del proyecto
├── README.md             # Documentación técnica completa
├── package.json
├── vite.config.js
├── docs/img/             # Capturas de evidencia
└── src/
    ├── main.jsx
    ├── App.jsx           # Estado de sesión, Toaster (Sonner) y navegación entre vistas
    ├── index.css         # Entrada de Tailwind CSS v4 y tokens @theme
    ├── services/
    │   ├── apiClient.js       # Instancia Axios con VITE_API_URL + interceptor JWT
    │   ├── authService.js     # login, register, logout, isAuthenticated
    │   ├── usuariosService.js # getProfile
    │   ├── centrosService.js  # getCenters, createCenter
    │   └── citasService.js    # getAllAppointments, getMyAppointments, getAppointmentsByDay, createAppointment, deleteAppointment
    ├── utils/
    │   ├── dateUtils.js       # Formateo y parseo de fechas con dayjs
    │   ├── validators.js      # Esquemas Zod + helper validateForm()
    │   └── session.js         # Lectura, guardado y borrado del JWT en localStorage
    ├── components/
    │   ├── Navbar.jsx         # Navegación principal y cierre de sesión
    │   └── ProtectedRoute.jsx # Protección de vistas autenticadas
    └── views/
        ├── LoginView.jsx      # Inicio de sesión y registro
        ├── ProfileView.jsx    # Datos del usuario autenticado
        ├── CentersView.jsx    # Listado y creación de centros médicos
        └── AppointmentsView.jsx # Mis citas, todas, filtro por día, crear y cancelar
```

### Flujo de Datos Completo (Ejemplo: Crear Cita)
`Evento onSubmit (AppointmentsView.jsx)` → `formatToApiDateTime (dayjs)` → `validateForm(appointmentSchema) (zod)` → `citasService.createAppointment()` → `apiClient.post("/date/create")` *(con interceptor `Authorization: Bearer <token>`)* → `Flask + MongoDB` → `toast.success() (sonner)` + recarga de estado en React.

---

## 6. Justificación de las Librerías Externas (NPM)

Además de `react`, `react-dom` y `axios`, el proyecto integra **6 librerías externas vía NPM** (superando el requisito mínimo de 3), cada una resolviendo una necesidad funcional concreta:

| Librería | Versión | Propósito en la aplicación | Archivos donde se usa |
| :--- | :---: | :--- | :--- |
| **`tailwindcss` + `@tailwindcss/vite`** | `^4.3.5` | Framework CSS *utility-first* integrado directamente en Vite con tokens `@theme` para diseñar toda la interfaz responsiva sin CSS duplicado. | `vite.config.js`, `src/index.css`, `App.jsx`, `Navbar.jsx` y todas las vistas |
| **`sonner`** | `^2.0.8` | Notificaciones *toast* no bloqueantes para informar al usuario tras login, registro, cierre de sesión, creación/cancelación y errores de API. | `App.jsx`, `LoginView.jsx`, `CentersView.jsx`, `AppointmentsView.jsx` |
| **`dayjs`** | `^1.11.23` | Formateo y validación estricta de fechas (`DD/MM/YYYY` y `DD/MM/YYYY HH:00:00`) adaptando los `<input type="date">` al contrato exacto de Flask. | `src/utils/dateUtils.js`, `LoginView.jsx`, `AppointmentsView.jsx` |
| **`zod`** | `^4.6.7` | Validación declarativa de esquemas (`loginSchema`, `registerSchema`, `centerSchema`, `appointmentSchema`) con `safeParse` antes de enviar peticiones `POST`. | `src/utils/validators.js`, `LoginView.jsx`, `CentersView.jsx`, `AppointmentsView.jsx` |
| **`sweetalert2`** | `^11.26.26` | Modales bloqueantes de confirmación explícita antes de acciones destructivas (cancelar citas). | `AppointmentsView.jsx` |
| **`lucide-react`** | `^1.80.0` | Iconografía vectorial ligera y uniforme para la barra de navegación, formularios, tarjetas y botones de acción. | `Navbar.jsx`, `LoginView.jsx`, `ProfileView.jsx`, `CentersView.jsx`, `AppointmentsView.jsx` |

---

## 7. Capturas de Funcionamiento

### Validación de Formularios con `zod` (Login / Registro)
![Validación de Login con Zod](docs/img/02-login-zod.png)

### Evidencia de Petición Autenticada con JWT en DevTools (`GET /profile`)
Se observa la respuesta `200 OK` a través de `nginx/1.31.10`, el encabezado CORS `Access-Control-Allow-Origin: http://localhost:5173` y la cabecera `Authorization: Bearer <token>` inyectada automáticamente por `apiClient.js`:

![Network DevTools con cabecera JWT](docs/img/03-network-jwt.png)

### Vista de Perfil (`GET /profile`)
![Vista de Perfil](docs/img/04-perfil.png)

### Gestión de Centros Médicos (`GET /centers` y `POST /centers`)
![Vista de Centros Médicos](docs/img/05-centros.png)

### Gestión de Citas (`GET /dates`, `GET /date/getByUser`, `POST /date/getByDay`, `POST /date/create`)
![Vista de Gestión de Citas](docs/img/06-citas.png)

### Confirmación de Cancelación con `sweetalert2` (`POST /date/delete`)
![Modal de confirmación de SweetAlert2](docs/img/07-sweetalert-cancelar.png)

---

## 8. Incidencias Resueltas Durante el Desarrollo

| # | Incidencia | Causa raíz | Solución aplicada |
| :-: | :--- | :--- | :--- |
| 1 | **Fallo inicial en Login y Registro al arrancar Vite** | No existía el archivo `.env` local (al estar en `.gitignore`), por lo que `import.meta.env.VITE_API_URL` era `undefined` y Axios enviaba las peticiones a `:5173` en lugar de `:5001`. | Se creó `.env` a partir de `.env.example` con `VITE_API_URL=http://localhost:5001` y se reinició el servidor de desarrollo de Vite. |
| 2 | **10 errores `preserve-caught-error` en `src/services/`** | ESLint 10 (`@eslint/js` recommended) exige preservar el error original cuando se lanza una nueva instancia `Error` dentro de un bloque `catch`. | Se actualizó cada bloque `catch` a `throw new Error(message, { cause: error });`, dejando `npm run lint` con 0 errores. |
| 3 | **Error `set-state-in-effect` en `CentersView.jsx`** | `eslint-plugin-react-hooks` v7 bloquea llamadas directas en `useEffect` a funciones externas que invocan `setState` síncronamente antes del `await`. | Se encapsuló la carga inicial dentro de `useEffect` con una bandera `cancelled` de limpieza al desmontar el componente. |
| 4 | **Parseo de fechas `"DD/MM/YYYY"` en `dayjs`** | Sin activar `customParseFormat`, `dayjs` interpreta cadenas por defecto en formato ISO/US y falla con `"DD/MM/YYYY"`. | Se importó el plugin y se registró con `dayjs.extend(customParseFormat)` en `src/utils/dateUtils.js`. |
| 5 | **Conflictos de estilos por defecto de Vite** | `src/index.css` incluía reglas del proyecto inicial (`h1` de `56px`, `#root` centrado) que rompían el diseño de la interfaz clínica. | Se sustituyó por una configuración limpia de **Tailwind CSS v4** (`@import "tailwindcss";` y tokens `@theme`) en `src/index.css`. |
