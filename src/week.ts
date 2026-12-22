import type { CalendarEvent } from "./types";

export function hasClash(a: CalendarEvent, b: CalendarEvent): boolean {
    if (a.end === null) return false;
    return b.start < a.end;
}