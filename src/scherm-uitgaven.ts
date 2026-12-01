// scherm-uitgaven.ts
// Scherm 4: uitgaven (met zoeken en filteren) en vaste kosten.
// Bij het bewaren van een uitgave volgen drie controles na elkaar:
// een groot bedrag (regel 2), het budget van de categorie (regel 7) en een tekort (regel 3).

import type { Gebruiker, Gegevens, Uitgave, VasteKost } from "./types";
import {
  bedragBovenBudget, bedragPerMaand, berekenMaand, budgetWaarschuwing, controleerDatum, controleerTekst,
  formatteerBedrag, formatteerDatum, formatteerMaand, isGrootBedrag, leesBedrag, maandenMetGegevens,
  maandVan, vandaag, volgendId,
} from "./logica";
import {
  bewaarEnTeken, bijKlik, bijVerzenden, element, focusOp, huidigeGebruiker, leesVeld, maak, maakRij,
  openDialoog, toestand, toon, toonFout, vulKeuzelijst, vulVeld,
} from "./ui";

// Bij wijzigen onthouden we welke rij in het formulier staat. null betekent: een nieuwe rij.
let bewerkUitgaveId: number | null = null;
let bewerkVastId: number | null = null;

// ---------- Uitgaven ----------

// Zet het formulier voor uitgaven terug op "nieuwe uitgave".
export function leegUitgaveFormulier(): void {
  bewerkUitgaveId = null;
  vulVeld("uitgave-omschrijving", "");
  vulVeld("uitgave-bedrag", "");
  vulVeld("uitgave-datum", vandaag());
  element("uitgave-titel").textContent = "Nieuwe uitgave";
  element("uitgave-bewaar").textContent = "Uitgave bewaren";
  toon("uitgave-annuleer", false);
  toonFout("fout-uitgave", "");
}

export function tekenUitgaven(): void {
  if (toestand.rekeningId === null) {
    return;
  }
  // De keuzelijsten met categorieën: in het formulier en in de filter.
  // De soorten vaste kosten horen hier niet bij: die staan in het formulier voor vaste kosten.
  const categorieOpties: [string, string][] = toestand.gegevens.categorieen
    .filter((c) => c.soort !== "vast")
    .map((c): [string, string] => [String(c.id), `${c.naam} (${c.soort})`]);
  const gekozenCategorie = leesVeld("uitgave-categorie");
  vulKeuzelijst("uitgave-categorie", categorieOpties, gekozenCategorie === "" ? "1" : gekozenCategorie);
  const filterCategorie = leesVeld("filter-categorie");
  const alleCategorieen: [string, string][] = [["", "Alle soorten"]];
  vulKeuzelijst("filter-categorie", [...alleCategorieen, ...categorieOpties], filterCategorie);
  const filterMaand = leesVeld("filter-maand");
  const alleMaanden: [string, string][] = [["", "Alle maanden"]];
  const maandOpties = maandenMetGegevens(toestand.gegevens, toestand.rekeningId, vandaag())
    .map((m): [string, string] => [m, formatteerMaand(m)]);
  vulKeuzelijst("filter-maand", [...alleMaanden, ...maandOpties], filterMaand);

  // Zoeken en filteren.
  const zoek = leesVeld("filter-zoek").toLowerCase();
  const soort = leesVeld("filter-soort");
  const gefilterd = toestand.gegevens.uitgaven.filter((u) => {
    const categorie = toestand.gegevens.categorieen.find((c) => c.id === u.categorieId);
    return u.rekeningId === toestand.rekeningId
      && u.omschrijving.toLowerCase().includes(zoek)
      && (soort === "" || (categorie !== undefined && categorie.soort === soort))
      && (filterCategorie === "" || String(u.categorieId) === filterCategorie)
      && (filterMaand === "" || maandVan(u.datum) === filterMaand);
  }).sort((a, b) => b.datum.localeCompare(a.datum));

  const totaal = gefilterd.reduce((som, u) => som + u.bedrag, 0);
  element("uitgaven-teller").textContent =
    `${gefilterd.length} ${gefilterd.length === 1 ? "uitgave" : "uitgaven"}, samen ${formatteerBedrag(totaal)}`;

  const lijst = element("lijst-uitgaven");
  lijst.replaceChildren();
  if (gefilterd.length === 0) {
    lijst.append(maak("p", "text-zacht", "Geen uitgaven gevonden. Pas uw zoekopdracht aan of voeg een uitgave toe."));
  }
  for (const uitgave of gefilterd) {
    const categorie = toestand.gegevens.categorieen.find((c) => c.id === uitgave.categorieId);
    const door = toestand.gegevens.gebruikers.find((g) => g.id === uitgave.gebruikerId);
    const ondertitel = `${formatteerDatum(uitgave.datum)} · ${categorie?.naam ?? "Onbekend"} · ingevoerd door ${door?.voornaam ?? "onbekend"}`;
    lijst.append(maakRij(uitgave.omschrijving, ondertitel, formatteerBedrag(uitgave.bedrag),
      () => bewerkUitgave(uitgave),
      () => verwijderUitgave(uitgave)));
  }
}

