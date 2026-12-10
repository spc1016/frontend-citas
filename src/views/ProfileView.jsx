import { useEffect, useState } from "react";
import { User, Mail, Phone, Calendar, Loader2 } from "lucide-react";
import { getProfile } from "../services/usuariosService";

export default function ProfileView() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getProfile();
        setProfile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-8 flex items-center justify-center gap-2.5 text-slate-500">
        <Loader2 size={18} className="animate-spin text-clinical" />
        <span className="text-sm">Cargando perfil...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
        No hay datos de perfil disponibles.
      </div>
    );
  }

  const fullName = [profile.name, profile.lastname].filter(Boolean).join(" ").trim();
  const initials = (fullName || profile.username || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const fields = [
    { label: "Usuario", value: profile.username, icon: User, mono: false },
    { label: "Email", value: profile.email || "No especificado", icon: Mail, mono: false },
    { label: "Teléfono", value: profile.phone || "No especificado", icon: Phone, mono: true },
    {
      label: "Fecha de nacimiento",
      value: profile.date || "No especificada",
      icon: Calendar,
      mono: true,
    },
  ];

  return (
    <section className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-6 py-6 bg-slate-50/70 border-b border-slate-200 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-clinical text-white flex items-center justify-center text-lg font-semibold tracking-wide shrink-0">
          {initials}
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            {fullName || "Mi Perfil"}
          </h1>
          <p className="text-sm text-slate-500">@{profile.username}</p>
        </div>
      </div>

      <dl className="divide-y divide-slate-100">
        {fields.map((field) => {
          const Icon = field.icon;
          return (
            <div
              key={field.label}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5"
            >
              <dt className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-500">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-600">
                  <Icon size={16} />
                </span>
                {field.label}
              </dt>
              <dd
                className={`text-sm font-medium text-slate-900 sm:text-right pl-10 sm:pl-0 ${
                  field.mono ? "tabular-nums" : ""
                }`}
              >
                {field.value}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}