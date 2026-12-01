# Testrapport: Euroka

Duo 3 (Jens en Afaf), Syntra West, Full Stack Development.

## 1. Samenvatting

| Testreeks | Resultaat | Waar en hoe uitgevoerd |
|---|---|---|
| Functionele tests van de frontend | 126 van 126 geslaagd | Chromium 158 (headless, Linux), automatisch met Playwright, 1 december 2026. **Met een nagemaakte Supabase**, zie hieronder |
| Beveiliging per rij (RLS) en de twee functies | 33 van 33 geslaagd | PostgreSQL 16.15 lokaal, met de rollen en `auth.uid()` van Supabase nagebootst |
| Responsiviteit en grootte van knoppen | 144 van 144 metingen in orde | idem; 6 breedtes, 2 weergaven, 12 toestanden |
| Database: structuur, testgegevens en 25 query's | alles loopt zonder fout; elk resultaat komt overeen met het commentaar "Verwacht" | PostgreSQL 16.15 (Linux), met `psql` |
| Database: integriteitsregels | 14 van 14 foute opdrachten worden geweigerd | idem |
| TypeScript (`strict`) en bouwen met Vite | geen fouten | Node.js 22, Vite 8 |
| Leerstofgrenzen | geen enkele verboden constructie gevonden | doorzocht met `grep` |

**Belangrijk: niet getest tegen het echte Supabase-project.** De testomgeving kan Supabase niet bereiken. In de browsertests is de bibliotheek `@supabase/supabase-js` vervangen door een nagemaakte versie die dezelfde aanroepen beantwoordt uit het geheugen van de browser, met dezelfde voorbeeldgegevens en dezelfde regels voor wie wat mag zien. De scripts in `database/supabase/` zijn getest op een lokale PostgreSQL. De echte keten (app, Supabase Auth, database) moeten Jens en Afaf zelf nakijken; zie de lijst hieronder.

De datum stond in de browsertests vast op 1 december 2026, zodat de uitkomsten elke keer dezelfde zijn. De functionele tests liepen tegen de ontwikkelserver van Vite (`npm run dev`), de responsieve metingen tegen de gebouwde bundel (`npm run voorbeeld`).

### Nog niet getest: te doen door Jens en Afaf vóór de verdediging

Deze tests zijn uitgevoerd in een testomgeving, niet op jullie computers. De opdracht vraagt dat alles bij beide cursisten werkt. Noteer hieronder het resultaat.

| Wat | Jens | Afaf |
|---|---|---|
| De frontend lokaal openen (`npm run dev`) en de handmatige testlijst van punt 5 doorlopen | | |
| De database lokaal aanmaken en de drie scripts uitvoeren | | |
| **Het echte Supabase-project:** een account maken met `maria.declercq@voorbeeld.be`, de voorbeeldgegevens zien, een uitgave toevoegen, herladen (staat ze er nog?), afmelden en opnieuw aanmelden | | |
| Supabase: met een tweede account (ander e-mailadres) nakijken dat je de gegevens van Maria niet ziet, en verbinden met koppelcode `ROOS-4821` | | |
| De online versie op GitHub Pages: opent ze, laden de lettertypes en het logo, werkt aanmelden? | | |
| Een tweede browser (Firefox, Edge of Safari) | | |
| Een echte smartphone en een echte tablet | | |

## 2. Functionele tests van de frontend

Elke test voert de stappen uit in een echte browser en leest daarna de tekst op het scherm.

**Lettertypes**

| Nr | Test | Resultaat |
|---|---|---|
| F01 | Geen enkele aanvraag naar een andere server (lettertypes lokaal) | Geslaagd |
| F02 | Anton en Atkinson Hyperlegible zijn geladen | Geslaagd |

**Aanmelden**

| Nr | Test | Resultaat |
|---|---|---|
| A01 | Fout wachtwoord geeft een foutmelding | Geslaagd |
| A02 | Aanmelden opent het overzicht van de nieuwste maand met gegevens (november 2026) | Geslaagd |
| A03 | Nog te besteden in november is € 15,20 | Geslaagd |
| A04 | Maria start in de seniorenweergave met extra grote tekst (24 px) | Geslaagd |

**Maandkiezer, vorige en volgende maand**

