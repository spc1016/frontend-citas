import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

export function formatToApiDate(dateInput) {
  if(!dateInput) return "";

  const parsed = dayjs(dateInput);
  if(!parsed.isValid()) return"";

  return parsed.format("DD/MM/YYYY");
}

export function formatToApiDateTime(dateInput, hour) {
  if (!dateInput || hour === undefined || hour === null || hour === "") {
    return "";
  }

  const parsed = dayjs(dateInput);
  const numericHour = Number(hour);

  if (!parsed.isValid() || Number.isNaN(numericHour) || numericHour < 0 || numericHour > 23) {
    return "";
  }
  return parsed.hour(numericHour).minute(0).second(0).format("DD/MM/YYYY HH:00:00");
}

export function formatDateForInput(apiDate) {
  if (!apiDate) return "";
  const parsed = dayjs(apiDate, "DD/MM/YYYY", true);
  if (!parsed.isValid()) return "";
  return parsed.format("YYYY-MM-DD");
}

export function getTodayInputDate() {
  return dayjs().format("YYYY-MM-DD");
}

export function isPastApiDateTime(apiDateTime) {
  if (!apiDateTime) return false;
  const parsed = dayjs(apiDateTime, "DD/MM/YYYY HH:00:00", true);
  if (!parsed.isValid()) return false;
  return parsed.isBefore(dayjs());
}

export function isPastHourForDay(dayInput, hour) {
  if (!dayInput || hour === undefined || hour === null || hour === "") {
    return false;
  }
  const numericHour = Number(hour);
  if (Number.isNaN(numericHour)) return false;

  const parsed = dayjs(dayInput, "YYYY-MM-DD", true);
  if (!parsed.isValid()) return false;

  return parsed.hour(numericHour).minute(0).second(0).isBefore(dayjs());
}