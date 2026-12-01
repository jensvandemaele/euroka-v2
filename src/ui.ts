// ui.ts
// Wat alle schermen delen: de toestand van de app, hulpfuncties voor de pagina,
// het bevestigingsscherm, de twee weergaven en het wisselen van scherm en maand.
// Elk scherm heeft een eigen bestand (scherm-….ts); start.ts koppelt alles en start de app.
// De berekeningen zelf staan in logica.ts, de gegevens in data.ts.

import type { Gebruiker, Gegevens, Tekstgrootte, Weergave } from "./types";
import { bewaarGegevens, bewaarWeergave, laadGegevens, laadWeergave } from "./data";
import { leesMaand, maandVan, rekeningenVan, vandaag } from "./logica";
import { tekenBudgetten } from "./scherm-budgetten";
import { tekenOverzicht } from "./scherm-overzicht";
import { tekenAlles } from "./start";

// ---------- De toestand van de app ----------

export const gestart = laadGegevens();

// Alles wat de schermen delen, zit in één object. Een ander bestand kan een geïmporteerde
// variabele niet opnieuw toewijzen, maar een eigenschap van een geïmporteerd object wel.
interface Toestand {
  gegevens: Gegevens;
  aangemeldId: number | null;        // wie is aangemeld?
  rekeningId: number | null;         // welke rekening is gekozen?
  gekozenMaand: string;
  weergave: Weergave;                // standaard, of de seniorenweergave
  dialoogActie: (() => void) | null; // wat er gebeurt bij "ja" in het bevestigingsscherm
}

export const toestand: Toestand = {
  gegevens: gestart.gegevens,
  aangemeldId: null,
  rekeningId: null,
  gekozenMaand: maandVan(vandaag()),
  weergave: laadWeergave(),
  dialoogActie: null,
};

export const SCHERMEN = ["aanmelden", "overzicht", "inkomsten", "uitgaven", "budgetten", "rekening", "instellingen", "contact"];

// ---------- Hulpfuncties voor de pagina ----------

// Zoekt een element op zijn id. Bestaat het niet, dan is er een fout in de HTML.
export function element(id: string): HTMLElement {
  const gevonden = document.getElementById(id);
  if (gevonden === null) {
    throw new Error(`Het element met id "${id}" ontbreekt in index.html.`);
  }
  return gevonden;
}

// Leest wat de gebruiker in een veld, keuzelijst of tekstvak invulde.
export function leesVeld(id: string): string {
  const veld = element(id);
  if (veld instanceof HTMLInputElement || veld instanceof HTMLSelectElement || veld instanceof HTMLTextAreaElement) {
    return veld.value.trim();
  }
  return "";
}

// Zet een waarde in een veld, keuzelijst of tekstvak.
export function vulVeld(id: string, waarde: string): void {
  const veld = element(id);
  if (veld instanceof HTMLInputElement || veld instanceof HTMLSelectElement || veld instanceof HTMLTextAreaElement) {
    veld.value = waarde;
  }
}

// Zet de cursor in een veld, zodat de gebruiker meteen kan verbeteren.
export function focusOp(id: string): void {
  const veld = element(id);
  if (veld instanceof HTMLInputElement || veld instanceof HTMLSelectElement || veld instanceof HTMLTextAreaElement) {
    veld.focus();
  }
}

// Toont of verbergt een element.
export function toon(id: string, zichtbaar: boolean): void {
  element(id).classList.toggle("hidden", !zichtbaar);
}

// Zet een knop uit (niet aanklikbaar) of weer aan.
export function zetUit(id: string, uit: boolean): void {
  if (uit) {
    element(id).setAttribute("disabled", "");
  } else {
    element(id).removeAttribute("disabled");
  }
}

// Maakt een nieuw element met klassen en tekst. De tekst gaat altijd via textContent.
export function maak(tag: string, klassen: string, tekst: string): HTMLElement {
  const nieuw = document.createElement(tag);
  nieuw.setAttribute("class", klassen);
  nieuw.textContent = tekst;
  return nieuw;
}