| Nr | Test | Resultaat |
|---|---|---|
| M01 | In november kan je vooruit en achteruit | Geslaagd |
| M02 | Volgende maand toont december 2026 | Geslaagd |
| M03 | In de maand van vandaag staat 'Volgende maand' uit | Geslaagd |
| M04 | December: alleen het budget voor de vaste kost Huur vraagt nog aandacht | Geslaagd |
| M05 | De maandkiezer volgt de gekozen maand | Geslaagd |
| M06 | Twee keer terug toont oktober 2026 | Geslaagd |
| M07 | Verder terug kan altijd: september 2026 (zonder gegevens) | Geslaagd |
| M08 | De maandkiezer is een veld van het type month, met de maand van vandaag als grens | Geslaagd |
| M09 | Eender welke vroegere maand kiezen in de maandkiezer: maart 2025 | Geslaagd |
| M10 | Een maand in de toekomst wordt de maand van vandaag | Geslaagd |
| M11 | Een leeggemaakte maandkiezer (knop Wissen) wordt de maand van vandaag | Geslaagd |
| M12 | Terug naar november via de maandkiezer | Geslaagd |

**Budgetten (businessregel 6)**

| Nr | Test | Resultaat |
|---|---|---|
| B01 | Overzicht toont de 3 budgetten die aandacht vragen (Cadeaus, Huur, Boodschappen) | Geslaagd |
| B02 | Cadeaus: overschreden, 490 %, € 390,00 boven het budget | Geslaagd |
| B03 | Boodschappen: bijna op, 88 %, nog € 24,60 over | Geslaagd |
| B04 | Budgetscherm: 6 budgetten, samen € 1.260,00 per maand | Geslaagd |
| B05 | Budgetscherm toont de gekozen maand | Geslaagd |
| B06 | Het meest gebruikte budget staat eerst (Cadeaus) | Geslaagd |
| B07 | Budget zonder bedrag geeft een foutmelding | Geslaagd |
| B08 | Budget met letters geeft een foutmelding | Geslaagd |
| B09 | Een tweede budget voor dezelfde soort wordt geweigerd | Geslaagd |
| B10 | Budget toevoegen: Vervoer € 40,00, teller 7 budgetten, samen € 1.300,00 | Geslaagd |
| B11 | Vervoer: € 17,00 van € 40,00 (43 %), binnen budget | Geslaagd |
| B12 | Wijzigen zet het budget in het formulier en legt de soort vast | Geslaagd |
| B13 | Budget wijzigen naar € 20,00: 85 %, bijna op | Geslaagd |
| B14 | Verwijderen vraagt eerst om bevestiging | Geslaagd |
| B15 | Na verwijderen weer 6 budgetten | Geslaagd |
| B16 | Vorige maand op het budgetscherm: oktober, Boodschappen € 58,40 van € 200,00 (29 %) | Geslaagd |
| B17 | Gezamenlijke rekening: Kleding overschreden (108 %), Uit eten bijna op (87 %), Boodschappen 57 %, Vervoer 45 % | Geslaagd |

**Soorten vaste kosten en hun budget**

| Nr | Test | Resultaat |
|---|---|---|
| VK01 | Huur: € 620,00 van € 650,00 (95 %), bijna op, nog € 30,00 over | Geslaagd |
| VK02 | De keuzelijst heeft de groep 'Vaste kosten' met de 11 soorten, van Huur tot Andere vaste kosten | Geslaagd |
| VK03 | En de groep 'Gewone uitgaven' met 11 soorten, met Andere uitgaven als laatste | Geslaagd |
| VK04 | Een tweede budget voor Huur wordt geweigerd | Geslaagd |
| VK05 | Budget voor Huur wijzigen naar € 600,00: overschreden (103 %), € 20,00 boven het budget | Geslaagd |
| VK06 | Budget voor Huur verwijderen: nog 5 budgetten | Geslaagd |
| VK07 | Budget voor Huur opnieuw toevoegen: € 650,00 | Geslaagd |
| VK08 | Budget voor 'Andere vaste kosten' zonder vaste kosten van die soort: 0 %, binnen budget | Geslaagd |
| VK09 | Het formulier voor vaste kosten heeft de keuzelijst 'Soort vaste kost' met 11 soorten, Huur eerst | Geslaagd |
| VK10 | Bij een uitgave kan je geen soort vaste kost kiezen: 11 soorten uitgaven, met Andere uitgaven | Geslaagd |
| VK11 | Elke vaste kost toont haar soort: Brandverzekering hoort bij Verzekeringen | Geslaagd |
| VK12 | Een nieuwe vaste kost van de soort Huur die het budget overschrijdt: melding 'uw budget voor Huur ... is op' | Geslaagd |
| VK13 | Wijzigen zet de soort van de vaste kost in het formulier | Geslaagd |
| VK14 | De soort wijzigen naar Andere vaste kosten: het budget voor Huur is niet meer overschreden | Geslaagd |
| VK15 | Na herladen is het budget voor Huur bewaard | Geslaagd |

