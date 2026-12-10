import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Building2, MapPin, Phone, PlusCircle, Loader2 } from "lucide-react";
import { createCenter, getCenters } from "../services/centrosService";
import { centerSchema, validateForm } from "../utils/validators";

const INITIAL_FORM = {
  name: "",
  address: "",
  phone: "",
};

const getInputClasses = (hasError) =>
  `w-full px-3 py-2 rounded-lg border text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-300 focus:border-clinical focus:ring-teal-100"
  }`;

export default function CentersView() {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadCenters = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getCenters();
      setCenters(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchInitialCenters = async () => {
      try {
        const data = await getCenters();
        if (!cancelled) {
          setCenters(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchInitialCenters();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});

    const validation = validateForm(centerSchema, formData);
    if (!validation.success) {
      setFormErrors(validation.errors);
      return;
    }

    try {
      setSubmitting(true);
      const res = await createCenter(validation.data);
      toast.success("Centro creado", {
        description: res.msg || "El centro médico se creó correctamente.",
      });
      setFormData(INITIAL_FORM);
      await loadCenters();
    } catch (err) {
      toast.error("Error al crear centro", { description: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 mb-1">
          Nuevo centro médico
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          Añade una clínica disponible para reservar citas.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="center-name" className="block text-sm font-medium text-slate-700">
              Nombre *
            </label>
            <input
              id="center-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej. Clínica Central"
              className={getInputClasses(Boolean(formErrors.name))}
            />
            {formErrors.name && <p className="text-xs text-red-600">{formErrors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="center-address" className="block text-sm font-medium text-slate-700">
              Dirección *
            </label>
            <input
              id="center-address"
              name="address"
              type="text"
              value={formData.address}
              onChange={handleChange}
              placeholder="Ej. Calle Mayor 12"
              className={getInputClasses(Boolean(formErrors.address))}
            />
            {formErrors.address && <p className="text-xs text-red-600">{formErrors.address}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="center-phone" className="block text-sm font-medium text-slate-700">
              Teléfono
            </label>
            <input
              id="center-phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Ej. 912345678"
              className={getInputClasses(Boolean(formErrors.phone))}
            />
            {formErrors.phone && <p className="text-xs text-red-600">{formErrors.phone}</p>}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-clinical hover:bg-clinical-hover disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            disabled={submitting}
          >
            <PlusCircle size={18} />
            <span>{submitting ? "Guardando..." : "Crear centro"}</span>
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Centros médicos
          </h1>
          {!loading && !error && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 tabular-nums">
              {centers.length} {centers.length === 1 ? "centro" : "centros"}
            </span>
          )}
        </div>

        {loading && (
          <div className="py-10 flex items-center justify-center gap-2.5 text-slate-500">
            <Loader2 size={18} className="animate-spin text-clinical" />
            <span className="text-sm">Cargando centros...</span>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && centers.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 py-10 px-4 text-center text-sm text-slate-500">
            No hay centros médicos registrados. Crea el primero desde el formulario.
          </div>
        )}

        {!loading && !error && centers.length > 0 && (
          <ul className="space-y-3">
            {centers.map((center) => (
              <li
                key={center.name}
                className="border border-slate-200 rounded-xl p-4 flex items-start gap-3.5 hover:border-slate-300 transition-colors"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-clinical-soft text-clinical shrink-0">
                  <Building2 size={19} />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-base font-semibold text-slate-900 truncate">
                    {center.name}
                  </h3>
                  <p className="flex items-center gap-1.5 text-sm text-slate-600">
                    <MapPin size={15} className="text-slate-400 shrink-0" />
                    <span>{center.address}</span>
                  </p>
                  {center.phone && (
                    <p className="flex items-center gap-1.5 text-sm text-slate-600 tabular-nums">
                      <Phone size={15} className="text-slate-400 shrink-0" />
                      <span>{center.phone}</span>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}