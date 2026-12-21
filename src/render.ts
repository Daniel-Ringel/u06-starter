// Gör om appens typer till element på sidan. Inget här hämtar, kontrollerar eller bestämmer. Det ritar bara.
//
// Filen tar emot ListItem, inte unknown. Den behöver inte fråga om titeln finns,
// för gränsen har redan lovat det.

import type { CalendarEvent, PriceStatus } from "./types";

// ---------- Exemplet ----------

function itemToElement(item: CalendarEvent, index: number): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  // --i är radens plats i listan. style.css använder den för att låta raderna glida in en i taget.
  li.style.setProperty("--i", String(index));

  const body = document.createElement("div");
  body.className = "event__body";

  const title = document.createElement("h2");
  title.className = "event__title";
  // textContent, inte innerHTML: texten kommer utifrån och ska aldrig tolkas som HTML.
  title.textContent = item.title;

  const price = document.createElement("p");
  price.className = "event__price";
  price.textContent = priceLabel(item.price);

  body.append(title, price);
  li.append(body);
  return li;
}

export function renderList(listEl: HTMLElement, items: CalendarEvent[]): void {
  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent = "Inget att visa.";
    listEl.replaceChildren(empty);
    return;
  }

  listEl.replaceChildren(...items.map(itemToElement));
}

const assertNever = (value: never): never => {
  throw new Error(`Unexpected: ${JSON.stringify(value)}`);
};


export const priceLabel = (price: PriceStatus): string => {
  switch (price.kind) {
    case "paid": 
      return `${price.amount} kr`
    case "soldOut":
      return `Fullbokat`;
    case "free":
      return `Gratis`;
    default:
      return assertNever(price);
  }
}