import { useState } from "react";
import { toast } from "sonner";
import { LogIn, UserPlus, Stethoscope } from "lucide-react";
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

const getInputClasses = (hasError) =>
  `w-full px-3 py-2 rounded-lg border text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-300 focus:border-clinical focus:ring-teal-100"
  }`;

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
        toast.success("Registro completado", {
          description: res.msg || "Usuario creado correctamente. Ya puedes iniciar sesión.",
        });
        setIsRegisterMode(false);
        setFormData({ ...INITIAL_FORM, username: formData.username });
      } catch (err) {
        toast.error("Error en el registro", { description: err.message });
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
      toast.success("¡Bienvenido!", {
        description: "Sesión iniciada correctamente.",
      });
      onLoginSuccess();
    } catch (err) {
      toast.error("Error de acceso", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center px-4 py-10 bg-slate-50">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-7 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-clinical text-white shadow-xs">
            <Stethoscope size={22} />
          </span>
          <div>
            <p className="text-sm font-semibold text-clinical">Clínica Citas</p>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              {isRegisterMode ? "Crear cuenta" : "Iniciar sesión"}
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="username" className="block text-sm font-medium text-slate-700">
              Usuario *
            </label>
            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder="Tu nombre de usuario"
              className={getInputClasses(Boolean(errors.username))}
            />
            {errors.username && <p className="text-xs text-red-600">{errors.username}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Contraseña *
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••"
              className={getInputClasses(Boolean(errors.password))}
            />
            {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
          </div>

          {isRegisterMode && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                    Nombre
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    className={getInputClasses(false)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="lastname" className="block text-sm font-medium text-slate-700">
                    Apellidos
                  </label>
                  <input
                    id="lastname"
                    name="lastname"
                    type="text"
                    value={formData.lastname}
                    onChange={handleChange}
                    className={getInputClasses(false)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="nombre@correo.com"
                  className={getInputClasses(Boolean(errors.email))}
                />
                {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
                    Teléfono
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="600123456"
                    className={getInputClasses(Boolean(errors.phone))}
                  />
                  {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="date" className="block text-sm font-medium text-slate-700">
                    Nacimiento
                  </label>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleChange}
                    className={getInputClasses(Boolean(errors.date))}
                  />
                  {errors.date && <p className="text-xs text-red-600">{errors.date}</p>}
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-clinical hover:bg-clinical-hover disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            disabled={loading}
          >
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

        <div className="mt-5 pt-4 border-t border-slate-100 text-center">
          <button
            type="button"
            className="text-sm font-medium text-clinical hover:text-clinical-hover transition-colors disabled:opacity-60 cursor-pointer"
            onClick={toggleMode}
            disabled={loading}
          >
            {isRegisterMode
              ? "¿Ya tienes cuenta? Inicia sesión"
              : "¿No tienes cuenta? Regístrate"}
          </button>
        </div>
      </div>
    </section>
  );
}