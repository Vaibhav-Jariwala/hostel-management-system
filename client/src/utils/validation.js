export const digitsOnly = (value) => String(value || "").replace(/\D/g, "");

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());

export const isCmsId = (value) => /^\d{6,}$/.test(String(value || "").trim());

export const isContact = (value) => digitsOnly(value).length === 11;

export const isCnic = (value) => digitsOnly(value).length === 13;

export const isPassword = (value) => String(value || "").length >= 8;

export const required = (value) => String(value || "").trim().length > 0;

export const firstError = (errors) => Object.values(errors).find(Boolean);

export const apiErrorMessage = (data, fallback = "Something went wrong.") => {
  if (Array.isArray(data?.errors)) {
    return data.errors.map((item) => item.msg || item).join(" ");
  }
  if (typeof data?.errors === "string") return data.errors;
  if (data?.message) return data.message;
  return fallback;
};
