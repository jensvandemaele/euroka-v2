// scherm-budgetten.ts
// Scherm 5: per soort uitgave en per soort vaste kost een budget per maand kiezen,
// en zien hoeveel ervan gebruikt is.
// Businessregel 6: onder 80 % is een budget in orde, vanaf 80 % bijna op, vanaf 100 % overschreden.

import type { Budget, BudgetOverzicht, BudgetToestand } from "./types";
import {
  budgettenVanMaand, formatteerBedrag, formatteerMaand, leesBedrag, magBudgetToevoegen, rondAf,
  volgendeMaand, vorigeMaand,
} from "./logica";
import {
  bewaarEnTeken, bijKlik, bijVerzenden, element, focusOp, kiesMaand, leesVeld, maak, maakKnop, openDialoog,
  tekenMaandknoppen, toestand, toon, toonFout, vulVeld, zetUit,
} from "./ui";

// Bij wijzigen onthouden we van welke categorie het budget in het formulier staat.
// null betekent: een nieuw budget.
let bewerkBudgetCategorieId: number | null = null;

// ---------- De toestand tonen: altijd in woorden, nooit alleen in kleur ----------

function toestandTekst(toestand: BudgetToestand): string {
  switch (toestand) {
    case "binnen budget":
      return "Binnen budget";
    case "bijna op":
      return "Bijna op";
    case "overschreden":
      return "Overschreden";
  }
}

// De klasse voor de kleur van de tekst (zie de kleuren in src/input.css).
function toestandKlasse(toestand: BudgetToestand): string {
  switch (toestand) {
    case "binnen budget":
      return "text-over";
    case "bijna op":
      return "text-amber";
    case "overschreden":
      return "text-fout";
  }
}

// De kleur van de balk.
function toestandKleur(toestand: BudgetToestand): string {
  switch (toestand) {
    case "binnen budget":
      return "#5ee0b0";
    case "bijna op":
      return "#f5a524";
    case "overschreden":
      return "#ff8a80";
  }
}

// Maakt het blok van één budget: naam, toestand, balk en een zin met de bedragen.
// Dit blok staat bij de budgetten en, als waarschuwing, op het overzicht.
export function maakBudgetBlok(budget: BudgetOverzicht): HTMLElement {
  const blok = maak("div", "min-w-0 rounded-xl border border-rand p-4", "");
  const kop = maak("div", "flex flex-wrap justify-between gap-x-3 gap-y-1", "");
  kop.append(maak("p", "font-bold", budget.naam));
  kop.append(maak("p", `ml-auto font-bold ${toestandKlasse(budget.toestand)}`, toestandTekst(budget.toestand)));
  blok.append(kop);

  // De balk is hoogstens helemaal vol, ook als het budget overschreden is.
  const balk = maak("div", "balk mt-2", "");
  const vulling = maak("div", "balk-vulling", "");
  vulling.style.width = `${budget.procent > 100 ? 100 : budget.procent}%`;
  vulling.style.background = toestandKleur(budget.toestand);
  balk.append(vulling);
  blok.append(balk);

  const verschil = rondAf(budget.budget - budget.uitgegeven);
  const rest = verschil >= 0
    ? `Nog ${formatteerBedrag(verschil)} over.`
    : `Dat is ${formatteerBedrag(-verschil)} boven het budget.`;
  blok.append(maak("p", "mt-2 text-zacht",
    `${formatteerBedrag(budget.uitgegeven)} van ${formatteerBedrag(budget.budget)} uitgegeven (${budget.procent} %). ${rest}`));
  return blok;
}

// ---------- Het scherm tekenen ----------

// Maakt in een keuzelijst een groep met een titel (optgroup) en haar opties.
// Elke optie is een tuple: [waarde, tekst].
function maakOptiegroep(titel: string, opties: [string, string][]): HTMLElement {
  const groep = maak("optgroup", "", "");
  groep.setAttribute("label", titel);
  for (const [waarde, tekst] of opties) {
    const optie = maak("option", "", tekst);
    optie.setAttribute("value", waarde);
    groep.append(optie);
  }
  return groep;
}

// Zet het formulier terug op "nieuw budget".
export function leegBudgetFormulier(): void {
  bewerkBudgetCategorieId = null;
  vulVeld("budget-bedrag", "");
  zetUit("budget-categorie", false);
  element("budget-titel").textContent = "Nieuw budget";
  element("budget-bewaar").textContent = "Budget bewaren";
  toon("budget-annuleer", false);
  toonFout("fout-budget", "");
}

