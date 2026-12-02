# Euroka

Een budget-app voor alle leeftijden, met een aparte seniorenweergave. In één cirkel ziet u wat vast betaald moet worden, wat u uitgaf aan noodzaken en aan vrije tijd, en wat u nog kan besteden.

## Twee weergaven

| Weergave | Voor wie | Wat is anders |
|---|---|---|
| Standaardweergave | Alle leeftijden | Tekst van 16 px, drie kerncijfers bovenaan het overzicht en de kaart "Uitgaven per soort" |
| Seniorenweergave | Wie het groot en eenvoudig wil | Grote tekst (18, 20 of 24 px, zelf te kiezen), alleen het belangrijkste op het overzicht |

De knop **Seniorenweergave** rechtsboven wisselt tussen de twee. Wie aangemeld is, krijgt de keuze bij zijn account bewaard (kolom `weergave` in de tabel `gebruiker`). Maria, Roger en Godelieve starten in de seniorenweergave, Andre in de standaardweergave.

## Pagina's

Elke pagina is een eigen HTML-bestand met een eigen adres: `index.html` (de homepage), `login.html` (aanmelden), `overzicht.html`, `inkomsten.html`, `uitgaven.html`, `budgetten.html`, `rekening.html`, `instellingen.html` en `contact.html`.

0. Homepage: wat Euroka is en voor wie, in de stijl van Finestar (grote koppen, genummerde diensten, een lopende band, cijfers, stappen, veelgestelde vragen), met eigen illustraties
1. Aanmelden en account maken (`login.html`)
2. Overzicht met het cirkeldiagram, een maandkiezer met kalender, de knoppen "Vorige maand" en "Volgende maand" en een waarschuwing bij budgetten die bijna op zijn
3. Inkomsten
4. Uitgaven en vaste kosten, met zoeken en filteren
5. Budgetten: een bedrag per maand per soort vaste kost (huur, huislening, autolening, gas en elektriciteit, water, …) en per soort uitgave, met een balk die toont hoeveel ervan gebruikt is
6. Zichtrekening, maand afsluiten en samen beheren
7. Instellingen en vertrouwenspersoon
8. Contact en hulp: een bericht sturen (met of zonder account) en veelgestelde vragen

## Dossier

De documenten voor de oplevering staan in de map `docs`:

| Bestand | Inhoud |
|---|---|
| `docs/01-projectvoorstel.md` | Probleem, doelgroep, functionaliteiten, technologieplan, architectuur, gegevensmodel, vormgeving, publicatie, planning |
| `docs/02-technische-documentatie.md` | Technologiekeuzes, frontendarchitectuur, gegevensmodel, installatie, database, publicatie, kosten, problemen en oplossingen, beperkingen, individuele bijdragen |
| `docs/03-testrapport.md` | Wat getest is, hoe en met welk resultaat; wat jullie zelf nog moeten testen |
| `docs/erd.png` | Het ERD als afbeelding (de bron is `database/erd.mmd`) |
| `docs/schermafbeeldingen/` | 19 schermafbeeldingen op desktop, tablet en smartphone |

Praktijkopdracht "Van idee tot live webapplicatie" (Syntra West, Full Stack Development). Alle gegevens zijn fictief.

## Openen in VS Code

Nodig: Node.js 20 of hoger.

1. Open VS Code, kies **File > Open Folder** en kies deze map.
2. Open een terminal in VS Code (**Terminal > New Terminal**) en voer uit:

   ```
   npm install
   npm run dev
   ```

3. Open het adres dat in de terminal verschijnt (meestal `http://localhost:5173`). De pagina ververst vanzelf bij elke bewaarde wijziging.

`index.html` openen met een dubbelklik werkt niet meer: de browser laadt modules alleen via een server, en die start `npm run dev`.

| Opdracht | Wat ze doet |
|---|---|
| `npm run dev` | start de ontwikkelserver van Vite |
| `npm run controleer` | laat TypeScript alle bestanden nakijken, zonder iets te bouwen |
| `npm run bouw` | kijkt na met TypeScript en bundelt daarna alles in de map `dist` |
| `npm run voorbeeld` | toont de gebouwde map `dist` op `http://localhost:4173` |

