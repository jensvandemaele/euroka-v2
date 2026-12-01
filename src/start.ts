// start.ts
// Wat elke pagina doet bij het laden: nakijken wie aangemeld is, de gegevens uit Supabase
// halen, de keuze van rekening en maand terughalen, de kop en het bevestigingsscherm
// bouwen, en het scherm tekenen. Elk startbestand (pagina-….ts) roept startPagina aan
// met de functies van zijn eigen scherm.

import { bewaarWeergave, haalMelding, laadKeuze } from "./data";
import { laadGegevens, leesAanmelding, maakGebruiker } from "./database";
import { leesMaand, maandVan, rekeningenVan, startMaand, vandaag } from "./logica";
import {
  bouwDialoog, bouwKop, gaNaar, meldAf, pasTekstgrootteToe, pasWeergaveToe, tekenKop, toestand, toonMelding,
} from "./ui";

// Start één pagina. Async: aanmelding en gegevens komen van Supabase, en daar wachten we op.
// - pagina: de naam van de pagina, bijvoorbeeld "budgetten" ("aanmelden" is login.html, "home" is index.html)
// - koppel: hangt de formulieren en knoppen van de pagina aan hun functie
// - maakLeeg: zet de formulieren van de pagina in hun beginstand
// - teken: tekent het scherm met de gegevens van nu
export async function startPagina(pagina: string, koppel: () => void, maakLeeg: () => void, teken: () => void): Promise<void> {
  const aanmelding = await leesAanmelding();
  if (aanmelding.soort === "fout") {
    bouwKop(pagina);
    pasWeergaveToe();
    klaarMetLaden();
    toonMelding(aanmelding.reden, "fout");
    return;
  }

  // Businessregel 5: zonder aanmelden zie je alleen de homepage, het aanmeldscherm en het contactscherm.
  if (aanmelding.authId === null && pagina !== "home" && pagina !== "aanmelden" && pagina !== "contact") {
    gaNaar("aanmelden");
    return;
  }
  // Wie al aangemeld is, hoeft het aanmeldscherm en de homepage niet meer te zien: hij blijft bij zijn overzicht.
  if (aanmelding.authId !== null && (pagina === "aanmelden" || pagina === "home")) {
    gaNaar("overzicht");
    return;
  }

  if (aanmelding.authId !== null) {
    let geladen = await laadGegevens();
    // Een account zonder gebruiker in onze tabel (het registreren werd onderbroken):
    // we maken de gebruiker alsnog en laden opnieuw.
    if (geladen.soort === "ok" && !geladen.gegevens.gebruikers.some((g) => g.authId === aanmelding.authId)) {
      await maakGebruiker("Nieuwe", "gebruiker");
      geladen = await laadGegevens();
    }
    if (geladen.soort === "fout") {
      bouwKop(pagina);
      pasWeergaveToe();
      klaarMetLaden();
      toonMelding(geladen.reden, "fout");
      return;
    }
    toestand.gegevens = geladen.gegevens;
    const gebruiker = toestand.gegevens.gebruikers.find((g) => g.authId === aanmelding.authId);
    if (gebruiker === undefined) {
      await meldAf("Uw account kon niet geladen worden. Meld u opnieuw aan.");
      return;
    }
    toestand.aangemeldId = gebruiker.id;
    toestand.weergave = gebruiker.weergave;
    bewaarWeergave(gebruiker.weergave);
    pasTekstgrootteToe(gebruiker.tekstgrootte);

    // De rekening en de maand van de vorige pagina. Heeft de gebruiker geen toegang (meer)
    // tot die rekening, dan nemen we zijn eerste rekening.
    const keuze = laadKeuze();
    const rekeningen = rekeningenVan(toestand.gegevens, gebruiker.id);
    const gekozen = rekeningen.find((r) => r.id === keuze.rekeningId);
    if (gekozen !== undefined) {
      toestand.rekeningId = gekozen.id;
    } else if (rekeningen.length > 0) {
      toestand.rekeningId = rekeningen[0].id;
    }
    if (keuze.maand !== "") {
      toestand.gekozenMaand = leesMaand(keuze.maand, vandaag());
    } else if (toestand.rekeningId !== null) {
      toestand.gekozenMaand = startMaand(toestand.gegevens, toestand.rekeningId, vandaag());
    } else {
      toestand.gekozenMaand = maandVan(vandaag());
    }
  }

  // Vanaf hier gebeurt alles in één keer, zonder te wachten: de browser toont de pagina pas als ook
  // teken() klaar is. Zo verschijnt alles samen, en blijft de pagina zichtbaar als er iets misloopt.
  klaarMetLaden();
  toestand.tekenPagina = teken;
  bouwKop(pagina);
  bouwDialoog();
  pasWeergaveToe();
  koppel();
  maakLeeg();
  tekenKop();
  teken();

  // Een melding die de vorige pagina klaarzette, bijvoorbeeld "U bent aangemeld."
  const melding = haalMelding();
  if (melding !== "") {
    toonMelding(melding, "goed");
  }
}

// Haalt "Even laden…" weg: de pagina is getekend en mag nu in één keer verschijnen.
function klaarMetLaden(): void {
  document.body.classList.remove("laden");
}
