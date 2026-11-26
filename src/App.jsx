import { useState } from "react";
import { isAuthenticated, logout } from "./services/authService";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginView from "./views/LoginView";
import "./styles/variables.css";
import "./styles/components.css";

function App() {
  const [isAuth, setIsAuth] = useState(() => isAuthenticated());

  const handleLogout = () => {
    logout();
    setIsAuth(false);
  };

  return (
    <main className="app-layout">
      <ProtectedRoute
        isAuth={isAuth}
        fallback={<LoginView onLoginSuccess={() => setIsAuth(true)} />}
      >
        <section className="card">
          <h1>Sesión iniciada correctamente</h1>
          <p>Aquí irán Navbar, Citas, Centros y Perfil.</p>
          <button type="button" className="btn" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </section>
      </ProtectedRoute>
    </main>
  );
}

export default App;