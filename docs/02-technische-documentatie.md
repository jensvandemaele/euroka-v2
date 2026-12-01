# Technische documentatie: Euroka

Duo 3 (Jens en Afaf), Syntra West, Full Stack Development. Alle gegevens zijn fictief.

## 1. Technologiekeuzes

| Technologie | Versie | Waarvoor | Waarom deze keuze |
|---|---|---|---|
| HTML | 5 | Eén pagina met een sectie per scherm | Geen router of framework nodig; een scherm tonen is de klasse `hidden` weghalen |
| Tailwind CSS | 4 (CLI) | Stijl en responsiviteit | Kleuren en lettertypes staan één keer in `@theme`; breekpunten staan bij het element zelf |
| TypeScript | 5.6 of hoger, `strict` | Alle logica | Types volgen de tabellen van de database; fouten komen aan het licht bij het bouwen |
| `localStorage` | browser | Gegevens bewaren | Een backend is niet vereist; de gegevens blijven na herladen bewaard |
| PostgreSQL | getest op 16 | De relationele database | De database van de cursus; de scripts zijn getest met `psql` |
| GitHub Pages | | Publieke URL | Gratis voor statische bestanden |

Bewust niet gebruikt: een framework, een bundler, `import` en `export`, `async` en `await`, een bibliotheek voor grafieken. Het cirkeldiagram is een ronde `div` met een `conic-gradient`.

## 2. Frontendarchitectuur

### Bestanden en lagen

| Laag | Bestand | Taak | Raakt de pagina aan? |
|---|---|---|---|
| Types | `src/types.ts` | Eén type per tabel, plus de types voor resultaten | nee |
| Gegevens | `src/data.ts` | Testgegevens, laden en bewaren, nakijken met type guards | nee |
| Logica | `src/logica.ts` | Berekeningen, validatie, de zeven businessregels | nee |
| Gedeeld | `src/ui.ts` | Toestand van de app, hulpfuncties, bevestigingsscherm, weergaven, wisselen van scherm en maand | ja |
| Schermen | `src/scherm-aanmelden.ts`, `-overzicht`, `-inkomsten`, `-uitgaven`, `-budgetten`, `-rekening`, `-instellingen`, `-contact` | Eén scherm tekenen en zijn formulieren afhandelen | ja |
| Start | `src/start.ts` | Alles tekenen, alles koppelen, de app starten | ja |

Elk schermbestand heeft dezelfde opbouw: een functie `teken…` die het scherm opbouwt uit de gegevens, een functie `verwerk…Formulier` die leest, controleert en bewaart, en een functie `koppel…` die de formulieren en knoppen van dat scherm aan hun functie hangt.

### Geen modules: één globale ruimte

De bestanden zijn gewone scripts. `index.html` laadt ze met `<script src="…">` in deze volgorde:

```
data.js → logica.js → ui.js → scherm-….js (acht bestanden) → start.js
```

Een functie uit het ene bestand is in elk ander bestand bekend. De volgorde telt alleen voor code die meteen bij het laden loopt: `ui.js` leest de gegevens met `laadGegevens()` uit `data.js`, en de laatste regel van `start.js` roept `startApp()` aan, als alle schermen geladen zijn.

### De toestand

Zes variabelen in `ui.ts` beschrijven waar de app staat: `gegevens` (alle lijsten), `aangemeldId`, `rekeningId`, `gekozenMaand`, `weergave` en `dialoogActie`. Na elke wijziging roept een scherm `bewaarEnTeken()` aan: die bewaart de gegevens, tekent alle schermen opnieuw en toont een bevestiging of een fout.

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
- Lezen en schrijven van `localStorage` staat in `try` en `catch`. Is de opslag stuk of heeft ze een verkeerde vorm, dan toont de app de testgegevens en zegt ze dat.
- Verwijderen vraagt altijd eerst om bevestiging in een eigen scherm, niet met `confirm`.

### Responsiviteit

| Breedte | Indeling |
|---|---|
| Smartphone (vanaf 360 px) | Eén kolom; het menu in twee kolommen; de maandknoppen onder de maandkiezer |
| Tablet (vanaf 640 px en 768 px) | Het menu in vier kolommen; formulier en lijst naast elkaar |
| Desktop (vanaf 1024 px) | Het menu op één rij van zeven knoppen; inhoud hoogstens 1024 px breed |

Knoppen, velden en keuzelijsten zijn minstens 3 rem hoog: 48 px bij de kleinste tekst, dus altijd boven 44 px. De seniorenweergave vergroot de basisgrootte van de tekst; omdat alle maten in rem staan, groeit alles mee.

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

Nodig: een browser. Om te bouwen ook Node.js 20 of hoger.

