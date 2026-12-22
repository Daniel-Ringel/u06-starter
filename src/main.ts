import { fetchJson, urlFor } from "./api";
import { parseList, readStored, isNumberArray, isString } from "./parse";
import { renderList } from "./render";
import { hasClash } from "./week";
import type { CalendarEvent } from "./types";
import "./style.css";

// Vilken data som laddas: ?source=events (standard) | trasig | sl | broken
// Vilken hållplats, när källan är sl: ?site=1002
// Hur långsamt nätet låtsas vara: ?latency=1500 (millisekunder, standard 800)
const params = new URLSearchParams(location.search);
const url = urlFor(params.get("source"), params.get("site") ?? "1002");
const latency = Number(params.get("latency") ?? 800);

// ---------- 1. el – alla delar av sidan som vi uppdaterar ----------

function find(selector: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`Hittar inte ${selector} i index.html`);
  return found;
}

function findButton(selector: string): HTMLButtonElement {
  const found = document.querySelector(selector);
  if (!(found instanceof HTMLButtonElement))
    throw new Error(`${selector} är inte en knapp`);
  return found;
}

const el = {
  loadButton: findButton("#load-button"),
  loadLabel: find(".load-button__label"),
  status: find("#status"),
  list: find("#list"),
  week: find("#week"),
  clash: find("#clash"),
};

// ---------- 2. state – allt appen vet just nu ----------

// state innehåller bara appens egna typer, aldrig unknown.
// Exemplet vet väldigt lite. Vilka lägen kan din app vara i, och vad vet den i varje läge?
const state: { items: CalendarEvent[]; skipped: number; savedIds: number[]; lastLoaded: string } = {
  items: [],
  skipped: 0,
  savedIds: readStored("savedIds", isNumberArray, []),
  lastLoaded: readStored("lastLoaded", isString, ""),
};

// ---------- 3. Actions – de enda funktionerna som ändrar något ----------

// Ritar det som finns i state just nu.
function render(): void {
  const weekItems = state.items
    .filter((item) => state.savedIds.includes(item.id))
    .sort((a, b) => a.start.localeCompare(b.start));
  const clashMessages: string[] = [];
  for (let i = 0; i < weekItems.length - 1; i++) {
    const first = weekItems[i];
    const next = weekItems[i + 1];
    if (hasClash(first, next)) {
      clashMessages.push(`${first.title} krockar med ${next.title}`);
    }
  }
  el.clash.textContent = clashMessages.join(". ");
  const otherItems = state.items.filter(
    (item) => !state.savedIds.includes(item.id),
  );

  renderList(el.week, weekItems, state.savedIds);
  renderList(el.list, otherItems, state.savedIds);

  const skipped =
    state.skipped > 0 ? ` ${state.skipped} gick inte att använda.` : "";
  const loaded = state.lastLoaded ? ` Senast laddad ${state.lastLoaded}.` : "";
  el.status.textContent = `Visar ${state.items.length} rader.${skipped}${loaded}`;
}

type ButtonState = "idle" | "loading" | "success" | "error";

const BUTTON_LABEL: Record<ButtonState, string> = {
  idle: "Ladda data",
  loading: "Laddar…",
  success: "Klart!",
  error: "Försök igen",
};

let resetTimer: number | undefined;

// TypeScript säger bara vilket läge knappen är i. style.css bestämmer hur läget ser ut.
function setButtonState(buttonState: ButtonState): void {
  el.loadButton.dataset.state = buttonState;
  el.loadLabel.textContent = BUTTON_LABEL[buttonState];
  el.loadButton.disabled = buttonState === "loading";

  // "Klart!" är ett ögonblick: tillbaka till vila efter 1,5 sekunder.
  window.clearTimeout(resetTimer);
  if (buttonState === "success") {
    resetTimer = window.setTimeout(() => setButtonState("idle"), 1500);
  }
}

// Hela vägen, i tre rader: hämta utifrån, gå över gränsen, spara i state.
async function load(): Promise<void> {
  setButtonState("loading");

  try {
    const data = await fetchJson(url, latency); // utifrån: unknown
    const parsed = parseList(data); // gränsen: unknown in, appens typer ut
    state.items = parsed.items; // appen: härifrån litar vi på typerna
    el.status.classList.remove("status--error");
    state.lastLoaded = new Date().toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });
    localStorage.setItem("lastLoaded", JSON.stringify(state.lastLoaded));
    state.skipped = parsed.skipped;

    render();
    setButtonState("success");
  } catch (error) {
    // Det som kastas är också unknown.
    const message = error instanceof Error ? error.message : String(error);
    setButtonState("error");
    el.status.textContent = `Kunde inte ladda data (${message}).`;
    el.status.classList.add("status--error");
  }
}

// ---------- 4. Wiring – lyssna på vad användaren vill, anropa en action ----------

el.loadButton.addEventListener("click", () => void load());
function handleSaveClick(event: MouseEvent): void {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const id = Number(target.dataset.id);

  if (state.savedIds.includes(id)) {
    state.savedIds = state.savedIds.filter((savedId) => savedId !== id);
    localStorage.setItem("savedIds", JSON.stringify(state.savedIds));
    render();
    return;
  }

  state.savedIds.push(id);
  localStorage.setItem("savedIds", JSON.stringify(state.savedIds));
  render();
}

el.list.addEventListener("click", handleSaveClick);
el.week.addEventListener("click", handleSaveClick);
