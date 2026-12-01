// data.ts
// De testgegevens (dezelfde als database/02_testgegevens.sql), en het laden en
// bewaren in localStorage. Wat uit localStorage komt, wordt eerst nagekeken (hoofdstuk 10).

import type {
  Budget, Categorie, Contactbericht, Controle, Gebruiker, Gegevens, Inkomst, Maandsaldo, Rekening, Toegang,
  Uitgave, VasteKost, Vertrouwenspersoon, Weergave,
} from "./types";

// De sleutel eindigt op -4: sinds de budgetten en de berichten erbij kwamen, hebben de
// gegevens een andere vorm. Een oude opslag onder de vorige sleutel wordt niet meer gelezen.
const OPSLAG_SLEUTEL = "euroka-gegevens-4";
const WEERGAVE_SLEUTEL = "euroka-weergave";
const SESSIE_SLEUTEL = "euroka-aangemeld";
const KEUZE_SLEUTEL = "euroka-keuze";
const MELDING_SLEUTEL = "euroka-melding";

// In deze demo werkt elk account met hetzelfde testwachtwoord.
// Er wordt nergens een echt wachtwoord bewaard.
export const TEST_WACHTWOORD = "demo1234";

// Geeft een verse kopie van de testgegevens.
export function maakTestgegevens(): Gegevens {
  return {
    gebruikers: [
      { id: 1, voornaam: "Maria", naam: "Declercq", email: "maria.declercq@voorbeeld.be", wachtwoordHash: "fictieve-hash-001", weergave: "eenvoudig", tekstgrootte: "extra groot", alarmBedrag: 200, aangemaaktOp: "2026-09-01" },
      { id: 2, voornaam: "Roger", naam: "Vanhoutte", email: "roger.vanhoutte@voorbeeld.be", wachtwoordHash: "fictieve-hash-002", weergave: "eenvoudig", tekstgrootte: "groot", alarmBedrag: 300, aangemaaktOp: "2026-09-01" },
      { id: 3, voornaam: "Godelieve", naam: "Maes", email: "godelieve.maes@voorbeeld.be", wachtwoordHash: "fictieve-hash-003", weergave: "eenvoudig", tekstgrootte: "groot", alarmBedrag: 250, aangemaaktOp: "2026-09-03" },
      { id: 4, voornaam: "Andre", naam: "Lambrecht", email: "andre.lambrecht@voorbeeld.be", wachtwoordHash: "fictieve-hash-004", weergave: "standaard", tekstgrootte: "normaal", alarmBedrag: 250, aangemaaktOp: "2026-11-20" },
    ],
    rekeningen: [
      { id: 1, naam: "Zichtrekening Maria", beginsaldo: 420, koppelcode: "ROOS-4821", aangemaaktOp: "2026-09-01" },
      { id: 2, naam: "Gezamenlijke rekening Roger en Godelieve", beginsaldo: 1250, koppelcode: "TULP-7305", aangemaaktOp: "2026-09-01" },
      { id: 3, naam: "Zichtrekening Andre", beginsaldo: 0, koppelcode: "EIK-1946", aangemaaktOp: "2026-11-20" },
    ],
    toegangen: [
      { gebruikerId: 1, rekeningId: 1, rol: "eigenaar", sinds: "2026-09-01" },
      { gebruikerId: 2, rekeningId: 2, rol: "eigenaar", sinds: "2026-09-01" },
      { gebruikerId: 3, rekeningId: 2, rol: "partner", sinds: "2026-09-03" },
      { gebruikerId: 4, rekeningId: 3, rol: "eigenaar", sinds: "2026-11-20" },
    ],
    categorieen: [
      { id: 1, naam: "Boodschappen", soort: "noodzaak" },
      { id: 2, naam: "Apotheek en dokter", soort: "noodzaak" },
      { id: 3, naam: "Vervoer", soort: "noodzaak" },
      { id: 4, naam: "Kleding", soort: "noodzaak" },
      { id: 5, naam: "Uit eten", soort: "vrije tijd" },
      { id: 6, naam: "Hobby", soort: "vrije tijd" },
      { id: 7, naam: "Cadeaus", soort: "vrije tijd" },
      { id: 8, naam: "Uitstappen", soort: "vrije tijd" },
      { id: 9, naam: "Tuin", soort: "vrije tijd" },
      { id: 10, naam: "Sport", soort: "vrije tijd" },
      { id: 11, naam: "Andere uitgaven", soort: "vrije tijd" },
      { id: 12, naam: "Huur", soort: "vast" },
      { id: 13, naam: "Huislening", soort: "vast" },
      { id: 14, naam: "Autolening", soort: "vast" },
      { id: 15, naam: "Gas en elektriciteit", soort: "vast" },
      { id: 16, naam: "Water", soort: "vast" },
      { id: 17, naam: "Telefoon en internet", soort: "vast" },
      { id: 18, naam: "Verzekeringen", soort: "vast" },
      { id: 19, naam: "Belastingen", soort: "vast" },
      { id: 20, naam: "Ziekenfonds", soort: "vast" },
      { id: 21, naam: "Abonnementen", soort: "vast" },
      { id: 22, naam: "Andere vaste kosten", soort: "vast" },
    ],
    vertrouwenspersonen: [
      { id: 1, gebruikerId: 1, naam: "Katrien Declercq", relatie: "dochter", telefoon: "0470 12 34 56", magMeekijken: true },
      { id: 2, gebruikerId: 1, naam: "Luc Desmet", relatie: "buur", telefoon: "0471 22 33 44", magMeekijken: false },
      { id: 3, gebruikerId: 2, naam: "Pieter Vanhoutte", relatie: "zoon", telefoon: "0472 98 76 54", magMeekijken: true },
      { id: 4, gebruikerId: 3, naam: "Pieter Vanhoutte", relatie: "zoon", telefoon: "0472 98 76 54", magMeekijken: false },
    ],
    inkomsten: [
      { id: 1, rekeningId: 1, omschrijving: "Pensioen Maria", bedrag: 1650, datum: "2026-10-23" },
      { id: 2, rekeningId: 1, omschrijving: "Pensioen Maria", bedrag: 1650, datum: "2026-11-24" },
      { id: 3, rekeningId: 2, omschrijving: "Pensioen Roger", bedrag: 1890, datum: "2026-10-23" },
      { id: 4, rekeningId: 2, omschrijving: "Pensioen Godelieve", bedrag: 1480, datum: "2026-10-23" },
      { id: 5, rekeningId: 2, omschrijving: "Pensioen Roger", bedrag: 1890, datum: "2026-11-24" },
      { id: 6, rekeningId: 2, omschrijving: "Pensioen Godelieve", bedrag: 1480, datum: "2026-11-24" },
      { id: 7, rekeningId: 2, omschrijving: "Huur garage", bedrag: 75, datum: "2026-11-02" },
    ],
    vasteKosten: [
      { id: 1, rekeningId: 1, categorieId: 12, naam: "Huur", bedrag: 620, frequentie: "maandelijks", actief: true },
      { id: 2, rekeningId: 1, categorieId: 15, naam: "Elektriciteit en gas", bedrag: 135, frequentie: "maandelijks", actief: true },
      { id: 3, rekeningId: 1, categorieId: 16, naam: "Water", bedrag: 28, frequentie: "maandelijks", actief: true },
      { id: 4, rekeningId: 1, categorieId: 17, naam: "Telefoon en internet", bedrag: 49, frequentie: "maandelijks", actief: true },
      { id: 5, rekeningId: 1, categorieId: 20, naam: "Ziekenfonds", bedrag: 96, frequentie: "jaarlijks", actief: true },
      { id: 6, rekeningId: 1, categorieId: 18, naam: "Brandverzekering", bedrag: 228, frequentie: "jaarlijks", actief: true },
      { id: 7, rekeningId: 1, categorieId: 21, naam: "Krant", bedrag: 32, frequentie: "maandelijks", actief: false },
      { id: 8, rekeningId: 2, categorieId: 15, naam: "Elektriciteit en gas", bedrag: 160, frequentie: "maandelijks", actief: true },
      { id: 9, rekeningId: 2, categorieId: 16, naam: "Water", bedrag: 41, frequentie: "maandelijks", actief: true },
      { id: 10, rekeningId: 2, categorieId: 17, naam: "Telefoon en internet", bedrag: 62, frequentie: "maandelijks", actief: true },
      { id: 11, rekeningId: 2, categorieId: 18, naam: "Autoverzekering", bedrag: 540, frequentie: "jaarlijks", actief: true },
      { id: 12, rekeningId: 2, categorieId: 19, naam: "Verkeersbelasting", bedrag: 312, frequentie: "jaarlijks", actief: true },
      { id: 13, rekeningId: 2, categorieId: 19, naam: "Onroerende voorheffing", bedrag: 780, frequentie: "jaarlijks", actief: true },
    ],
    uitgaven: [
      { id: 1, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Supermarkt", bedrag: 64.35, datum: "2026-11-03" },
      { id: 2, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Bakker", bedrag: 8.2, datum: "2026-11-05" },
      { id: 3, rekeningId: 1, gebruikerId: 1, categorieId: 2, omschrijving: "Apotheek", bedrag: 23.9, datum: "2026-11-06" },
      { id: 4, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Supermarkt", bedrag: 71.1, datum: "2026-11-10" },
      { id: 5, rekeningId: 1, gebruikerId: 1, categorieId: 5, omschrijving: "Koffie met vriendinnen", bedrag: 12.5, datum: "2026-11-12" },
      { id: 6, rekeningId: 1, gebruikerId: 1, categorieId: 6, omschrijving: "Breiwol", bedrag: 27, datum: "2026-11-14" },
      { id: 7, rekeningId: 1, gebruikerId: 1, categorieId: 3, omschrijving: "Buskaart", bedrag: 17, datum: "2026-11-16" },
      { id: 8, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Markt", bedrag: 31.75, datum: "2026-11-18" },
      { id: 9, rekeningId: 1, gebruikerId: 1, categorieId: 7, omschrijving: "Verjaardag kleinzoon", bedrag: 40, datum: "2026-11-20" },
      { id: 10, rekeningId: 1, gebruikerId: 1, categorieId: 2, omschrijving: "Huisarts", bedrag: 30, datum: "2026-11-25" },
      { id: 11, rekeningId: 1, gebruikerId: 1, categorieId: 7, omschrijving: "Cadeaubon via telefoon", bedrag: 450, datum: "2026-11-27" },
      { id: 12, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Supermarkt", bedrag: 58.4, datum: "2026-10-06" },
      { id: 13, rekeningId: 1, gebruikerId: 1, categorieId: 5, omschrijving: "Restaurant", bedrag: 46, datum: "2026-10-18" },
      { id: 14, rekeningId: 2, gebruikerId: 2, categorieId: 1, omschrijving: "Supermarkt", bedrag: 92.6, datum: "2026-11-04" },
      { id: 15, rekeningId: 2, gebruikerId: 3, categorieId: 1, omschrijving: "Supermarkt", bedrag: 48.15, datum: "2026-11-05" },
      { id: 16, rekeningId: 2, gebruikerId: 2, categorieId: 3, omschrijving: "Tanken", bedrag: 68, datum: "2026-11-07" },
      { id: 17, rekeningId: 2, gebruikerId: 2, categorieId: 9, omschrijving: "Tuincentrum", bedrag: 54.9, datum: "2026-11-08" },
      { id: 18, rekeningId: 2, gebruikerId: 3, categorieId: 2, omschrijving: "Apotheek", bedrag: 41.3, datum: "2026-11-09" },
      { id: 19, rekeningId: 2, gebruikerId: 3, categorieId: 6, omschrijving: "Kruiswoordboekjes", bedrag: 9.8, datum: "2026-11-13" },
      { id: 20, rekeningId: 2, gebruikerId: 2, categorieId: 5, omschrijving: "Restaurant", bedrag: 78, datum: "2026-11-15" },
      { id: 21, rekeningId: 2, gebruikerId: 2, categorieId: 1, omschrijving: "Slager", bedrag: 36.4, datum: "2026-11-19" },
      { id: 22, rekeningId: 2, gebruikerId: 3, categorieId: 1, omschrijving: "Supermarkt", bedrag: 52.7, datum: "2026-11-21" },
      { id: 23, rekeningId: 2, gebruikerId: 2, categorieId: 8, omschrijving: "Daguitstap met de seniorenclub", bedrag: 45, datum: "2026-11-22" },
      { id: 24, rekeningId: 2, gebruikerId: 2, categorieId: 4, omschrijving: "Winterjas", bedrag: 129, datum: "2026-11-26" },
      { id: 25, rekeningId: 2, gebruikerId: 3, categorieId: 1, omschrijving: "Supermarkt", bedrag: 88.2, datum: "2026-10-08" },
      { id: 26, rekeningId: 2, gebruikerId: 2, categorieId: 3, omschrijving: "Tanken", bedrag: 71.5, datum: "2026-10-14" },
      { id: 27, rekeningId: 2, gebruikerId: 3, categorieId: 7, omschrijving: "Cadeau kleindochter", bedrag: 35, datum: "2026-10-20" },
    ],
    maandsaldi: [
      { rekeningId: 1, jaar: 2026, maand: 10, overschot: 686.6 },
      { rekeningId: 2, jaar: 2026, maand: 10, overschot: 2776.3 },
    ],
    budgetten: [
      { rekeningId: 1, categorieId: 1, bedrag: 200 },
      { rekeningId: 1, categorieId: 2, bedrag: 80 },
      { rekeningId: 1, categorieId: 5, bedrag: 50 },
      { rekeningId: 1, categorieId: 7, bedrag: 100 },
      { rekeningId: 2, categorieId: 1, bedrag: 400 },
      { rekeningId: 2, categorieId: 3, bedrag: 150 },
      { rekeningId: 2, categorieId: 4, bedrag: 120 },
      { rekeningId: 2, categorieId: 5, bedrag: 90 },
      { rekeningId: 1, categorieId: 12, bedrag: 650 },
      { rekeningId: 1, categorieId: 15, bedrag: 180 },
      { rekeningId: 2, categorieId: 18, bedrag: 60 },
      { rekeningId: 2, categorieId: 19, bedrag: 100 },
    ],
    contactberichten: [
      { id: 1, gebruikerId: 1, naam: "Maria Declercq", email: "maria.declercq@voorbeeld.be", onderwerp: "vraag", bericht: "Hoe kan ik mijn dochter laten meekijken op mijn rekening?", status: "beantwoord", verstuurdOp: "2026-11-12" },
      { id: 2, gebruikerId: 2, naam: "Roger Vanhoutte", email: "roger.vanhoutte@voorbeeld.be", onderwerp: "probleem", bericht: "De winterjas staat bij de verkeerde soort uitgave. Hoe pas ik dat aan?", status: "nieuw", verstuurdOp: "2026-11-27" },
      { id: 3, gebruikerId: null, naam: "Lea Bogaert", email: "lea.bogaert@voorbeeld.be", onderwerp: "account", bericht: "Ik wil een account maken, maar ik weet niet welk wachtwoord ik moet kiezen.", status: "nieuw", verstuurdOp: "2026-11-28" },
    ],
  };
}

// ---------- Nakijken wat uit localStorage komt (hoofdstuk 10) ----------
// Elke controle volgt les 10.4: eerst is het een object en niet null,
// dan per eigenschap: bestaat ze ("naam" in x), en heeft ze het juiste type (typeof)?
// De vorm "x is Gebruiker" komt uit les 10.5.

export function isGebruiker(x: unknown): x is Gebruiker {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "id" in x && typeof x.id === "number"
    && "voornaam" in x && typeof x.voornaam === "string"
    && "naam" in x && typeof x.naam === "string"
    && "email" in x && typeof x.email === "string"
    && "wachtwoordHash" in x && typeof x.wachtwoordHash === "string"
    && "weergave" in x && (x.weergave === "standaard" || x.weergave === "eenvoudig")
    && "tekstgrootte" in x && (x.tekstgrootte === "normaal" || x.tekstgrootte === "groot" || x.tekstgrootte === "extra groot")
    && "alarmBedrag" in x && typeof x.alarmBedrag === "number"
    && "aangemaaktOp" in x && typeof x.aangemaaktOp === "string";
}

export function isRekening(x: unknown): x is Rekening {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "id" in x && typeof x.id === "number"
    && "naam" in x && typeof x.naam === "string"
    && "beginsaldo" in x && typeof x.beginsaldo === "number"
    && "koppelcode" in x && typeof x.koppelcode === "string"
    && "aangemaaktOp" in x && typeof x.aangemaaktOp === "string";
}

export function isToegang(x: unknown): x is Toegang {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "gebruikerId" in x && typeof x.gebruikerId === "number"
    && "rekeningId" in x && typeof x.rekeningId === "number"
    && "rol" in x && (x.rol === "eigenaar" || x.rol === "partner")
    && "sinds" in x && typeof x.sinds === "string";
}

export function isCategorie(x: unknown): x is Categorie {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "id" in x && typeof x.id === "number"
    && "naam" in x && typeof x.naam === "string"
    && "soort" in x && (x.soort === "noodzaak" || x.soort === "vrije tijd" || x.soort === "vast");
}

export function isVertrouwenspersoon(x: unknown): x is Vertrouwenspersoon {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "id" in x && typeof x.id === "number"
    && "gebruikerId" in x && typeof x.gebruikerId === "number"
    && "naam" in x && typeof x.naam === "string"
    && "relatie" in x && typeof x.relatie === "string"
    && "telefoon" in x && typeof x.telefoon === "string"
    && "magMeekijken" in x && typeof x.magMeekijken === "boolean";
}

export function isInkomst(x: unknown): x is Inkomst {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "id" in x && typeof x.id === "number"
    && "rekeningId" in x && typeof x.rekeningId === "number"
    && "omschrijving" in x && typeof x.omschrijving === "string"
    && "bedrag" in x && typeof x.bedrag === "number"
    && "datum" in x && typeof x.datum === "string";
}

export function isVasteKost(x: unknown): x is VasteKost {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "id" in x && typeof x.id === "number"
    && "rekeningId" in x && typeof x.rekeningId === "number"
    && "categorieId" in x && typeof x.categorieId === "number"
    && "naam" in x && typeof x.naam === "string"
    && "bedrag" in x && typeof x.bedrag === "number"
    && "frequentie" in x && (x.frequentie === "maandelijks" || x.frequentie === "jaarlijks")
    && "actief" in x && typeof x.actief === "boolean";
}

export function isUitgave(x: unknown): x is Uitgave {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "id" in x && typeof x.id === "number"
    && "rekeningId" in x && typeof x.rekeningId === "number"
    && "gebruikerId" in x && typeof x.gebruikerId === "number"
    && "categorieId" in x && typeof x.categorieId === "number"
    && "omschrijving" in x && typeof x.omschrijving === "string"
    && "bedrag" in x && typeof x.bedrag === "number"
    && "datum" in x && typeof x.datum === "string";
}

export function isMaandsaldo(x: unknown): x is Maandsaldo {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "rekeningId" in x && typeof x.rekeningId === "number"
    && "jaar" in x && typeof x.jaar === "number"
    && "maand" in x && typeof x.maand === "number"
    && "overschot" in x && typeof x.overschot === "number";
}

export function isBudget(x: unknown): x is Budget {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "rekeningId" in x && typeof x.rekeningId === "number"
    && "categorieId" in x && typeof x.categorieId === "number"
    && "bedrag" in x && typeof x.bedrag === "number";
}

// gebruikerId is een getal, of null bij een bezoeker zonder account.
export function isContactbericht(x: unknown): x is Contactbericht {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "id" in x && typeof x.id === "number"
    && "gebruikerId" in x && (typeof x.gebruikerId === "number" || x.gebruikerId === null)
    && "naam" in x && typeof x.naam === "string"
    && "email" in x && typeof x.email === "string"
    && "onderwerp" in x && (x.onderwerp === "vraag" || x.onderwerp === "probleem" || x.onderwerp === "account" || x.onderwerp === "idee")
    && "bericht" in x && typeof x.bericht === "string"
    && "status" in x && (x.status === "nieuw" || x.status === "beantwoord")
    && "verstuurdOp" in x && typeof x.verstuurdOp === "string";
}

// Kijkt na of alles wat we inlazen de juiste vorm heeft: elf lijsten,
// en elk element van elke lijst doorstaat zijn eigen controle (les 10.6).
export function isGegevens(x: unknown): x is Gegevens {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "gebruikers" in x && Array.isArray(x.gebruikers) && x.gebruikers.every(isGebruiker)
    && "rekeningen" in x && Array.isArray(x.rekeningen) && x.rekeningen.every(isRekening)
    && "toegangen" in x && Array.isArray(x.toegangen) && x.toegangen.every(isToegang)
    && "categorieen" in x && Array.isArray(x.categorieen) && x.categorieen.every(isCategorie)
    && "vertrouwenspersonen" in x && Array.isArray(x.vertrouwenspersonen) && x.vertrouwenspersonen.every(isVertrouwenspersoon)
    && "inkomsten" in x && Array.isArray(x.inkomsten) && x.inkomsten.every(isInkomst)
    && "vasteKosten" in x && Array.isArray(x.vasteKosten) && x.vasteKosten.every(isVasteKost)
    && "uitgaven" in x && Array.isArray(x.uitgaven) && x.uitgaven.every(isUitgave)
    && "maandsaldi" in x && Array.isArray(x.maandsaldi) && x.maandsaldi.every(isMaandsaldo)
    && "budgetten" in x && Array.isArray(x.budgetten) && x.budgetten.every(isBudget)
    && "contactberichten" in x && Array.isArray(x.contactberichten) && x.contactberichten.every(isContactbericht);
}

// ---------- Laden en bewaren ----------

// Wat laadGegevens teruggeeft: de gegevens, en of we moesten terugvallen op de testgegevens.
interface LaadResultaat {
  gegevens: Gegevens;
  teruggevallen: boolean;
}

// Leest de gegevens uit localStorage. Staat er niets, dan beginnen we met de testgegevens.
// Is de opslag stuk, dan vallen we terug op de testgegevens en melden we dat.
export function laadGegevens(): LaadResultaat {
  try {
    const tekst = localStorage.getItem(OPSLAG_SLEUTEL);
    if (tekst === null) {
      return { gegevens: maakTestgegevens(), teruggevallen: false };
    }
    const ingelezen: unknown = JSON.parse(tekst);
    if (isGegevens(ingelezen)) {
      return { gegevens: ingelezen, teruggevallen: false };
    }
    return { gegevens: maakTestgegevens(), teruggevallen: true };
  } catch (e) {
    return { gegevens: maakTestgegevens(), teruggevallen: true };
  }
}

// Bewaart alle gegevens als JSON in localStorage.
export function bewaarGegevens(gegevens: Gegevens): Controle {
  try {
    localStorage.setItem(OPSLAG_SLEUTEL, JSON.stringify(gegevens));
    return { soort: "ok" };
  } catch (e) {
    return { soort: "fout", reden: "Bewaren is niet gelukt. Uw browser laat geen opslag toe of de opslag is vol." };
  }
}

// Onthoudt wie aangemeld is (alleen het nummer van het account).
export function bewaarSessie(gebruikerId: number | null): void {
  try {
    if (gebruikerId === null) {
      localStorage.removeItem(SESSIE_SLEUTEL);
    } else {
      localStorage.setItem(SESSIE_SLEUTEL, String(gebruikerId));
    }
  } catch (e) {
    // Lukt dit niet, dan moet de gebruiker zich de volgende keer opnieuw aanmelden.
  }
}

// Leest wie aangemeld was. Geeft null als er niemand aangemeld was.
export function laadSessie(): number | null {
  try {
    const tekst = localStorage.getItem(SESSIE_SLEUTEL);
    if (tekst === null) {
      return null;
    }
    const nummer = Number(tekst);
    return Number.isNaN(nummer) ? null : nummer;
  } catch (e) {
    return null;
  }
}

// Onthoudt de gekozen weergave van dit toestel, voor wie nog niet aangemeld is.
export function bewaarWeergave(weergave: Weergave): void {
  try {
    localStorage.setItem(WEERGAVE_SLEUTEL, weergave);
  } catch (e) {
    // Lukt dit niet, dan start de app de volgende keer in de standaardweergave.
  }
}

// Leest de weergave van dit toestel. Zonder keuze is dat de standaardweergave.
export function laadWeergave(): Weergave {
  try {
    return localStorage.getItem(WEERGAVE_SLEUTEL) === "eenvoudig" ? "eenvoudig" : "standaard";
  } catch (e) {
    return "standaard";
  }
}

// ---------- Onthouden tussen twee pagina's ----------
// Elke pagina is een eigen HTML-bestand. Bij een klik in het menu laadt de browser een nieuwe
// pagina en begint het script opnieuw. Wat moet blijven, staat daarom in localStorage:
// wie aangemeld is (hierboven), welke rekening en maand gekozen zijn, en de melding
// die de volgende pagina moet tonen.

// De gekozen rekening en maand. rekeningId is null als er nog geen keuze is.
export interface Keuze {
  rekeningId: number | null;
  maand: string;
}

export function bewaarKeuze(rekeningId: number | null, maand: string): void {
  try {
    const keuze: Keuze = { rekeningId: rekeningId, maand: maand };
    localStorage.setItem(KEUZE_SLEUTEL, JSON.stringify(keuze));
  } catch (e) {
    // Lukt dit niet, dan begint de volgende pagina met de eerste rekening en de nieuwste maand.
  }
}

// Kijkt na of wat we inlazen de vorm van een Keuze heeft (les 10.4).
function isKeuze(x: unknown): x is Keuze {
  if (typeof x !== "object" || x === null) {
    return false;
  }
  return "rekeningId" in x && (typeof x.rekeningId === "number" || x.rekeningId === null)
    && "maand" in x && typeof x.maand === "string";
}

// Leest de gekozen rekening en maand. Zonder geldige keuze: geen rekening en een lege maand.
export function laadKeuze(): Keuze {
  try {
    const tekst = localStorage.getItem(KEUZE_SLEUTEL);
    if (tekst !== null) {
      const ingelezen: unknown = JSON.parse(tekst);
      if (isKeuze(ingelezen)) {
        return ingelezen;
      }
    }
  } catch (e) {
    // Onleesbaar: we doen alsof er geen keuze is.
  }
  return { rekeningId: null, maand: "" };
}

// Zet een melding klaar voor de volgende pagina, bijvoorbeeld "U bent afgemeld."
export function bewaarMelding(tekst: string): void {
  try {
    localStorage.setItem(MELDING_SLEUTEL, tekst);
  } catch (e) {
    // Lukt dit niet, dan toont de volgende pagina geen melding.
  }
}

// Haalt de klaargezette melding op en gooit ze meteen weg, zodat ze maar één keer verschijnt.
export function haalMelding(): string {
  try {
    const tekst = localStorage.getItem(MELDING_SLEUTEL);
    localStorage.removeItem(MELDING_SLEUTEL);
    return tekst === null ? "" : tekst;
  } catch (e) {
    return "";
  }
}
