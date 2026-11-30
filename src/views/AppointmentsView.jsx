import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Calendar, Clock, Building2, User, PlusCircle, Trash2, Search } from "lucide-react";
import {
  createAppointment,
  deleteAppointment,
  getAllAppointments,
  getAppointmentsByDay,
  getMyAppointments,
} from "../services/citasService";
import { getCenters } from "../services/centrosService";
import {
  formatToApiDate,
  formatToApiDateTime,
  getTodayInputDate,
  isPastHourForDay,
} from "../utils/dateUtils";
import { appointmentSchema, validateForm } from "../utils/validators";

const AVAILABLE_HOURS = [
  "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20",
];

const getFirstValidHourForDay = (day) =>
  AVAILABLE_HOURS.find((h) => !isPastHourForDay(day, h)) ?? "";

const getInitialForm = () => {
  const today = getTodayInputDate();
  return {
    center: "",
    day: today,
    hour: getFirstValidHourForDay(today),
  };
};

export default function AppointmentsView() {
  const [appointments, setAppointments] = useState([]);
  const [centers, setCenters] = useState([]);
  const [filterMode, setFilterMode] = useState("mine"); // "mine" | "all" | "day"
  const [filterDay, setFilterDay] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState(getInitialForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Carga inicial: mis citas + lista de centros para el <select>
  useEffect(() => {
    let cancelled = false;

    const loadInitialData = async () => {
      try {
        const [myDates, centersData] = await Promise.all([
          getMyAppointments(),
          getCenters(),
        ]);

        if (!cancelled) {
          setAppointments(Array.isArray(myDates) ? myDates : []);
          setCenters(Array.isArray(centersData) ? centersData : []);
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

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  const fetchByMode = async (mode, dayInput = filterDay) => {
    try {
      setLoading(true);
      setError("");
      let data = [];

      if (mode === "mine") {
        data = await getMyAppointments();
      } else if (mode === "all") {
        data = await getAllAppointments();
      } else if (mode === "day") {
        const formattedDay = formatToApiDate(dayInput);
        if (!formattedDay) {
          setError("Selecciona un día válido para filtrar.");
          setAppointments([]);
          return;
        }
        data = await getAppointmentsByDay(formattedDay);
      }

      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleModeChange = (mode) => {
    setFilterMode(mode);
    if (mode !== "day") {
      fetchByMode(mode);
    }
  };

  const handleFilterByDay = (e) => {
    e.preventDefault();
    setFilterMode("day");
    fetchByMode("day", filterDay);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name !== "day") {
        return { ...prev, [name]: value };
      }
      const nextHour =
        prev.hour && !isPastHourForDay(value, prev.hour)
          ? prev.hour
          : getFirstValidHourForDay(value);
      return { ...prev, day: value, hour: nextHour };
    });
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if ((name === "day" || name === "hour") && formErrors.date) {
      setFormErrors((prev) => ({ ...prev, date: "" }));
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormErrors({});

    const payload = {
      center: formData.center,
      date: formatToApiDateTime(formData.day, formData.hour),
    };

    const validation = validateForm(appointmentSchema, payload);
    if (!validation.success) {
      setFormErrors(validation.errors);
      return;
    }

    try {
      setSubmitting(true);
      const res = await createAppointment(validation.data);
      await Swal.fire("Cita creada", res.msg || "Cita reservada correctamente", "success");
      setFormData(getInitialForm());
      await fetchByMode(filterMode);
    } catch (err) {
      Swal.fire("Error al crear cita", err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (appointment) => {
    const result = await Swal.fire({
      title: "¿Cancelar esta cita?",
      text: `Centro: ${appointment.center} — Fecha: ${appointment.date}`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar cita",
      cancelButtonText: "No, mantener",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await deleteAppointment({
        center: appointment.center,
        date: appointment.date,
      });
      await Swal.fire("Cita cancelada", res.msg || "La cita ha sido cancelada", "success");
      await fetchByMode(filterMode);
    } catch (err) {
      Swal.fire("No se pudo cancelar", err.message, "error");
    }
  };

  return (
    <section className="appointments-layout">
      <div className="card">
        <h2>Reservar nueva cita</h2>
        <form onSubmit={handleCreate} noValidate>
          <div className="form-group">
            <label htmlFor="appt-center">Centro médico *</label>
            <select
              id="appt-center"
              name="center"
              value={formData.center}
              onChange={handleFormChange}
            >
              <option value="">Selecciona un centro...</option>
              {centers.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            {formErrors.center && <span className="error-text">{formErrors.center}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="appt-day">Fecha *</label>
            <input
              id="appt-day"
              name="day"
              type="date"
              min={getTodayInputDate()}
              value={formData.day}
              onChange={handleFormChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="appt-hour">Hora (en punto) *</label>
            <select
              id="appt-hour"
              name="hour"
              value={formData.hour}
              onChange={handleFormChange}
            >
              {!formData.hour && (
                <option value="">Sin horas disponibles hoy</option>
              )}
              {AVAILABLE_HOURS.map((h) => (
                <option key={h} value={h} disabled={isPastHourForDay(formData.day, h)}>
                  {h}:00
                </option>
              ))}
            </select>
            {formErrors.date && <span className="error-text">{formErrors.date}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <PlusCircle size={18} />
            <span>{submitting ? "Reservando..." : "Reservar cita"}</span>
          </button>
        </form>
      </div>

      <div className="card">
        <h1>Gestión de Citas</h1>

        <div className="filter-bar">
          <button
            type="button"
            className={`nav-btn ${filterMode === "mine" ? "active" : ""}`}
            onClick={() => handleModeChange("mine")}
          >
            Mis citas
          </button>
          <button
            type="button"
            className={`nav-btn ${filterMode === "all" ? "active" : ""}`}
            onClick={() => handleModeChange("all")}
          >
            Todas las citas
          </button>

          <form className="day-filter-form" onSubmit={handleFilterByDay}>
            <input
              type="date"
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value)}
            />
            <button type="submit" className="btn">
              <Search size={16} />
              <span>Filtrar por día</span>
            </button>
          </form>
        </div>

        {loading && <p className="status-msg">Cargando citas...</p>}
        {!loading && error && <p className="error-text">{error}</p>}
        {!loading && !error && appointments.length === 0 && (
          <p className="status-msg">No hay citas para mostrar.</p>
        )}

        {!loading && !error && appointments.length > 0 && (
          <ul className="item-list">
            {appointments.map((appt, index) => (
              <li key={`${appt.center}-${appt.date}-${index}`} className="item-card">
                <div className="item-info">
                  <h3>
                    <Building2 size={18} /> {appt.center}
                  </h3>
                  <p>
                    <Calendar size={15} /> {appt.date}
                  </p>
                  <p>
                    <User size={15} /> Paciente: {appt.username}
                  </p>
                  {appt.created_at && (
                    <p>
                      <Clock size={15} /> Creada: {appt.created_at}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleCancel(appt)}
                >
                  <Trash2 size={16} />
                  <span>Cancelar</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}