**Aanmelden:** maak een account met `maria.declercq@voorbeeld.be` of `roger.vanhoutte@voorbeeld.be` en een eigen wachtwoord om de voorbeeldgegevens te zien, of met een ander e-mailadres voor een lege rekening.

## Mappen en bestanden

| Bestand | Wat staat erin |
|---|---|
| `index.html` (homepage), `login.html` (aanmelden) en zeven andere `.html`-bestanden | Eén HTML-bestand per pagina. Elk bevat alleen zijn eigen scherm; de kop, het menu en het bevestigingsscherm bouwt `ui.ts` |
| `src/pagina-….ts` | Acht startbestanden, één per pagina: geven de functies van hun scherm door aan `startPagina` |
| `public/img/` | Het logo van Euroka en in `public/img/home/` de vijf illustraties van de homepage (eigen tekeningen, SVG). Vite kopieert de map `public` ongewijzigd naar `dist` |
| `src/input.css` | Tailwind, de kleuren en de lettertypes (`@font-face` naar de map `fonts`) |
| `src/types.ts` | Eén type per tabel van de database |
| `src/data.ts` | Type guards die de gegevens nakijken, en de voorkeuren in `localStorage` |
| `src/database.ts` | Alles wat met Supabase praat: aanmelden, laden, bewaren |
| `src/supabase.ts`, `src/config.ts` | De verbinding met Supabase; het adres en de publieke sleutel |
| `src/logica.ts` | Berekeningen, validatie en businessregels (raakt de pagina niet aan) |
| `src/ui.ts` | Wat alle pagina's delen: de toestand van de app, hulpfuncties, de kop met het menu (`bouwKop`), het bevestigingsscherm (`bouwDialoog`), de twee weergaven, naar een andere pagina gaan (`gaNaar`) en van maand wisselen |
| `src/scherm-home.ts` | De homepage: wie al aangemeld is, krijgt de knop "Naar mijn overzicht" |
| `src/scherm-aanmelden.ts` | Aanmelden en account maken (`login.html`; toont één formulier: `#formulier-registreren` = account maken) |
| `src/scherm-overzicht.ts` | Het overzicht met het cirkeldiagram |
| `src/scherm-inkomsten.ts` | Inkomsten |
| `src/scherm-uitgaven.ts` | Uitgaven (zoeken, filteren, de drie waarschuwingen) en vaste kosten |
| `src/scherm-budgetten.ts` | Budgetten |
| `src/scherm-rekening.ts` | Zichtrekening, maand afsluiten, samen beheren |
| `src/scherm-instellingen.ts` | Vertrouwenspersoon en voorkeuren |
| `src/scherm-contact.ts` | Contact en hulp |
| `src/start.ts` | `startPagina`: wat elke pagina doet bij het laden (aanmelding nakijken, keuze terughalen, kop bouwen, scherm tekenen) |
| `vite.config.js` | De instellingen van Vite: relatieve paden en de Tailwind-plugin |
| `.github/workflows/publiceer.yml` | Bouwt de app en zet de map `dist` op GitHub Pages bij elke push naar `main` |
| `dist/` | Het gebouwde resultaat van `npm run bouw`: de negen HTML-bestanden, één CSS-bestand, een JavaScript-bestand per pagina en één gedeeld JavaScript-bestand, plus logo en lettertypes. Staat niet in de repository (`.gitignore`) |
| `fonts/` | De lettertypes Anton en Atkinson Hyperlegible, met hun licentie (OFL) |
| `docs/` | Het dossier: projectvoorstel, technische documentatie, testrapport, ERD en schermafbeeldingen |
| `database/` | De PostgreSQL-scripts en het ERD |
| `masterprompt.md` | De opdracht waarmee de eerste versie van de app met AI gebouwd werd (negen tabellen, vijf menuknoppen); de budgetten, het contactscherm en de opsplitsing per scherm kwamen er later bij |

## Technologiekeuzes

