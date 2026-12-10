import { Calendar, Building2, User, LogOut, Stethoscope } from "lucide-react";

const NAV_ITEMS = [
  { id: "appointments", label: "Citas", icon: Calendar },
  { id: "centers", label: "Centros", icon: Building2 },
  { id: "profile", label: "Mi Perfil", icon: User },
];

export default function Navbar({ activeView, onNavigate, onLogout }) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-clinical text-white shadow-xs">
            <Stethoscope size={20} />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            Clínica Citas
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-clinical-soft text-clinical ring-1 ring-teal-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-red-600 bg-white border border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
          onClick={onLogout}
        >
          <LogOut size={17} />
          <span>Salir</span>
        </button>
      </div>
    </header>
  );
}