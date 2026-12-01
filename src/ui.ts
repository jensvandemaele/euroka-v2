// ui.ts
// Wat alle pagina's delen: de toestand van de app, hulpfuncties voor de pagina, de kop met
// het menu, het bevestigingsscherm, de twee weergaven en het wisselen van pagina en maand.
// Elke pagina heeft een eigen HTML-bestand, een startbestand (pagina-….ts) en een
// schermbestand (scherm-….ts). De berekeningen staan in logica.ts, de gegevens in data.ts.

import type { Gebruiker, Gegevens, Tekstgrootte, Weergave } from "./types";
import { bewaarKeuze, bewaarMelding, bewaarWeergave, laadWeergave, legeGegevens } from "./data";
import { bewaarGegevens, laatstBewaard, meldAfBijSupabase } from "./database";
import { leesMaand, maandVan, rekeningenVan, startMaand, vandaag } from "./logica";

// ---------- De toestand van de app ----------

// Alles wat de schermen delen, zit in één object. Een ander bestand kan een geïmporteerde
// variabele niet opnieuw toewijzen, maar een eigenschap van een geïmporteerd object wel.
interface Toestand {
  gegevens: Gegevens;
  aangemeldId: number | null;        // wie is aangemeld?
  rekeningId: number | null;         // welke rekening is gekozen?
  gekozenMaand: string;
  weergave: Weergave;                // standaard, of de seniorenweergave
  dialoogActie: (() => void) | null; // wat er gebeurt bij "ja" in het bevestigingsscherm
  tekenPagina: () => void;           // tekent het scherm van de pagina die open staat
}

export const toestand: Toestand = {
  gegevens: legeGegevens(),   // leeg tot startPagina ze uit Supabase laadt
  aangemeldId: null,
  rekeningId: null,
  gekozenMaand: maandVan(vandaag()),
  weergave: laadWeergave(),
  dialoogActie: null,
  tekenPagina: () => {},
};

// De pagina's van het menu, in volgorde. Elk paar is een tuple: [naam van het bestand, tekst].
const MENU: [string, string][] = [
  ["overzicht", "Overzicht"],
  ["inkomsten", "Inkomsten"],
  ["uitgaven", "Uitgaven en vaste kosten"],
  ["budgetten", "Budgetten"],
  ["rekening", "Zichtrekening"],
  ["instellingen", "Instellingen"],
  ["contact", "Contact"],
];

// Het menu voor een bezoeker die niet aangemeld is. Elk drietal: [naam, tekst, adres].
// "diensten", "stappen" en "vragen" zijn delen van de homepage (een id in index.html).
const BEZOEKERSMENU: [string, string, string][] = [
  ["home", "Home", "index.html"],
  ["diensten", "Wat Euroka doet", "index.html#diensten"],
  ["stappen", "Hoe het werkt", "index.html#stappen"],
  ["vragen", "Vragen", "index.html#vragen"],
  ["contact", "Contact", "contact.html"],
];

// ---------- Hulpfuncties voor de pagina ----------

