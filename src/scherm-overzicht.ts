// scherm-overzicht.ts
// Scherm 2: het overzicht van één maand, met het grote getal, het cirkeldiagram,
// de budgetten die aandacht vragen en de laatste uitgaven.

import {
  berekenMaand, berekenSaldo, budgettenVanMaand, formatteerBedrag, formatteerDatum, formatteerMaand,
  maakCirkelCss, maakDiagramDelen, maandVan, rondGeheel, totaalPerCategorie, vandaag, volgendeMaand,
  vorigeMaand,
} from "./logica";
import {
  bijKlik, element, focusOp, kiesMaand, leesVeld, maak, tekenMaandknoppen, toestand, toon, toonFout,
  toonScherm, vulVeld,
} from "./ui";
import { maakBudgetBlok } from "./scherm-budgetten";

export function tekenOverzicht(): void {
  if (toestand.rekeningId === null) {
    return;
  }
  // De maandkiezer toont de gekozen maand. Een maand in de toekomst kan je niet kiezen.
  tekenMaandknoppen();
  vulVeld("kies-maand", toestand.gekozenMaand);
  element("kies-maand").setAttribute("max", maandVan(vandaag()));

  const overzicht = berekenMaand(toestand.gegevens, toestand.rekeningId, toestand.gekozenMaand);
  element("overzicht-titel").textContent = `Uw maand ${formatteerMaand(toestand.gekozenMaand)}`;

  // Het grote getal, of een duidelijke melding bij een tekort.
  const bedrag = element("overzicht-bedrag");
  if (overzicht.nogTeBesteden >= 0) {
    element("overzicht-zin").textContent = "U kan deze maand nog besteden";
    bedrag.textContent = formatteerBedrag(overzicht.nogTeBesteden);
    bedrag.classList.add("text-over");
    bedrag.classList.remove("text-fout");
    toonFout("overzicht-tekort", "");
  } else {
    element("overzicht-zin").textContent = "U gaf deze maand meer uit dan er binnenkwam";
    bedrag.textContent = formatteerBedrag(-overzicht.nogTeBesteden);
    bedrag.classList.add("text-fout");
    bedrag.classList.remove("text-over");
    toonFout("overzicht-tekort", `U komt deze maand ${formatteerBedrag(-overzicht.nogTeBesteden)} te kort.`);
  }

  // Businessregel 6: de budgetten die bijna op of overschreden zijn, in beide weergaven.
  const aandacht = budgettenVanMaand(toestand.gegevens, toestand.rekeningId, toestand.gekozenMaand)
    .filter((b) => b.toestand !== "binnen budget");
  toon("overzicht-budgetten", aandacht.length > 0);
  const budgetLijst = element("overzicht-budget-lijst");
  budgetLijst.replaceChildren();
  for (const budget of aandacht) {
    budgetLijst.append(maakBudgetBlok(budget));
  }

  // Het cirkeldiagram en de legende.
  const delen = maakDiagramDelen(overzicht);
  element("cirkel").style.background = maakCirkelCss(delen);
  element("cirkel-midden").textContent = formatteerBedrag(overzicht.inkomsten);
  const legende = element("legende");
  legende.replaceChildren();
  for (const deel of delen) {
    // Op een smal scherm mag het bedrag onder de naam komen (flex-wrap).
    const rij = maak("li", "flex flex-wrap items-center gap-x-3 gap-y-1", "");
    const blokje = maak("span", "h-6 w-6 shrink-0 rounded-md", "");
    blokje.style.background = deel.kleur;
    rij.append(blokje);
    rij.append(maak("span", "min-w-0 grow basis-32", deel.naam));
    rij.append(maak("span", "ml-auto whitespace-nowrap font-bold", `${formatteerBedrag(deel.bedrag)} (${rondGeheel(deel.procent)}%)`));
    legende.append(rij);
  }

  element("overzicht-saldo").textContent = formatteerBedrag(berekenSaldo(toestand.gegevens, toestand.rekeningId));

  // Alleen zichtbaar in de standaardweergave: drie kerncijfers en de uitgaven per soort.
  element("tegel-inkomsten").textContent = formatteerBedrag(overzicht.inkomsten);
  element("tegel-vast").textContent = formatteerBedrag(overzicht.vast);
  element("tegel-uitgegeven").textContent = formatteerBedrag(overzicht.noodzaak + overzicht.vrijeTijd);
  const perCategorie = element("per-categorie");
  perCategorie.replaceChildren();
  const totalen = totaalPerCategorie(toestand.gegevens, toestand.rekeningId, toestand.gekozenMaand);
  if (totalen.length === 0) {
    perCategorie.append(maak("p", "text-zacht", "Deze maand zijn er nog geen uitgaven."));
  }
  for (const totaal of totalen) {
    // De breedte van de balk is het aandeel tegenover de grootste categorie.
    const procent = rondGeheel((totaal.totaal / totalen[0].totaal) * 100);
    const blok = maak("div", "", "");
    const regel = maak("div", "flex flex-wrap justify-between gap-x-3", "");
    regel.append(maak("span", "", `${totaal.naam} (${totaal.soort})`));
    regel.append(maak("span", "ml-auto shrink-0 font-bold", formatteerBedrag(totaal.totaal)));
    const balk = maak("div", "balk mt-1", "");
    const vulling = maak("div", "balk-vulling", "");
    vulling.style.width = `${procent}%`;
    vulling.style.background = totaal.soort === "noodzaak" ? "#6cb4ff" : "#ff8fc7";
    balk.append(vulling);
    blok.append(regel);
    blok.append(balk);
    perCategorie.append(blok);
  }

  // De laatste vijf uitgaven van deze rekening.
  const laatste = toestand.gegevens.uitgaven
    .filter((u) => u.rekeningId === toestand.rekeningId)
    .sort((a, b) => b.datum.localeCompare(a.datum))
    .slice(0, 5);
  const lijst = element("laatste-uitgaven");
  lijst.replaceChildren();
  if (laatste.length === 0) {
    lijst.append(maak("p", "text-zacht", "U voerde nog geen uitgaven in."));
  }
  for (const uitgave of laatste) {
    const rij = maak("div", "flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-rand pb-2", "");
    rij.append(maak("span", "", `${formatteerDatum(uitgave.datum)}: ${uitgave.omschrijving}`));
    rij.append(maak("span", "ml-auto shrink-0 font-bold", formatteerBedrag(uitgave.bedrag)));
    lijst.append(rij);
  }
}

// Koppelt de knoppen en de maandkiezer van dit scherm.
export function koppelOverzicht(): void {
  element("kies-maand").addEventListener("input", () => kiesMaand(leesVeld("kies-maand")));
  bijKlik("overzicht-vorige", () => kiesMaand(vorigeMaand(toestand.gekozenMaand)));
  bijKlik("overzicht-volgende", () => kiesMaand(volgendeMaand(toestand.gekozenMaand)));
  bijKlik("knop-naar-uitgaven", () => {
    toonScherm("uitgaven");
    focusOp("uitgave-omschrijving");
  });
  bijKlik("knop-naar-budgetten", () => toonScherm("budgetten"));
}
