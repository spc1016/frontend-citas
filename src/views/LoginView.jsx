import { useState } from "react";
import Swal from "sweetalert2";
import { LogIn, UserPlus } from "lucide-react";
import { login, register } from "../services/authService";
import { formatToApiDate } from "../utils/dateUtils";
import { loginSchema, registerSchema, validateForm } from "../utils/validators";

const INITIAL_FORM = {
  username: "",
  password: "",
  name: "",
  lastname: "",
  email: "",
  phone: "",
  date: "",
};

export default function LoginView({ onLoginSuccess }) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Limpia el error del campo mientras el usuario escribe
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const toggleMode = () => {
    setIsRegisterMode((prev) => !prev);
    setErrors({});
    setFormData(INITIAL_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (isRegisterMode) {
      // 1. Preparamos el payload con la fecha en DD/MM/YYYY si se rellenó
      const payload = {
        ...formData,
        date: formData.date ? formatToApiDate(formData.date) : "",
      };

      // 2. Validamos con Zod antes de llamar al backend
      const validation = validateForm(registerSchema, payload);
      if (!validation.success) {
        setErrors(validation.errors);
        return;
      }

      try {
        setLoading(true);
        const res = await register(validation.data);
        await Swal.fire("Registro completado", res.msg || "Usuario creado correctamente", "success");
        setIsRegisterMode(false);
        setFormData({ ...INITIAL_FORM, username: formData.username });
      } catch (err) {
        Swal.fire("Error en el registro", err.message, "error");
      } finally {
        setLoading(false);
      }
      return;
    }

    // Flujo de Login
    const validation = validateForm(loginSchema, {
      username: formData.username,
      password: formData.password,
    });

    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    try {
      setLoading(true);
      await login(validation.data);
      await Swal.fire("¡Bienvenido!", "Sesión iniciada correctamente", "success");
      onLoginSuccess();
    } catch (err) {
      Swal.fire("Error de acceso", err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-container">
      <div className="card auth-card">
        <h1>{isRegisterMode ? "Crear cuenta" : "Iniciar sesión"}</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="username">Usuario *</label>
            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder="Tu nombre de usuario"
            />
            {errors.username && <span className="error-text">{errors.username}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña *</label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••"
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          {isRegisterMode && (
            <>
              <div className="form-group">
                <label htmlFor="name">Nombre</label>
                <input id="name" name="name" type="text" value={formData.name} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label htmlFor="lastname">Apellidos</label>
                <input id="lastname" name="lastname" type="text" value={formData.lastname} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="phone">Teléfono</label>
                <input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} />
                {errors.phone && <span className="error-text">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="date">Fecha de nacimiento</label>
                <input id="date" name="date" type="date" value={formData.date} onChange={handleChange} />
                {errors.date && <span className="error-text">{errors.date}</span>}
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {isRegisterMode ? <UserPlus size={18} /> : <LogIn size={18} />}
            <span>
              {loading
                ? "Procesando..."
                : isRegisterMode
                ? "Registrarse"
                : "Entrar"}
            </span>
          </button>
        </form>

        <button type="button" className="btn-link" onClick={toggleMode} disabled={loading}>
          {isRegisterMode
            ? "¿Ya tienes cuenta? Inicia sesión"
            : "¿No tienes cuenta? Regístrate"}
        </button>
      </div>
    </section>
  );
}