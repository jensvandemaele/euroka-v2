# Projectvoorstel: Euroka

| | |
|---|---|
| Project | Euroka, een persoonlijke budgetplanner |
| Duo | Duo 3: Jens en Afaf |
| Opleiding | Syntra West, Full Stack Development |
| Opdracht | Geïntegreerde praktijkopdracht "Van idee tot live webapplicatie" |
| Projectdagen | 30 november, 1 en 2 december 2026 |
| Verdediging | donderdag 3 december 2026 |

> **Nog te doen door Jens en Afaf.** Dit document beschrijft Euroka zoals de app nu opgeleverd wordt. Leg het naast het voorstel dat de docent goedkeurde en zet onder punt 9 wat er sindsdien veranderd is. Vul bij punt 8 de taakverdeling in: die kan alleen van jullie komen.

Alle gegevens in dit document en in de app zijn fictief.

## 1. Probleemstelling en doelgroep

**Probleem.** Veel mensen weten halverwege de maand niet hoeveel ze nog kunnen uitgeven. Het loon of pensioen is binnen, de vaste kosten gaan er verspreid over de maand af, en een verzekering die één keer per jaar komt, wordt vergeten. Voor oudere mensen komt er nog iets bij: oplichters die hen onder druk zetten om snel een groot bedrag te betalen.

**Oplossing.** Euroka toont in één cirkel wat vast betaald moet worden, wat al uitgegeven is aan noodzaken en aan vrije tijd, en wat er nog overblijft. Per soort uitgave kan je een budget kiezen; de app waarschuwt als het bijna op is. Bij een groot bedrag vraagt de app "Klopt dit?" en toont ze het nummer van een vertrouwenspersoon.

**Doelgroep.** Iedereen die zijn maandbudget wil volgen, alleen of samen met een partner. Voor senioren is er een aparte weergave met grote tekst en alleen het belangrijkste op het scherm.

| Behoefte | Hoe Euroka helpt |
|---|---|
| Weten wat er nog over is | Eén groot getal bovenaan het overzicht, met het cirkeldiagram eronder |
| Jaarlijkse kosten niet vergeten | Een jaarlijkse kost telt elke maand voor een twaalfde mee |
| Niet ongemerkt te veel uitgeven | Budget per soort uitgave, waarschuwing vanaf 80 %, bevestiging boven het budget |
| Niet opgelicht worden | "Klopt dit?" bij een groot bedrag, met het nummer van de vertrouwenspersoon |
| Samen een rekening beheren | Verbinden met een koppelcode; bij elke uitgave staat wie ze invoerde |
| Goed kunnen lezen | Seniorenweergave met tekst van 18, 20 of 24 px en knoppen van minstens 48 px |

## 2. Functionaliteiten

| Onderdeel | Wat de app kan | Eis uit de opdracht |
|---|---|---|
| Aanmelden | Aanmelden, een account maken, afmelden (Supabase Auth) | gebruikersstromen, aanmelding |
| Inkomsten | Toevoegen, bekijken, wijzigen, verwijderen | toevoegen, raadplegen, wijzigen, verwijderen |
| Uitgaven | Toevoegen, bekijken, wijzigen, verwijderen; zoeken op omschrijving; filteren op soort, categorie en maand | idem, plus zoeken en filteren |
| Vaste kosten | Toevoegen, wijzigen, stopzetten, verwijderen; per maand of per jaar; elke vaste kost heeft een soort | idem |
| Budgetten | Een bedrag per maand per soort vaste kost (huur, huislening, autolening, …) en per soort uitgave; balk en toestand per budget | idem |
| Zichtrekening | Saldo, een maand afsluiten, verbinden met de rekening van een partner | businessregels |
| Instellingen | Vertrouwenspersoon, tekstgrootte, alarmbedrag | idem |
| Contact en hulp | Een bericht sturen (met of zonder account), veelgestelde vragen | feedback |
| Overzicht | Maandkiezer, nog te besteden, cirkeldiagram, kerncijfers, uitgaven per soort, budgetten die aandacht vragen, laatste uitgaven | dashboard met statistieken |
| Validatie en feedback | Elk formulier wordt nagekeken; een foutmelding zegt wat je moet doen; elke actie krijgt een bevestiging | formuliervalidatie, foutafhandeling |

**Businessregels** (de opdracht vraagt er minstens twee):

