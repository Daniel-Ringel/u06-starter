import type { CalendarEvent } from "./types";

type TimeSlot = Pick<CalendarEvent, "start" | "end">;

export function hasClash(a: TimeSlot, b: TimeSlot): boolean {
    if (a.end === null) return false;
    return b.start < a.end;
}