**Uitgaven: de drie controles, zoeken, filteren, wijzigen, verwijderen**

| Nr | Test | Resultaat |
|---|---|---|
| U01 | Uitgave zonder omschrijving geeft een foutmelding | Geslaagd |
| U02 | Uitgave binnen budget wordt meteen bewaard, met de waarschuwing vanaf 80 % (91 %) | Geslaagd |
| U03 | Exact het budget bereiken (€ 200,00) mag zonder bevestiging over het budget | Geslaagd |
| U04 | De waarschuwing voor een tekort (regel 3) komt wel: € 9,40 te kort | Geslaagd |
| U05 | Na bewaren: 'uw budget voor Boodschappen ... is op' | Geslaagd |
| U06 | Uitgave boven het budget vraagt eerst bevestiging met het bedrag erboven (€ 12,50) | Geslaagd |
| U07 | Nee, annuleren: de uitgave wordt niet bewaard | Geslaagd |
| U08 | Ja: daarna volgt nog de waarschuwing voor een tekort | Geslaagd |
| U09 | De uitgave is bewaard: 16 uitgaven | Geslaagd |
| U10 | Groot bedrag (boven € 200): 'Klopt dit?' met Katrien Declercq en haar nummer | Geslaagd |
| U11 | Daarna de vraag over het budget (Cadeaus) | Geslaagd |
| U12 | Daarna de vraag over het tekort | Geslaagd |
| U13 | Zoeken op 'super': 4 uitgaven | Geslaagd |
| U14 | Filter 'alleen vrije tijd': 5 uitgaven | Geslaagd |
| U15 | Filter op maand oktober: 2 uitgaven, samen € 104,40 | Geslaagd |
| U16 | Wijzigen: de uitgave zelf telt niet dubbel mee (€ 2,00 boven het budget, niet € 14,50) | Geslaagd |
| U17 | Wijziging bewaard | Geslaagd |
| U18 | Verwijderen: terug 13 uitgaven | Geslaagd |

**Inkomsten**

| Nr | Test | Resultaat |
|---|---|---|
| I01 | Inkomst toevoegen | Geslaagd |
| I02 | Inkomst verwijderen | Geslaagd |

**Vaste kosten**

| Nr | Test | Resultaat |
|---|---|---|
| V01 | Vaste kosten: 6 vaste kosten, samen € 859,00 per maand | Geslaagd |

**Zichtrekening**

| Nr | Test | Resultaat |
|---|---|---|
| R01 | Saldo zichtrekening Maria € 1.106,60 | Geslaagd |
| R02 | November afsluiten vraagt bevestiging met € 15,20 | Geslaagd |
| R03 | Saldo na afsluiten € 1.121,80 | Geslaagd |
| R04 | Onbekende koppelcode geeft een foutmelding | Geslaagd |

**Contact en hulp**

| Nr | Test | Resultaat |
|---|---|---|
| C01 | Contact: naam en e-mailadres zijn al ingevuld | Geslaagd |
| C02 | Contact: 'Uw berichten' toont het bericht uit de testgegevens | Geslaagd |
| C03 | Zonder onderwerp: foutmelding | Geslaagd |
| C04 | De teller telt de tekens | Geslaagd |
| C05 | Bericht korter dan 10 tekens: foutmelding | Geslaagd |
| C06 | Ongeldig e-mailadres: foutmelding | Geslaagd |
| C07 | Bericht bewaard, met een bevestiging | Geslaagd |
| C08 | Het nieuwe bericht staat bovenaan in 'Uw berichten' met status nieuw | Geslaagd |
| C09 | Het formulier is weer leeg, de teller staat op 0 | Geslaagd |
| C10 | maxlength van het bericht is 2000 | Geslaagd |
| C11 | Afmelden gaat naar het aanmeldscherm, met de melding 'U bent afgemeld.' | Geslaagd |
| C11b | Zonder account: het contactformulier is leeg | Geslaagd |
| C12 | Zonder account: contactscherm met knop 'Terug naar aanmelden', zonder 'Uw berichten' | Geslaagd |
| C13 | Bericht van een bezoeker is bewaard zonder gebruiker (gebruikerId null) | Geslaagd |
| C14 | Terug naar aanmelden | Geslaagd |

