import { Calendar, Building2, User, LogOut } from "lucide-react";

const NAV_ITEMS = [
  { id: "appointments", label: "Citas", icon: Calendar },
  { id: "centers", label: "Centros", icon: Building2 },
  { id: "profile", label: "Mi Perfil", icon: User },
];

export default function Navbar({ activeView, onNavigate, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-brand">Clínica Citas</div>

      <nav className="navbar-links">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${isActive ? "active" : ""}`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <button type="button" className="btn btn-danger" onClick={onLogout}>
        <LogOut size={18} />
        <span>Salir</span>
      </button>
    </header>
  );
}