// Zoekt een element op zijn id. Bestaat het niet, dan is er een fout in de HTML.
export function element(id: string): HTMLElement {
  const gevonden = document.getElementById(id);
  if (gevonden === null) {
    throw new Error(`Het element met id "${id}" ontbreekt op deze pagina.`);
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

// Bewaart de wijzigingen in Supabase en tekent de pagina opnieuw. Bewaren duurt even:
// de functie is async en wacht met await op het antwoord. Mislukt het bewaren, dan zetten
// we de gegevens terug zoals ze in de database staan en tonen we de reden.
export async function bewaarEnTeken(bevestiging: string): Promise<void> {
  const resultaat = await bewaarGegevens(toestand.gegevens);
  if (resultaat.soort === "fout") {
    toestand.gegevens = laatstBewaard();
  }
  tekenKop();
  toestand.tekenPagina();
  if (resultaat.soort === "fout") {
    toonMelding(resultaat.reden, "fout");
  } else {
    toonMelding(bevestiging, "goed");
  }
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

// ---------- Van pagina wisselen ----------

// Gaat naar een andere pagina. Het aanmeldscherm is login.html, de homepage is index.html,
// de andere pagina's heten zoals hun scherm.
export function gaNaar(pagina: string): void {
  if (pagina === "aanmelden") {
    location.href = "login.html";
  } else if (pagina === "home") {
    location.href = "index.html";
  } else {
    location.href = `${pagina}.html`;
  }
}

// Meldt af bij Supabase en gaat naar het aanmeldscherm, dat de melding toont.
export async function meldAf(melding: string): Promise<void> {
  await meldAfBijSupabase();
  bewaarKeuze(null, "");
  bewaarMelding(melding);
  gaNaar("aanmelden");
}

// Geeft een element een id en geeft het terug, zodat je het meteen kan gebruiken.
function metId(nieuw: HTMLElement, id: string): HTMLElement {
  nieuw.setAttribute("id", id);
  return nieuw;
}

// ---------- De kop en het menu ----------

// Bouwt de kop van de pagina: het logo, de knop voor de weergave en, voor wie aangemeld is,
// de keuzelijst met rekeningen, de knop Afmelden en het menu. De kop staat zo maar één keer
// in de code, niet in elk HTML-bestand. pagina is de pagina die open staat.
export function bouwKop(pagina: string): void {
  const kop = element("kop");
  kop.replaceChildren();
  const rij = maak("div", "mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5", "");
  const logo = maak("img", "h-14 w-auto", "");
  logo.setAttribute("src", "img/euroka-liggend.png");
  logo.setAttribute("alt", "Euroka");
  logo.setAttribute("width", "658");
  logo.setAttribute("height", "240");
  // Het logo is een link naar de homepage.
  const naarHome = maak("a", "", "");
  naarHome.setAttribute("href", "index.html");
  naarHome.setAttribute("aria-label", "Euroka, naar de homepage");
  naarHome.append(logo);
  rij.append(naarHome);

  // De hamburgerknop: alleen op een smal scherm (gsm). Hij toont of verbergt de knoppen en het menu.
  const hamburger = metId(maakKnop("☰ Menu", "knop-tweede sm:hidden", wisselMenu), "knop-menu");
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.setAttribute("aria-controls", "kop-knoppen kop-menu");
  rij.append(hamburger);

  const rechts = maak("div", "flex flex-col gap-3 sm:flex-row sm:items-end", "");
  rechts.append(metId(maakKnop("Seniorenweergave", "knop-tweede", wisselWeergave), "knop-weergave"));
  if (toestand.aangemeldId !== null) {
    const blok = maak("div", "", "");
    const label = maak("label", "label", "Rekening");
    label.setAttribute("for", "kies-rekening");
    blok.append(label);
    const lijst = metId(maak("select", "veld", ""), "kies-rekening");
    lijst.addEventListener("input", () => kiesRekening(pagina));
    blok.append(lijst);
    rechts.append(blok);
    rechts.append(metId(maakKnop("Afmelden", "knop-tweede", () => meldAf("U bent afgemeld.")), "knop-afmelden"));
  } else if (pagina !== "aanmelden") {
    // Een bezoeker zonder account: op elke pagina behalve het aanmeldscherm een knop om aan te melden.
    const aanmelden = metId(maak("a", "knop", "Aanmelden"), "knop-naar-aanmelden");
    aanmelden.setAttribute("href", "login.html");
    rechts.append(aanmelden);
  }
  // Op gsm staan de knoppen verborgen tot de hamburgerknop ze toont; vanaf sm altijd zichtbaar.
  const knoppen = metId(maak("div", "hidden w-full sm:block sm:w-auto", ""), "kop-knoppen");
  knoppen.append(rechts);
  rij.append(knoppen);
  kop.append(rij);
  // Ook het menu zelf staat in een blok dat de hamburgerknop toont of verbergt.
  const menublok = metId(maak("div", "hidden sm:block", ""), "kop-menu");
  kop.append(menublok);

  // Het menu voor een bezoeker zonder account: de homepage, de delen van de homepage en contact.
  // Op de homepage zelf staat dit menu niet.
  if (toestand.aangemeldId === null && pagina !== "home") {
    const menu = metId(maak("nav", "mx-auto grid max-w-5xl grid-cols-2 gap-2 px-4 pb-4 sm:grid-cols-5", ""), "navigatie");
    menu.setAttribute("aria-label", "Hoofdmenu");
    for (const [naam, tekst, adres] of BEZOEKERSMENU) {
      const link = metId(maak("a", naam === pagina ? "navknop navknop-actief" : "navknop", tekst), `nav-${naam}`);
      link.setAttribute("href", adres);
      // Een link naar een deel van dezelfde pagina: het menu op gsm weer sluiten.
      link.addEventListener("click", sluitMenu);
      // Op gsm staan twee knoppen naast elkaar; "Contact" is de vijfde en krijgt de hele breedte.
      if (naam === "contact") {
        link.classList.add("col-span-2", "sm:col-span-1");
      }
      if (naam === pagina) {
        link.setAttribute("aria-current", "page");
      }
      menu.append(link);
    }
    menublok.append(menu);
  }

  // Het menu: gewone links. De pagina die open staat, krijgt de amberkleur.
  if (toestand.aangemeldId !== null) {
    const menu = metId(maak("nav", "mx-auto grid max-w-5xl grid-cols-2 gap-2 px-4 pb-4 sm:grid-cols-4 lg:grid-cols-7", ""), "navigatie");
    menu.setAttribute("aria-label", "Hoofdmenu");
    for (const [naam, tekst] of MENU) {
      const link = metId(maak("a", naam === pagina ? "navknop navknop-actief" : "navknop", tekst), `nav-${naam}`);
      link.setAttribute("href", `${naam}.html`);
      if (naam === pagina) {
        link.setAttribute("aria-current", "page");
      }
      menu.append(link);
    }
    menublok.append(menu);
  }
}

// De hamburgerknop: toont of verbergt op gsm de knoppen en het menu in de kop.
function wisselMenu(): void {
  const open = element("kop-menu").classList.contains("hidden");
  element("kop-knoppen").classList.toggle("hidden", !open);
  element("kop-menu").classList.toggle("hidden", !open);
  const knop = element("knop-menu");
  knop.textContent = open ? "✕ Sluiten" : "☰ Menu";
  knop.setAttribute("aria-expanded", open ? "true" : "false");
}

// Sluit het menu op gsm (bijvoorbeeld na een klik op "Hoe het werkt").
function sluitMenu(): void {
  if (!element("kop-menu").classList.contains("hidden")) {
    wisselMenu();
  }
}

// Een andere rekening kiezen: onthouden, en de pagina opnieuw laden met die rekening.
function kiesRekening(pagina: string): void {
  const gekozen = Number(leesVeld("kies-rekening"));
  bewaarKeuze(gekozen, startMaand(toestand.gegevens, gekozen, vandaag()));
  gaNaar(pagina);
}

// Bouwt het bevestigingsscherm in het lege element met id "dialoog" en koppelt de twee knoppen.
// "Ja" sluit eerst het scherm en voert dan de bewaarde actie uit; die actie mag zelf
// een nieuw bevestigingsscherm openen.
export function bouwDialoog(): void {
  const kaart = maak("div", "kaart verschijn w-full max-w-lg", "");
  kaart.setAttribute("role", "alertdialog");
  kaart.setAttribute("aria-modal", "true");
  kaart.setAttribute("aria-labelledby", "dialoog-titel");
  kaart.setAttribute("aria-describedby", "dialoog-tekst");
  kaart.append(metId(maak("h2", "kop-klein", ""), "dialoog-titel"));
  kaart.append(metId(maak("p", "mt-3", ""), "dialoog-tekst"));
  kaart.append(metId(maak("p", "mt-3 hidden rounded-xl border-2 border-amber p-4 font-bold", ""), "dialoog-extra"));
  const knoppen = maak("div", "mt-6 flex flex-col gap-3 sm:flex-row", "");
  knoppen.append(metId(maakKnop("", "knop grow", () => {
    const actie = toestand.dialoogActie;
    sluitDialoog();
    if (actie !== null) {
      actie();
    }
  }), "dialoog-ja"));
  knoppen.append(metId(maakKnop("Nee, annuleren", "knop-tweede grow", sluitDialoog), "dialoog-nee"));
  kaart.append(knoppen);
  element("dialoog").replaceChildren(kaart);
}

// Vult de keuzelijst met de rekeningen van wie aangemeld is.
export function tekenKop(): void {
  if (toestand.aangemeldId === null) {
    return;
  }
  const opties: [string, string][] = rekeningenVan(toestand.gegevens, toestand.aangemeldId)
    .map((r): [string, string] => [String(r.id), r.naam]);
  vulKeuzelijst("kies-rekening", opties, String(toestand.rekeningId));
}

// ---------- Vorige en volgende maand ----------

// De knop "Volgende maand" staat op het overzicht en bij de budgetten. Terug kan altijd;
// vooruit kan tot de maand van vandaag. idVolgende is het id van de knop op deze pagina.
export function tekenMaandknoppen(idVolgende: string): void {
  zetUit(idVolgende, toestand.gekozenMaand >= maandVan(vandaag()));
}

// Kiest een andere maand, onthoudt ze voor de andere pagina's en tekent de pagina opnieuw.
export function kiesMaand(maand: string): void {
  toestand.gekozenMaand = leesMaand(maand, vandaag());
  bewaarKeuze(toestand.rekeningId, toestand.gekozenMaand);
  verbergMelding();
  toestand.tekenPagina();
}
