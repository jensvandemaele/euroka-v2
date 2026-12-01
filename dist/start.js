"use strict";
// start.ts
// Het laatste script: tekent alle schermen, koppelt alle klikken en start de app.
// Dit bestand moet na ui.js en na alle scherm-….js geladen worden (zie index.html).
// ---------- Alles tekenen ----------
// Tekent alle schermen opnieuw met de gegevens van nu.
// Het contactscherm werkt ook zonder aanmelden; de andere schermen niet.
function tekenAlles() {
    tekenContact();
    if (aangemeldId === null || rekeningId === null) {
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
function koppelAlles() {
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
        const actie = dialoogActie;
        sluitDialoog();
        if (actie !== null) {
            actie();
        }
    });
    bijKlik("dialoog-nee", sluitDialoog);
    // Een andere rekening kiezen in de kop.
    element("kies-rekening").addEventListener("input", () => {
        const gekozen = Number(leesVeld("kies-rekening"));
        rekeningId = gekozen;
        gekozenMaand = startMaand(gegevens, gekozen, vandaag());
        leegUitgaveFormulier();
        leegInkomstFormulier();
        leegVastFormulier();
        leegBudgetFormulier();
        tekenAlles();
    });
}
// ---------- De app starten ----------
function startApp() {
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
    const gebruiker = gegevens.gebruikers.find((g) => g.id === vorigeId);
    if (gebruiker !== undefined) {
        startSessie(gebruiker);
    }
    else {
        toonAangemeld(false);
        tekenContact();
        toonScherm("aanmelden");
    }
    if (gestart.teruggevallen) {
        toonMelding("Uw bewaarde gegevens konden niet gelezen worden. De app toont daarom de testgegevens.", "fout");
    }
}
startApp();
