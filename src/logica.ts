// logica.ts
// Berekeningen, validatie en de businessregels. Dit bestand raakt de pagina (DOM) niet aan:
// elke functie krijgt gegevens binnen en geeft een antwoord terug.

import type {
  BudgetOverzicht, BudgetToestand, CategorieTotaal, Controle, Gebruiker, Gegevens, GetalResultaat,
  MaandOverzicht, Rekening, Uitgave, VasteKost,
} from "./types";

const MAANDNAMEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli",
  "augustus", "september", "oktober", "november", "december"];

// ---------- Kleine hulpfuncties ----------

// Rondt een getal af op een geheel getal. Math.floor (les 1.9) kapt af naar beneden;
// met een half erbij wordt dat gewoon afronden.
export function rondGeheel(getal: number): number {
  return Math.floor(getal + 0.5);
}

// Rondt een bedrag af op twee cijfers na de komma.
export function rondAf(bedrag: number): number {
  return rondGeheel(bedrag * 100) / 100;
}

// Maakt van 1234.5 de tekst "€ 1.234,50", zoals we in België schrijven.
export function formatteerBedrag(bedrag: number): string {
  const teken = bedrag < 0 ? "-" : "";
  const delen = rondAf(bedrag < 0 ? -bedrag : bedrag).toFixed(2).split(".");
  const cijfers = delen[0];
  let metPunten = "";
  for (let i = 0; i < cijfers.length; i++) {
    const nogTeGaan = cijfers.length - i;
    if (i > 0 && nogTeGaan % 3 === 0) {
      metPunten += ".";
    }
    metPunten += cijfers[i];
  }
  return `€ ${teken}${metPunten},${delen[1]}`;
}

// Maakt van "2026-11-27" de tekst "27 november 2026".
export function formatteerDatum(datum: string): string {
  const delen = datum.split("-");
  if (delen.length !== 3) {
    return datum;
  }
  return `${Number(delen[2])} ${MAANDNAMEN[Number(delen[1]) - 1]} ${delen[0]}`;
}

// Maakt van "2026-11" de tekst "november 2026".
export function formatteerMaand(maand: string): string {
  const delen = maand.split("-");
  if (delen.length !== 2) {
    return maand;
  }
  return `${MAANDNAMEN[Number(delen[1]) - 1]} ${delen[0]}`;
}

// Zet een getal om naar twee tekens: 3 wordt "03".
export function tweeCijfers(getal: number): string {
  return getal < 10 ? `0${getal}` : String(getal);
}

// Geeft de datum van vandaag als "2026-11-30".
export function vandaag(): string {
  const nu = new Date();
  return `${nu.getFullYear()}-${tweeCijfers(nu.getMonth() + 1)}-${tweeCijfers(nu.getDate())}`;
}

// Geeft de maand van een datum: "2026-11-27" wordt "2026-11".
export function maandVan(datum: string): string {
  return datum.slice(0, 7);
}

// Geeft de maand vóór een maand: "2026-01" wordt "2025-12".
export function vorigeMaand(maand: string): string {
  const delen = maand.split("-");
  const jaar = Number(delen[0]);
  const nummer = Number(delen[1]);
  if (nummer === 1) {
    return `${jaar - 1}-12`;
  }
  return `${jaar}-${tweeCijfers(nummer - 1)}`;
}

// Geeft de maand na een maand: "2026-12" wordt "2027-01".
export function volgendeMaand(maand: string): string {
  const delen = maand.split("-");
  const jaar = Number(delen[0]);
  const nummer = Number(delen[1]);
  if (nummer === 12) {
    return `${jaar + 1}-01`;
  }
  return `${jaar}-${tweeCijfers(nummer + 1)}`;
}

// Geeft het volgende vrije nummer voor een nieuwe rij (zoals IDENTITY in de database).
export function volgendId(ids: number[]): number {
  let hoogste = 0;
  for (const id of ids) {
    if (id > hoogste) {
      hoogste = id;
    }
  }
  return hoogste + 1;
}

// Maakt een koppelcode voor een nieuwe rekening, bijvoorbeeld "REK-1548".
export function maakKoppelcode(rekeningId: number): string {
  return `REK-${1000 + rekeningId * 137}`;
}

