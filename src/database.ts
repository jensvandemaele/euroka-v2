// database.ts
// Alles wat met Supabase praat: aanmelden, de gegevens laden en de wijzigingen bewaren.
// Een antwoord van Supabase komt niet meteen: daarom zijn deze functies async en wacht
// de aanroeper erop met await. Dat valt buiten de leerstof en staat alleen in dit bestand
// en in de functies die het aanroepen.
//
// De rest van de app werkt zoals vroeger met één object "gegevens" in het geheugen:
// - laadGegevens haalt bij het openen van een pagina alle rijen op die de gebruiker mag zien;
// - de schermen wijzigen de lijsten in het geheugen, zoals voordien;
// - bewaarGegevens vergelijkt het geheugen met wat er in de database staat en stuurt
//   alleen de verschillen: nieuwe rijen, gewijzigde rijen en verwijderde rijen.

import type {
  Budget, Contactbericht, Controle, Gebruiker, Gegevens, GetalResultaat, Inkomst, Maandsaldo, Uitgave,
  VasteKost, Vertrouwenspersoon,
} from "./types";
import { isGegevens, legeGegevens } from "./data";
import { isIngesteld, supabase } from "./supabase";

// ---------- Hulpfuncties ----------

// Wat er volgens ons nu in de database staat: de toestand na de laatste keer laden of bewaren.
let bewaard: Gegevens = legeGegevens();

// Maakt een losse kopie van alle gegevens (les 10: via JSON heen en terug).
function kopieer(gegevens: Gegevens): Gegevens {
  const kopie: unknown = JSON.parse(JSON.stringify(gegevens));
  return isGegevens(kopie) ? kopie : legeGegevens();
}

// Geeft de gegevens zoals ze in de database staan. De schermen gebruiken dit om een
// wijziging die niet bewaard kon worden, ongedaan te maken.
export function laatstBewaard(): Gegevens {
  return kopieer(bewaard);
}

// Maakt van een fout van Supabase een zin voor de gebruiker. De code is die van PostgreSQL.
function vertaalFout(fout: { code?: string; message: string }): string {
  switch (fout.code) {
    case "23505":
      return "Dit bestaat al.";
    case "23503":
      return "Dit wordt nog gebruikt en kan niet verwijderd worden.";
    case "23514":
    case "23502":
      return "Een van de waarden is ongeldig.";
    case "42501":
      return "U heeft geen toegang tot deze gegevens.";
  }
  if (fout.message.includes("Failed to fetch") || fout.message.includes("NetworkError")) {
    return "Er is geen verbinding met de database. Kijk uw internetverbinding na en probeer opnieuw.";
  }
  return "Er ging iets mis bij de database. Probeer het later opnieuw.";
}

// De database schrijft kolommen met een streepje (rekening_id), de app met een hoofdletter
// (rekeningId). Deze functie zet één naam om.
function naarCamel(naam: string): string {
  const delen = naam.split("_");
  let uit = delen[0];
  for (let i = 1; i < delen.length; i++) {
    uit += delen[i].slice(0, 1).toUpperCase() + delen[i].slice(1);
  }
  return uit;
}

// Zet één rij uit de database om naar een object met de namen van de app.
function naarObject(rij: unknown): unknown {
  if (typeof rij !== "object" || rij === null) {
    return rij;
  }
  const uit: Record<string, unknown> = {};
  for (const [kolom, waarde] of Object.entries(rij)) {
    uit[naarCamel(kolom)] = waarde;
  }
  return uit;
}

// ---------- Aanmelden ----------

// Wie is aangemeld? authId is het id van het account bij Supabase Auth, of null als
// niemand aangemeld is. De bibliotheek onthoudt de aanmelding zelf in localStorage.
export type Aanmelding =
  | { soort: "ok"; authId: string | null }
  | { soort: "fout"; reden: string };

