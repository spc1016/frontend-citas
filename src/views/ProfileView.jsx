import { useEffect, useState } from "react";
import { User, Mail, Phone, Calendar } from "lucide-react";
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
    return <p className="status-msg">Cargando perfil...</p>;
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (!profile) {
    return <p className="status-msg">No hay datos de perfil disponibles.</p>;
  }

  return (
    <section className="card profile-card">
      <h1>Mi Perfil</h1>

      <div className="profile-grid">
        <p>
          <User size={16} /> <strong>Usuario:</strong> {profile.username}
        </p>
        <p>
          <strong>Nombre completo:</strong>{" "}
          {[profile.name, profile.lastname].filter(Boolean).join(" ") || "No especificado"}
        </p>
        <p>
          <Mail size={16} /> <strong>Email:</strong> {profile.email || "No especificado"}
        </p>
        <p>
          <Phone size={16} /> <strong>Teléfono:</strong> {profile.phone || "No especificado"}
        </p>
        <p>
          <Calendar size={16} /> <strong>Fecha de nacimiento:</strong> {profile.date || "No especificada"}
        </p>
      </div>
    </section>
  );
}