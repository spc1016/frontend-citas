import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Building2, MapPin, Phone, PlusCircle } from "lucide-react";
import { createCenter, getCenters } from "../services/centrosService";
import { centerSchema, validateForm } from "../utils/validators";

const INITIAL_FORM = {
  name: "",
  address: "",
  phone: "",
};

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
      await Swal.fire("Centro creado", res.msg || "El centro médico se creó correctamente", "success");
      setFormData(INITIAL_FORM);
      await loadCenters();
    } catch (err) {
      Swal.fire("Error al crear centro", err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="centers-layout">
      <div className="card">
        <h2>Nuevo centro médico</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="center-name">Nombre *</label>
            <input
              id="center-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej. Clínica Central"
            />
            {formErrors.name && <span className="error-text">{formErrors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="center-address">Dirección *</label>
            <input
              id="center-address"
              name="address"
              type="text"
              value={formData.address}
              onChange={handleChange}
              placeholder="Ej. Calle Mayor 12"
            />
            {formErrors.address && <span className="error-text">{formErrors.address}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="center-phone">Teléfono</label>
            <input
              id="center-phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Ej. 912345678"
            />
            {formErrors.phone && <span className="error-text">{formErrors.phone}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <PlusCircle size={18} />
            <span>{submitting ? "Guardando..." : "Crear centro"}</span>
          </button>
        </form>
      </div>

      <div className="card">
        <h1>Centros Médicos</h1>

        {loading && <p className="status-msg">Cargando centros...</p>}
        {!loading && error && <p className="error-text">{error}</p>}
        {!loading && !error && centers.length === 0 && (
          <p className="status-msg">No hay centros médicos registrados.</p>
        )}

        {!loading && !error && centers.length > 0 && (
          <ul className="item-list">
            {centers.map((center) => (
              <li key={center.name} className="item-card">
                <h3>
                  <Building2 size={18} /> {center.name}
                </h3>
                <p>
                  <MapPin size={15} /> {center.address}
                </p>
                {center.phone && (
                  <p>
                    <Phone size={15} /> {center.phone}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}