export async function leesAanmelding(): Promise<Aanmelding> {
  if (!isIngesteld) {
    return { soort: "fout", reden: "Supabase is nog niet ingesteld. Vul het adres en de sleutel in src/config.ts in." };
  }
  try {
    const antwoord = await supabase.auth.getSession();
    if (antwoord.error !== null) {
      return { soort: "fout", reden: vertaalFout(antwoord.error) };
    }
    return { soort: "ok", authId: antwoord.data.session === null ? null : antwoord.data.session.user.id };
  } catch (e) {
    return { soort: "fout", reden: "Er is geen verbinding met de database. Kijk uw internetverbinding na en probeer opnieuw." };
  }
}

// Meldt aan met e-mailadres en wachtwoord. Supabase Auth vergelijkt het wachtwoord;
// de app ziet of bewaart het nooit.
export async function meldAanMetWachtwoord(email: string, wachtwoord: string): Promise<Controle> {
  try {
    const antwoord = await supabase.auth.signInWithPassword({ email: email, password: wachtwoord });
    if (antwoord.error !== null) {
      if (antwoord.error.message.includes("Invalid login credentials")) {
        return { soort: "fout", reden: "Het e-mailadres of het wachtwoord klopt niet." };
      }
      return { soort: "fout", reden: vertaalFout(antwoord.error) };
    }
    return { soort: "ok" };
  } catch (e) {
    return { soort: "fout", reden: "Er is geen verbinding met de database. Kijk uw internetverbinding na en probeer opnieuw." };
  }
}

// Roept de functie maak_account in de database aan (zie 02_beveiliging.sql): die maakt de
// gebruiker met een eigen zichtrekening, of koppelt een voorbeeldpersoon met dit e-mailadres.
export async function maakGebruiker(voornaam: string, naam: string): Promise<Controle> {
  try {
    const antwoord = await supabase.rpc("maak_account", { p_voornaam: voornaam, p_naam: naam });
    if (antwoord.error !== null) {
      return { soort: "fout", reden: vertaalFout(antwoord.error) };
    }
    return { soort: "ok" };
  } catch (e) {
    return { soort: "fout", reden: "Er is geen verbinding met de database. Kijk uw internetverbinding na en probeer opnieuw." };
  }
}

// Maakt een account bij Supabase Auth en daarna de gebruiker in onze eigen tabel.
export async function registreer(email: string, wachtwoord: string, voornaam: string, naam: string): Promise<Controle> {
  try {
    const antwoord = await supabase.auth.signUp({ email: email, password: wachtwoord });
    if (antwoord.error !== null) {
      if (antwoord.error.message.includes("already registered")) {
        return { soort: "fout", reden: "Met dit e-mailadres bestaat al een account. Meld u aan." };
      }
      return { soort: "fout", reden: vertaalFout(antwoord.error) };
    }
    if (antwoord.data.session === null) {
      return { soort: "fout", reden: "Uw account is gemaakt, maar Supabase wacht nog op een bevestiging per e-mail. Zet in het Supabase-project Confirm email uit." };
    }
    return await maakGebruiker(voornaam, naam);
  } catch (e) {
    return { soort: "fout", reden: "Er is geen verbinding met de database. Kijk uw internetverbinding na en probeer opnieuw." };
  }
}

export async function meldAfBijSupabase(): Promise<void> {
  try {
    await supabase.auth.signOut();
  } catch (e) {
    // Lukt het niet, dan vervalt de aanmelding vanzelf.
  }
}

// Businessregel 5: verbinden met de rekening van een partner. De functie
// verbind_met_rekening in de database kijkt de koppelcode na en geeft het nummer van de
// rekening terug, of een fout met de reden in gewone taal.
export async function verbindMetCode(code: string): Promise<GetalResultaat> {
  try {
    const antwoord = await supabase.rpc("verbind_met_rekening", { p_code: code });
    if (antwoord.error !== null) {
      // P0001 is de code van een fout die onze eigen functie meldt (RAISE EXCEPTION).
      if (antwoord.error.code === "P0001") {
        return { soort: "fout", reden: antwoord.error.message };
      }
      return { soort: "fout", reden: vertaalFout(antwoord.error) };
    }
    const nummer: unknown = antwoord.data;
    if (typeof nummer !== "number") {
      return { soort: "fout", reden: "Er ging iets mis bij de database. Probeer het later opnieuw." };
    }
    return { soort: "ok", waarde: nummer };
  } catch (e) {
    return { soort: "fout", reden: "Er is geen verbinding met de database. Kijk uw internetverbinding na en probeer opnieuw." };
  }
}

