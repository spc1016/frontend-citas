import {z} from "zod";
import { isPastApiDateTime } from "./dateUtils";

const API_DATE_REGEX = /^\d{2}\/\d{2}\/\d{4}$/;
const API_DATETIME_REGEX = /^\d{2}\/\d{2}\/\d{4} \d{2}:00:00$/;

export const loginSchema = z.object({
  username: z.string().trim().min(3, "El usuario debe de tener al menos 3 caracteres"),
  password: z.string().trim().min(4,"La contraseña debe tener al menos 4 caracteres"),
})

export const registerSchema = z.object({
  username: z.string().trim().min(3, "El usuario debe tener al menos 3 caracteres"),
  password: z.string().min(4, "La contraseña debe tener al menos 4 caracteres"),
  name: z.string().trim().optional().or(z.literal("")),
  lastname: z.string().trim().optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("El formato del email no es válido")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^\d{9,15}$/, "El teléfono debe tener entre 9 y 15 dígitos")
    .optional()
    .or(z.literal("")),
  date: z
    .string()
    .regex(API_DATE_REGEX, "La fecha debe tener formato DD/MM/YYYY")
    .optional()
    .or(z.literal("")),
})

export const centerSchema = z.object({
  name: z.string().trim().min(2, "El nombre del centro es obligatorio"),
  address: z.string().trim().min(4, "La dirección es obligatoria"),
  phone: z
    .string()
    .trim()
    .regex(/^\d{9,15}$/, "El teléfono debe tener entre 9 y 15 dígitos")
    .optional()
    .or(z.literal("")),
});

export const appointmentSchema = z.object({
  center: z.string().trim().min(1, "Debes seleccionar un centro médico"),
  date: z
    .string()
    .regex(
      API_DATETIME_REGEX,
      "Debes indicar una fecha y hora válidas (DD/MM/YYYY HH:00:00)"
    )
    .refine(
      (val) => !isPastApiDateTime(val),
      "No puedes reservar una cita en una fecha y hora anterior a la actual"
    ),
});

export function validateForm(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { success: false, errors };
}
