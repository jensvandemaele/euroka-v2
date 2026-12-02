# Technische documentatie: Euroka

Duo 3 (Jens en Afaf), Syntra West, Full Stack Development. Alle gegevens zijn fictief.

## 1. Technologiekeuzes

| Technologie | Versie | Waarvoor | Waarom deze keuze |
|---|---|---|---|
| HTML | 5 | Een bestand per pagina | Elke pagina heeft een eigen adres; de terugknop van de browser werkt |
| Vite | 8 | Bundelt de CSS en de JavaScript | Eis van de docent. Alleen als bundelaar: geen plugins behalve Tailwind, geen omgevingsvariabelen |
| Tailwind CSS | 4 (plugin van Vite) | Stijl en responsiviteit | Kleuren en lettertypes staan één keer in `@theme`; breekpunten staan bij het element zelf |
| TypeScript | 5.6 of hoger, `strict` | Alle logica | Types volgen de tabellen van de database; fouten komen aan het licht bij het bouwen |
| Supabase | 2 (`@supabase/supabase-js`) | Online database, aanmelden, beveiliging per rij | De opdracht vraagt de app online met Supabase |
| `localStorage` | browser | Weergave, gekozen rekening en maand | Die keuze moet een nieuwe pagina overleven |
| PostgreSQL | getest op 16 | De relationele database | De database van de cursus; de scripts zijn getest met `psql` |
| GitHub Pages | | Publieke URL | Gratis voor statische bestanden |

Bewust niet gebruikt: een framework en een bibliotheek voor grafieken. `import` en `export` zijn er alleen omdat Vite modules nodig heeft; `async` en `await` staan alleen in `src/database.ts` en in de functies die op de database wachten. Het cirkeldiagram is een ronde `div` met een `conic-gradient`.

## 2. Frontendarchitectuur

### Bestanden en lagen

| Laag | Bestand | Taak | Raakt de pagina aan? |
|---|---|---|---|
| Types | `src/types.ts` | Eén type per tabel, plus de types voor resultaten | nee |
| Gegevens | `src/data.ts` | Nakijken met type guards wat uit Supabase of uit `localStorage` komt; de voorkeuren in `localStorage` | nee |
| Database | `src/database.ts`, `src/supabase.ts`, `src/config.ts` | Alles wat met Supabase praat: aanmelden, laden, bewaren | nee |
| Logica | `src/logica.ts` | Berekeningen, validatie, de zeven businessregels | nee |
| Gedeeld | `src/ui.ts` | Toestand van de app, hulpfuncties, kop met menu, bevestigingsscherm, weergaven, wisselen van pagina en maand | ja |
| Schermen | `src/scherm-aanmelden.ts`, `-overzicht`, `-inkomsten`, `-uitgaven`, `-budgetten`, `-rekening`, `-instellingen`, `-contact` | Eén scherm tekenen en zijn formulieren afhandelen | ja |
| Start | `src/start.ts` | `startPagina`: aanmelding nakijken, keuze terughalen, kop bouwen, scherm tekenen | ja |
| Pagina's | `src/pagina-….ts` (acht bestanden) | Roepen `startPagina` aan met de functies van hun scherm | nee |

Elk schermbestand heeft dezelfde opbouw: een functie `teken…` die het scherm opbouwt uit de gegevens, een functie `verwerk…Formulier` die leest, controleert en bewaart, en een functie `koppel…` die de formulieren en knoppen van dat scherm aan hun functie hangt.

### Modules, gebundeld door Vite

Elke pagina laadt één startbestand, bijvoorbeeld `<script type="module" src="./src/pagina-budgetten.ts">`. De imports lopen altijd in dezelfde richting:

```
pagina-….ts → start.ts en scherm-….ts → ui.ts → logica.ts en data.ts → types.ts
```

Bij `npm run bouw` leest Vite de acht HTML-bestanden uit `vite.config.js`, volgt de imports en schrijft per pagina een klein JavaScript-bestand plus één gedeeld bestand met de code die alle pagina's gebruiken, en één CSS-bestand. De namen krijgen een code (bijvoorbeeld `start-ROhpAQ_x.js`), zodat een browser na een nieuwe versie nooit een oud bestand uit zijn geheugen gebruikt.

