import { movies } from "./data.js";

const routes = new Set([
  "home", "movies", "schedule", "seats", "checkout", "ticket", "tickets", "about",
  ...movies.map((movie) => "film/" + movie.id),
]);
export const ticketKey = "dc_demo_tickets";
export const historyLimit = 20;

export function parseRoute(hash) {
  try {
    const route = decodeURIComponent(hash.replace(/^#\/?/, ""));
    return routes.has(route) ? route : "home";
  } catch {
    return "home";
  }
}

function cleanTicket(value) {
  if (!value || typeof value !== "object") return null;
  const { id, movieId, date, time, hall, format, seats, total, created } = value;
  if (
    typeof id !== "string" || !/^DC-[A-Z0-9]{7}$/.test(id) ||
    !movies.some((movie) => movie.id === movieId) ||
    typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    typeof hall !== "string" || !hall.trim() || hall.length > 80 ||
    typeof format !== "string" || !format.trim() || format.length > 80 ||
    !Array.isArray(seats) || !seats.length || seats.length > 6 ||
    new Set(seats).size !== seats.length ||
    !seats.every((seat) => typeof seat === "string" && /^[A-I]([1-9]|1[0-2])$/.test(seat)) ||
    !Number.isSafeInteger(total) || total < 0 ||
    typeof created !== "string" || created.length > 40 || !Number.isFinite(Date.parse(created))
  ) return null;
  // Do not copy contact details or unknown fields from older records.
  return { id, movieId, date, time, hall, format, seats, total, created };
}

export function parseHistory(raw) {
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(saved)) return [];
  const seen = new Set();
  const result = [];
  for (const entry of saved) {
    const ticket = cleanTicket(entry);
    if (!ticket || seen.has(ticket.id)) continue;
    seen.add(ticket.id);
    result.push(ticket);
    if (result.length === historyLimit) break;
  }
  return result;
}