| Technologie | Waarom | Hoe werkt ze samen met de rest |
|---|---|---|
| HTML | De structuur van de pagina, met `<label>` bij elk veld | `ui.ts` zoekt elementen op hun `id` |
| Tailwind CSS v4 | Snel een consistente, responsieve stijl zonder eigen CSS-bestanden vol regels | De Tailwind-plugin van Vite leest `index.html` en `src/` en maakt de CSS |
| TypeScript | Fouten vinden vóór de browser ze toont; types die de database volgen | `tsc` kijkt alleen na (`npm run controleer`); Vite zet de `.ts`-bestanden om naar JavaScript |
| Vite | Bundelt de CSS en de JavaScript, verder niets | Leest de negen HTML-bestanden uit `vite.config.js`, volgt hun `src/pagina-….ts` en `src/input.css`, en schrijft de gebundelde bestanden naar `dist` |
| Supabase | Online database met aanmelden en beveiliging per rij | `database.ts` laadt en bewaart; zie de sectie over Supabase |
| `localStorage` | Onthoudt de weergave en de gekozen rekening en maand tussen twee pagina's | `data.ts` |
| PostgreSQL | De echte relationele database, los van de frontend | De types in `types.ts` volgen de tabellen |

Er is geen framework. Vite dient alleen om de CSS en de JavaScript te bundelen: geen extra plugins behalve die van Tailwind, geen omgevingsvariabelen en geen import van afbeeldingen of CSS in de code.

Omdat Vite alleen modules bundelt, zijn de `.ts`-bestanden modules. Elk bestand zegt met `export` wat het deelt en met `import` wat het van een ander bestand gebruikt.

### Een HTML-bestand per pagina

Elke pagina laadt één startbestand, bijvoorbeeld `budgetten.html` laadt `src/pagina-budgetten.ts`. Dat bestand telt drie regels: het importeert `startPagina` en de functies van zijn scherm, en roept `startPagina("budgetten", koppelBudgetten, leegBudgetFormulier, tekenBudgetten)` aan. De volgorde van de imports is altijd dezelfde:

```
pagina-….ts → start.ts en scherm-….ts → ui.ts → logica.ts en data.ts → types.ts
```

Geen enkel bestand importeert een bestand dat hoger in die rij staat, dus er zijn geen kringverwijzingen.

Drie dingen volgen uit de opsplitsing:

- **De kop staat één keer in de code.** Zonder framework kan je een stuk HTML niet delen tussen pagina's. Daarom is de kop in elk HTML-bestand een leeg `<header id="kop">`, en bouwt `bouwKop()` in `ui.ts` er het logo, de knoppen en het menu in. Hetzelfde geldt voor het bevestigingsscherm (`bouwDialoog`). Een menuknop toevoegen is één regel in de lijst `MENU`.
- **Wat moet blijven, staat in Supabase of in `localStorage`.** Bij een klik in het menu laadt de browser een nieuwe pagina en begint het script opnieuw; variabelen zijn dan weg. De gegevens komen opnieuw uit Supabase, de aanmelding onthoudt de bibliotheek van Supabase, en de gekozen rekening en maand staan in `localStorage`.
- **Elke pagina kijkt zelf na of je aangemeld bent.** Zonder aanmelding stuurt `startPagina` je naar `login.html`; alleen de homepage, het aanmeldscherm en het contactscherm zijn vrij (businessregel 5).

Binnen één pagina delen de bestanden hun toestand via het object `toestand` in `ui.ts`: een bestand mag een geïmporteerde variabele niet opnieuw toewijzen, maar een eigenschap van een geïmporteerd object wel. In `toestand.tekenPagina` staat de tekenfunctie van de open pagina, zodat `bewaarEnTeken()` na elke wijziging het juiste scherm opnieuw tekent.

Buiten `import` en `export` gebruikt de code alleen TypeScript uit hoofdstuk 1 tot 10 van de cursus, en SQL uit hoofdstuk 1 tot 9.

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

## De database

De map `database` bevat drie scripts voor een lokale PostgreSQL-database met de naam `euroka`:

1. Maak de database: `CREATE DATABASE euroka;`
2. Voer `01_structuur.sql` uit (elf tabellen).
3. Voer `02_testgegevens.sql` uit.
4. Voer de query's uit `03_queries.sql` uit, één voor één of allemaal. Onder elke query staat als commentaar (`-- Verwacht: …`) wat ze met de testgegevens moet teruggeven.

In TablePlus open je elk bestand in een query-tab en kies je **Run All**. Met `psql` is het `psql -d euroka -f database/01_structuur.sql`, en zo verder.

