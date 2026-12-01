"use strict";
// scherm-instellingen.ts
// Scherm 7: de vertrouwenspersoon, de voorkeuren en de testgegevens terugzetten.
// Bij wijzigen onthouden we welke rij in het formulier staat. null betekent: een nieuwe rij.
let bewerkVertrouwenId = null;
function leegVertrouwenFormulier() {
    bewerkVertrouwenId = null;
    vulVeld("vertrouwen-naam", "");
    vulVeld("vertrouwen-relatie", "");
    vulVeld("vertrouwen-telefoon", "");
    vulVeld("vertrouwen-meekijken", "nee");
    element("vertrouwen-titel").textContent = "Vertrouwenspersoon";
    element("vertrouwen-bewaar").textContent = "Vertrouwenspersoon bewaren";
    toon("vertrouwen-annuleer", false);
    toonFout("fout-vertrouwen", "");
}
function tekenInstellingen() {
    const gebruiker = huidigeGebruiker();
    if (gebruiker === undefined) {
        return;
    }
    vulVeld("instelling-tekst", gebruiker.tekstgrootte);
    vulVeld("instelling-alarm", gebruiker.alarmBedrag.toFixed(2).replaceAll(".", ","));
    const lijst = element("lijst-vertrouwen");
    lijst.replaceChildren();
    const personen = gegevens.vertrouwenspersonen.filter((v) => v.gebruikerId === gebruiker.id);
    if (personen.length === 0) {
        lijst.append(maak("p", "font-bold text-amber", "U heeft nog geen vertrouwenspersoon. Voeg er een toe, zodat u bij een groot bedrag iemand kan bellen."));
    }
    for (const persoon of personen) {
        const ondertitel = `${persoon.relatie} · ${persoon.telefoon} · ${persoon.magMeekijken ? "mag meekijken" : "mag niet meekijken"}`;
        lijst.append(maakRij(persoon.naam, ondertitel, "", () => {
            bewerkVertrouwenId = persoon.id;
            vulVeld("vertrouwen-naam", persoon.naam);
            vulVeld("vertrouwen-relatie", persoon.relatie);
            vulVeld("vertrouwen-telefoon", persoon.telefoon);
            vulVeld("vertrouwen-meekijken", persoon.magMeekijken ? "ja" : "nee");
            element("vertrouwen-titel").textContent = "Vertrouwenspersoon wijzigen";
            element("vertrouwen-bewaar").textContent = "Wijziging bewaren";
            toon("vertrouwen-annuleer", true);
            focusOp("vertrouwen-naam");
        }, () => openDialoog("Vertrouwenspersoon verwijderen?", `Wilt u ${persoon.naam} verwijderen als vertrouwenspersoon? Dit kan u niet ongedaan maken.`, "", "Ja, verwijderen", () => {
            gegevens.vertrouwenspersonen = gegevens.vertrouwenspersonen.filter((v) => v.id !== persoon.id);
            leegVertrouwenFormulier();
            bewaarEnTeken("De vertrouwenspersoon is verwijderd.");
        })));
    }
}
function verwerkVertrouwenFormulier() {
    if (aangemeldId === null) {
        return;
    }
    const naam = leesVeld("vertrouwen-naam");
    const relatie = leesVeld("vertrouwen-relatie");
    const telefoon = leesVeld("vertrouwen-telefoon");
    const controles = [
        [controleerTekst(naam, "Vul de naam in."), "vertrouwen-naam"],
        [controleerTekst(relatie, "Vul in wie dit voor u is, bijvoorbeeld dochter."), "vertrouwen-relatie"],
        [controleerTekst(telefoon, "Vul het telefoonnummer in."), "vertrouwen-telefoon"],
    ];
    for (const [controle, veld] of controles) {
        if (controle.soort === "fout") {
            toonFout("fout-vertrouwen", controle.reden);
            focusOp(veld);
            return;
        }
    }
    const persoon = {
        id: bewerkVertrouwenId ?? volgendId(gegevens.vertrouwenspersonen.map((v) => v.id)),
        gebruikerId: aangemeldId,
        naam: naam,
        relatie: relatie,
        telefoon: telefoon,
        magMeekijken: leesVeld("vertrouwen-meekijken") === "ja",
    };
    const wasWijziging = bewerkVertrouwenId !== null;
    if (wasWijziging) {
        gegevens.vertrouwenspersonen = gegevens.vertrouwenspersonen.map((v) => (v.id === persoon.id ? persoon : v));
    }
    else {
        gegevens.vertrouwenspersonen.push(persoon);
    }
    leegVertrouwenFormulier();
    bewaarEnTeken(wasWijziging ? "Uw wijziging is bewaard." : "Uw vertrouwenspersoon is bewaard.");
}
function bewaarVoorkeuren() {
    const gebruiker = huidigeGebruiker();
    if (gebruiker === undefined) {
        return;
    }
    const grootte = leesVeld("instelling-tekst");
    const alarm = leesBedrag(leesVeld("instelling-alarm"));
    if (grootte !== "normaal" && grootte !== "groot" && grootte !== "extra groot") {
        toonFout("fout-instellingen", "Kies een grootte voor de tekst.");
        return;
    }
    if (alarm.soort === "fout") {
        toonFout("fout-instellingen", alarm.reden);
        focusOp("instelling-alarm");
        return;
    }
    toonFout("fout-instellingen", "");
    // We maken een kopie van de gebruiker met de nieuwe voorkeuren (les 3.7).
    const aangepast = { ...gebruiker, tekstgrootte: grootte, alarmBedrag: alarm.waarde };
    gegevens.gebruikers = gegevens.gebruikers.map((g) => (g.id === aangepast.id ? aangepast : g));
    pasTekstgrootteToe(grootte);
    bewaarEnTeken("Uw voorkeuren zijn bewaard.");
}
function zetTestgegevensTerug() {
    openDialoog("Testgegevens terugzetten?", "Alles wat u zelf toevoegde of wijzigde, verdwijnt. U wordt afgemeld.", "", "Ja, terugzetten", () => {
        gegevens = maakTestgegevens();
        const resultaat = bewaarGegevens(gegevens);
        meldAf();
        if (resultaat.soort === "ok") {
            toonMelding("De testgegevens zijn teruggezet.", "goed");
        }
        else {
            toonMelding(resultaat.reden, "fout");
        }
    });
}
// Koppelt de formulieren en knoppen van dit scherm.
function koppelInstellingen() {
    bijVerzenden("formulier-vertrouwen", verwerkVertrouwenFormulier);
    bijVerzenden("formulier-instellingen", bewaarVoorkeuren);
    bijKlik("vertrouwen-annuleer", leegVertrouwenFormulier);
    bijKlik("knop-terugzetten", zetTestgegevensTerug);
}
