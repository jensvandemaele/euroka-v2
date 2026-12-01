// types.ts
// Eén type per tabel van de database "euroka" (zie database/01_structuur.sql).
// De namen zijn dezelfde als in SQL, maar in camelCase.

type Tekstgrootte = "normaal" | "groot" | "extra groot";
type Weergave = "standaard" | "eenvoudig";
// "vast" is een soort vaste kost (huur, water, ...); de twee andere zijn soorten uitgaven.
type Soort = "noodzaak" | "vrije tijd" | "vast";
type Frequentie = "maandelijks" | "jaarlijks";
type Rol = "eigenaar" | "partner";
type Onderwerp = "vraag" | "probleem" | "account" | "idee";
type BerichtStatus = "nieuw" | "beantwoord";

interface Gebruiker {
  id: number;
  voornaam: string;
  naam: string;
  email: string;
  wachtwoordHash: string;
  weergave: Weergave;
  tekstgrootte: Tekstgrootte;
  alarmBedrag: number;
  aangemaaktOp: string;
}

interface Rekening {
  id: number;
  naam: string;
  beginsaldo: number;
  koppelcode: string;
  aangemaaktOp: string;
}

interface Toegang {
  gebruikerId: number;
  rekeningId: number;
  rol: Rol;
  sinds: string;
}

interface Categorie {
  id: number;
  naam: string;
  soort: Soort;
}

interface Vertrouwenspersoon {
  id: number;
  gebruikerId: number;
  naam: string;
  relatie: string;
  telefoon: string;
  magMeekijken: boolean;
}

interface Inkomst {
  id: number;
  rekeningId: number;
  omschrijving: string;
  bedrag: number;
  datum: string;
}

interface VasteKost {
  id: number;
  rekeningId: number;
  categorieId: number;
  naam: string;
  bedrag: number;
  frequentie: Frequentie;
  actief: boolean;
}

interface Uitgave {
  id: number;
  rekeningId: number;
  gebruikerId: number;
  categorieId: number;
  omschrijving: string;
  bedrag: number;
  datum: string;
}

interface Maandsaldo {
  rekeningId: number;
  jaar: number;
  maand: number;
  overschot: number;
}

// Hoeveel er elke maand hoogstens naar één categorie mag gaan.
interface Budget {
  rekeningId: number;
  categorieId: number;
  bedrag: number;
}

// Een bericht van het scherm "Contact en hulp".
// gebruikerId is null als een bezoeker zonder account het bericht stuurde.
interface Contactbericht {
  id: number;
  gebruikerId: number | null;
  naam: string;
  email: string;
  onderwerp: Onderwerp;
  bericht: string;
  status: BerichtStatus;
  verstuurdOp: string;
}

// Alle gegevens van de app samen: één lijst per tabel.
interface Gegevens {
  gebruikers: Gebruiker[];
  rekeningen: Rekening[];
  toegangen: Toegang[];
  categorieen: Categorie[];
  vertrouwenspersonen: Vertrouwenspersoon[];
  inkomsten: Inkomst[];
  vasteKosten: VasteKost[];
  uitgaven: Uitgave[];
  maandsaldi: Maandsaldo[];
  budgetten: Budget[];
  contactberichten: Contactbericht[];
}

// Een fout als waarde (les 9.8): een Result-type met het etiket soort.
// Gelukt met een getal, of mislukt met de reden.
type GetalResultaat =
  | { soort: "ok"; waarde: number }
  | { soort: "fout"; reden: string };

// Een controle zonder waarde: in orde, of niet in orde met de reden.
type Controle =
  | { soort: "ok" }
  | { soort: "fout"; reden: string };

// De vier delen van het cirkeldiagram, plus de inkomsten.
interface MaandOverzicht {
  inkomsten: number;
  vast: number;
  noodzaak: number;
  vrijeTijd: number;
  nogTeBesteden: number;
}

// Het totaal van de uitgaven in één categorie (voor "Uitgaven per soort").
interface CategorieTotaal {
  naam: string;
  soort: Soort;
  totaal: number;
}

// De toestand van een budget (businessregel 6).
type BudgetToestand = "binnen budget" | "bijna op" | "overschreden";

// Eén budget met wat er in de gekozen maand al van gebruikt is.
interface BudgetOverzicht {
  categorieId: number;
  naam: string;
  budget: number;
  uitgegeven: number;
  procent: number;
  toestand: BudgetToestand;
}