// ---------- Validatie ----------

// Leest een bedrag dat de gebruiker intikte. Een komma mag: "12,50" wordt 12.5.
export function leesBedrag(tekst: string): GetalResultaat {
  const schoon = tekst.trim().replaceAll(",", ".");
  if (schoon === "") {
    return { soort: "fout", reden: "Vul een bedrag in, bijvoorbeeld 12,50." };
  }
  const getal = Number(schoon);
  if (Number.isNaN(getal)) {
    return { soort: "fout", reden: "Het bedrag mag alleen cijfers en een komma bevatten, bijvoorbeeld 12,50." };
  }
  if (getal <= 0) {
    return { soort: "fout", reden: "Het bedrag moet groter zijn dan 0." };
  }
  const delen = schoon.split(".");
  if (delen.length === 2 && delen[1].length > 2) {
    return { soort: "fout", reden: "Een bedrag heeft hoogstens twee cijfers na de komma." };
  }
  return { soort: "ok", waarde: getal };
}

// Een tekstveld mag niet leeg zijn. foutTekst zegt wat de gebruiker moet invullen.
export function controleerTekst(tekst: string, foutTekst: string): Controle {
  if (tekst.trim() === "") {
    return { soort: "fout", reden: foutTekst };
  }
  return { soort: "ok" };
}

// Een datum moet ingevuld zijn en mag niet in de toekomst liggen.
export function controleerDatum(datum: string, datumVandaag: string): Controle {
  if (datum === "") {
    return { soort: "fout", reden: "Kies een datum." };
  }
  if (datum > datumVandaag) {
    return { soort: "fout", reden: "De datum mag niet in de toekomst liggen." };
  }
  return { soort: "ok" };
}

// Een e-mailadres heeft een @, met tekst ervoor en een punt erna.
export function controleerEmailVorm(email: string): Controle {
  const delen = email.trim().toLowerCase().split("@");
  if (delen.length !== 2 || delen[0] === "" || !delen[1].includes(".")) {
    return { soort: "fout", reden: "Vul een e-mailadres in, bijvoorbeeld naam@voorbeeld.be." };
  }
  return { soort: "ok" };
}

// Voor een nieuw account: het e-mailadres heeft de juiste vorm en is nog niet in gebruik.
export function controleerEmail(email: string, gebruikers: Gebruiker[]): Controle {
  const schoon = email.trim().toLowerCase();
  const vorm = controleerEmailVorm(schoon);
  if (vorm.soort === "fout") {
    return vorm;
  }
  if (gebruikers.some((g) => g.email.toLowerCase() === schoon)) {
    return { soort: "fout", reden: "Met dit e-mailadres bestaat al een account. Meld u aan." };
  }
  return { soort: "ok" };
}

// Een bericht van het contactscherm is minstens 10 en hoogstens 2000 tekens lang.
const MIN_BERICHT = 10;
const MAX_BERICHT = 2000;

export function controleerBericht(tekst: string): Controle {
  const lengte = tekst.trim().length;
  if (lengte < MIN_BERICHT) {
    return { soort: "fout", reden: `Schrijf uw bericht in minstens ${MIN_BERICHT} tekens. Vertel wat u wilde doen en wat er gebeurde.` };
  }
  if (lengte > MAX_BERICHT) {
    return { soort: "fout", reden: `Uw bericht is te lang. Het mag hoogstens ${MAX_BERICHT} tekens tellen.` };
  }
  return { soort: "ok" };
}

// ---------- Businessregel 1: de jaarlijkse kost ----------

// Een jaarlijkse kost telt elke maand voor een twaalfde mee.
export function bedragPerMaand(kost: VasteKost): number {
  if (kost.frequentie === "jaarlijks") {
    return rondAf(kost.bedrag / 12);
  }
  return kost.bedrag;
}

// ---------- Businessregel 3: nog te besteden (het cirkeldiagram) ----------