// Klapt de filters open of dicht. De knop zegt altijd wat een klik doet.
function wisselFilters(): void {
  const paneel = element("filter-paneel");
  const wasDicht = paneel.classList.contains("hidden");
  paneel.classList.toggle("hidden", !wasDicht);
  paneel.classList.toggle("grid", wasDicht);
  const knop = element("knop-filters");
  knop.textContent = wasDicht ? "Filters verbergen" : "Filters tonen";
  knop.setAttribute("aria-expanded", wasDicht ? "true" : "false");
}

// Zet een bestaande uitgave in het formulier om ze te wijzigen.
function bewerkUitgave(uitgave: Uitgave): void {
  bewerkUitgaveId = uitgave.id;
  vulVeld("uitgave-omschrijving", uitgave.omschrijving);
  vulVeld("uitgave-bedrag", uitgave.bedrag.toFixed(2).replaceAll(".", ","));
  vulVeld("uitgave-categorie", String(uitgave.categorieId));
  vulVeld("uitgave-datum", uitgave.datum);
  element("uitgave-titel").textContent = "Uitgave wijzigen";
  element("uitgave-bewaar").textContent = "Wijziging bewaren";
  toon("uitgave-annuleer", true);
  focusOp("uitgave-omschrijving");
}

function verwijderUitgave(uitgave: Uitgave): void {
  openDialoog("Uitgave verwijderen?",
    `Wilt u "${uitgave.omschrijving}" van ${formatteerBedrag(uitgave.bedrag)} verwijderen? Dit kan u niet ongedaan maken.`,
    "", "Ja, verwijderen", () => {
      toestand.gegevens.uitgaven = toestand.gegevens.uitgaven.filter((u) => u.id !== uitgave.id);
      leegUitgaveFormulier();
      bewaarEnTeken("Uw uitgave is verwijderd.");
    });
}

