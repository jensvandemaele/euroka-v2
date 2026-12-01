// scherm-contact.ts
// Scherm 8: contact en hulp. Een bericht sturen kan met en zonder account.
// Er is geen backend: het bericht wordt bewaard bij de andere gegevens in deze browser.

import type { Contactbericht, Controle, Onderwerp } from "./types";
import {
  controleerBericht, controleerEmailVorm, controleerTekst, formatteerDatum, vandaag, volgendId,
} from "./logica";
import {
  bewaarEnTeken, bijKlik, bijVerzenden, element, focusOp, huidigeGebruiker, leesVeld, maak, toestand, toon,
  toonFout, toonScherm, verbergMelding, vulVeld,
} from "./ui";

// De tekst die de gebruiker ziet bij elk onderwerp.
function onderwerpTekst(onderwerp: Onderwerp): string {
  switch (onderwerp) {
    case "vraag":
      return "Een vraag";
    case "probleem":
      return "Een probleem";
    case "account":
      return "Mijn account";
    case "idee":
      return "Een idee";
  }
}

// Toont hoeveel tekens het bericht al telt.
function tekenContactTeller(): void {
  element("contact-teller").textContent = String(leesVeld("contact-bericht").length);
}

// Maakt het formulier leeg. Wie aangemeld is, krijgt zijn naam en e-mailadres al ingevuld.
export function leegContactFormulier(): void {
  const gebruiker = huidigeGebruiker();
  vulVeld("contact-naam", gebruiker === undefined ? "" : `${gebruiker.voornaam} ${gebruiker.naam}`);
  vulVeld("contact-email", gebruiker === undefined ? "" : gebruiker.email);
  vulVeld("contact-onderwerp", "");
  vulVeld("contact-bericht", "");
  tekenContactTeller();
  toonFout("fout-contact", "");
}

// Tekent de berichten van wie aangemeld is. Een bezoeker zonder account ziet in de
// plaats daarvan de knop om terug te gaan naar het aanmeldscherm.
export function tekenContact(): void {
  const isAangemeld = toestand.aangemeldId !== null;
  toon("contact-terug", !isAangemeld);
  toon("contact-berichten", isAangemeld);

  const lijst = element("lijst-berichten");
  lijst.replaceChildren();
  const berichten = toestand.gegevens.contactberichten
    .filter((b) => b.gebruikerId !== null && b.gebruikerId === toestand.aangemeldId)
    .sort((a, b) => b.verstuurdOp.localeCompare(a.verstuurdOp));
  if (berichten.length === 0) {
    lijst.append(maak("p", "text-zacht", "U stuurde nog geen berichten."));
  }
  for (const bericht of berichten) {
    const blok = maak("div", "border-b border-rand pb-3", "");
    const kop = maak("div", "flex flex-wrap justify-between gap-x-3 gap-y-1", "");
    kop.append(maak("p", "font-bold", onderwerpTekst(bericht.onderwerp)));
    kop.append(maak("p", "ml-auto text-zacht", `${formatteerDatum(bericht.verstuurdOp)} · ${bericht.status}`));
    blok.append(kop);
    blok.append(maak("p", "mt-1", bericht.bericht));
    lijst.append(blok);
  }
}

// Leest en controleert het formulier en bewaart het bericht.
function verwerkContactFormulier(): void {
  const naam = leesVeld("contact-naam");
  const email = leesVeld("contact-email").toLowerCase();
  const onderwerp = leesVeld("contact-onderwerp");
  const bericht = leesVeld("contact-bericht");

  const controles: [Controle, string][] = [
    [controleerTekst(naam, "Vul uw naam in."), "contact-naam"],
    [controleerEmailVorm(email), "contact-email"],
  ];
  for (const [controle, veld] of controles) {
    if (controle.soort === "fout") {
      toonFout("fout-contact", controle.reden);
      focusOp(veld);
      return;
    }
  }
  if (onderwerp !== "vraag" && onderwerp !== "probleem" && onderwerp !== "account" && onderwerp !== "idee") {
    toonFout("fout-contact", "Kies een onderwerp voor uw bericht.");
    focusOp("contact-onderwerp");
    return;
  }
  const berichtControle = controleerBericht(bericht);
  if (berichtControle.soort === "fout") {
    toonFout("fout-contact", berichtControle.reden);
    focusOp("contact-bericht");
    return;
  }

  const nieuw: Contactbericht = {
    id: volgendId(toestand.gegevens.contactberichten.map((b) => b.id)),
    gebruikerId: toestand.aangemeldId,
    naam: naam,
    email: email,
    onderwerp: onderwerp,
    bericht: bericht,
    status: "nieuw",
    verstuurdOp: vandaag(),
  };
  toestand.gegevens.contactberichten.push(nieuw);
  leegContactFormulier();
  bewaarEnTeken("Uw bericht is bewaard. Dit is een demo: het wordt niet echt verstuurd.");
}

// Koppelt het formulier, de teller en de knop van dit scherm.
export function koppelContact(): void {
  bijVerzenden("formulier-contact", verwerkContactFormulier);
  element("contact-bericht").addEventListener("input", tekenContactTeller);
  bijKlik("contact-terug", () => {
    verbergMelding();
    toonScherm("aanmelden");
  });
}