// Berekent voor één rekening en één maand de vier delen van het cirkeldiagram.
// Dit is dezelfde berekening als query 8 in database/03_queries.sql.
export function berekenMaand(gegevens: Gegevens, rekeningId: number, maand: string): MaandOverzicht {
  const inkomsten = gegevens.inkomsten
    .filter((i) => i.rekeningId === rekeningId && maandVan(i.datum) === maand)
    .reduce((som, i) => som + i.bedrag, 0);

  // Het vaste deel is de som van de niet-afgeronde twaalfden, zoals in SQL.
  const vast = gegevens.vasteKosten
    .filter((k) => k.rekeningId === rekeningId && k.actief)
    .reduce((som, k) => som + (k.frequentie === "jaarlijks" ? k.bedrag / 12 : k.bedrag), 0);

  let noodzaak = 0;
  let vrijeTijd = 0;
  for (const uitgave of gegevens.uitgaven) {
    if (uitgave.rekeningId === rekeningId && maandVan(uitgave.datum) === maand) {
      const categorie = gegevens.categorieen.find((c) => c.id === uitgave.categorieId);
      if (categorie !== undefined && categorie.soort === "noodzaak") {
        noodzaak += uitgave.bedrag;
      } else {
        vrijeTijd += uitgave.bedrag;
      }
    }
  }

  return {
    inkomsten: rondAf(inkomsten),
    vast: rondAf(vast),
    noodzaak: rondAf(noodzaak),
    vrijeTijd: rondAf(vrijeTijd),
    nogTeBesteden: rondAf(inkomsten - vast - noodzaak - vrijeTijd),
  };
}

// Telt de uitgaven van één maand op per categorie, de grootste eerst.
// Dit is dezelfde berekening als query 6 in database/03_queries.sql.
export function totaalPerCategorie(gegevens: Gegevens, rekeningId: number, maand: string): CategorieTotaal[] {
  const totalen = new Map<number, number>();
  for (const uitgave of gegevens.uitgaven) {
    if (uitgave.rekeningId === rekeningId && maandVan(uitgave.datum) === maand) {
      totalen.set(uitgave.categorieId, (totalen.get(uitgave.categorieId) ?? 0) + uitgave.bedrag);
    }
  }
  const lijst: CategorieTotaal[] = [];
  for (const [categorieId, totaal] of totalen) {
    const categorie = gegevens.categorieen.find((c) => c.id === categorieId);
    if (categorie !== undefined) {
      lijst.push({ naam: categorie.naam, soort: categorie.soort, totaal: rondAf(totaal) });
    }
  }
  return lijst.sort((a, b) => b.totaal - a.totaal);
}

// ---------- Businessregel 2: de "klopt dit?"-controle ----------

// Is deze uitgave groter dan het alarmbedrag van de gebruiker?
export function isGrootBedrag(bedrag: number, gebruiker: Gebruiker): boolean {
  return bedrag > gebruiker.alarmBedrag;
}

// ---------- Businessregel 4: de zichtrekening en een maand afsluiten ----------

// Het saldo: het beginsaldo plus het overschot van elke afgesloten maand (query 9).
export function berekenSaldo(gegevens: Gegevens, rekeningId: number): number {
  const rekening = gegevens.rekeningen.find((r) => r.id === rekeningId);
  const begin = rekening === undefined ? 0 : rekening.beginsaldo;
  const overschotten = gegevens.maandsaldi
    .filter((m) => m.rekeningId === rekeningId)
    .reduce((som, m) => som + m.overschot, 0);
  return rondAf(begin + overschotten);
}

// Is deze maand al afgesloten voor deze rekening?
export function isAfgesloten(gegevens: Gegevens, rekeningId: number, maand: string): boolean {
  return gegevens.maandsaldi.some((m) =>
    m.rekeningId === rekeningId && `${m.jaar}-${tweeCijfers(m.maand)}` === maand);
}

// Een maand afsluiten kan maar één keer, en alleen als de maand voorbij is.
export function magAfsluiten(gegevens: Gegevens, rekeningId: number, maand: string, datumVandaag: string): Controle {
  if (maand >= maandVan(datumVandaag)) {
    return { soort: "fout", reden: "U kan een maand pas afsluiten als ze voorbij is." };
  }
  if (isAfgesloten(gegevens, rekeningId, maand)) {
    return { soort: "fout", reden: "Deze maand is al afgesloten." };
  }
  return { soort: "ok" };
}