**Herladen**

| Nr | Test | Resultaat |
|---|---|---|
| H01 | Na herladen nog aangemeld, op dezelfde pagina | Geslaagd |
| H02 | Na herladen zijn de berichten bewaard | Geslaagd |

**Weergave**

| Nr | Test | Resultaat |
|---|---|---|
| W01 | Standaardweergave: tekst 16 px | Geslaagd |

**Nieuw account en verbinding met de database**

| Nr | Test | Resultaat |
|---|---|---|
| N01 | Nieuw account: wachtwoord korter dan 8 tekens wordt geweigerd | Geslaagd |
| N02 | Nieuw account: een e-mailadres dat al een account heeft, wordt geweigerd | Geslaagd |
| N03 | Nieuw account: aangemeld met een eigen zichtrekening en een leeg overzicht | Geslaagd |
| N04 | Een nieuwe inkomst staat er nog na herladen (bewaard in de database) | Geslaagd |
| N05 | De nieuwe gebruiker ziet geen gegevens van anderen | Geslaagd |
| N06 | Geen verbinding bij bewaren: foutmelding en de wijziging wordt teruggedraaid | Geslaagd |
| N07 | Afmelden toont het aanmeldscherm | Geslaagd |

**Losse functies uit logica.ts**

| Nr | Test | Resultaat |
|---|---|---|
| L01 | bepaalToestand: 159,99 van 200 is binnen budget | Geslaagd |
| L02 | bepaalToestand: 160 van 200 (exact 80 %) is bijna op | Geslaagd |
| L03 | bepaalToestand: 199,99 van 200 is bijna op | Geslaagd |
| L04 | bepaalToestand: 200 van 200 (exact 100 %) is overschreden | Geslaagd |
| L05 | bepaalToestand: geen afrondingsfout bij 0,1 + 0,2 van 0,3 | Geslaagd |
| L06 | vorigeMaand en volgendeMaand over de jaargrens | Geslaagd |
| L07 | bedragBovenBudget: uitgave zonder budget voor haar categorie geeft 0 | Geslaagd |
| L08 | bedragBovenBudget: 24,60 erbij bereikt het budget exact (0), 24,61 komt er 0,01 boven | Geslaagd |
| L09 | startMaand: Maria op 1 december begint in november; Andre (geen gegevens) in december | Geslaagd |
| L10 | controleerBericht: 9 tekens fout, 10 tekens ok, 2001 tekens fout | Geslaagd |
| L11 | budgettenVanMaand komt overeen met query 18 en 24 (490, 95, 88, 75, 67, 25 %) | Geslaagd |
| L12 | isGegevens keurt de testgegevens goed en weigert een bericht met een fout onderwerp | Geslaagd |
| L13 | leesMaand: geldige maand blijft, toekomst, lege tekst en onzin worden de maand van vandaag | Geslaagd |
| L14 | Rekening van Andre zonder budgetten: lege lijst | Geslaagd |
| L15 | vasteKostenInCategorie: belastingen op rekening 2 zijn 312 + 780 per jaar = € 91,00 per maand; de gestopte krant telt niet mee | Geslaagd |

**Aparte pagina's**

| Nr | Test | Resultaat |
|---|---|---|
| P01 | Een pagina openen zonder aan te melden stuurt naar het aanmeldscherm | Geslaagd |
| P02 | Na aanmelden: overzicht.html met de welkomstmelding | Geslaagd |
| P03 | Wie aangemeld is en login.html opent, komt op het overzicht | Geslaagd |
| P04 | De gekozen maand reist mee naar een andere pagina (oktober 2026) | Geslaagd |
| P05 | Het menu toont de open pagina: alleen Budgetten is actief | Geslaagd |
| P06 | De terugknop van de browser werkt: terug op het overzicht, nog in oktober | Geslaagd |
| P07 | De gekozen rekening reist mee: na verbinden toont Uitgaven de gezamenlijke rekening (14 uitgaven) | Geslaagd |
| P08 | Een andere rekening kiezen in de kop herlaadt dezelfde pagina met die rekening | Geslaagd |
| P09 | Elke pagina heeft een eigen titel op het tabblad | Geslaagd |
| P10 | De knop 'Testgegevens terugzetten' bestaat niet meer | Geslaagd |

**Console**