Het ERD staat als afbeelding in `docs/erd.png`. De bron is `database/erd.mmd` (Mermaid).

### Hoe frontend en database samenwerken

De frontend werkt met de online database bij Supabase (zie hierboven). De scripts in `database/` zijn dezelfde database voor een lokale PostgreSQL, binnen de leerstof van hoofdstuk 9.

## Controle tegen de leerstof

De code is nagekeken tegen de lessen van Groenhuis Academy zelf: alle 112 lessen van TypeScript hoofdstuk 1 tot 10 en alle 99 lessen van SQL hoofdstuk 1 tot 9. Voor elke constructie in de code is opgezocht in welke les ze voor het eerst voorkomt. De oefeningen bij de lessen zijn niet doorzocht.

Bij die controle zijn zeven dingen herschreven, omdat ze niet in de lessen stonden:

| Stond er | Staat er nu | Les |
|---|---|---|
| `continue` in een lus | een `if` rond de inhoud van de lus | 1.7 |
| `Math.round` | `Math.floor(getal + 0.5)` in de functie `rondGeheel` | 1.9 |
| `.replace(",", ".")` | `.replaceAll(",", ".")` | 4.9 |
| `lijstA.concat(lijstB)` | `[...lijstA, ...lijstB]` | 3.7 |
| sorteren met `a < b ? 1 : -1` | `b.localeCompare(a)` voor tekst, `b - a` voor getallen | 4.8 |
| `{ ok: true }` en `{ ok: false, fout }` | het Result-type uit de cursus: `{ soort: "ok" }` en `{ soort: "fout", reden }` | 9.8 |
| een hulpfunctie met `Record<string, unknown>` | per eigenschap `"naam" in x && typeof x.naam === "string"` | 10.4 |

In SQL is één query herschreven: het afsluiten van een maand (query 15) gebruikte `WITH` vóór een `INSERT`. Dat staat niet in de lessen. De query gebruikt nu `INSERT … SELECT` (les 5.2) met subquery's in de `SELECT` (les 7.10).

### De uitbreiding: budgetten, contact, maandknoppen en de opsplitsing per scherm

Deze uitbreiding is niet opnieuw les per les nagekeken. Ze gebruikt alleen wat al in de nagekeken code stond, met drie kleine uitzonderingen. Kijk die zelf na tegen de lessen vóór de verdediging:

| Nieuw | Waar | Waarom |
|---|---|---|
| `instanceof HTMLTextAreaElement` | `leesVeld`, `vulVeld` en `focusOp` in `src/ui.ts` | het tekstvak van het contactformulier, op dezelfde manier als `HTMLInputElement` |
| het attribuut `disabled` (met `setAttribute` en `removeAttribute`) | `zetUit` in `src/ui.ts` | de knoppen "Vorige maand" en "Volgende maand" uitzetten aan de grens |
| een vreemde sleutel die leeg mag zijn (`gebruiker_id` zonder `NOT NULL`) | de tabel `contactbericht` | een bezoeker zonder account mag ook een bericht sturen |
| `<optgroup>` (HTML), gemaakt met `createElement` en `setAttribute("label", …)` | `maakOptiegroep` in `src/scherm-budgetten.ts` | de keuzelijst bij een budget heeft twee groepen: vaste kosten en gewone uitgaven |
| `<input type="month">` (HTML, geen TypeScript) | de maandkiezer op het overzicht | elke maand kiezen in een kalender van de browser; de waarde is een tekst zoals `"2026-11"` |

De maandkiezer toont in Chrome, Edge en Brave een kalender. Firefox en Safari op een computer tonen een gewoon tekstveld waarin je `2026-11` tikt; de knoppen "Vorige maand" en "Volgende maand" werken overal.

### De opsplitsing in pagina's

| Nieuw | Waar | Waarom |
|---|---|---|
| `location.href = "budgetten.html"` | `gaNaar` in `src/ui.ts` | naar een andere pagina gaan vanuit de code: na aanmelden, na afmelden, en als iemand een pagina opent zonder aangemeld te zijn |
| de map `public` van Vite | `public/img/` | het logo staat in de kop die TypeScript opbouwt; een pad in een tekst volgt Vite niet, dus de afbeeldingen worden ongewijzigd gekopieerd |