// Geeft de maanden met inkomsten of uitgaven voor een rekening, de nieuwste eerst.
export function maandenMetGegevens(gegevens: Gegevens, rekeningId: number, datumVandaag: string): string[] {
  const maanden = new Set<string>();
  maanden.add(maandVan(datumVandaag));
  for (const inkomst of gegevens.inkomsten) {
    if (inkomst.rekeningId === rekeningId) {
      maanden.add(maandVan(inkomst.datum));
    }
  }
  for (const uitgave of gegevens.uitgaven) {
    if (uitgave.rekeningId === rekeningId) {
      maanden.add(maandVan(uitgave.datum));
    }
  }
  const lijst: string[] = [];
  for (const maand of maanden) {
    lijst.push(maand);
  }
  // localeCompare (les 4.8) vergelijkt twee teksten; b voor a geeft de nieuwste maand eerst.
  return lijst.sort((a, b) => b.localeCompare(a));
}

// Heeft deze rekening in deze maand inkomsten of uitgaven?
export function heeftGegevens(gegevens: Gegevens, rekeningId: number, maand: string): boolean {
  return gegevens.inkomsten.some((i) => i.rekeningId === rekeningId && maandVan(i.datum) === maand)
    || gegevens.uitgaven.some((u) => u.rekeningId === rekeningId && maandVan(u.datum) === maand);
}

// Met welke maand opent het overzicht? De nieuwste maand waarin iets ingevoerd is.
// Zo begint u in een nieuwe maand niet met een leeg scherm. Is er nog niets, dan deze maand.
export function startMaand(gegevens: Gegevens, rekeningId: number, datumVandaag: string): string {
  for (const maand of maandenMetGegevens(gegevens, rekeningId, datumVandaag)) {
    if (heeftGegevens(gegevens, rekeningId, maand)) {
      return maand;
    }
  }
  return maandVan(datumVandaag);
}

// Leest de maand uit de maandkiezer ("2026-11"). Is het veld leeg, staat er iets anders
// in of ligt de maand in de toekomst, dan geven we de maand van vandaag terug.
export function leesMaand(tekst: string, datumVandaag: string): string {
  const dezeMaand = maandVan(datumVandaag);
  const delen = tekst.split("-");
  if (tekst.length !== 7 || delen.length !== 2) {
    return dezeMaand;
  }
  const jaar = Number(delen[0]);
  const nummer = Number(delen[1]);
  if (Number.isNaN(jaar) || Number.isNaN(nummer) || nummer < 1 || nummer > 12) {
    return dezeMaand;
  }
  if (tekst > dezeMaand) {
    return dezeMaand;
  }
  return tekst;
}

// ---------- Businessregel 5: toegang tot rekeningen ----------

// Geeft de rekeningen waartoe een gebruiker toegang heeft.
export function rekeningenVan(gegevens: Gegevens, gebruikerId: number): Rekening[] {
  const nummers = gegevens.toegangen
    .filter((t) => t.gebruikerId === gebruikerId)
    .map((t) => t.rekeningId);
  return gegevens.rekeningen.filter((r) => nummers.includes(r.id));
}

// Heeft deze gebruiker toegang tot deze rekening?
export function heeftToegang(gegevens: Gegevens, gebruikerId: number, rekeningId: number): boolean {
  return gegevens.toegangen.some((t) => t.gebruikerId === gebruikerId && t.rekeningId === rekeningId);
}

// Verbinden met een rekening kan alleen met een bestaande koppelcode, en niet twee keer.
// Geeft het nummer van de rekening terug als het mag.
export function zoekRekeningMetCode(gegevens: Gegevens, gebruikerId: number, code: string): GetalResultaat {
  const schoon = code.trim().toUpperCase();
  if (schoon === "") {
    return { soort: "fout", reden: "Vul de koppelcode in die u van uw partner kreeg." };
  }
  const rekening = gegevens.rekeningen.find((r) => r.koppelcode === schoon);
  if (rekening === undefined) {
    return { soort: "fout", reden: "Deze koppelcode bestaat niet. Kijk de code na en probeer opnieuw." };
  }
  if (heeftToegang(gegevens, gebruikerId, rekening.id)) {
    return { soort: "fout", reden: "U bent al verbonden met deze rekening." };
  }
  return { soort: "ok", waarde: rekening.id };
}