// Leest en controleert het formulier. Daarna volgen de drie waarschuwingen.
function verwerkUitgaveFormulier(): void {
  const gebruiker = huidigeGebruiker();
  if (gebruiker === undefined || toestand.rekeningId === null) {
    return;
  }
  const omschrijving = leesVeld("uitgave-omschrijving");
  const bedrag = leesBedrag(leesVeld("uitgave-bedrag"));
  const categorieId = Number(leesVeld("uitgave-categorie"));
  const datum = leesVeld("uitgave-datum");

  const tekstControle = controleerTekst(omschrijving, "Vul in wat u kocht, bijvoorbeeld bakker.");
  if (tekstControle.soort === "fout") {
    toonFout("fout-uitgave", tekstControle.reden);
    focusOp("uitgave-omschrijving");
    return;
  }
  if (bedrag.soort === "fout") {
    toonFout("fout-uitgave", bedrag.reden);
    focusOp("uitgave-bedrag");
    return;
  }
  if (!toestand.gegevens.categorieen.some((c) => c.id === categorieId && c.soort !== "vast")) {
    toonFout("fout-uitgave", "Kies een soort uitgave.");
    focusOp("uitgave-categorie");
    return;
  }
  const datumControle = controleerDatum(datum, vandaag());
  if (datumControle.soort === "fout") {
    toonFout("fout-uitgave", datumControle.reden);
    focusOp("uitgave-datum");
    return;
  }
  toonFout("fout-uitgave", "");

  const uitgave: Uitgave = {
    id: bewerkUitgaveId ?? volgendId(toestand.gegevens.uitgaven.map((u) => u.id)),
    rekeningId: toestand.rekeningId,
    gebruikerId: gebruiker.id,
    categorieId: categorieId,
    omschrijving: omschrijving,
    bedrag: bedrag.waarde,
    datum: datum,
  };
  controleerGrootBedrag(uitgave, gebruiker);
}

// Businessregel 2: bij een groot bedrag vragen we eerst "Klopt dit?".
function controleerGrootBedrag(uitgave: Uitgave, gebruiker: Gebruiker): void {
  if (!isGrootBedrag(uitgave.bedrag, gebruiker)) {
    controleerBudget(uitgave);
    return;
  }
  const persoon = toestand.gegevens.vertrouwenspersonen.find((v) => v.gebruikerId === gebruiker.id);
  const extra = persoon === undefined
    ? "U heeft nog geen vertrouwenspersoon. Voeg er een toe bij Instellingen, zodat u bij twijfel iemand kan bellen."
    : `Twijfelt u? Bel eerst ${persoon.naam} (${persoon.relatie}): ${persoon.telefoon}`;
  openDialoog("Dit is een groot bedrag. Klopt dit?",
    `U wil ${formatteerBedrag(uitgave.bedrag)} bewaren voor "${uitgave.omschrijving}". Oplichters vragen vaak om snel veel geld te betalen. Neem uw tijd.`,
    extra, "Ja, bewaren", () => controleerBudget(uitgave));
}

// Businessregel 7: komt de uitgave boven het budget van haar categorie, dan vragen we eerst
// om bevestiging en tonen we het bedrag erboven. Exact het budget bereiken mag.
function controleerBudget(uitgave: Uitgave): void {
  const erboven = bedragBovenBudget(toestand.gegevens, uitgave);
  if (erboven === 0) {
    controleerTekort(uitgave);
    return;
  }
  const categorie = toestand.gegevens.categorieen.find((c) => c.id === uitgave.categorieId);
  openDialoog("Deze uitgave past niet meer in uw budget",
    `Met deze uitgave zit u in ${formatteerMaand(maandVan(uitgave.datum))} ${formatteerBedrag(erboven)} boven uw budget voor ${categorie?.naam ?? "deze soort uitgave"}. Wilt u ze toch bewaren?`,
    "", "Ja, toch bewaren", () => controleerTekort(uitgave));
}

// Businessregel 3: komt de maand door deze uitgave in het rood, dan waarschuwen we eerst.
function controleerTekort(uitgave: Uitgave): void {
  const maand = maandVan(uitgave.datum);
  const zonderDeze: Gegevens = { ...toestand.gegevens, uitgaven: toestand.gegevens.uitgaven.filter((u) => u.id !== uitgave.id) };
  const over = berekenMaand(zonderDeze, uitgave.rekeningId, maand).nogTeBesteden - uitgave.bedrag;
  if (over >= 0) {
    bewaarUitgave(uitgave);
    return;
  }
  openDialoog("U geeft meer uit dan er binnenkwam",
    `Met deze uitgave komt u in ${formatteerMaand(maand)} ${formatteerBedrag(-over)} te kort. Wilt u ze toch bewaren?`,
    "", "Ja, toch bewaren", () => bewaarUitgave(uitgave));
}

