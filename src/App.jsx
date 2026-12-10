import { useState } from "react";
import { Toaster, toast } from "sonner";
import { isAuthenticated, logout } from "./services/authService";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import LoginView from "./views/LoginView";
import ProfileView from "./views/ProfileView";
import CentersView from "./views/CentersView";
import AppointmentsView from "./views/AppointmentsView";

function App() {
  const [isAuth, setIsAuth] = useState(() => isAuthenticated());
  const [activeView, setActiveView] = useState("profile");

  const handleLogout = () => {
    logout();
    setIsAuth(false);
    toast.info("Sesión cerrada correctamente");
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
    <main className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Toaster position="top-right" richColors closeButton />
      <ProtectedRoute
        isAuth={isAuth}
        fallback={<LoginView onLoginSuccess={() => setIsAuth(true)} />}
      >
        <Navbar
          activeView={activeView}
          onNavigate={setActiveView}
          onLogout={handleLogout}
        />
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1">
          {renderView()}
        </div>
      </ProtectedRoute>
    </main>
  );
}

export default App;