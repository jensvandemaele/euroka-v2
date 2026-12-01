// scherm-inkomsten.ts
// Scherm 3: inkomsten toevoegen, bekijken, wijzigen en verwijderen.

import type { Inkomst } from "./types";
import {
  controleerDatum, controleerTekst, formatteerBedrag, formatteerDatum, leesBedrag, vandaag, volgendId,
} from "./logica";
import {
  bewaarEnTeken, bijKlik, bijVerzenden, element, focusOp, leesVeld, maak, maakRij, openDialoog, toestand,
  toon, toonFout, vulVeld,
} from "./ui";

// Bij wijzigen onthouden we welke rij in het formulier staat. null betekent: een nieuwe rij.
let bewerkInkomstId: number | null = null;

export function leegInkomstFormulier(): void {
  bewerkInkomstId = null;
  vulVeld("inkomst-omschrijving", "");
  vulVeld("inkomst-bedrag", "");
  vulVeld("inkomst-datum", vandaag());
  element("inkomst-titel").textContent = "Nieuwe inkomst";
  element("inkomst-bewaar").textContent = "Inkomst bewaren";
  toon("inkomst-annuleer", false);
  toonFout("fout-inkomst", "");
}

export function tekenInkomsten(): void {
  const lijst = element("lijst-inkomsten");
  lijst.replaceChildren();
  const inkomsten = toestand.gegevens.inkomsten
    .filter((i) => i.rekeningId === toestand.rekeningId)
    .sort((a, b) => b.datum.localeCompare(a.datum));
  if (inkomsten.length === 0) {
    lijst.append(maak("p", "text-zacht", "U voerde nog geen inkomsten in."));
  }
  for (const inkomst of inkomsten) {
    lijst.append(maakRij(inkomst.omschrijving, formatteerDatum(inkomst.datum), formatteerBedrag(inkomst.bedrag),
      () => {
        bewerkInkomstId = inkomst.id;
        vulVeld("inkomst-omschrijving", inkomst.omschrijving);
        vulVeld("inkomst-bedrag", inkomst.bedrag.toFixed(2).replaceAll(".", ","));
        vulVeld("inkomst-datum", inkomst.datum);
        element("inkomst-titel").textContent = "Inkomst wijzigen";
        element("inkomst-bewaar").textContent = "Wijziging bewaren";
        toon("inkomst-annuleer", true);
        focusOp("inkomst-omschrijving");
      },
      () => openDialoog("Inkomst verwijderen?",
        `Wilt u "${inkomst.omschrijving}" van ${formatteerBedrag(inkomst.bedrag)} verwijderen? Dit kan u niet ongedaan maken.`,
        "", "Ja, verwijderen", () => {
          toestand.gegevens.inkomsten = toestand.gegevens.inkomsten.filter((i) => i.id !== inkomst.id);
          leegInkomstFormulier();
          bewaarEnTeken("Uw inkomst is verwijderd.");
        })));
  }
}

function verwerkInkomstFormulier(): void {
  if (toestand.rekeningId === null) {
    return;
  }
  const omschrijving = leesVeld("inkomst-omschrijving");
  const bedrag = leesBedrag(leesVeld("inkomst-bedrag"));
  const datum = leesVeld("inkomst-datum");

  const tekstControle = controleerTekst(omschrijving, "Vul in wat er binnenkwam, bijvoorbeeld pensioen.");
  if (tekstControle.soort === "fout") {
    toonFout("fout-inkomst", tekstControle.reden);
    focusOp("inkomst-omschrijving");
    return;
  }
  if (bedrag.soort === "fout") {
    toonFout("fout-inkomst", bedrag.reden);
    focusOp("inkomst-bedrag");
    return;
  }
  const datumControle = controleerDatum(datum, vandaag());
  if (datumControle.soort === "fout") {
    toonFout("fout-inkomst", datumControle.reden);
    focusOp("inkomst-datum");
    return;
  }

  const inkomst: Inkomst = {
    id: bewerkInkomstId ?? volgendId(toestand.gegevens.inkomsten.map((i) => i.id)),
    rekeningId: toestand.rekeningId,
    omschrijving: omschrijving,
    bedrag: bedrag.waarde,
    datum: datum,
  };
  const wasWijziging = bewerkInkomstId !== null;
  toestand.gegevens.inkomsten = toestand.gegevens.inkomsten.filter((i) => i.id !== inkomst.id);
  toestand.gegevens.inkomsten.push(inkomst);
  leegInkomstFormulier();
  bewaarEnTeken(wasWijziging ? "Uw wijziging is bewaard." : "Uw inkomst is bewaard.");
}

// Koppelt het formulier en de knop van dit scherm.
export function koppelInkomsten(): void {
  bijVerzenden("formulier-inkomst", verwerkInkomstFormulier);
  bijKlik("inkomst-annuleer", leegInkomstFormulier);
}
