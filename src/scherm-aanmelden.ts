// scherm-aanmelden.ts
// Scherm 1: aanmelden, een account maken en afmelden. Aanmelden is gesimuleerd.

import type { Controle, Gebruiker, Rekening } from "./types";
import { bewaarSessie, bewaarWeergave, TEST_WACHTWOORD } from "./data";
import {
  controleerEmail, controleerTekst, maakKoppelcode, maandVan, rekeningenVan, startMaand, vandaag,
  volgendId,
} from "./logica";
import {
  bewaarEnTeken, bijKlik, bijVerzenden, focusOp, leesVeld, pasTekstgrootteToe, pasWeergaveToe, toestand,
  toonAangemeld, toonFout, toonMelding, toonScherm, verbergMelding, vulVeld,
} from "./ui";
import { leegContactFormulier, tekenContact } from "./scherm-contact";
import { tekenAlles } from "./start";

// Meldt een gebruiker aan en kiest zijn eerste rekening.
export function startSessie(gebruiker: Gebruiker): void {
  toestand.aangemeldId = gebruiker.id;
  bewaarSessie(gebruiker.id);
  const rekeningen = rekeningenVan(toestand.gegevens, gebruiker.id);
  toestand.rekeningId = rekeningen.length > 0 ? rekeningen[0].id : null;
  toestand.gekozenMaand = toestand.rekeningId === null ? maandVan(vandaag()) : startMaand(toestand.gegevens, toestand.rekeningId, vandaag());
  toestand.weergave = gebruiker.weergave;
  bewaarWeergave(toestand.weergave);
  pasWeergaveToe();
  pasTekstgrootteToe(gebruiker.tekstgrootte);
  toonAangemeld(true);
  leegContactFormulier();
  tekenAlles();
  toonScherm("overzicht");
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
  startSessie(gebruiker);
  toonMelding(`Welkom, ${gebruiker.voornaam}. U bent aangemeld.`, "goed");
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

  vulVeld("registreer-voornaam", "");
  vulVeld("registreer-naam", "");
  vulVeld("registreer-email", "");
  startSessie(gebruiker);
  bewaarEnTeken(`Welkom, ${voornaam}. Uw account en uw zichtrekening zijn gemaakt.`);
}

export function meldAf(): void {
  toestand.aangemeldId = null;
  toestand.rekeningId = null;
  bewaarSessie(null);
  pasTekstgrootteToe("normaal");
  toonAangemeld(false);
  leegContactFormulier();
  tekenContact();
  toonScherm("aanmelden");
  toonMelding("U bent afgemeld.", "goed");
}

// Koppelt de formulieren en knoppen van dit scherm.
export function koppelAanmelden(): void {
  bijVerzenden("formulier-aanmelden", meldAan);
  bijVerzenden("formulier-registreren", maakAccount);
  bijKlik("knop-afmelden", meldAf);
  // Ook zonder account kan een bezoeker naar "Contact en hulp".
  bijKlik("knop-naar-contact", () => {
    verbergMelding();
    toonScherm("contact");
    focusOp("contact-naam");
  });
}