// Voegt de uitgave toe, of vervangt de oude bij een wijziging.
function bewaarUitgave(uitgave: Uitgave): void {
  const wasWijziging = toestand.gegevens.uitgaven.some((u) => u.id === uitgave.id);
  toestand.gegevens.uitgaven = toestand.gegevens.uitgaven.filter((u) => u.id !== uitgave.id);
  toestand.gegevens.uitgaven.push(uitgave);
  leegUitgaveFormulier();
  // Businessregel 6: is het budget van deze categorie bijna op, dan zeggen we dat erbij.
  const waarschuwing = budgetWaarschuwing(toestand.gegevens, uitgave.rekeningId, uitgave.categorieId, maandVan(uitgave.datum));
  const bevestiging = wasWijziging ? "Uw wijziging is bewaard." : "Uw uitgave is bewaard.";
  bewaarEnTeken(waarschuwing === "" ? bevestiging : `${bevestiging} ${waarschuwing}`);
}

// ---------- Vaste kosten ----------

export function leegVastFormulier(): void {
  bewerkVastId = null;
  vulVeld("vast-naam", "");
  vulVeld("vast-bedrag", "");
  vulVeld("vast-frequentie", "maandelijks");
  vulVeld("vast-actief", "ja");
  element("vast-titel").textContent = "Nieuwe vaste kost";
  element("vast-bewaar").textContent = "Vaste kost bewaren";
  toon("vast-annuleer", false);
  toonFout("fout-vast", "");
}

export function tekenVasteKosten(): void {
  // De keuzelijst met de soorten vaste kosten (huur, water, ...).
  const soortOpties: [string, string][] = toestand.gegevens.categorieen
    .filter((c) => c.soort === "vast")
    .map((c): [string, string] => [String(c.id), c.naam]);
  const gekozenSoort = leesVeld("vast-categorie");
  vulKeuzelijst("vast-categorie", soortOpties, gekozenSoort === "" ? soortOpties[0][0] : gekozenSoort);

  const lijst = element("lijst-vast");
  lijst.replaceChildren();
  const kosten = toestand.gegevens.vasteKosten.filter((k) => k.rekeningId === toestand.rekeningId);
  const perMaand = kosten.filter((k) => k.actief).reduce((som, k) => som + bedragPerMaand(k), 0);
  const actief = kosten.filter((k) => k.actief).length;
  element("vast-totaal").textContent =
    `${actief} ${actief === 1 ? "vaste kost" : "vaste kosten"}, samen ${formatteerBedrag(perMaand)} per maand`;
  if (kosten.length === 0) {
    lijst.append(maak("p", "text-zacht", "U voerde nog geen vaste kosten in."));
  }
  for (const kost of kosten) {
    // Bij een jaarlijkse kost tonen we ook het bedrag per maand (businessregel 1).
    const soort = toestand.gegevens.categorieen.find((c) => c.id === kost.categorieId);
    let ondertitel = kost.frequentie === "jaarlijks"
      ? `Eén keer per jaar ${formatteerBedrag(kost.bedrag)}. Dat is ${formatteerBedrag(bedragPerMaand(kost))} per maand.`
      : "Elke maand";
    ondertitel = `${soort?.naam ?? "Onbekend"} · ${ondertitel}`;
    if (!kost.actief) {
      ondertitel += " · gestopt, telt niet meer mee";
    }
    lijst.append(maakRij(kost.naam, ondertitel, formatteerBedrag(bedragPerMaand(kost)),
      () => {
        bewerkVastId = kost.id;
        vulVeld("vast-naam", kost.naam);
        vulVeld("vast-bedrag", kost.bedrag.toFixed(2).replaceAll(".", ","));
        vulVeld("vast-categorie", String(kost.categorieId));
        vulVeld("vast-frequentie", kost.frequentie);
        vulVeld("vast-actief", kost.actief ? "ja" : "nee");
        element("vast-titel").textContent = "Vaste kost wijzigen";
        element("vast-bewaar").textContent = "Wijziging bewaren";
        toon("vast-annuleer", true);
        focusOp("vast-naam");
      },
      () => openDialoog("Vaste kost verwijderen?",
        `Wilt u "${kost.naam}" verwijderen? Dit kan u niet ongedaan maken.`,
        "", "Ja, verwijderen", () => {
          toestand.gegevens.vasteKosten = toestand.gegevens.vasteKosten.filter((k) => k.id !== kost.id);
          leegVastFormulier();
          bewaarEnTeken("Uw vaste kost is verwijderd.");
        })));
  }
}