1. Een jaarlijkse kost telt elke maand voor een twaalfde mee.
2. Bij een uitgave boven het eigen alarmbedrag vraagt de app "Klopt dit?" en toont ze de vertrouwenspersoon.
3. Nog te besteden is inkomsten min vaste kosten min uitgaven. Komt een maand in het rood, dan waarschuwt de app eerst.
4. Het overschot van een voorbije maand gaat één keer naar de zichtrekening.
5. Een gebruiker ziet alleen rekeningen waartoe hij toegang heeft. Verbinden kan alleen met een bestaande koppelcode.
6. Een budget is in orde onder 80 %, bijna op vanaf 80 % en overschreden vanaf 100 %.
7. Een uitgave die boven het budget van haar soort komt, vraagt eerst bevestiging. Exact het budget bereiken mag.

## 3. Technologieplan

| Technologie | Waarom | Waarvoor | Hoe ze samenwerkt met de rest |
|---|---|---|---|
| HTML | De structuur van elke webpagina | Acht pagina's, elk een eigen HTML-bestand | De scripts zoeken elementen op hun `id`; de kop en het menu bouwt `ui.ts` |
| Tailwind CSS v4 | Snel een consistente, responsieve stijl | Kleuren, lettertypes, rasters en breekpunten | De Tailwind-plugin van Vite leest `index.html` en `src/` en maakt de CSS |
| Vite | De CSS en de JavaScript bundelen | `npm run dev` om te werken, `npm run bouw` om de map `dist` te maken | Leest `index.html`, volgt `src/start.ts` en `src/input.css` |
| TypeScript | Fouten vinden vóór de browser ze toont | Alle logica: gegevens, berekeningen, validatie, schermen | `tsc` kijkt na; Vite zet de modules om en bundelt ze |
| Supabase | Online PostgreSQL met aanmelden en beveiliging per rij | De gegevens van de app | `database.ts` laadt en bewaart; `data.ts` kijkt alles na met type guards |
| `localStorage` | Voorkeuren onthouden tussen twee pagina's | Weergave, gekozen rekening en maand | `data.ts` |
| PostgreSQL en SQL | Een echte relationele database | Elf tabellen, testgegevens en 25 query's | Staat los van de frontend; de types in `types.ts` volgen de tabellen |
| Git en GitHub | Versiebeheer en samenwerken | De code delen en elkaars werk nakijken | GitHub Pages publiceert de repository |
| GitHub Pages | Gratis publiceren van statische bestanden | De publieke URL | Toont `index.html` met de mappen `dist`, `img` en `fonts` |

Aanvullende hulpmiddelen: VS Code, Node.js (alleen om te bouwen), TablePlus of `psql` voor de database.

We gebruiken alleen de leerstof van de cursus: TypeScript tot en met hoofdstuk 10 en SQL tot en met hoofdstuk 9. Er is geen framework en geen `async`. `import` en `export` zijn er alleen omdat Vite, dat de docent vroeg, modules nodig heeft.

## 4. Architectuur

```
Browser
  index.html en zeven andere pagina's, elk met een eigen scherm
  dist/assets/*.css     de stijl (gebundeld door Vite met Tailwind)
  dist/assets/*.js      de logica (gebundeld door Vite)
  Supabase              de online database (Auth, tabellen, beveiliging per rij)
  localStorage          weergave, gekozen rekening en maand

Los daarvan, lokaal:
  PostgreSQL            database "euroka": structuur, testgegevens, query's
```

De frontend is in lagen verdeeld: `types.ts` (de vorm van de gegevens), `data.ts` (testgegevens, laden en bewaren), `logica.ts` (berekeningen, validatie en businessregels, zonder de pagina aan te raken), `ui.ts` (wat alle schermen delen), één bestand per scherm, en `start.ts`.

**Hoe frontend en database later kunnen samenwerken.** De types in `types.ts` hebben dezelfde vorm als de tabellen, en de testgegevens in `data.ts` zijn dezelfde als in `02_testgegevens.sql`. Een backend kan later de functies `laadGegevens` en `bewaarGegevens` vervangen door aanvragen naar een API die de query's uit `03_queries.sql` uitvoert. De schermen hoeven daarvoor niet te veranderen.

## 5. Gegevensmodel

Elf tabellen. Het ERD staat in `docs/erd.png`.

| Tabel | Inhoud | Sleutels en relaties |
|---|---|---|
| `gebruiker` | Een account, met weergave, tekstgrootte en alarmbedrag | PK `id`; e-mailadres is uniek |
| `rekening` | Een zichtrekening met beginsaldo en koppelcode | PK `id`; koppelcode is uniek |
| `toegang` | Wie heeft toegang tot welke rekening, en in welke rol | PK (`gebruiker_id`, `rekening_id`); FK naar beide |
| `categorie` | Een soort uitgave (noodzaak of vrije tijd) of een soort vaste kost (vast) | PK `id`; naam is uniek |
| `vertrouwenspersoon` | Iemand die de gebruiker vertrouwt | FK naar `gebruiker` |
| `inkomst` | Geld dat binnenkomt | FK naar `rekening` |
| `vaste_kost` | Wat vast betaald wordt, per maand of per jaar | FK naar `rekening` en `categorie` |
| `uitgave` | Een uitgave, met wie ze invoerde | FK naar `rekening`, `gebruiker` en `categorie` |
| `maandsaldo` | Het overschot van een afgesloten maand | PK (`rekening_id`, `jaar`, `maand`) |
| `budget` | Het budget per maand voor één soort uitgave of één soort vaste kost | PK (`rekening_id`, `categorie_id`); FK naar beide |
| `contactbericht` | Een bericht van het contactscherm | FK naar `gebruiker`, mag leeg zijn |

