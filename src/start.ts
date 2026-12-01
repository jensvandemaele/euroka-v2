// start.ts
// Het beginpunt van de app: index.html laadt alleen dit bestand, en dit bestand importeert
// de schermen. Het tekent alle schermen, koppelt alle klikken en start de app.

import { laadSessie } from "./data";
import { startMaand, vandaag } from "./logica";
import {
  bijKlik, element, gestart, leesVeld, pasWeergaveToe, SCHERMEN, sluitDialoog, tekenKop, toestand,
  toonAangemeld, toonMelding, toonScherm, verbergMelding, wisselWeergave,
} from "./ui";
import { koppelAanmelden, startSessie } from "./scherm-aanmelden";
import { koppelBudgetten, leegBudgetFormulier, tekenBudgetten } from "./scherm-budgetten";
import { koppelContact, leegContactFormulier, tekenContact } from "./scherm-contact";
import { koppelInkomsten, leegInkomstFormulier, tekenInkomsten } from "./scherm-inkomsten";
import { koppelInstellingen, leegVertrouwenFormulier, tekenInstellingen } from "./scherm-instellingen";
import { koppelOverzicht, tekenOverzicht } from "./scherm-overzicht";
import { koppelRekening, tekenRekening } from "./scherm-rekening";
import {
  koppelUitgaven, leegUitgaveFormulier, leegVastFormulier, tekenUitgaven, tekenVasteKosten,
} from "./scherm-uitgaven";

// ---------- Alles tekenen ----------

// Tekent alle schermen opnieuw met de gegevens van nu.
// Het contactscherm werkt ook zonder aanmelden; de andere schermen niet.
export function tekenAlles(): void {
  tekenContact();
  if (toestand.aangemeldId === null || toestand.rekeningId === null) {
    return;
  }
  tekenKop();
  tekenOverzicht();
  tekenInkomsten();
  tekenUitgaven();
  tekenVasteKosten();
  tekenBudgetten();
  tekenRekening();
  tekenInstellingen();
}

// ---------- Klikken en formulieren koppelen ----------

function koppelAlles(): void {
  // Elk scherm koppelt zijn eigen formulieren en knoppen.
  koppelAanmelden();
  koppelOverzicht();
  koppelInkomsten();
  koppelUitgaven();
  koppelBudgetten();
  koppelRekening();
  koppelInstellingen();
  koppelContact();

  bijKlik("knop-weergave", wisselWeergave);

  // De knoppen van het menu.
  for (const scherm of SCHERMEN) {
    if (scherm !== "aanmelden") {
      bijKlik(`nav-${scherm}`, () => {
        verbergMelding();
        toonScherm(scherm);
      });
    }
  }

  // Het bevestigingsscherm: eerst sluiten, dan de actie uitvoeren.
  // De actie mag zelf een nieuw bevestigingsscherm openen.
  bijKlik("dialoog-ja", () => {
    const actie = toestand.dialoogActie;
    sluitDialoog();
    if (actie !== null) {
      actie();
    }
  });
  bijKlik("dialoog-nee", sluitDialoog);

  // Een andere rekening kiezen in de kop.
  element("kies-rekening").addEventListener("input", () => {
    const gekozen = Number(leesVeld("kies-rekening"));
    toestand.rekeningId = gekozen;
    toestand.gekozenMaand = startMaand(toestand.gegevens, gekozen, vandaag());
    leegUitgaveFormulier();
    leegInkomstFormulier();
    leegVastFormulier();
    leegBudgetFormulier();
    tekenAlles();
  });
}

// ---------- De app starten ----------

function startApp(): void {
  koppelAlles();
  pasWeergaveToe();
  leegUitgaveFormulier();
  leegInkomstFormulier();
  leegVastFormulier();
  leegBudgetFormulier();
  leegVertrouwenFormulier();
  leegContactFormulier();

  // Was er nog iemand aangemeld, dan gaan we meteen naar het overzicht.
  const vorigeId = laadSessie();
  const gebruiker = toestand.gegevens.gebruikers.find((g) => g.id === vorigeId);
  if (gebruiker !== undefined) {
    startSessie(gebruiker);
  } else {
    toonAangemeld(false);
    tekenContact();
    toonScherm("aanmelden");
  }
  if (gestart.teruggevallen) {
    toonMelding("Uw bewaarde gegevens konden niet gelezen worden. De app toont daarom de testgegevens.", "fout");
  }
}

startApp();