### Wat buiten de lessen valt en toch nodig is

De cursus werkt in de terminal, niet in een webpagina. Deze onderdelen staan in geen enkele les van hoofdstuk 1 tot 10, en een frontend kan niet zonder:

| Onderdeel | Waarvoor | Waar |
|---|---|---|
| De DOM: `document.getElementById`, `createElement`, `append`, `replaceChildren`, `textContent`, `classList`, `setAttribute`, `removeAttribute`, `style`, `addEventListener`, `preventDefault`, `value`, `focus` | de pagina lezen, tekenen en op klikken reageren | in `src/ui.ts`, de bestanden `src/scherm-….ts` en `src/start.ts`; nooit in `logica.ts` of `data.ts` |
| `localStorage.getItem`, `setItem`, `removeItem` | onthouden welke weergave, rekening en maand gekozen zijn tussen twee pagina's | alleen in `src/data.ts` |
| `Number(tekst)` en `Number.isNaN` | van een tekst een getal maken: een ingetikt bedrag, een nummer uit een keuzelijst, de dag en maand uit een datum | `src/logica.ts`, de schermbestanden en één keer in `src/data.ts` |
| `new Date()` met `getFullYear`, `getMonth`, `getDate` | de datum van vandaag | alleen in de functie `vandaag` in `src/logica.ts` |

`import` en `export` staan in elk bestand, omdat Vite alleen modules bundelt; de docent liet de limiet daarvoor los. `async`, `await` en `Promise` staan alleen in `src/database.ts` en in de functies die op de database wachten, en de enige bibliotheek is `@supabase/supabase-js` (zie de sectie over Supabase). `setTimeout` staat één keer in `src/scherm-aanmelden.ts`, om de cursor in het eerste veld te zetten. Er is geen `fetch`, eigen generic, `enum` of `any` in de code van de app gebruikt. `vite.config.js` gebruikt `defineConfig` en de Tailwind-plugin: dat is instelling, geen code van de app.

## Businessregels

1. **Jaarlijkse kost.** Een vaste kost die één keer per jaar betaald wordt, telt elke maand voor een twaalfde mee (`bedragPerMaand`, query 7).
2. **"Klopt dit?"-controle.** Bij een uitgave boven het eigen alarmbedrag vraagt de app om bevestiging en toont ze het nummer van de vertrouwenspersoon (`isGrootBedrag`, query 10).
3. **Nog te besteden.** Inkomsten min vaste kosten min uitgaven. Komt een maand door een nieuwe uitgave in het rood, dan waarschuwt de app eerst (`berekenMaand`, query 8).
4. **Maand afsluiten.** Het overschot van een voorbije maand gaat één keer naar de zichtrekening (`magAfsluiten`, query 15).
5. **Toegang.** Zonder aanmelden zie je alleen de homepage, het aanmeldscherm en het contactscherm. Een gebruiker ziet alleen rekeningen waartoe hij toegang heeft: de database dwingt dat af met Row Level Security. Verbinden kan alleen met een bestaande koppelcode, en niet twee keer (functie `verbind_met_rekening`, query 14).
6. **Budgetbewaking.** Per rekening kan er één budget per maand zijn voor elke soort uitgave (boodschappen, kleding, …) en voor elke soort vaste kost (huur, huislening, autolening, gas en elektriciteit, water, telefoon en internet, verzekeringen, belastingen, ziekenfonds, abonnementen, andere vaste kosten). Bij een soort uitgave tellen de uitgaven van de maand; bij een soort vaste kost tellen de vaste kosten van die soort die nog lopen. Is minder dan 80 % gebruikt, dan is het budget in orde; vanaf 80 % is het "bijna op"; vanaf 100 % is het "overschreden". De toestand staat altijd in woorden, niet alleen in kleur. Na het bewaren van een uitgave zegt de app het erbij als het budget bijna op is (`bepaalToestand`, `budgettenVanMaand`, `vasteKostenInCategorie`, `budgetWaarschuwing`, query 18 en 24).
7. **Controle bij invoer.** Komt een nieuwe of gewijzigde uitgave boven het budget van haar soort, dan vraagt de app eerst om bevestiging en toont ze het bedrag erboven. Exact het budget bereiken mag zonder vraag (`bedragBovenBudget`, query 19).