// ---------- Laden ----------

// Leest alle rijen van één tabel die de gebruiker mag zien (dat bepaalt RLS), gesorteerd.
async function leesTabel(tabel: string, volgorde: string): Promise<unknown[]> {
  const antwoord = await supabase.from(tabel).select("*").order(volgorde);
  if (antwoord.error !== null) {
    throw new Error(vertaalFout(antwoord.error));
  }
  const rijen: unknown[] = antwoord.data ?? [];
  return rijen.map(naarObject);
}

export type LaadResultaat =
  | { soort: "ok"; gegevens: Gegevens }
  | { soort: "fout"; reden: string };

// Haalt de elf tabellen tegelijk op (Promise.all wacht tot ze er alle elf zijn) en kijkt
// met de type guards na of alles de juiste vorm heeft, zoals vroeger bij localStorage.
export async function laadGegevens(): Promise<LaadResultaat> {
  try {
    const lijsten = await Promise.all([
      leesTabel("gebruiker", "id"),
      leesTabel("rekening", "id"),
      leesTabel("toegang", "sinds"),
      leesTabel("categorie", "id"),
      leesTabel("vertrouwenspersoon", "id"),
      leesTabel("inkomst", "id"),
      leesTabel("vaste_kost", "id"),
      leesTabel("uitgave", "id"),
      leesTabel("maandsaldo", "jaar"),
      leesTabel("budget", "categorie_id"),
      leesTabel("contactbericht", "id"),
    ]);
    const ingelezen: unknown = {
      gebruikers: lijsten[0],
      rekeningen: lijsten[1],
      toegangen: lijsten[2],
      categorieen: lijsten[3],
      vertrouwenspersonen: lijsten[4],
      inkomsten: lijsten[5],
      vasteKosten: lijsten[6],
      uitgaven: lijsten[7],
      maandsaldi: lijsten[8],
      budgetten: lijsten[9],
      contactberichten: lijsten[10],
    };
    if (!isGegevens(ingelezen)) {
      return { soort: "fout", reden: "De gegevens uit de database hebben niet de verwachte vorm." };
    }
    bewaard = kopieer(ingelezen);
    return { soort: "ok", gegevens: ingelezen };
  } catch (e) {
    return { soort: "fout", reden: e instanceof Error ? e.message : "Er ging iets mis bij de database." };
  }
}

// ---------- Bewaren: van een rij in de app naar de kolommen van de database ----------

function kolommenVanVertrouwenspersoon(v: Vertrouwenspersoon): Record<string, unknown> {
  return { gebruiker_id: v.gebruikerId, naam: v.naam, relatie: v.relatie, telefoon: v.telefoon, mag_meekijken: v.magMeekijken };
}

function kolommenVanInkomst(i: Inkomst): Record<string, unknown> {
  return { rekening_id: i.rekeningId, omschrijving: i.omschrijving, bedrag: i.bedrag, datum: i.datum };
}

function kolommenVanVasteKost(k: VasteKost): Record<string, unknown> {
  return { rekening_id: k.rekeningId, categorie_id: k.categorieId, naam: k.naam, bedrag: k.bedrag, frequentie: k.frequentie, actief: k.actief };
}

function kolommenVanUitgave(u: Uitgave): Record<string, unknown> {
  return { rekening_id: u.rekeningId, gebruiker_id: u.gebruikerId, categorie_id: u.categorieId, omschrijving: u.omschrijving, bedrag: u.bedrag, datum: u.datum };
}

function kolommenVanMaandsaldo(m: Maandsaldo): Record<string, unknown> {
  return { rekening_id: m.rekeningId, jaar: m.jaar, maand: m.maand, overschot: m.overschot };
}

function kolommenVanBericht(b: Contactbericht): Record<string, unknown> {
  return { gebruiker_id: b.gebruikerId, naam: b.naam, email: b.email, onderwerp: b.onderwerp, bericht: b.bericht, verstuurd_op: b.verstuurdOp };
}

