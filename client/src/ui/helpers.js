export const API = "http://localhost:3000/api";

export function safeParse(key, fallback = {}) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

export function digits(value) {
  return String(value || "").replace(/\D/g, "");
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function statusClass(status) {
  return String(status || "pending").toLowerCase().replace(/\s+/g, "-");
}

export function serverError(data, fallback = "Something went wrong.") {
  if (Array.isArray(data?.errors)) {
    return data.errors.map((item) => item.msg || item).join(" ");
  }
  if (typeof data?.errors === "string") return data.errors;
  return data?.message || fallback;
}
