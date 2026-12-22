// Gränsen. Här går datan utifrån över till appens egna typer.
//
// In kommer unknown: svaret från fetch, och det som låg i localStorage.
// Ut kommer typerna från types.ts, eller ett besked om att datan inte gick att använda.
//
// Gränsen gör två saker:
//
//   1. Kontrollerar. Är det ett objekt? Finns fälten? Har de rätt typ?
//      Det är här dina type guards bor.
//
//   2. Översätter. Datan utifrån byggs om till appens språk.
//      Ta bara med det appen använder, och ge det appens egna namn.
//
// Ingen annan fil läser rådata. Allt innanför gränsen litar på typerna,
// och behöver därför inte kontrollera något en gång till.

import type { CalendarEvent, PriceStatus, ParsedList } from "./types";

// ---------- Exemplet ----------
//
// Exemplet känner bara igen evenemang, och tar bara med id och titel.
// Prova ?source=trasig och ?source=sl och se vad gränsen säger.
//
// Två beslut är redan tagna här. Är de rätt för din app?
//   - Saknas hela listan kastas ett fel, och appen visar felläget.
//   - Är en enda rad trasig hoppas den över, och resten visas.

export function parseList(data: unknown): ParsedList {
  if (typeof data !== "object" || data === null) {
    throw new Error("datan är inte ett objekt");
  }
  if (!("events" in data) || !Array.isArray(data.events)) {
    throw new Error("datan innehåller ingen lista med evenemang");
  }

  // Array.isArray säger bara att det är en lista, inte vad som ligger i den.
  const rawItems: unknown[] = data.events;

  const items: CalendarEvent[] = [];
  let skipped = 0;

  for (const raw of rawItems) {
    const item = parseItem(raw);
    if (item === null) {
      skipped += 1;
    } else {
      items.push(item);
    }
  }

  return { items, skipped };
}

// Kontrollerar en rad och översätter den. Lämnar tillbaka null om raden inte går att använda.
function parseItem(raw: unknown): CalendarEvent | null {
  if (typeof raw !== "object" || raw === null) return null;
  if (!("id" in raw) || typeof raw.id !== "number") return null;
  if (!("title" in raw) || typeof raw.title !== "string") return null;
  if (!("category" in raw) || typeof raw.category !== "string") return null;
  if (!("start" in raw) || typeof raw.start !== "string") return null;
  if (Number.isNaN(new Date(raw.start).getTime())) return null;
  if (!("end" in raw) || (typeof raw.end !== "string" && raw.end !== null)) return null;
  if (!("place" in raw) || typeof raw.place !== "string") return null;
  if (!("price" in raw) || typeof raw.price !== "number") return null;
  if (!("soldOut" in raw) || typeof raw.soldOut !== "boolean") return null;

  // Bara det appen använder följer med in. Resten av datan stannar utanför.
  return { id: raw.id, title: raw.title, category: raw.category, start: raw.start, end: raw.end, place: raw.place, price: toPriceStatus(raw.price, raw.soldOut) };
}

function toPriceStatus(price: number, soldOut: boolean): PriceStatus {
  if (soldOut) return { kind: "soldOut" };
  if (price === 0) return { kind: "free" };
  return { kind: "paid", amount: price };
}

export function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === "number"); 
}

export function isString(value: unknown): value is string {
  return typeof value === "string";
}

export function readStored<T>(key: string, guard: (value: unknown) => value is T, fallback: T): T {
  const text = localStorage.getItem(key);
  if (text === null) return fallback;
  try {
    const parsed: unknown = JSON.parse(text);
    if (guard(parsed)) return parsed;
  } catch {
    return fallback;
  }
  return fallback;
}