### Een HTML-bestand per pagina

| Vraag | Antwoord |
|---|---|
| Waar staat de kop met het menu? | Eén keer, in `bouwKop()` in `ui.ts`. In elk HTML-bestand staat alleen een leeg `<header id="kop">` |
| Hoe weet een pagina wie aangemeld is? | `startPagina` vraagt het aan Supabase (`leesAanmelding`). Zonder aanmelding gaat het naar `login.html` (alleen `index.html`, de homepage, en `contact.html` zijn vrij) |
| Hoe blijven de gekozen rekening en maand bewaard? | `bewaarKeuze` en `laadKeuze` in `data.ts`, met een type guard zoals voor de andere gegevens |
| Hoe verschijnt "Welkom, Maria" op de volgende pagina? | `bewaarMelding` zet de tekst klaar; `haalMelding` leest ze op de volgende pagina en gooit ze weg |
| Hoe ga je naar een andere pagina? | Het menu bestaat uit gewone links. Vanuit de code doet `gaNaar()` het met `location.href` |

### De toestand

Eén object `toestand` in `ui.ts` beschrijft waar de pagina staat, met zeven eigenschappen: `gegevens` (alle lijsten), `aangemeldId`, `rekeningId`, `gekozenMaand`, `weergave`, `dialoogActie` en `tekenPagina` (de tekenfunctie van de open pagina). Het is een object omdat een ander bestand een geïmporteerde variabele niet opnieuw mag toewijzen, maar een eigenschap van een geïmporteerd object wel. Na elke wijziging roept een scherm `bewaarEnTeken()` aan: die bewaart de gegevens, tekent de open pagina opnieuw en toont een bevestiging of een fout.

### Een uitgave bewaren: drie controles na elkaar

```
verwerkUitgaveFormulier   leest en valideert het formulier
  → controleerGrootBedrag   regel 2: boven het alarmbedrag? "Klopt dit?"
  → controleerBudget        regel 7: boven het budget van de soort? Bevestigen
  → controleerTekort        regel 3: komt de maand in het rood? Bevestigen
  → bewaarUitgave           bewaart, en meldt regel 6 als het budget bijna op is
```

Elke stap roept de volgende meteen aan als er niets te vragen valt, of opent het bevestigingsscherm met de volgende stap als actie bij "Ja".

### Foutafhandeling

- Een functie die kan mislukken, geeft een Result-type terug: `{ soort: "ok" }` of `{ soort: "fout", reden }`. Het scherm toont de reden bij het formulier en zet de cursor in het veld.
- Elke aanroep van Supabase staat in `try` en `catch`, en elk antwoord wordt nagekeken op een fout. Mislukt het laden of bewaren, dan toont de app een melding in gewone taal en blijven de gegevens zoals ze in de database staan. Wat uit de database komt, gaat eerst door de type guards.
- Verwijderen vraagt altijd eerst om bevestiging in een eigen scherm, niet met `confirm`.

### Responsiviteit

| Breedte | Indeling |
|---|---|
| Smartphone (vanaf 360 px) | Eén kolom; het menu in twee kolommen; de maandknoppen onder de maandkiezer |
| Tablet (vanaf 640 px en 768 px) | Het menu in vier kolommen; formulier en lijst naast elkaar |
| Desktop (vanaf 1024 px) | Het menu op één rij van zeven knoppen; inhoud hoogstens 1024 px breed |

Knoppen, velden en keuzelijsten zijn minstens 3 rem hoog: 48 px bij de kleinste tekst, dus altijd boven 44 px. De seniorenweergave vergroot de basisgrootte van de tekst; omdat alle maten in rem staan, groeit alles mee.

## Supabase: de online database

De app bewaart haar gegevens in een PostgreSQL-database bij Supabase. De browser praat rechtstreeks met Supabase; er is geen eigen server.

