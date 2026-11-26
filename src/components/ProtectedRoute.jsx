/**
 * Protege las vistas privadas comprobando si existe sesión activa.
 */
export default function ProtectedRoute({ isAuth, fallback, children }) {
  if (!isAuth) {
    return fallback;
  }

  return <>{children}</>;
}
