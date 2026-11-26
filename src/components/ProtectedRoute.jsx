/**
 * Componente envoltorio para proteger vistas que requieren autenticación JWT.
 * TODO: Comprobar sesión activa y redirigir o mostrar LoginView si no hay token.
 */
export default function ProtectedRoute({ children }) {
  return <>{children}</>;
}