| Onderdeel | Wat het doet | Waar |
|---|---|---|
| Supabase Auth | Bewaart e-mailadres en wachtwoord (als hash) en meldt aan en af | `src/database.ts` |
| Tabellen | Dezelfde elf tabellen als de lokale database; `gebruiker` heeft `auth_id` in plaats van `wachtwoord_hash` | `database/supabase/01_structuur.sql` |
| Row Level Security | Elke gebruiker leest en schrijft alleen de rekeningen waartoe hij toegang heeft | `database/supabase/02_beveiliging.sql` |
| Twee functies | `maak_account` (gebruiker, rekening en toegang maken) en `verbind_met_rekening` (koppelcode nakijken) | `database/supabase/02_beveiliging.sql` |
| Voorbeeldgegevens | Dezelfde personen als lokaal, zonder account | `database/supabase/03_testgegevens.sql` |

**Opzetten (één keer):**

1. Maak een project op supabase.com.
2. Zet onder Authentication > Sign In / Providers > Email de optie **Confirm email** uit.
3. Voer in de SQL Editor de drie scripts uit, in volgorde: `01_structuur.sql`, `02_beveiliging.sql`, `03_testgegevens.sql`.
4. Zet het projectadres en de publishable key in `src/config.ts`. De publishable key mag publiek zijn; de secret key komt nooit in de code.

**De app met gevulde schermen zien:** maak in de app een account met `maria.declercq@voorbeeld.be` of `roger.vanhoutte@voorbeeld.be` en een eigen wachtwoord. De database koppelt het account dan aan de voorbeeldpersoon.

**Hoe de app ermee werkt:** bij het openen van een pagina haalt `laadGegevens` alle rijen op die de gebruiker mag zien. De schermen werken daarna zoals voordien op het object `gegevens` in het geheugen. `bewaarGegevens` vergelijkt dat object met wat er in de database staat en stuurt alleen de verschillen. Mislukt het bewaren, dan worden de gegevens teruggezet en ziet de gebruiker waarom.

**Buiten de leerstof (toegelaten door de docent, alleen voor Vite en Supabase):** `import`/`export`, `async`/`await` en `Promise` in `src/database.ts` en in de functies die erop wachten, de bibliotheek `@supabase/supabase-js`, en in SQL: Row Level Security, `CREATE POLICY`, `CREATE FUNCTION` (plpgsql), `GRANT`/`REVOKE` en het type `uuid`. De lokale scripts in `database/` blijven binnen hoofdstuk 9.

## 3. Gegevensmodel

Het ERD staat in `docs/erd.png` (bron: `database/erd.mmd`). De elf tabellen staan beschreven in het projectvoorstel, punt 5, en met commentaar in `database/01_structuur.sql`.

Keuzes die we kunnen verantwoorden:

- **`toegang` is een koppeltabel** tussen `gebruiker` en `rekening`: een gebruiker kan meer rekeningen hebben en een rekening meer gebruikers. De samengestelde sleutel maakt dat hetzelfde paar maar één keer kan.
- **`budget` heeft de sleutel (`rekening_id`, `categorie_id`)**: per rekening hoogstens één budget per soort uitgave.
- **De soorten vaste kosten staan in `categorie`**, met de soort `vast` naast `noodzaak` en `vrije tijd`, en `vaste_kost` verwijst ernaar. Zo werkt één tabel `budget` voor uitgaven én vaste kosten, met dezelfde sleutel en dezelfde code. Een aparte tabel voor soorten vaste kosten zou een tweede budgettabel vragen.
- **`maandsaldo` heeft de sleutel (`rekening_id`, `jaar`, `maand`)**: een maand kan maar één keer afgesloten worden.
- **`uitgave.gebruiker_id` en `uitgave.categorie_id` hebben geen `ON DELETE`**: een account of een categorie met uitgaven kan je niet zomaar weggooien.
- **`contactbericht.gebruiker_id` mag leeg zijn**: ook een bezoeker zonder account kan een bericht sturen.
- **Bedragen zijn `numeric(10, 2)`**: exact tot op de cent.

## 4. Installatie

Nodig: Node.js 20 of hoger en een browser.

1. Open de map in VS Code en open een terminal.
2. Voer `npm install` uit (één keer).
3. Voer `npm run dev` uit en open het adres uit de terminal, meestal `http://localhost:5173`.

