// Gör om appens typer till element på sidan. Inget här hämtar, kontrollerar eller bestämmer. Det ritar bara.
//
// Filen tar emot ListItem, inte unknown. Den behöver inte fråga om titeln finns,
// för gränsen har redan lovat det.

import type { CalendarEvent, PriceStatus, SavedEvent } from "./types";

// ---------- Exemplet ----------

function itemToElement(item: Readonly<SavedEvent>, index: number): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  li.dataset.category = item.category;
  li.dataset.soldOut = String(item.price.kind === "soldOut");
  // --i är radens plats i listan. style.css använder den för att låta raderna glida in en i taget.
  li.style.setProperty("--i", String(index));

  const body = document.createElement("div");
  body.className = "event__body";

  const title = document.createElement("h2");
  title.className = "event__title";
  // textContent, inte innerHTML: texten kommer utifrån och ska aldrig tolkas som HTML.
  title.textContent = item.title;

  const price = document.createElement("span");
  price.className = "event__price";
  price.textContent = priceLabel(item.price);

  const saveButton = document.createElement("button");
  saveButton.className = "event__save";
  saveButton.textContent = item.saved ? "Sparad" : "Spara";
  saveButton.dataset.id = String(item.id);

  const date = document.createElement("div");
  date.className = "event__date";

  const day = document.createElement("span");
  day.className = "event__day";
  day.textContent = new Date(item.start).toLocaleDateString("sv-SE", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const time = document.createElement("span");
  time.className = "event__time";
  time.textContent = item.start.slice(11);

  const place = document.createElement("p");
  place.className = "event__place";
  place.textContent = item.place;

  const meta = document.createElement("div");
  meta.className = "event__meta";

  const category = document.createElement("span");
  category.className = "event__category";
  category.textContent = item.category;

  meta.append(category, price, saveButton);
  body.append(title, place);
  date.append(day, time);
  li.append(date, body, meta);
  return li;
}

export function renderList(
  listEl: HTMLElement,
  items: CalendarEvent[],
  savedIds: number[],
): void {
  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent = "Inget att visa.";
    listEl.replaceChildren(empty);
    return;
  }

  listEl.replaceChildren(
    ...items.map((item, index) =>
      itemToElement({ ...item, saved: savedIds.includes(item.id) }, index),
    ),
  );
}

const assertNever = (value: never): never => {
  throw new Error(`Unexpected: ${JSON.stringify(value)}`);
};

export const priceLabel = (price: PriceStatus): string => {
  switch (price.kind) {
    case "paid":
      return `${price.amount} kr`;
    case "soldOut":
      return `Fullbokat`;
    case "free":
      return `Gratis`;
    default:
      return assertNever(price);
  }
};
