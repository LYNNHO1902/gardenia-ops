import axios from "axios";

// VITE_API_BASE_URL injecté au build. En local avec Nginx : "/api".
// En dev Vite pur (sans Docker) : "http://localhost:8000/api".
const baseURL = import.meta.env.VITE_API_BASE_URL || "/api";

export const api = axios.create({
  baseURL,
  withCredentials: true, // cookies httpOnly pour JWT
  headers: { "Content-Type": "application/json" },
});

// Mappe les erreurs FastAPI 422 (array d'objets) en string lisible
export function formatApiErrorDetail(detail) {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e)))
      .filter(Boolean)
      .join(" ");
  }
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}