| Nr | Test | Resultaat |
|---|---|---|
| X01 | Geen fouten in de console van de browser | Geslaagd |

## 3. Responsiviteit

Gemeten op 360, 375, 768, 1024, 1280 en 1920 px breed, telkens in de standaardweergave (tekst 16 px) en in de seniorenweergave met extra grote tekst (24 px, op een smartphone 21 px).

Per breedte en per weergave zijn twaalf toestanden gemeten: de aanmeldpagina, de contactpagina zonder account, de zeven pagina's na het aanmelden, het scherm Uitgaven met open filters en een formulier in wijziging, het bevestigingsscherm, en het scherm Budgetten met een budget in wijziging. Dat is 6 × 2 × 12 = 144 metingen.

| Controle | Resultaat |
|---|---|
| De pagina scrolt niet horizontaal | 144 van 144 in orde |
| Geen enkel zichtbaar element steekt buiten het scherm | 144 van 144 in orde |
| Elke knop, elke link in het menu, elk veld, elke keuzelijst en het tekstvak is minstens 44 px hoog en breed | 144 van 144 in orde; het kleinste element is 48 px hoog |

De schermafbeeldingen in `docs/schermafbeeldingen/` tonen het resultaat op 1280 px (desktop), 768 px (tablet) en 375 px (smartphone).

## 4. Database

Uitgevoerd op een lege database `euroka`: `01_structuur.sql`, `02_testgegevens.sql` en `03_queries.sql`, met de optie die stopt bij de eerste fout. Alles liep zonder fout.

| Nr | Query | Resultaat met de testgegevens |
|---|---|---|
| 1 | Aanmelden: account bij een e-mailadres | 1 rij: Maria |
| 2 | Rekeningen van Godelieve | 1 rij: de gezamenlijke rekening, partner |
| 3 | Wie heeft toegang tot de gezamenlijke rekening | 2 rijen: Roger (eigenaar), Godelieve (partner) |
| 4 | Uitgaven van rekening 2 in november, met wie ze invoerde | 11 rijen |
| 5 | Zoeken op "super" | 3 rijen |
| 6 | Dashboard: totaal en aantal per categorie | 6 rijen, Cadeaus 490,00 bovenaan |
| 7 | Regel 1: jaarlijkse kost per maand | 6 rijen; 780,00 per jaar wordt 65,00 |
| 8 | Het cirkeldiagram per rekening | 3 rijen; Maria houdt 15,20 over, Roger en Godelieve 2390,15 |
| 9 | Saldo van de zichtrekening | 3 rijen: 1106,60, 4026,30 en 0,00 |
| 10 | Regel 2: uitgaven boven het alarmbedrag | 2 rijen (één per vertrouwenspersoon) voor de cadeaubon van 450,00 |
| 11 | Gebruikers zonder vertrouwenspersoon | 1 rij: Andre |
| 12 | Soorten uitgaven die nooit gebruikt zijn | 2 rijen: Andere uitgaven en Sport |
| 13 | Account maken met een eigen zichtrekening | gebruiker 5, rekening 4, toegang als eigenaar |
| 14 | Verbinden met een koppelcode | gebruiker 4 wordt partner op rekening 1 |
| 15 | Regel 4: november afsluiten | 3 rijen: 15,20, 2390,15 en 0,00 |
| 16 | Uitgave toevoegen, wijzigen, verwijderen | INSERT 1, UPDATE 1, DELETE 1 |
| 18 | Regel 6: budgetten voor soorten uitgaven met hun toestand | 4 rijen: 490 % overschreden, 88 % bijna op, 67 % en 25 % binnen budget |
| 19 | Regel 7: past een uitgave van 30 euro nog in het budget | 205,40 tegenover 200,00: eerst bevestigen |
| 20 | Soorten uitgaven zonder budget | 7 rijen |
| 21 | Berichten die nog niet beantwoord zijn | 2 rijen, waarvan één zonder account |
| 22 | Aantal berichten per onderwerp | 3 rijen |
| 23 | Budget toevoegen, wijzigen, verwijderen; bericht versturen | INSERT, UPDATE en DELETE elk 1 rij; het bericht krijgt status nieuw |
| 24 | Regel 6 voor de vaste kosten: budgetten per soort vaste kost | 4 rijen: Huur 620,00 van 650,00 (95 %, bijna op), Gas en elektriciteit 135,00 van 180,00 (75 %), Belastingen 91,00 van 100,00 (91 %, bijna op), Verzekeringen 45,00 van 60,00 (75 %) |

