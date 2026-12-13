import assert from "node:assert/strict";
import test from "node:test";
import { parseHistory, parseRoute } from "../src/tickets.js";

const ticket = {
  id: "DC-123ABCD", movieId: "jalyn", date: "2026-10-09", time: "12:00",
  hall: "Зал 4 (демо)", format: "Демонстрационный", seats: ["C6", "H6"],
  total: 730, created: "2026-10-09T10:00:00Z",
};
const restore = (entries) => parseHistory(JSON.stringify(entries));

test("Recover valid tickets without contact fields or duplicate IDs", () => {
  const items = [null, { ...ticket, seats: [{}] }, { ...ticket, email: "demo@example.com", phone: "123" }, ticket];
  assert.deepEqual(restore(items), [ticket]);
});
test("Skip broken or incompatible records independently", () => {
  for (const change of [
    { movieId: "missing" }, { time: "24:30" }, { hall: {} }, { seats: [] },
    { total: -10 }, { created: "?" }, { date: null }, { id: [] }, { seats: ["A1", "A1"] },
    { seats: ["A0"] }, { seats: ["J1"] }, { seats: ["I13"] },
    { seats: ["A1", "A2", "A3", "A4", "A5", "A6", "A7"] },
  ]) assert.deepEqual(restore([{ ...ticket, ...change }]), []);
  for (const value of [null, "{", "1", "{}"]) assert.deepEqual(parseHistory(value), []);
});
test("Keep the newest 20 entries in their original order", () => {
  const list = Array.from({ length: 30 }, (_, i) => ({ ...ticket, id: "DC-" + String(i).padStart(7, "0") }));
  assert.deepEqual(restore(list), list.slice(0, 20));
});
test("Malformed and stale routes return to the catalog", () => {
  assert.equal(parseRoute("#/film%2Fjalyn"), "film/jalyn");
  assert.equal(parseRoute("#tickets"), "tickets");
  for (const route of ["", "#/%", "#/unknown", "#/film/deleted"]) assert.equal(parseRoute(route), "home");
});