// Maakt een knop die bij een klik een functie uitvoert.
export function maakKnop(tekst: string, klassen: string, bijKlik: () => void): HTMLElement {
  const knop = maak("button", klassen, tekst);
  knop.setAttribute("type", "button");
  knop.addEventListener("click", bijKlik);
  return knop;
}

// Vult een keuzelijst met opties. Elke optie is een tuple: [waarde, tekst].
export function vulKeuzelijst(id: string, opties: [string, string][], gekozen: string): void {
  const lijst = element(id);
  lijst.replaceChildren();
  for (const [waarde, tekst] of opties) {
    const optie = maak("option", "", tekst);
    optie.setAttribute("value", waarde);
    lijst.append(optie);
  }
  vulVeld(id, gekozen);
}

// Toont een foutmelding bij een formulier, of verbergt ze met een lege tekst.
export function toonFout(id: string, tekst: string): void {
  element(id).textContent = tekst;
  toon(id, tekst !== "");
}

// Toont bovenaan een bevestiging (goed) of een probleem (fout).
export function toonMelding(tekst: string, soort: "goed" | "fout"): void {
  const melding = element("melding");
  melding.textContent = tekst;
  melding.classList.remove("hidden", "border-goed", "text-goed", "border-fout", "text-fout");
  if (soort === "goed") {
    melding.classList.add("border-goed", "text-goed");
  } else {
    melding.classList.add("border-fout", "text-fout");
  }
}

export function verbergMelding(): void {
  element("melding").classList.add("hidden");
}

// Maakt één rij voor een lijst: tekst links, bedrag en knoppen rechts.
export function maakRij(titel: string, ondertitel: string, bedrag: string, bijWijzig: () => void, bijVerwijder: () => void): HTMLElement {
  const rij = maak("div", "rij", "");
  const links = maak("div", "grow", "");
  links.append(maak("p", "font-bold", titel));
  links.append(maak("p", "text-zacht", ondertitel));
  rij.append(links);
  if (bedrag !== "") {
    rij.append(maak("p", "shrink-0 text-xl font-bold", bedrag));
  }
  const knoppen = maak("div", "flex flex-wrap gap-2", "");
  knoppen.append(maakKnop("Wijzigen", "knop-tweede", bijWijzig));
  knoppen.append(maakKnop("Verwijderen", "knop-gevaar", bijVerwijder));
  rij.append(knoppen);
  return rij;
}

// Koppelt een formulier aan een functie. preventDefault houdt de pagina op haar plaats.
export function bijVerzenden(id: string, actie: () => void): void {
  element(id).addEventListener("submit", (gebeurtenis) => {
    gebeurtenis.preventDefault();
    verbergMelding();
    actie();
  });
}

// Koppelt een knop aan een functie.
export function bijKlik(id: string, actie: () => void): void {
  element(id).addEventListener("click", actie);
}

// ---------- Het bevestigingsscherm ----------

// Opent het bevestigingsscherm. Klikt de gebruiker op "ja", dan wordt bijJa uitgevoerd.
export function openDialoog(titel: string, tekst: string, extra: string, jaTekst: string, bijJa: () => void): void {
  element("dialoog-titel").textContent = titel;
  element("dialoog-tekst").textContent = tekst;
  element("dialoog-extra").textContent = extra;
  toon("dialoog-extra", extra !== "");
  element("dialoog-ja").textContent = jaTekst;
  toestand.dialoogActie = bijJa;
  element("dialoog").classList.remove("hidden");
  element("dialoog").classList.add("flex");
  element("dialoog-nee").focus();
}

export function sluitDialoog(): void {
  element("dialoog").classList.add("hidden");
  element("dialoog").classList.remove("flex");
  toestand.dialoogActie = null;
}

// ---------- Wie en welke rekening ----------

// Geeft de aangemelde gebruiker, of undefined als niemand aangemeld is.
export function huidigeGebruiker(): Gebruiker | undefined {
  return toestand.gegevens.gebruikers.find((g) => g.id === toestand.aangemeldId);
}