function verwerkVastFormulier(): void {
  if (toestand.rekeningId === null) {
    return;
  }
  const naam = leesVeld("vast-naam");
  const bedrag = leesBedrag(leesVeld("vast-bedrag"));
  const frequentie = leesVeld("vast-frequentie");
  const categorieId = Number(leesVeld("vast-categorie"));

  const tekstControle = controleerTekst(naam, "Vul in welke kost het is, bijvoorbeeld huur.");
  if (tekstControle.soort === "fout") {
    toonFout("fout-vast", tekstControle.reden);
    focusOp("vast-naam");
    return;
  }
  if (bedrag.soort === "fout") {
    toonFout("fout-vast", bedrag.reden);
    focusOp("vast-bedrag");
    return;
  }
  if (!toestand.gegevens.categorieen.some((c) => c.id === categorieId && c.soort === "vast")) {
    toonFout("fout-vast", "Kies een soort vaste kost.");
    focusOp("vast-categorie");
    return;
  }
  if (frequentie !== "maandelijks" && frequentie !== "jaarlijks") {
    toonFout("fout-vast", "Kies hoe vaak u dit betaalt.");
    focusOp("vast-frequentie");
    return;
  }

  const kost: VasteKost = {
    id: bewerkVastId ?? volgendId(toestand.gegevens.vasteKosten.map((k) => k.id)),
    rekeningId: toestand.rekeningId,
    categorieId: categorieId,
    naam: naam,
    bedrag: bedrag.waarde,
    frequentie: frequentie,
    actief: leesVeld("vast-actief") === "ja",
  };
  const wasWijziging = bewerkVastId !== null;
  // Bij een wijziging blijft de kost op dezelfde plaats in de lijst staan.
  if (wasWijziging) {
    toestand.gegevens.vasteKosten = toestand.gegevens.vasteKosten.map((k) => (k.id === kost.id ? kost : k));
  } else {
    toestand.gegevens.vasteKosten.push(kost);
  }
  leegVastFormulier();
  // Businessregel 6: is het budget voor deze soort vaste kost bijna op of op, dan zeggen we dat erbij.
  const waarschuwing = budgetWaarschuwing(toestand.gegevens, toestand.rekeningId, kost.categorieId, toestand.gekozenMaand);
  const bevestiging = wasWijziging ? "Uw wijziging is bewaard." : "Uw vaste kost is bewaard.";
  bewaarEnTeken(waarschuwing === "" ? bevestiging : `${bevestiging} ${waarschuwing}`);
}

// Koppelt de formulieren, de knoppen en de filters van dit scherm.
export function koppelUitgaven(): void {
  bijVerzenden("formulier-uitgave", verwerkUitgaveFormulier);
  bijVerzenden("formulier-vast", verwerkVastFormulier);
  bijKlik("uitgave-annuleer", leegUitgaveFormulier);
  bijKlik("vast-annuleer", leegVastFormulier);
  bijKlik("knop-filters", wisselFilters);
  // Zoeken en filteren werkt meteen terwijl de gebruiker typt of kiest.
  for (const id of ["filter-zoek", "filter-soort", "filter-categorie", "filter-maand"]) {
    element(id).addEventListener("input", tekenUitgaven);
  }
}