Bij het bewaren van een uitgave volgen de controles elkaar op: eerst regel 2 (groot bedrag), dan regel 7 (budget), dan regel 3 (tekort). Elke controle die van toepassing is, vraagt om bevestiging.

De budgetten vergelijken we in centen (gehele getallen): zo geeft 0,1 + 0,2 geen afrondingsfout.

### Wat de database niet bewaakt

- Dat een rekening minstens één eigenaar heeft.
- Dat wie een uitgave invoert, ook toegang heeft tot die rekening.
- Dat een maand pas afgesloten wordt als ze voorbij is.
- Dat een vaste kost een categorie van de soort "vast" krijgt en een uitgave niet: de vreemde sleutel verwijst alleen naar de tabel `categorie`, niet naar één soort.
- De waarschuwing vanaf 80 % en de bevestiging boven het budget: de database bewaart alleen het budget zelf.
- Dat een bericht minstens 10 tekens telt en het e-mailadres de juiste vorm heeft.

De frontend kijkt deze regels na. In een echte toepassing doet de backend dat.

## Beperkingen

- Aanmelden gebeurt met Supabase Auth. Bevestiging per e-mail staat uit, zodat de voorbeeldadressen werken; in een echte app zou dat aan staan.
- De gegevens staan online in Supabase: wie zich op een ander toestel aanmeldt, ziet dezelfde gegevens. Alleen de gekozen rekening en maand staan in de browser (`localStorage`).
- Het gratis plan van Supabase pauzeert een project na 1 week zonder activiteit. Dan werkt aanmelden niet tot het project in het dashboard van Supabase opnieuw gestart is.
- "Mag meekijken" bij de vertrouwenspersoon wordt bewaard, maar er is nog geen apart scherm waar die persoon kan meekijken.
- De testgegevens zijn van oktober en november 2026. Het overzicht opent daarom met de nieuwste maand waarin iets ingevoerd is (november 2026). Met "Volgende maand" gaat u naar de maand van vandaag.
- Een bericht van het contactscherm wordt bewaard in de database en niet echt verstuurd. Niemand leest of beantwoordt het.
- Een budget geldt voor elke maand hetzelfde. Een ander bedrag voor één bepaalde maand kan niet.

## Publiceren (gratis)

De map `dist` staat niet in de repository. GitHub bouwt ze zelf:

1. Ga in de repository naar **Settings > Pages** en kies bij **Source** de optie **GitHub Actions**.
2. Push naar `main`. De workflow `.github/workflows/publiceer.yml` voert `npm ci` en `npm run bouw` uit en zet de map `dist` online.
3. De app staat op **https://jensvandemaele.github.io/euroka-v2/**. Het verloop van een publicatie zie je onder het tabblad **Actions**.

## Kosten

| Dienst | Kost | Limiet of aandachtspunt |
|---|---|---|
| GitHub en GitHub Pages | € 0 | Een gratis account publiceert alleen vanuit een publieke repository |
| Tailwind CSS, TypeScript, Vite | € 0 | Open source |
| GitHub Actions | € 0 | Gratis voor publieke repositories |
| Supabase | € 0 | Gratis plan: 500 MB database per project, 50 000 maandelijks actieve gebruikers, hoogstens 2 actieve projecten. Een gratis project wordt gepauzeerd na 1 week zonder activiteit. Het betalende plan begint bij $ 25 per maand |
| Lettertypes Anton en Atkinson Hyperlegible | € 0 | Open licentie (OFL). Ze staan lokaal in `fonts/`, met de licentietekst erbij; de app laadt niets van de servers van Google |
| PostgreSQL | € 0 | Draait lokaal |
| TablePlus | € 0 | De gratis versie laat maar twee tabs toe |

Totaal: € 0. Een toekomstige kost komt er alleen als de app boven de limieten van het gratis plan van Supabase groeit of het project niet mag pauzeren.

## Tests

Het volledige testrapport staat in `docs/03-testrapport.md`: 126 functionele tests in de browser, 144 metingen voor de responsiviteit (zes breedtes, twee weergaven), 33 tests van de beveiliging per rij en de 25 query's op PostgreSQL 16.