// Eén rij klaar om te vergelijken en te bewaren: haar nummer in de app en haar kolommen.
interface TeBewaren {
  id: number;
  kolommen: Record<string, unknown>;
}

// ---------- Bewaren: de verschillen sturen ----------

// Vergelijkt de rijen van nu met die van toen, voor een tabel met een kolom id.
// - Een rij die er toen niet was, wordt toegevoegd. De database kiest haar echte nummer;
//   het paar [nummer in de app, echt nummer] komt in het antwoord.
// - Een rij waarvan de kolommen veranderd zijn, wordt gewijzigd.
// - Een rij die er nu niet meer is, wordt verwijderd.
async function bewaarTabel(tabel: string, nu: TeBewaren[], toen: TeBewaren[]): Promise<[number, number][]> {
  const nieuweNummers: [number, number][] = [];
  for (const rij of nu) {
    const oud = toen.find((t) => t.id === rij.id);
    if (oud === undefined) {
      const antwoord = await supabase.from(tabel).insert(rij.kolommen).select("id").single();
      if (antwoord.error !== null) {
        throw new Error(vertaalFout(antwoord.error));
      }
      const toegevoegd: unknown = antwoord.data;
      if (typeof toegevoegd === "object" && toegevoegd !== null && "id" in toegevoegd && typeof toegevoegd.id === "number") {
        nieuweNummers.push([rij.id, toegevoegd.id]);
      }
    } else if (JSON.stringify(oud.kolommen) !== JSON.stringify(rij.kolommen)) {
      const antwoord = await supabase.from(tabel).update(rij.kolommen).eq("id", rij.id);
      if (antwoord.error !== null) {
        throw new Error(vertaalFout(antwoord.error));
      }
    }
  }
  for (const oud of toen) {
    if (!nu.some((rij) => rij.id === oud.id)) {
      const antwoord = await supabase.from(tabel).delete().eq("id", oud.id);
      if (antwoord.error !== null) {
        throw new Error(vertaalFout(antwoord.error));
      }
    }
  }
  return nieuweNummers;
}

// De voorkeuren van een gebruiker (weergave, tekstgrootte, alarmbedrag) als ze veranderd zijn.
// De beveiliging laat alleen toe dat je je eigen rij wijzigt.
async function bewaarVoorkeuren(nu: Gebruiker[], toen: Gebruiker[]): Promise<void> {
  for (const gebruiker of nu) {
    const oud = toen.find((g) => g.id === gebruiker.id);
    if (oud !== undefined && (oud.weergave !== gebruiker.weergave
      || oud.tekstgrootte !== gebruiker.tekstgrootte || oud.alarmBedrag !== gebruiker.alarmBedrag)) {
      const antwoord = await supabase.from("gebruiker")
        .update({ weergave: gebruiker.weergave, tekstgrootte: gebruiker.tekstgrootte, alarm_bedrag: gebruiker.alarmBedrag })
        .eq("id", gebruiker.id);
      if (antwoord.error !== null) {
        throw new Error(vertaalFout(antwoord.error));
      }
    }
  }
}

// De budgetten hebben geen kolom id: de sleutel is het paar (rekening, categorie).
async function bewaarBudgetten(nu: Budget[], toen: Budget[]): Promise<void> {
  for (const budget of nu) {
    const oud = toen.find((b) => b.rekeningId === budget.rekeningId && b.categorieId === budget.categorieId);
    if (oud === undefined) {
      const antwoord = await supabase.from("budget")
        .insert({ rekening_id: budget.rekeningId, categorie_id: budget.categorieId, bedrag: budget.bedrag });
      if (antwoord.error !== null) {
        throw new Error(vertaalFout(antwoord.error));
      }
    } else if (oud.bedrag !== budget.bedrag) {
      const antwoord = await supabase.from("budget").update({ bedrag: budget.bedrag })
        .eq("rekening_id", budget.rekeningId).eq("categorie_id", budget.categorieId);
      if (antwoord.error !== null) {
        throw new Error(vertaalFout(antwoord.error));
      }
    }
  }
  for (const oud of toen) {
    if (!nu.some((b) => b.rekeningId === oud.rekeningId && b.categorieId === oud.categorieId)) {
      const antwoord = await supabase.from("budget").delete()
        .eq("rekening_id", oud.rekeningId).eq("categorie_id", oud.categorieId);
      if (antwoord.error !== null) {
        throw new Error(vertaalFout(antwoord.error));
      }
    }
  }
}