`npm run bouw` kijkt de code na met TypeScript en bundelt alles in de map `dist`; `npm run voorbeeld` toont die gebouwde versie. `index.html` openen met een dubbelklik werkt niet: modules laden alleen via een server.

Aanmelden: maak een account met `maria.declercq@voorbeeld.be`, `roger.vanhoutte@voorbeeld.be`, `godelieve.maes@voorbeeld.be` of `andre.lambrecht@voorbeeld.be` en een eigen wachtwoord; het account wordt dan gekoppeld aan de voorbeeldpersoon.

## 5. Database-initialisatie

Met `psql`, vanuit de map van het project:

```
createdb euroka
psql -d euroka -f database/01_structuur.sql
psql -d euroka -f database/02_testgegevens.sql
psql -d euroka -f database/03_queries.sql
```

In TablePlus: maak de database `euroka`, open elk bestand in een query-tab en kies **Run All**.

`01_structuur.sql` begint met `DROP TABLE IF EXISTS`, dus je kan het opnieuw uitvoeren om met een schone database te beginnen. De blokken in `03_queries.sql` die gegevens wijzigen, staan tussen `BEGIN` en `ROLLBACK`: na het tonen zijn de testgegevens ongewijzigd. Onder elke query staat wat ze moet teruggeven. De integriteitsregels (query 17 en 25) staan in commentaar: haal de twee streepjes weg, voer één regel uit en lees de foutmelding.

## 6. Publicatie

1. Kies in de repository onder **Settings > Pages** bij **Source** de optie **GitHub Actions** (één keer).
2. Push naar `main`. De workflow `.github/workflows/publiceer.yml` installeert de pakketten, voert `npm run bouw` uit en zet de map `dist` online.
3. De app staat op **https://jensvandemaele.github.io/euroka-v2/**.

`vite.config.js` zet `base` op `"./"`: alle paden in de gebouwde bestanden zijn relatief, dus de app werkt ook in een submap.

**Publieke URL:** https://jensvandemaele.github.io/euroka-v2/ (online sinds 1 december 2026, gepubliceerd door de werkstroom in GitHub Actions). De online versie moet nog getest worden op de toestellen van beide cursisten; zie het testrapport.

## 7. Gebruikte diensten en kosten

| Dienst | Waarvoor | Kost | Limiet of aandachtspunt |
|---|---|---|---|
| GitHub | Code delen en samenwerken | € 0 | |
| GitHub Pages | Publieke URL | € 0 | Alleen vanuit een publieke repository; alleen statische bestanden |
| PostgreSQL | Lokale database | € 0 | |
| TablePlus | Database bekijken | € 0 | Gratis versie: twee tabs |
| Tailwind CSS, TypeScript, Vite, Node.js | Bouwen | € 0 | Open source |
| GitHub Actions | De app bouwen en online zetten | € 0 | Gratis voor publieke repositories |
| Supabase | Online database, aanmelden, beveiliging per rij | € 0 | Gratis plan: 500 MB database per project, 50 000 maandelijks actieve gebruikers, hoogstens 2 actieve projecten. Een gratis project wordt gepauzeerd na 1 week zonder activiteit. Het betalende plan begint bij $ 25 per maand |
| Lettertypes | Anton en Atkinson Hyperlegible | € 0 | Open licentie (OFL); lokaal, met licentietekst in `fonts/` |

Totaal: € 0. Een toekomstige kost komt er alleen als de app boven de limieten van het gratis plan van Supabase groeit of het project niet mag pauzeren: dan is het betalende plan nodig.

## 8. Veiligheid

- Alle gegevens zijn fictief. Er staat geen echt wachtwoord en geen databasewachtwoord in het project.
- Aanmelden gebeurt met Supabase Auth; de app bewaart zelf geen wachtwoorden. Bevestiging per e-mail staat uit zodat de voorbeeldadressen werken.
- Tekst van een gebruiker komt altijd op de pagina met `textContent`, nooit met `innerHTML`.
- De app praat alleen met Supabase, voor de gegevens en het aanmelden. Lettertypes en afbeeldingen staan lokaal; er wordt niets van een andere server geladen.

