// scherm-home.ts
// De homepage (index.html). De tekst en de illustraties staan in de HTML.
// Is iemand al aangemeld, dan wijzen de knoppen naar het overzicht in plaats van naar het aanmeldscherm.

import { element, toestand } from "./ui";

// De knoppen die een bezoeker naar het aanmeldscherm sturen, met hun tekst voor wie al aangemeld is.
const KNOPPEN: [string, string][] = [
  ["home-start", "Naar mijn overzicht"],
  ["home-oproep", "Naar mijn overzicht"],
];

export function koppelHome(): void {
  if (toestand.aangemeldId === null) {
    return;
  }
  for (const [id, tekst] of KNOPPEN) {
    const knop = element(id);
    knop.textContent = tekst;
    knop.setAttribute("href", "overzicht.html");
  }
  // "Ik heb al een account" heeft geen zin meer voor wie aangemeld is.
  element("home-aanmelden").classList.add("hidden");
}