// Voegt rijen toe aan een tabel waar je alleen kan toevoegen: een afgesloten maand en een
// contactbericht. We vragen de rij niet terug: een bezoeker zonder account mag ze niet lezen.
async function voegToe(tabel: string, nieuw: Record<string, unknown>[]): Promise<void> {
  for (const kolommen of nieuw) {
    const antwoord = await supabase.from(tabel).insert(kolommen);
    if (antwoord.error !== null) {
      throw new Error(vertaalFout(antwoord.error));
    }
  }
}

// Bewaart alle wijzigingen sinds de laatste keer laden of bewaren. Krijgt een nieuwe rij
// van de database een ander nummer dan in de app, dan passen we het nummer in de app aan.
export async function bewaarGegevens(gegevens: Gegevens): Promise<Controle> {
  try {
    await bewaarVoorkeuren(gegevens.gebruikers, bewaard.gebruikers);

    const personen = await bewaarTabel("vertrouwenspersoon",
      gegevens.vertrouwenspersonen.map((v): TeBewaren => ({ id: v.id, kolommen: kolommenVanVertrouwenspersoon(v) })),
      bewaard.vertrouwenspersonen.map((v): TeBewaren => ({ id: v.id, kolommen: kolommenVanVertrouwenspersoon(v) })));
    for (const [oud, echt] of personen) {
      const rij = gegevens.vertrouwenspersonen.find((v) => v.id === oud);
      if (rij !== undefined) {
        rij.id = echt;
      }
    }

    const inkomsten = await bewaarTabel("inkomst",
      gegevens.inkomsten.map((i): TeBewaren => ({ id: i.id, kolommen: kolommenVanInkomst(i) })),
      bewaard.inkomsten.map((i): TeBewaren => ({ id: i.id, kolommen: kolommenVanInkomst(i) })));
    for (const [oud, echt] of inkomsten) {
      const rij = gegevens.inkomsten.find((i) => i.id === oud);
      if (rij !== undefined) {
        rij.id = echt;
      }
    }

    const kosten = await bewaarTabel("vaste_kost",
      gegevens.vasteKosten.map((k): TeBewaren => ({ id: k.id, kolommen: kolommenVanVasteKost(k) })),
      bewaard.vasteKosten.map((k): TeBewaren => ({ id: k.id, kolommen: kolommenVanVasteKost(k) })));
    for (const [oud, echt] of kosten) {
      const rij = gegevens.vasteKosten.find((k) => k.id === oud);
      if (rij !== undefined) {
        rij.id = echt;
      }
    }

    const uitgaven = await bewaarTabel("uitgave",
      gegevens.uitgaven.map((u): TeBewaren => ({ id: u.id, kolommen: kolommenVanUitgave(u) })),
      bewaard.uitgaven.map((u): TeBewaren => ({ id: u.id, kolommen: kolommenVanUitgave(u) })));
    for (const [oud, echt] of uitgaven) {
      const rij = gegevens.uitgaven.find((u) => u.id === oud);
      if (rij !== undefined) {
        rij.id = echt;
      }
    }

    await bewaarBudgetten(gegevens.budgetten, bewaard.budgetten);

    // Een afgesloten maand en een contactbericht kan je alleen toevoegen.
    await voegToe("maandsaldo", gegevens.maandsaldi
      .filter((m) => !bewaard.maandsaldi.some((b) => b.rekeningId === m.rekeningId && b.jaar === m.jaar && b.maand === m.maand))
      .map(kolommenVanMaandsaldo));
    await voegToe("contactbericht", gegevens.contactberichten
      .filter((c) => !bewaard.contactberichten.some((b) => b.id === c.id))
      .map(kolommenVanBericht));

    bewaard = kopieer(gegevens);
    return { soort: "ok" };
  } catch (e) {
    return { soort: "fout", reden: e instanceof Error ? e.message : "Bewaren is niet gelukt." };
  }
}