// Bewaart de gegevens en tekent alles opnieuw. Geeft false als bewaren mislukte.
export function bewaarEnTeken(bevestiging: string): boolean {
  const resultaat = bewaarGegevens(toestand.gegevens);
  tekenAlles();
  if (resultaat.soort === "fout") {
    toonMelding(resultaat.reden, "fout");
    return false;
  }
  toonMelding(bevestiging, "goed");
  return true;
}

// Past de tekstgrootte van de hele pagina aan.
export function pasTekstgrootteToe(grootte: Tekstgrootte): void {
  const pagina = element("pagina");
  pagina.classList.remove("tekst-groot", "tekst-extra");
  switch (grootte) {
    case "groot":
      pagina.classList.add("tekst-groot");
      break;
    case "extra groot":
      pagina.classList.add("tekst-extra");
      break;
    case "normaal":
      break;
  }
}

// ---------- De twee weergaven ----------

// Zet de pagina in de standaardweergave of in de seniorenweergave.
// De klasse "eenvoudig" op <html> doet het werk: zie src/input.css.
export function pasWeergaveToe(): void {
  element("pagina").classList.toggle("eenvoudig", toestand.weergave === "eenvoudig");
  element("knop-weergave").textContent = toestand.weergave === "eenvoudig" ? "Standaardweergave" : "Seniorenweergave";
}

// Wisselt van weergave. Wie aangemeld is, krijgt de keuze bij zijn account bewaard.
export function wisselWeergave(): void {
  toestand.weergave = toestand.weergave === "eenvoudig" ? "standaard" : "eenvoudig";
  bewaarWeergave(toestand.weergave);
  pasWeergaveToe();
  const gebruiker = huidigeGebruiker();
  if (gebruiker === undefined) {
    return;
  }
  const aangepast: Gebruiker = { ...gebruiker, weergave: toestand.weergave };
  toestand.gegevens.gebruikers = toestand.gegevens.gebruikers.map((g) => (g.id === aangepast.id ? aangepast : g));
  bewaarEnTeken(toestand.weergave === "eenvoudig"
    ? "De seniorenweergave staat aan: grote tekst en alleen het belangrijkste."
    : "De standaardweergave staat aan.");
}

// ---------- Schermen wisselen ----------

// Toont één scherm en verbergt de andere.
export function toonScherm(naam: string): void {
  for (const scherm of SCHERMEN) {
    toon(`scherm-${scherm}`, scherm === naam);
    if (scherm !== "aanmelden") {
      const knop = element(`nav-${scherm}`);
      knop.classList.toggle("navknop-actief", scherm === naam);
      if (scherm === naam) {
        knop.setAttribute("aria-current", "page");
      } else {
        knop.removeAttribute("aria-current");
      }
    }
  }
}

// Zet de app in de toestand "aangemeld" of "niet aangemeld".
export function toonAangemeld(isAangemeld: boolean): void {
  element("kop-aangemeld").classList.toggle("hidden", !isAangemeld);
  element("kop-aangemeld").classList.toggle("flex", isAangemeld);
  element("navigatie").classList.toggle("hidden", !isAangemeld);
  element("navigatie").classList.toggle("grid", isAangemeld);
}

// ---------- De kop: rekening kiezen ----------

export function tekenKop(): void {
  if (toestand.aangemeldId === null) {
    return;
  }
  const opties: [string, string][] = rekeningenVan(toestand.gegevens, toestand.aangemeldId)
    .map((r): [string, string] => [String(r.id), r.naam]);
  vulKeuzelijst("kies-rekening", opties, String(toestand.rekeningId));
}

// ---------- Vorige en volgende maand ----------

// De knoppen "Vorige maand" en "Volgende maand" staan op het overzicht en bij de budgetten.
// Terug kan altijd; vooruit kan tot de maand van vandaag.
export function tekenMaandknoppen(): void {
  const isNieuwste = toestand.gekozenMaand >= maandVan(vandaag());
  zetUit("overzicht-volgende", isNieuwste);
  zetUit("budget-volgende", isNieuwste);
}

// Kiest een andere maand en tekent de twee schermen die van de maand afhangen.
export function kiesMaand(maand: string): void {
  toestand.gekozenMaand = leesMaand(maand, vandaag());
  verbergMelding();
  tekenOverzicht();
  tekenBudgetten();
}