Integriteitsregels: `NOT NULL`, `UNIQUE`, `CHECK` (bedrag groter dan 0, toegelaten waarden voor soort, frequentie, rol, weergave, onderwerp en status, maand tussen 1 en 12), en `ON DELETE CASCADE` waar een kind niet zonder zijn ouder kan bestaan.

## 6. Vormgeving

Finestar is de visuele referentie. We bouwen geen kopie, we vertalen de stijl:

| Finestar | Euroka |
|---|---|
| Donkere achtergrond met hoog contrast | Achtergrond `#0e0e0e`, tekst `#f7f1e3` |
| Eén warme accentkleur | Amber `#f5a524` voor knoppen en het actieve menu |
| Grote, vette koppen | Koppen in Anton, lopende tekst in Atkinson Hyperlegible (ontworpen voor leesbaarheid) |
| Veel witruimte en grote blokken | Kaarten met ronde hoeken en ruime marges |
| Rustige beweging | Kaarten verschijnen in 300 ms; geen beweging voor wie `prefers-reduced-motion` aan heeft |

De beelden zijn eigen werk: het logo (een lamp met een euroteken) in drie vormen. De lettertypes hebben een open licentie (OFL) en staan lokaal in `fonts/`.

## 7. Online publicatie en budget

| Dienst | Kost | Beperking |
|---|---|---|
| GitHub en GitHub Pages | € 0 | Een gratis account publiceert alleen vanuit een publieke repository |
| Tailwind CSS, TypeScript, Node.js | € 0 | Open source |
| Lettertypes Anton en Atkinson Hyperlegible | € 0 | Open licentie (OFL), lokaal in het project |
| PostgreSQL | € 0 | Draait lokaal |
| TablePlus | € 0 | De gratis versie laat maar twee tabs toe |

Totaal: € 0. Er is geen betalende dienst en geen dienst met een proefperiode. Toekomstige kosten komen er pas als de app een echte backend en een online database krijgt.

## 8. Planning, taakverdeling, kwaliteitscontrole en testaanpak

*Kijk deze planning na en pas ze aan naar hoe jullie echt gewerkt hebben.*

| Dag | Wat |
|---|---|
| Maandag 30 november | Projectvoorstel, ERD, database, eerste versie van de frontend |
| Dinsdag 1 december | Twee versies vergeleken, Euroka gekozen als basis; budgetten, contact, maandknoppen, lokale lettertypes, opsplitsing per scherm; dossier |
| Woensdag 2 december | Testen op beide computers en in een tweede browser, online zetten, verdediging voorbereiden |
| Donderdag 3 december | Demonstratie en mondelinge verdediging |

**Taakverdeling.**

| Onderdeel | Jens | Afaf |
|---|---|---|
| Database (structuur, testgegevens, query's) | *in te vullen* | *in te vullen* |
| Frontend (schermen, logica) | *in te vullen* | *in te vullen* |
| Vormgeving en responsiviteit | *in te vullen* | *in te vullen* |
| Testen en documentatie | *in te vullen* | *in te vullen* |
| Publicatie | *in te vullen* | *in te vullen* |

**Kwaliteitscontrole.** TypeScript in strikte modus. Elke functie heeft één taak en één regel commentaar. `logica.ts` raakt de pagina niet aan, zodat elke regel los uit te leggen en te testen is. We kijken elkaars werk na voor het in `main` komt.

**Testaanpak.** De frontend testen we op functionaliteiten, businessregels, validatie, responsiviteit en foutafhandeling. De database testen we apart: structuur, testgegevens, query's met hun verwachte resultaat en de integriteitsregels. De resultaten staan in `docs/03-testrapport.md`.

## 9. Wijzigingen na de goedkeuring

*In te vullen: wat is er veranderd tegenover het voorstel dat de docent goedkeurde, en waarom?* Bijvoorbeeld: de naam (Euroka), de doelgroep (alle leeftijden, met een seniorenweergave), de budgetten per soort uitgave en het contactscherm.
