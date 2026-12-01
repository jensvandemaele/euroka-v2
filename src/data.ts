// data.ts
// Twee dingen die niet met Supabase praten:
// 1. de type guards: alles wat van buiten komt (uit Supabase of uit localStorage) wordt
//    eerst nagekeken (hoofdstuk 10);
// 2. wat de browser zelf onthoudt tussen twee pagina's: de weergave, de gekozen rekening
//    en maand, en de melding voor de volgende pagina.
// Het praten met Supabase staat in database.ts.

import type {
  Budget, Categorie, Contactbericht, Gebruiker, Gegevens, Inkomst, Maandsaldo, Rekening, Toegang,
  Uitgave, VasteKost, Vertrouwenspersoon, Weergave,
} from "./types";

const WEERGAVE_SLEUTEL = "euroka-weergave";
const KEUZE_SLEUTEL = "euroka-keuze";
const MELDING_SLEUTEL = "euroka-melding";

// ---------- Nakijken wat van buiten komt (hoofdstuk 10) ----------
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
    && "authId" in x && (typeof x.authId === "string" || x.authId === null)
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

// Een lege verzameling gegevens: het vertrekpunt vóór er iets uit Supabase geladen is.
export function legeGegevens(): Gegevens {
  return {
    gebruikers: [], rekeningen: [], toegangen: [], categorieen: [], vertrouwenspersonen: [],
    inkomsten: [], vasteKosten: [], uitgaven: [], maandsaldi: [], budgetten: [], contactberichten: [],
  };
}

// ---------- Wat de browser onthoudt ----------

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
// pagina en begint het script opnieuw. Wat moet blijven, staat daarom in localStorage
// (wie aangemeld is, onthoudt de bibliotheek van Supabase zelf, ook in localStorage):
// welke rekening en maand gekozen zijn, en de melding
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