De bedragen van query 8, 18 en 24 zijn dezelfde als in de frontend (tests A03, B02, B03, VK01 en L11): frontend en database rekenen op dezelfde manier.

**Integriteitsregels (query 17 en 25).** Elke opdracht is apart uitgevoerd en moet een fout geven.

| Opdracht | Regel die ze tegenhoudt | Resultaat |
|---|---|---|
| Uitgave met bedrag -5 | CHECK `uitgave_bedrag_check` | Geweigerd |
| Uitgave met categorie 99 | FOREIGN KEY `uitgave_categorie_id_fkey` | Geweigerd |
| Tweede gebruiker met het e-mailadres van Maria | UNIQUE `gebruiker_email_key` | Geweigerd |
| Godelieve een tweede keer toegang tot rekening 2 | PRIMARY KEY `toegang_pkey` | Geweigerd |
| Oktober een tweede keer afsluiten | PRIMARY KEY `maandsaldo_pkey` | Geweigerd |
| Maand 13 afsluiten | CHECK `maandsaldo_maand_check` | Geweigerd |
| Gebruiker 1 verwijderen terwijl ze uitgaven heeft | FOREIGN KEY `uitgave_gebruiker_id_fkey` | Geweigerd |
| Tweede budget voor boodschappen op rekening 1 | PRIMARY KEY `budget_pkey` | Geweigerd |
| Budget van 0 euro | CHECK `budget_bedrag_check` | Geweigerd |
| Budget voor categorie 99 | FOREIGN KEY `budget_categorie_id_fkey` | Geweigerd |
| Bericht met onderwerp "reclame" | CHECK `contactbericht_onderwerp_check` | Geweigerd |
| Bericht zonder tekst | NOT NULL op `bericht` | Geweigerd |
| Vaste kost met categorie 99 | FOREIGN KEY `vaste_kost_categorie_id_fkey` | Geweigerd |
| Categorie met de soort "luxe" | CHECK `categorie_soort_check` | Geweigerd |

### Beveiliging per rij in Supabase

De scripts `database/supabase/01`, `02` en `03` zijn uitgevoerd op een lokale PostgreSQL 16 waarin de rollen `anon` en `authenticated` en de functie `auth.uid()` van Supabase zijn nagebootst. Daarna is als verschillende gebruikers nagekeken wat zij mogen lezen en schrijven.

| Nr | Test | Resultaat |
|---|---|---|
| S01 | Zonder aanmelden zie je geen enkele uitgave | Geslaagd |
| S02 | Zonder aanmelden zie je geen enkele gebruiker | Geslaagd |
| S03 | Zonder aanmelden mag je maak_account niet aanroepen | Geslaagd |
| S04 | Zonder aanmelden mag je wel een contactbericht sturen | Geslaagd |
| S05 | Maar niet op naam van een gebruiker | Geslaagd |
| S06 | Zonder aanmelden kan je geen berichten lezen | Geslaagd |
| S07 | Registreren met het e-mailadres van voorbeeldpersoon Maria geeft gebruiker 1 | Geslaagd |
| S08 | Maria ziet alleen de 13 uitgaven van haar rekening (van de 27) | Geslaagd |
| S09 | Maria ziet 1 rekening (van de 3) | Geslaagd |
| S10 | Maria ziet alleen zichzelf als gebruiker | Geslaagd |
| S11 | Maria ziet haar 6 budgetten (van de 12) | Geslaagd |
| S12 | Maria ziet haar 2 vertrouwenspersonen (van de 4) | Geslaagd |
| S13 | Iedereen die aangemeld is, ziet de 22 categorieën | Geslaagd |
| S14 | Maria kan een uitgave toevoegen op haar rekening | Geslaagd |
| S15 | Maria kan geen uitgave toevoegen op de rekening van Roger | Geslaagd |
| S16 | Maria kan geen uitgave toevoegen op naam van Roger | Geslaagd |
| S17 | Maria kan de uitgaven van Roger niet wijzigen (0 rijen) | Geslaagd |
| S18 | Maria kan de uitgaven van Roger niet verwijderen (0 rijen) | Geslaagd |
| S19 | Maria kan haar eigen alarmbedrag wijzigen | Geslaagd |
| S20 | Maria kan haar e-mailadres in de tabel niet wijzigen | Geslaagd |
| S21 | Niemand kan rechtstreeks een rekening maken | Geslaagd |
| S22 | Niemand kan zichzelf rechtstreeks toegang geven tot een rekening | Geslaagd |
| S23 | Een afgesloten maand kan je niet wijzigen (0 rijen) | Geslaagd |
| S24 | Een onbekende koppelcode geeft de fout 'bestaat niet' | Geslaagd |
| S25 | Verbinden met de koppelcode van Roger en Godelieve geeft rekening 2 | Geslaagd |
| S26 | Twee keer verbinden geeft de fout 'al verbonden' | Geslaagd |
| S27 | Na het verbinden ziet Maria ook de 14 uitgaven van de gedeelde rekening (28 samen) | Geslaagd |
| S28 | En ziet ze Roger en Godelieve als gebruiker (3 samen) | Geslaagd |
| S29 | Een nieuw e-mailadres maakt een nieuwe gebruiker (id 5) | Geslaagd |
| S30 | Met een eigen zichtrekening, een koppelcode en de rol eigenaar | Geslaagd |
| S31 | De nieuwe gebruiker ziet geen uitgaven van anderen | Geslaagd |
| S32 | maak_account twee keer aanroepen maakt geen tweede gebruiker | Geslaagd |
| S33 | Roger ziet alleen zijn eigen contactbericht | Geslaagd |