## 9. Problemen en oplossingen

| Probleem | Oplossing |
|---|---|
| Twee versies van de app (Euroka en Maandbalans) | Naast de opdracht gelegd. Euroka werd de basis; de sterke punten van Maandbalans zijn overgenomen: budgetten, contactscherm, verwachte resultaten bij de query's, lokale lettertypes, maandknoppen, het dossier. Modules, `async` en Supabase kwamen er later bij, toen de docent Vite en Supabase vroeg (zie verder in deze tabel) |
| Constructies die niet in de lessen stonden (`continue`, `Math.round`, `concat`, `WITH` vóór `INSERT`, …) | Herschreven met leerstof uit de lessen; de lijst staat in de README onder "Controle tegen de leerstof" |
| Decimale getallen geven afrondingsfouten (0,1 + 0,2 is niet exact 0,3) | Budgetten vergelijken we in centen, als gehele getallen (`bepaalToestand`, `bedragBovenBudget`) |
| De docent verkiest een HTML-bestand per pagina | Opgesplitst in acht pagina's. Om de kop niet acht keer te herhalen, bouwt `ui.ts` ze op; de keuze van rekening en maand reist mee via `localStorage` |
| De docent vraagt de app online met Supabase | De gegevens staan in Supabase in plaats van in `localStorage`. Aanmelden is echt (Supabase Auth), de database beveiligt elke rij, en de knop "Testgegevens terugzetten" is verdwenen. `async`/`await` staat alleen in `database.ts` en in de functies die erop wachten |
| De docent vroeg Vite, en Vite bundelt alleen modules | De gewone scripts zijn omgezet naar modules met `import` en `export`; de gedeelde variabelen kwamen in het object `toestand`. De rest van de code bleef binnen de leerstof |
| `ui.ts` was één bestand van meer dan 1100 regels | Opgesplitst: wat gedeeld is in `ui.ts`, één bestand per scherm, en `start.ts` |
| De keuzelijst met maanden toonde alleen maanden met gegevens | Vervangen door een maandkiezer (`<input type="month">`): elke maand tot en met vandaag is te kiezen. `leesMaand` vangt een leeg veld, onzin en een maand in de toekomst op |
| In een nieuwe maand begon het overzicht leeg | Het overzicht opent met de nieuwste maand waarin iets ingevoerd is (`startMaand`); met de knoppen ga je naar een andere maand |
| De lettertypes kwamen van de servers van Google | Lokaal in `fonts/` gezet, met `@font-face` in `src/input.css` |

## 10. Beperkingen

- Bevestiging per e-mail staat uit; berichten uit het contactformulier worden bewaard maar niet beantwoord.
- De gekozen rekening en maand staan alleen in de browser waarin je werkt; de gegevens zelf staan in Supabase.
- Het gratis plan van Supabase pauzeert een project na 1 week zonder activiteit; dan werkt aanmelden niet tot het project opnieuw gestart is.
- Een bericht van het contactscherm wordt bewaard maar niet verstuurd.
- Een budget geldt voor elke maand hetzelfde.
- De maandkiezer toont alleen in Chrome, Edge en Brave een kalender; in Firefox en Safari op een computer is het een tekstveld.
- "Mag meekijken" bij de vertrouwenspersoon wordt bewaard, maar er is geen scherm waar die persoon meekijkt.
- De database bewaakt niet: dat een rekening een eigenaar houdt, dat wie een uitgave invoert toegang heeft, dat een maand voorbij is voor ze afgesloten wordt, en de waarschuwingen bij een budget. De frontend kijkt dat na; in een echte toepassing doet de backend dat.

## 11. Individuele bijdragen

> **In te vullen door Jens en Afaf.** De opdracht vraagt aantoonbare, evenwichtige bijdragen. Verwijs naar commits in de repository.

| Onderdeel | Wie | Bewijs (commit, bestand) |
|---|---|---|
| | | |
| | | |

AI werd gebruikt als hulpmiddel (zie `masterprompt.md`). Elke cursist moet alle code kunnen uitleggen, aanpassen en verdedigen.