export function tekenBudgetten(): void {
  if (toestand.rekeningId === null) {
    return;
  }
  const huidigeRekeningId = toestand.rekeningId;
  // De keuzelijst heeft twee groepen: de soorten vaste kosten en de soorten gewone uitgaven.
  const gekozenCategorie = leesVeld("budget-categorie");
  const lijstje = element("budget-categorie");
  lijstje.replaceChildren();
  lijstje.append(maakOptiegroep("Vaste kosten",
    toestand.gegevens.categorieen.filter((c) => c.soort === "vast")
      .map((c): [string, string] => [String(c.id), c.naam])));
  lijstje.append(maakOptiegroep("Gewone uitgaven",
    toestand.gegevens.categorieen.filter((c) => c.soort !== "vast")
      .map((c): [string, string] => [String(c.id), `${c.naam} (${c.soort})`])));
  vulVeld("budget-categorie", gekozenCategorie === "" ? "1" : gekozenCategorie);

  tekenMaandknoppen("budget-volgende");
  element("budget-maand").textContent = formatteerMaand(toestand.gekozenMaand);

  const budgetten = budgettenVanMaand(toestand.gegevens, huidigeRekeningId, toestand.gekozenMaand);
  const samen = budgetten.reduce((som, b) => som + b.budget, 0);
  element("budget-teller").textContent =
    `${budgetten.length} ${budgetten.length === 1 ? "budget" : "budgetten"}, samen ${formatteerBedrag(samen)} per maand`;

  const lijst = element("lijst-budgetten");
  lijst.replaceChildren();
  if (budgetten.length === 0) {
    lijst.append(maak("p", "text-zacht", "U koos nog geen budgetten. Kies een soort uitgave en een bedrag per maand."));
  }
  for (const budget of budgetten) {
    const blok = maakBudgetBlok(budget);
    const knoppen = maak("div", "mt-3 flex flex-wrap gap-2", "");
    knoppen.append(maakKnop("Wijzigen", "knop-tweede", () => bewerkBudget(budget)));
    knoppen.append(maakKnop("Verwijderen", "knop-gevaar", () => verwijderBudget(huidigeRekeningId, budget)));
    blok.append(knoppen);
    lijst.append(blok);
  }
}

// ---------- Toevoegen, wijzigen en verwijderen ----------

// Zet een bestaand budget in het formulier. De soort uitgave ligt dan vast:
// alleen het bedrag kan veranderen.
function bewerkBudget(budget: BudgetOverzicht): void {
  bewerkBudgetCategorieId = budget.categorieId;
  vulVeld("budget-categorie", String(budget.categorieId));
  zetUit("budget-categorie", true);
  vulVeld("budget-bedrag", budget.budget.toFixed(2).replaceAll(".", ","));
  element("budget-titel").textContent = `Budget voor ${budget.naam} wijzigen`;
  element("budget-bewaar").textContent = "Wijziging bewaren";
  toon("budget-annuleer", true);
  toonFout("fout-budget", "");
  focusOp("budget-bedrag");
}

function verwijderBudget(vanRekeningId: number, budget: BudgetOverzicht): void {
  openDialoog("Budget verwijderen?",
    `Wilt u het budget van ${formatteerBedrag(budget.budget)} voor ${budget.naam} verwijderen? Uw uitgaven blijven bewaard.`,
    "", "Ja, verwijderen", () => {
      toestand.gegevens.budgetten = toestand.gegevens.budgetten.filter((b) =>
        !(b.rekeningId === vanRekeningId && b.categorieId === budget.categorieId));
      leegBudgetFormulier();
      bewaarEnTeken("Uw budget is verwijderd.");
    });
}

function verwerkBudgetFormulier(): void {
  if (toestand.rekeningId === null) {
    return;
  }
  const huidigeRekeningId = toestand.rekeningId;
  const categorieId = bewerkBudgetCategorieId ?? Number(leesVeld("budget-categorie"));
  const bedrag = leesBedrag(leesVeld("budget-bedrag"));

  if (!toestand.gegevens.categorieen.some((c) => c.id === categorieId)) {
    toonFout("fout-budget", "Kies waarvoor het budget is.");
    focusOp("budget-categorie");
    return;
  }
  if (bedrag.soort === "fout") {
    toonFout("fout-budget", bedrag.reden);
    focusOp("budget-bedrag");
    return;
  }
  const wasWijziging = bewerkBudgetCategorieId !== null;
  if (!wasWijziging) {
    const magToevoegen = magBudgetToevoegen(toestand.gegevens, huidigeRekeningId, categorieId);
    if (magToevoegen.soort === "fout") {
      toonFout("fout-budget", magToevoegen.reden);
      focusOp("budget-categorie");
      return;
    }
  }
  toonFout("fout-budget", "");

  const budget: Budget = { rekeningId: huidigeRekeningId, categorieId: categorieId, bedrag: bedrag.waarde };
  // Bij een wijziging blijft het budget op dezelfde plaats in de lijst staan.
  if (wasWijziging) {
    toestand.gegevens.budgetten = toestand.gegevens.budgetten.map((b) =>
      (b.rekeningId === budget.rekeningId && b.categorieId === budget.categorieId ? budget : b));
  } else {
    toestand.gegevens.budgetten.push(budget);
  }
  leegBudgetFormulier();
  bewaarEnTeken(wasWijziging ? "Uw wijziging is bewaard." : "Uw budget is bewaard.");
}

// Koppelt het formulier en de knoppen van dit scherm.
export function koppelBudgetten(): void {
  bijVerzenden("formulier-budget", verwerkBudgetFormulier);
  bijKlik("budget-annuleer", leegBudgetFormulier);
  bijKlik("budget-vorige", () => kiesMaand(vorigeMaand(toestand.gekozenMaand)));
  bijKlik("budget-volgende", () => kiesMaand(volgendeMaand(toestand.gekozenMaand)));
}