## 5. Handmatige testlijst

Dit is de testlijst van de eerste versie, met de resultaten die toen genoteerd zijn (Chrome, 1280, 768 en 375 px). Loop ze opnieuw door op jullie eigen computers. Door de uitbreiding zijn drie dingen anders:

- **Test 6, 7 en 8:** kies als datum een dag in november 2026. De testgegevens hebben geen inkomsten in december, dus een uitgave met de datum van vandaag geeft altijd de waarschuwing voor een tekort.
- **Test 2 en 3:** de maand kies je nu in de maandkiezer of met de knoppen, niet meer in een keuzelijst.
- **Test 6:** de bevestiging krijgt er een zin bij, omdat het budget voor boodschappen dan voor 91 % gebruikt is.
- **Test 7 en 8:** na "Ja" bij "Klopt dit?" volgt nu eerst de vraag over het budget voor boodschappen (€ 281,80 erboven), en pas daarna de waarschuwing voor het tekort.
- **Test 12:** die test hoorde bij 30 november. Vanaf 1 december 2026 is november voorbij en kan je die maand afsluiten (test 13).

| Nr | Wat | Stappen | Verwacht | Resultaat |
|---|---|---|---|---|
| 1 | Aanmelden, fout wachtwoord | Maria, wachtwoord `fout` | Foutmelding: e-mailadres of wachtwoord klopt niet | In orde |
| 2 | Aanmelden | Maria, het wachtwoord dat u bij het maken van het account koos | Overzicht november 2026 in de seniorenweergave, nog te besteden € 15,20 | In orde |
| 3 | Cirkeldiagram | Overzicht van Maria | Vast € 859,00, noodzaak € 246,30, vrije tijd € 529,50, saldo € 1.106,60 | In orde |
| 4 | Validatie leeg | Uitgave bewaren zonder invullen | "Vul in wat u kocht, bijvoorbeeld bakker." | In orde |
| 5 | Validatie bedrag | Bedrag `abc` | Melding over cijfers en komma | In orde |
| 6 | Uitgave toevoegen | Bakker, 6,40 | Bevestiging, teller van 13 naar 14 | In orde |
| 7 | "Klopt dit?" | Uitgave van 300 bij Maria (alarm 200) | Scherm met Katrien Declercq en haar nummer | In orde |
| 8 | Tekort | Na "Ja" in test 7 | Waarschuwing: € 291,20 te kort | In orde |
| 9 | Zoeken | `super` | 3 uitgaven, samen € 193,85 | In orde |
| 10 | Filteren | Alleen vrije tijd | 5 uitgaven | In orde |
| 11 | Wijzigen en verwijderen | Bakker naar 7,40, daarna verwijderen | Twee bevestigingen, teller terug op 13 | In orde |
| 12 | Maand afsluiten te vroeg | Op 30 november 2026 | Geen maand om af te sluiten | In orde |
| 13 | Maand afsluiten | Op 2 december 2026, november | Saldo van € 1.106,60 naar € 1.121,80 | In orde |
| 14 | Koppelcode fout | `xxxx` | "Deze koppelcode bestaat niet." | In orde |
| 15 | Verbinden | `tulp-7305` als Maria | Gezamenlijke rekening, saldo € 4.026,30, nog te besteden € 2.390,15 | In orde |
| 16 | Tekstgrootte | Seniorenweergave, normaal kiezen | Tekst wordt 18 px | In orde |
| 17 | Herladen | Pagina herladen | Nog aangemeld, gegevens bewaard | In orde |
| 18 | Geen verbinding | Zet wifi uit en bewaar een uitgave | Melding dat er geen verbinding is; de uitgave staat niet in de lijst | Nog te doen |
| 19 | Account maken, bestaand e-mailadres | E-mail van Maria | "Met dit e-mailadres bestaat al een account." | In orde |
| 20 | Account maken | Jeanne Callens | Nieuw account met eigen zichtrekening | In orde |
| 21 | Smartphone | 375 px breed | Eén kolom, niet horizontaal scrollen | In orde |
| 22 | Tweede browser (Firefox of Safari) | Tests 1 tot 21 | Zelfde resultaat | Nog te testen |
| 23 | Tablet | 768 px breed | Twee kolommen, niet horizontaal scrollen | In orde |
| 24 | Inkomsten en vaste kosten | Inkomst toevoegen en verwijderen; vaste kost van € 120 per jaar toevoegen, wijzigen, verwijderen | Bevestigingen; vast totaal € 869,00, dan € 864,00, dan weer € 859,00 | In orde |
| 25 | Vertrouwenspersoon | Toevoegen en verwijderen | Twee bevestigingen | In orde |
| 26 | Weergave wisselen | Knop Seniorenweergave zonder aan te melden | Tekst van 16 px naar 18 px, knop heet nu Standaardweergave | In orde |
| 27 | Weergave per account | Andre aanmelden, daarna Maria | Andre standaard (16 px), Maria seniorenweergave (24 px) | In orde |
| 28 | Standaardweergave | Maria, knop Standaardweergave | Kerncijfers € 1.650,00, € 859,00, € 775,80 en zes soorten uitgaven | In orde |
| 29 | Weergave onthouden | Pagina herladen | Zelfde weergave als vóór het herladen | In orde |

