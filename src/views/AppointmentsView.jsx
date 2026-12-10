import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { toast } from "sonner";
import {
  Calendar,
  Clock,
  Building2,
  User,
  PlusCircle,
  Trash2,
  Search,
  Loader2,
} from "lucide-react";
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

const getInputClasses = (hasError) =>
  `w-full px-3 py-2 rounded-lg border text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 transition-colors ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-300 focus:border-clinical focus:ring-teal-100"
  }`;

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
          toast.warning("Selecciona un día válido para filtrar.");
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
      toast.success("Cita reservada", {
        description: res.msg || "Cita reservada correctamente.",
      });
      setFormData(getInitialForm());
      await fetchByMode(filterMode);
    } catch (err) {
      toast.error("Error al crear cita", { description: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (appointment) => {
    // Acción destructiva: confirmación bloqueante con SweetAlert2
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
      toast.success("Cita cancelada", {
        description: res.msg || "La cita ha sido cancelada.",
      });
      await fetchByMode(filterMode);
    } catch (err) {
      toast.error("No se pudo cancelar", { description: err.message });
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 mb-1">
          Reservar nueva cita
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          Elige centro, día y hora en punto disponible.
        </p>

        <form onSubmit={handleCreate} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="appt-center" className="block text-sm font-medium text-slate-700">
              Centro médico *
            </label>
            <select
              id="appt-center"
              name="center"
              value={formData.center}
              onChange={handleFormChange}
              className={getInputClasses(Boolean(formErrors.center))}
            >
              <option value="">Selecciona un centro...</option>
              {centers.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            {formErrors.center && <p className="text-xs text-red-600">{formErrors.center}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="appt-day" className="block text-sm font-medium text-slate-700">
              Fecha *
            </label>
            <input
              id="appt-day"
              name="day"
              type="date"
              min={getTodayInputDate()}
              value={formData.day}
              onChange={handleFormChange}
              className={getInputClasses(Boolean(formErrors.date))}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="appt-hour" className="block text-sm font-medium text-slate-700">
              Hora (en punto) *
            </label>
            <select
              id="appt-hour"
              name="hour"
              value={formData.hour}
              onChange={handleFormChange}
              className={getInputClasses(Boolean(formErrors.date))}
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
            {formErrors.date && <p className="text-xs text-red-600">{formErrors.date}</p>}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-clinical hover:bg-clinical-hover disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
            disabled={submitting}
          >
            <PlusCircle size={18} />
            <span>{submitting ? "Reservando..." : "Reservar cita"}</span>
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Gestión de citas
          </h1>
          {!loading && !error && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 tabular-nums">
              {appointments.length} {appointments.length === 1 ? "cita" : "citas"}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pb-4 mb-5 border-b border-slate-100">
          <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 gap-1">
            <button
              type="button"
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                filterMode === "mine"
                  ? "bg-white text-clinical shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              onClick={() => handleModeChange("mine")}
            >
              Mis citas
            </button>
            <button
              type="button"
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                filterMode === "all"
                  ? "bg-white text-clinical shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              onClick={() => handleModeChange("all")}
            >
              Todas las citas
            </button>
          </div>

          <form
            className="flex flex-wrap items-center gap-2 sm:ml-auto"
            onSubmit={handleFilterByDay}
          >
            <input
              type="date"
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:border-clinical focus:ring-2 focus:ring-teal-100"
            />
            <button
              type="submit"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                filterMode === "day"
                  ? "bg-clinical text-white border-clinical"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              <Search size={15} />
              <span>Filtrar por día</span>
            </button>
          </form>
        </div>

        {loading && (
          <div className="py-10 flex items-center justify-center gap-2.5 text-slate-500">
            <Loader2 size={18} className="animate-spin text-clinical" />
            <span className="text-sm">Cargando citas...</span>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && appointments.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 py-10 px-4 text-center text-sm text-slate-500">
            No hay citas para mostrar con el filtro actual.
          </div>
        )}

        {!loading && !error && appointments.length > 0 && (
          <ul className="space-y-3">
            {appointments.map((appt, index) => (
              <li
                key={`${appt.center}-${appt.date}-${index}`}
                className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-clinical-soft text-clinical ring-1 ring-teal-200/80 tabular-nums">
                      <Calendar size={13} />
                      {appt.date}
                    </span>
                  </div>

                  <h3 className="flex items-center gap-1.5 text-base font-semibold text-slate-900">
                    <Building2 size={17} className="text-slate-400 shrink-0" />
                    <span className="truncate">{appt.center}</span>
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <User size={14} className="text-slate-400" />
                      Paciente: <strong className="font-medium text-slate-700">{appt.username}</strong>
                    </span>
                    {appt.created_at && (
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock size={14} className="text-slate-400" />
                        Creada: {appt.created_at}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-red-600 bg-white border border-red-200 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                  onClick={() => handleCancel(appt)}
                >
                  <Trash2 size={15} />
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