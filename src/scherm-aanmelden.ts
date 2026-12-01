// scherm-aanmelden.ts
// Het aanmeldscherm (index.html): aanmelden en een account maken. Aanmelden is gesimuleerd.

import type { Controle, Gebruiker, Rekening } from "./types";
import { bewaarGegevens, bewaarKeuze, bewaarMelding, bewaarSessie, bewaarWeergave, TEST_WACHTWOORD } from "./data";
import {
  controleerEmail, controleerTekst, maakKoppelcode, maandVan, rekeningenVan, startMaand, vandaag, volgendId,
} from "./logica";
import { bijVerzenden, focusOp, gaNaar, leesVeld, toestand, toonFout, vulVeld } from "./ui";

// Meldt een gebruiker aan: onthoudt wie het is, kiest zijn eerste rekening en de maand
// waarmee het overzicht opent, zet de welkomstmelding klaar en gaat naar het overzicht.
function startSessie(gebruiker: Gebruiker, welkom: string): void {
  bewaarSessie(gebruiker.id);
  bewaarWeergave(gebruiker.weergave);
  const rekeningen = rekeningenVan(toestand.gegevens, gebruiker.id);
  if (rekeningen.length > 0) {
    bewaarKeuze(rekeningen[0].id, startMaand(toestand.gegevens, rekeningen[0].id, vandaag()));
  } else {
    bewaarKeuze(null, maandVan(vandaag()));
  }
  bewaarMelding(welkom);
  gaNaar("overzicht");
}

function meldAan(): void {
  const email = leesVeld("aanmeld-email").toLowerCase();
  const wachtwoord = leesVeld("aanmeld-wachtwoord");
  const gebruiker = toestand.gegevens.gebruikers.find((g) => g.email.toLowerCase() === email);
  if (gebruiker === undefined || wachtwoord !== TEST_WACHTWOORD) {
    toonFout("fout-aanmelden", "Het e-mailadres of het testwachtwoord klopt niet. Het testwachtwoord is demo1234.");
    focusOp("aanmeld-email");
    return;
  }
  toonFout("fout-aanmelden", "");
  vulVeld("aanmeld-wachtwoord", "");
  startSessie(gebruiker, `Welkom, ${gebruiker.voornaam}. U bent aangemeld.`);
}

function maakAccount(): void {
  const voornaam = leesVeld("registreer-voornaam");
  const naam = leesVeld("registreer-naam");
  const email = leesVeld("registreer-email").toLowerCase();

  const controles: [Controle, string][] = [
    [controleerTekst(voornaam, "Vul uw voornaam in."), "registreer-voornaam"],
    [controleerTekst(naam, "Vul uw familienaam in."), "registreer-naam"],
    [controleerEmail(email, toestand.gegevens.gebruikers), "registreer-email"],
  ];
  for (const [controle, veld] of controles) {
    if (controle.soort === "fout") {
      toonFout("fout-registreren", controle.reden);
      focusOp(veld);
      return;
    }
  }
  toonFout("fout-registreren", "");

  // Zoals query 13: een account, een eigen zichtrekening en de toegang als eigenaar.
  const gebruiker: Gebruiker = {
    id: volgendId(toestand.gegevens.gebruikers.map((g) => g.id)),
    voornaam: voornaam,
    naam: naam,
    email: email,
    wachtwoordHash: "fictieve-hash-demo",
    weergave: toestand.weergave,
    tekstgrootte: "groot",
    alarmBedrag: 250,
    aangemaaktOp: vandaag(),
  };
  const nieuweRekeningId = volgendId(toestand.gegevens.rekeningen.map((r) => r.id));
  const rekening: Rekening = {
    id: nieuweRekeningId,
    naam: `Zichtrekening ${voornaam}`,
    beginsaldo: 0,
    koppelcode: maakKoppelcode(nieuweRekeningId),
    aangemaaktOp: vandaag(),
  };
  toestand.gegevens.gebruikers.push(gebruiker);
  toestand.gegevens.rekeningen.push(rekening);
  toestand.gegevens.toegangen.push({ gebruikerId: gebruiker.id, rekeningId: rekening.id, rol: "eigenaar", sinds: vandaag() });

  // Eerst bewaren: de volgende pagina leest de gegevens opnieuw uit localStorage.
  const resultaat = bewaarGegevens(toestand.gegevens);
  if (resultaat.soort === "fout") {
    toonFout("fout-registreren", resultaat.reden);
    return;
  }
  startSessie(gebruiker, `Welkom, ${voornaam}. Uw account en uw zichtrekening zijn gemaakt.`);
}

// Koppelt de twee formulieren van dit scherm.
export function koppelAanmelden(): void {
  bijVerzenden("formulier-aanmelden", meldAan);
  bijVerzenden("formulier-registreren", maakAccount);
}