### Homepage en de verhuis van het aanmeldscherm naar login.html (1 december 2026)

Getest op de gebouwde versie (`npm run bouw`) in de submap `/euroka-v2/`, zoals op GitHub Pages, met Chromium op 1366, 768 en 390 px breed, zonder aanmelding.

| Nr | Test | Resultaat |
|---|---|---|
| H01 | De homepage (`index.html`) opent zonder aanmelden; geen consolefouten, geen kapotte bestanden | Geslaagd |
| H02 | Geen horizontale scroll op 1366, 768 en 390 px | Geslaagd |
| H03 | De vijf illustraties en het logo laden (`img/home/*.svg`) | Geslaagd |
| H04 | "Gratis account maken" opent `login.html#formulier-registreren` en het formulier bestaat | Geslaagd |
| H05 | Overzicht, inkomsten, uitgaven, budgetten, zichtrekening en instellingen sturen zonder aanmelden naar `login.html` | Geslaagd (6 van 6) |
| H06 | Contact werkt zonder aanmelden; "Terug naar aanmelden" wijst naar `login.html` | Geslaagd |
| H07 | Het logo in de kop gaat naar de homepage | Geslaagd |
| H08 | De knop Seniorenweergave op de homepage maakt de tekst groter (16 → 18 px) | Geslaagd |
| H09 | In de kop staat voor een bezoeker de knop "Aanmelden", behalve op `login.html` zelf | Geslaagd |
| H10 | Aangemeld: de knoppen van de homepage worden "Naar mijn overzicht" | Nog te testen met het echte Supabase-project |
| H11 | "Ik heb al een account" opent `login.html` met alleen het formulier Aanmelden; de cursor staat in het e-mailveld | Geslaagd (1366 en 390 px) |
| H12 | "Gratis account maken" (boven en onderaan de homepage) opent alleen het formulier Nieuw account maken; de cursor staat in Voornaam | Geslaagd (1366 en 390 px) |
| H13 | De links "Meld u aan" en "Maak gratis een account" wisselen van formulier; de terugknop van de browser wisselt mee | Geslaagd |
| H14 | Validatie blijft werken: leeg registreren geeft "Vul uw voornaam in.", een fout e-mailadres bij aanmelden geeft een foutregel | Geslaagd |

## 6. Bekende problemen

Geen. De beperkingen van de app staan in de technische documentatie, punt 10.
