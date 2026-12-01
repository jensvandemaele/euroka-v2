// scherm-aanmelden.ts
// Het aanmeldscherm (login.html): aanmelden en een account maken bij Supabase Auth.
// Het wachtwoord gaat rechtstreeks naar Supabase; de app bewaart het nergens.

import type { Controle } from "./types";
import { bewaarKeuze, bewaarMelding } from "./data";
import { meldAanMetWachtwoord, registreer } from "./database";
import { controleerEmailVorm, controleerTekst, controleerWachtwoord } from "./logica";
import { bijVerzenden, element, focusOp, gaNaar, leesVeld, toonFout, toonMelding, vulVeld } from "./ui";

// Na het aanmelden: de keuze van rekening en maand leegmaken (de volgende pagina kiest de
// eerste rekening en de nieuwste maand), de melding klaarzetten en naar het overzicht gaan.
function naarOverzicht(melding: string): void {
  bewaarKeuze(null, "");
  bewaarMelding(melding);
  gaNaar("overzicht");
}

async function meldAan(): Promise<void> {
  const email = leesVeld("aanmeld-email").toLowerCase();
  const wachtwoord = leesVeld("aanmeld-wachtwoord");
  const emailControle = controleerEmailVorm(email);
  if (emailControle.soort === "fout") {
    toonFout("fout-aanmelden", emailControle.reden);
    focusOp("aanmeld-email");
    return;
  }
  toonFout("fout-aanmelden", "");
  toonMelding("Even geduld: u wordt aangemeld.", "goed");
  const resultaat = await meldAanMetWachtwoord(email, wachtwoord);
  if (resultaat.soort === "fout") {
    toonMelding(resultaat.reden, "fout");
    toonFout("fout-aanmelden", resultaat.reden);
    focusOp("aanmeld-email");
    return;
  }
  vulVeld("aanmeld-wachtwoord", "");
  naarOverzicht("Welkom. U bent aangemeld.");
}

// Maakt een account bij Supabase Auth. De database maakt daarna de gebruiker, een eigen
// zichtrekening en de toegang als eigenaar (de functie maak_account, zoals query 13).
async function maakAccount(): Promise<void> {
  const voornaam = leesVeld("registreer-voornaam");
  const naam = leesVeld("registreer-naam");
  const email = leesVeld("registreer-email").toLowerCase();
  const wachtwoord = leesVeld("registreer-wachtwoord");

  const controles: [Controle, string][] = [
    [controleerTekst(voornaam, "Vul uw voornaam in."), "registreer-voornaam"],
    [controleerTekst(naam, "Vul uw familienaam in."), "registreer-naam"],
    [controleerEmailVorm(email), "registreer-email"],
    [controleerWachtwoord(wachtwoord), "registreer-wachtwoord"],
  ];
  for (const [controle, veld] of controles) {
    if (controle.soort === "fout") {
      toonFout("fout-registreren", controle.reden);
      focusOp(veld);
      return;
    }
  }
  toonFout("fout-registreren", "");
  toonMelding("Even geduld: uw account wordt gemaakt.", "goed");
  const resultaat = await registreer(email, wachtwoord, voornaam, naam);
  if (resultaat.soort === "fout") {
    toonMelding(resultaat.reden, "fout");
    toonFout("fout-registreren", resultaat.reden);
    return;
  }
  vulVeld("registreer-wachtwoord", "");
  naarOverzicht(`Welkom, ${voornaam}. Uw account en uw zichtrekening zijn gemaakt.`);
}

// Toont één van de twee formulieren. Het adres beslist: login.html#formulier-registreren toont
// "Nieuw account maken", elk ander adres toont "Aanmelden". De cursor staat meteen in het eerste veld.
function toonFormulier(): void {
  const registreren = location.hash === "#formulier-registreren";
  element("formulier-registreren").classList.toggle("hidden", !registreren);
  element("formulier-aanmelden").classList.toggle("hidden", registreren);
  // Even wachten: de browser springt bij het laden zelf naar #formulier-registreren en zou de
  // cursor anders weer uit het veld halen.
  setTimeout(() => focusOp(registreren ? "registreer-voornaam" : "aanmeld-email"), 100);
}

// Koppelt de twee formulieren van dit scherm en toont het juiste formulier.
// De links "Maak gratis een account" en "Meld u aan" veranderen alleen het deel na # in het adres;
// het event hashchange wisselt dan van formulier.
export function koppelAanmelden(): void {
  bijVerzenden("formulier-aanmelden", meldAan);
  bijVerzenden("formulier-registreren", maakAccount);
  window.addEventListener("hashchange", toonFormulier);
  toonFormulier();
}
