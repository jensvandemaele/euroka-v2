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
  ["uitgaven", "Uitgaven"],
  ["budgetten", "Budgetten"],
  ["rekening", "Zichtrekening"],
  ["instellingen", "Instellingen"],
];
// Contact staat niet in het menu: de link "Contact en hulp" staat onderaan elke pagina (footer).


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
  // Eén raster met twee kolommen. Computer: rij 1 = logo | knoppen, rij 2 = menu.
  // Gsm (aangemeld): rij 1 = logo | hamburgerknop, daaronder het menu onder elkaar en dan de knoppen.
  const raster = maak("div", "mx-auto grid max-w-5xl grid-cols-[1fr_auto] items-center gap-x-4 px-4", "");
  const logo = maak("img", "h-14 w-auto", "");
  // Een kleine WebP-versie (3x zo scherp als nodig): 80 kB minder dan de grote PNG, sneller op gsm.
  logo.setAttribute("src", "img/euroka-liggend.webp");
  logo.setAttribute("alt", "Euroka");
  logo.setAttribute("width", "658");
  logo.setAttribute("height", "240");
  // Het logo is een link: wie aangemeld is, gaat naar zijn overzicht (dashboard);
  // een bezoeker of iemand die afgemeld is, gaat naar de homepage.
  const aangemeld = toestand.aangemeldId !== null;
  const naarHome = maak("a", "justify-self-start py-5", "");
  naarHome.setAttribute("href", aangemeld ? "overzicht.html" : "index.html");
  naarHome.setAttribute("aria-label", aangemeld ? "Euroka, naar mijn overzicht" : "Euroka, naar de homepage");
  naarHome.append(logo);
  raster.append(naarHome);

  // De hamburgerknop: alleen op een smal scherm (gsm) en alleen voor wie aangemeld is (dan is er een menu).
  // Hij toont of verbergt de knoppen en het menu.
  if (toestand.aangemeldId !== null) {
    const hamburger = metId(maakKnop("☰ Menu", "knop-tweede sm:hidden", wisselMenu), "knop-menu");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-controls", "kop-knoppen kop-menu");
    raster.append(hamburger);
  }

  // Op gsm staan de knoppen onder elkaar, links uitgelijnd, met een lijn erboven; op de computer naast elkaar.
  const rechts = maak("div", "flex flex-col items-start gap-2 sm:flex-row sm:items-center", "");
  rechts.append(metId(maakKnop("Seniorenweergave", "knop-stil", wisselWeergave), "knop-weergave"));
  if (toestand.aangemeldId !== null) {
    const blok = maak("div", "w-full sm:w-auto", "");
    // Het label is er voor de schermlezer; op het scherm zegt de keuzelijst zelf welke rekening open staat.
    const label = maak("label", "sr-only", "Rekening");
    label.setAttribute("for", "kies-rekening");
    blok.append(label);
    const lijst = metId(maak("select", "veld", ""), "kies-rekening");
    lijst.addEventListener("input", () => kiesRekening(pagina));
    blok.append(lijst);
    rechts.append(blok);
    rechts.append(metId(maakKnop("Afmelden", "knop-stil", () => meldAf("U bent afgemeld.")), "knop-afmelden"));
  } else if (pagina !== "aanmelden") {
    // Een bezoeker zonder account: op elke pagina behalve het aanmeldscherm een knop om aan te melden.
    const aanmelden = metId(maak("a", "knop w-full sm:w-auto", "Aanmelden"), "knop-naar-aanmelden");
    aanmelden.setAttribute("href", "login.html");
    rechts.append(aanmelden);
  }
  // Aangemeld: op gsm verborgen tot de hamburgerknop ze toont (rij 3, onder het menu); vanaf sm altijd zichtbaar.
  // Een bezoeker heeft geen menu: zijn knoppen staan altijd op het scherm.
  const knoppenKlassen = toestand.aangemeldId !== null
    ? "hidden col-span-2 row-start-3 border-t border-rand py-4 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:block sm:border-0 sm:py-0"
    : "col-span-2 pb-5 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:pb-0";
  const knoppen = metId(maak("div", knoppenKlassen, ""), "kop-knoppen");
  knoppen.append(rechts);
  raster.append(knoppen);

  // Het menu: gewone links. De pagina die open staat, krijgt de amberkleur.
  // Op gsm onder elkaar (rij 2), op de computer naast elkaar.
  if (toestand.aangemeldId !== null) {
    const menublok = metId(maak("div", "hidden col-span-2 row-start-2 sm:block", ""), "kop-menu");
    const menu = metId(maak("nav", "flex flex-col gap-1 pb-4 sm:flex-row sm:flex-wrap", ""), "navigatie");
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
    raster.append(menublok);
  }
  kop.append(raster);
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