1. Open de map in VS Code.
2. Open `index.html` in een browser (dubbelklik, of met de extensie Live Server). De map `dist` is al gebouwd.
3. Na een wijziging in `src`:

   ```
   npm install
   npm run bouw
   ```

   `npm run bouw` voert eerst `tsc` uit en daarna de Tailwind CLI. Tijdens het werken kunnen `npm run kijk:ts` en `npm run kijk:css` in twee terminals blijven lopen.

Aanmelden in de demo: `maria.declercq@voorbeeld.be`, `roger.vanhoutte@voorbeeld.be`, `godelieve.maes@voorbeeld.be` of `andre.lambrecht@voorbeeld.be`, telkens met het testwachtwoord `demo1234`.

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

1. Bouw het project (`npm run bouw`) en zet alles in de GitHub-repository, ook de mappen `dist`, `img` en `fonts`. De map `node_modules` gaat niet mee (`.gitignore`).
2. Ga in de repository naar **Settings > Pages**, kies de branch `main` en de map `/ (root)`.
3. Na een minuut staat de app op `https://<gebruikersnaam>.github.io/<repository>/`.

De app gebruikt alleen relatieve paden (`dist/…`, `img/…`, `../fonts/…`), dus ze werkt ook in een submap.

> **Nog te doen.** Zet hier de publieke URL zodra de app online staat, en test de online versie (zie het testrapport).

## 7. Gebruikte diensten en kosten

| Dienst | Waarvoor | Kost | Limiet of aandachtspunt |
|---|---|---|---|
| GitHub | Code delen en samenwerken | € 0 | |
| GitHub Pages | Publieke URL | € 0 | Alleen vanuit een publieke repository; alleen statische bestanden |
| PostgreSQL | Lokale database | € 0 | |
| TablePlus | Database bekijken | € 0 | Gratis versie: twee tabs |
| Tailwind CSS, TypeScript, Node.js | Bouwen | € 0 | Open source |
| Lettertypes | Anton en Atkinson Hyperlegible | € 0 | Open licentie (OFL); lokaal, met licentietekst in `fonts/` |

Totaal: € 0. Er zijn geen verborgen of toekomstige kosten zolang de app een frontend zonder backend blijft.

## 8. Veiligheid

- Alle gegevens zijn fictief. Er staat geen echt wachtwoord en geen databasewachtwoord in het project.
- Aanmelden is gesimuleerd: elk account werkt met hetzelfde testwachtwoord, dat op het scherm staat. Dit is geen echte beveiliging, en de app zegt dat ook.
- Tekst van een gebruiker komt altijd op de pagina met `textContent`, nooit met `innerHTML`.
- De app stuurt niets naar een server en laadt niets van een andere server.

## 9. Problemen en oplossingen

| Probleem | Oplossing |
|---|---|
| Twee versies van de app (Euroka en Maandbalans) | Naast de opdracht gelegd. Maandbalans gebruikte leerstof buiten de grenzen (`async`, modules, Supabase, Row Level Security). Euroka werd de basis; de sterke punten van Maandbalans zijn overgenomen binnen de grenzen: budgetten, contactscherm, verwachte resultaten bij de query's, lokale lettertypes, maandknoppen, het dossier |
| Constructies die niet in de lessen stonden (`continue`, `Math.round`, `concat`, `WITH` vóór `INSERT`, …) | Herschreven met leerstof uit de lessen; de lijst staat in de README onder "Controle tegen de leerstof" |
| Decimale getallen geven afrondingsfouten (0,1 + 0,2 is niet exact 0,3) | Budgetten vergelijken we in centen, als gehele getallen (`bepaalToestand`, `bedragBovenBudget`) |
| `ui.ts` was één bestand van meer dan 1100 regels | Opgesplitst: wat gedeeld is in `ui.ts`, één bestand per scherm, en `start.ts` |
| De keuzelijst met maanden toonde alleen maanden met gegevens | Vervangen door een maandkiezer (`<input type="month">`): elke maand tot en met vandaag is te kiezen. `leesMaand` vangt een leeg veld, onzin en een maand in de toekomst op |
| In een nieuwe maand begon het overzicht leeg | Het overzicht opent met de nieuwste maand waarin iets ingevoerd is (`startMaand`); met de knoppen ga je naar een andere maand |
| De lettertypes kwamen van de servers van Google | Lokaal in `fonts/` gezet, met `@font-face` in `src/input.css` |
| Een oude opslag in de browser mist de nieuwe lijsten | De opslag kreeg een nieuwe sleutel; een opslag met een verkeerde vorm valt terug op de testgegevens, met een melding |

## 10. Beperkingen

- Aanmelden is gesimuleerd; er is geen echte beveiliging.
- De gegevens staan alleen in de browser waarin je werkt. Frontend en database zijn niet gekoppeld.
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
