import { useState } from "react";
import { isAuthenticated, logout } from "./services/authService";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import LoginView from "./views/LoginView";
import ProfileView from "./views/ProfileView";
import CentersView from "./views/CentersView";
import AppointmentsView from "./views/AppointmentsView";
import "./styles/variables.css";
import "./styles/components.css";

function App() {
  const [isAuth, setIsAuth] = useState(() => isAuthenticated());
  const [activeView, setActiveView] = useState("profile");

  const handleLogout = () => {
    logout();
    setIsAuth(false);
  };

  const renderView = () => {
    switch (activeView) {
      case "centers":
        return <CentersView />;
      case "profile":
        return <ProfileView />;
      case "appointments":
      default:
        return <AppointmentsView />;
    }
  };

  return (
    <main className="app-layout">
      <ProtectedRoute
        isAuth={isAuth}
        fallback={<LoginView onLoginSuccess={() => setIsAuth(true)} />}
      >
        <Navbar
          activeView={activeView}
          onNavigate={setActiveView}
          onLogout={handleLogout}
        />
        <div className="view-container">{renderView()}</div>
      </ProtectedRoute>
    </main>
  );
}

export default App;