import type { TourDate } from "./data";

/** What the ticket button of a date says (and whether it links anywhere). */
export function ticketState(d: Pick<TourDate, "tickets" | "status" | "past">): "tickets" | "soon" | "soldOut" | "cancelled" | "finished" {
  if (d.status === "cancelled") return "cancelled";
  if (d.past) return "finished";
  if (d.status === "sold_out") return "soldOut";
  return d.tickets ? "tickets" : "soon";
}

/** Keep the map chronological, but list upcoming dates first and recent history next. */
export function tourList(dates: TourDate[]) {
  return [...dates.filter((d) => !d.past), ...dates.filter((d) => d.past).reverse()];
}
