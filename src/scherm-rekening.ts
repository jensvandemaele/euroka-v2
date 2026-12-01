// scherm-rekening.ts
// Scherm 6: de zichtrekening, een maand afsluiten en samen beheren met een koppelcode.

import { bewaarKeuze } from "./data";
import { laadGegevens, verbindMetCode } from "./database";
import {
  berekenMaand, berekenSaldo, controleerTekst, formatteerBedrag, formatteerDatum, formatteerMaand,
  maandenMetGegevens, magAfsluiten, startMaand, tweeCijfers, vandaag,
} from "./logica";
import {
  bewaarEnTeken, bijVerzenden, element, focusOp, leesVeld, maak, openDialoog, tekenKop, toestand, toonFout,
  toonMelding, vulKeuzelijst, vulVeld,
} from "./ui";

export function tekenRekening(): void {
  if (toestand.rekeningId === null) {
    return;
  }
  const huidigeRekeningId = toestand.rekeningId;
  const rekening = toestand.gegevens.rekeningen.find((r) => r.id === huidigeRekeningId);
  if (rekening === undefined) {
    return;
  }
  element("rekening-naam").textContent = rekening.naam;
  element("rekening-saldo").textContent = formatteerBedrag(berekenSaldo(toestand.gegevens, rekening.id));
  element("rekening-code").textContent = rekening.koppelcode;

  // Alleen maanden die voorbij zijn en nog niet afgesloten zijn, kan u afsluiten.
  const afTeSluiten = maandenMetGegevens(toestand.gegevens, rekening.id, vandaag())
    .filter((m) => magAfsluiten(toestand.gegevens, rekening.id, m, vandaag()).soort === "ok");
  const opties: [string, string][] = afTeSluiten.map((m): [string, string] =>
    [m, `${formatteerMaand(m)}: ${formatteerBedrag(berekenMaand(toestand.gegevens, rekening.id, m).nogTeBesteden)} over`]);
  if (opties.length === 0) {
    opties.push(["", "Er is geen maand om af te sluiten"]);
  }
  vulKeuzelijst("afsluit-maand", opties, opties[0][0]);

  const lijst = element("lijst-maandsaldi");
  lijst.replaceChildren();
  const saldi = toestand.gegevens.maandsaldi
    .filter((m) => m.rekeningId === rekening.id)
    .sort((a, b) => (b.jaar * 100 + b.maand) - (a.jaar * 100 + a.maand));
  if (saldi.length === 0) {
    lijst.append(maak("p", "text-zacht", "U sloot nog geen maand af."));
  }
  for (const saldo of saldi) {
    const rij = maak("div", "flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-rand pb-2", "");
    rij.append(maak("span", "", formatteerMaand(`${saldo.jaar}-${tweeCijfers(saldo.maand)}`)));
    rij.append(maak("span", "ml-auto font-bold", formatteerBedrag(saldo.overschot)));
    lijst.append(rij);
  }

  const toegangLijst = element("lijst-toegang");
  toegangLijst.replaceChildren();
  for (const toegang of toestand.gegevens.toegangen.filter((t) => t.rekeningId === rekening.id)) {
    const persoon = toestand.gegevens.gebruikers.find((g) => g.id === toegang.gebruikerId);
    if (persoon !== undefined) {
      const rij = maak("div", "flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-rand pb-2", "");
      rij.append(maak("span", "", `${persoon.voornaam} ${persoon.naam}`));
      rij.append(maak("span", "ml-auto font-bold", `${toegang.rol}, sinds ${formatteerDatum(toegang.sinds)}`));
      toegangLijst.append(rij);
    }
  }
}

// Businessregel 4: het overschot van een voorbije maand gaat naar de zichtrekening.
function sluitMaandAf(): void {
  if (toestand.rekeningId === null) {
    return;
  }
  const huidigeRekeningId = toestand.rekeningId;
  const maand = leesVeld("afsluit-maand");
  if (maand === "") {
    toonFout("fout-afsluiten", "Er is geen maand om af te sluiten. Een maand moet eerst voorbij zijn.");
    return;
  }
  const controle = magAfsluiten(toestand.gegevens, huidigeRekeningId, maand, vandaag());
  if (controle.soort === "fout") {
    toonFout("fout-afsluiten", controle.reden);
    return;
  }
  toonFout("fout-afsluiten", "");
  const overschot = berekenMaand(toestand.gegevens, huidigeRekeningId, maand).nogTeBesteden;
  openDialoog(`${formatteerMaand(maand)} afsluiten?`,
    `Er bleef ${formatteerBedrag(overschot)} over. Dat bedrag komt op uw zichtrekening. Een afgesloten maand kan u niet opnieuw afsluiten.`,
    "", "Ja, afsluiten", () => {
      const delen = maand.split("-");
      toestand.gegevens.maandsaldi.push({
        rekeningId: huidigeRekeningId,
        jaar: Number(delen[0]),
        maand: Number(delen[1]),
        overschot: overschot,
      });
      bewaarEnTeken(`${formatteerMaand(maand)} is afgesloten. ${formatteerBedrag(overschot)} staat op uw zichtrekening.`);
    });
}

// Businessregel 5: verbinden met de rekening van een partner via de koppelcode.
// De database kijkt de code na (de functie verbind_met_rekening): de app zelf kan een
// rekening pas lezen als de gebruiker er toegang toe heeft. Daarna laden we alles opnieuw.
async function verbindMetRekening(): Promise<void> {
  const code = leesVeld("koppel-code");
  const ingevuld = controleerTekst(code, "Vul de koppelcode in die u van uw partner kreeg.");
  if (ingevuld.soort === "fout") {
    toonFout("fout-koppelen", ingevuld.reden);
    focusOp("koppel-code");
    return;
  }
  const resultaat = await verbindMetCode(code);
  if (resultaat.soort === "fout") {
    toonFout("fout-koppelen", resultaat.reden);
    focusOp("koppel-code");
    return;
  }
  toonFout("fout-koppelen", "");
  const geladen = await laadGegevens();
  if (geladen.soort === "fout") {
    toonMelding(geladen.reden, "fout");
    return;
  }
  toestand.gegevens = geladen.gegevens;
  toestand.rekeningId = resultaat.waarde;
  toestand.gekozenMaand = startMaand(toestand.gegevens, resultaat.waarde, vandaag());
  bewaarKeuze(toestand.rekeningId, toestand.gekozenMaand);
  vulVeld("koppel-code", "");
  tekenKop();
  tekenRekening();
  toonMelding("U bent verbonden. U ziet nu de gedeelde rekening.", "goed");
}

// Koppelt de twee formulieren van dit scherm.
export function koppelRekening(): void {
  bijVerzenden("formulier-afsluiten", sluitMaandAf);
  bijVerzenden("formulier-koppelen", verbindMetRekening);
}