// ---------- Businessregel 6: budgetbewaking ----------

// Vanaf dit percentage van een budget waarschuwt de app.
const WAARSCHUW_VANAF_PROCENT = 80;

// De vaste kosten van één soort (bijvoorbeeld "Verzekeringen") die nog lopen, per maand.
// Een jaarlijkse kost telt voor een twaalfde (businessregel 1). Dit is query 24.
export function vasteKostenInCategorie(gegevens: Gegevens, rekeningId: number, categorieId: number): number {
  const totaal = gegevens.vasteKosten
    .filter((k) => k.rekeningId === rekeningId && k.categorieId === categorieId && k.actief)
    .reduce((som, k) => som + (k.frequentie === "jaarlijks" ? k.bedrag / 12 : k.bedrag), 0);
  return rondAf(totaal);
}

// Telt de uitgaven van één categorie in één maand op. Bij een wijziging geeft u in
// zonderUitgaveId het nummer van de uitgave die niet mag meetellen; anders 0.
export function uitgegevenInCategorie(gegevens: Gegevens, rekeningId: number, categorieId: number, maand: string, zonderUitgaveId: number): number {
  const totaal = gegevens.uitgaven
    .filter((u) => u.rekeningId === rekeningId && u.categorieId === categorieId
      && maandVan(u.datum) === maand && u.id !== zonderUitgaveId)
    .reduce((som, u) => som + u.bedrag, 0);
  return rondAf(totaal);
}

// Onder 80 % is een budget in orde, vanaf 80 % is het bijna op, vanaf 100 % is het overschreden.
// We vergelijken in centen (gehele getallen), zodat 0,1 + 0,2 geen afrondingsfout geeft.
export function bepaalToestand(uitgegeven: number, budget: number): BudgetToestand {
  const uitgegevenCenten = rondGeheel(uitgegeven * 100);
  const budgetCenten = rondGeheel(budget * 100);
  if (uitgegevenCenten >= budgetCenten) {
    return "overschreden";
  }
  if (uitgegevenCenten * 100 >= budgetCenten * WAARSCHUW_VANAF_PROCENT) {
    return "bijna op";
  }
  return "binnen budget";
}

// Geeft elk budget van een rekening met wat er in die maand al van gebruikt is.
// Bij een soort uitgave tellen de uitgaven van die maand (query 18); bij een soort vaste
// kost tellen de vaste kosten die nog lopen, elke maand dezelfde (query 24).
// Het budget dat het meest gebruikt is, staat eerst.
export function budgettenVanMaand(gegevens: Gegevens, rekeningId: number, maand: string): BudgetOverzicht[] {
  const lijst: BudgetOverzicht[] = [];
  for (const budget of gegevens.budgetten) {
    const categorie = gegevens.categorieen.find((c) => c.id === budget.categorieId);
    if (budget.rekeningId === rekeningId && categorie !== undefined) {
      const uitgegeven = categorie.soort === "vast"
        ? vasteKostenInCategorie(gegevens, rekeningId, budget.categorieId)
        : uitgegevenInCategorie(gegevens, rekeningId, budget.categorieId, maand, 0);
      lijst.push({
        categorieId: budget.categorieId,
        naam: categorie.naam,
        budget: budget.bedrag,
        uitgegeven: uitgegeven,
        procent: rondGeheel((uitgegeven / budget.bedrag) * 100),
        toestand: bepaalToestand(uitgegeven, budget.bedrag),
      });
    }
  }
  return lijst.sort((a, b) => b.procent - a.procent);
}

// Een budget toevoegen kan maar één keer per categorie en per rekening,
// zoals de samengestelde sleutel van de tabel budget.
export function magBudgetToevoegen(gegevens: Gegevens, rekeningId: number, categorieId: number): Controle {
  if (gegevens.budgetten.some((b) => b.rekeningId === rekeningId && b.categorieId === categorieId)) {
    return { soort: "fout", reden: "Hiervoor bestaat al een budget. Kies Wijzigen bij dat budget." };
  }
  return { soort: "ok" };
}

// ---------- Businessregel 7: controle bij invoer ----------

// Hoeveel komt deze uitgave boven het budget van haar categorie uit?
// Geeft 0 als ze past, als ze het budget exact bereikt of als er geen budget is (query 19).
export function bedragBovenBudget(gegevens: Gegevens, uitgave: Uitgave): number {
  const budget = gegevens.budgetten.find((b) =>
    b.rekeningId === uitgave.rekeningId && b.categorieId === uitgave.categorieId);
  if (budget === undefined) {
    return 0;
  }
  const alUitgegeven = uitgegevenInCategorie(gegevens, uitgave.rekeningId, uitgave.categorieId, maandVan(uitgave.datum), uitgave.id);
  const naCenten = rondGeheel((alUitgegeven + uitgave.bedrag) * 100);
  const budgetCenten = rondGeheel(budget.bedrag * 100);
  if (naCenten <= budgetCenten) {
    return 0;
  }
  return (naCenten - budgetCenten) / 100;
}

// De waarschuwing na het bewaren van een uitgave: een zin als het budget van die
// categorie bijna op of overschreden is, en een lege tekst als alles in orde is.
export function budgetWaarschuwing(gegevens: Gegevens, rekeningId: number, categorieId: number, maand: string): string {
  const overzicht = budgettenVanMaand(gegevens, rekeningId, maand).find((b) => b.categorieId === categorieId);
  if (overzicht === undefined) {
    return "";
  }
  switch (overzicht.toestand) {
    case "binnen budget":
      return "";
    case "bijna op":
      return `Let op: u gebruikte al ${overzicht.procent} % van uw budget voor ${overzicht.naam} in ${formatteerMaand(maand)}.`;
    case "overschreden":
      return `Let op: uw budget voor ${overzicht.naam} in ${formatteerMaand(maand)} is op.`;
  }
}

// ---------- Het cirkeldiagram ----------

// Eén deel van het cirkeldiagram: naam, bedrag, kleur en het percentage van het geheel.
interface DiagramDeel {
  naam: string;
  bedrag: number;
  kleur: string;
  procent: number;
}

// Verdeelt het maandoverzicht in delen voor het cirkeldiagram.
// Bij een tekort is er geen deel "nog te besteden": de drie uitgaven vullen dan de cirkel.
export function maakDiagramDelen(overzicht: MaandOverzicht): DiagramDeel[] {
  const delen: DiagramDeel[] = [
    { naam: "Vast te betalen", bedrag: overzicht.vast, kleur: "#f5a524", procent: 0 },
    { naam: "Uitgegeven aan noodzaken", bedrag: overzicht.noodzaak, kleur: "#6cb4ff", procent: 0 },
    { naam: "Uitgegeven aan vrije tijd", bedrag: overzicht.vrijeTijd, kleur: "#ff8fc7", procent: 0 },
  ];
  if (overzicht.nogTeBesteden > 0) {
    delen.push({ naam: "Nog te besteden", bedrag: overzicht.nogTeBesteden, kleur: "#5ee0b0", procent: 0 });
  }
  const totaal = delen.reduce((som, deel) => som + deel.bedrag, 0);
  if (totaal === 0) {
    return delen;
  }
  return delen.map((deel) => ({ ...deel, procent: rondAf((deel.bedrag / totaal) * 100) }));
}

// Bouwt de CSS voor het cirkeldiagram, bijvoorbeeld
// "conic-gradient(#f5a524 0% 52%, #6cb4ff 52% 67%, ...)".
export function maakCirkelCss(delen: DiagramDeel[]): string {
  const stukken: string[] = [];
  let start = 0;
  for (const deel of delen) {
    if (deel.procent > 0) {
      const einde = rondAf(start + deel.procent);
      stukken.push(`${deel.kleur} ${start}% ${einde}%`);
      start = einde;
    }
  }
  if (stukken.length === 0) {
    return "#3a3a3a";
  }
  return `conic-gradient(${stukken.join(", ")})`;
}
