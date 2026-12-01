-- 03_queries.sql
-- De query's die de app nodig heeft.
-- Onder elke query staat als commentaar wat ze met de testgegevens moet teruggeven.

-- 1. Aanmelden: het account bij een e-mailadres zoeken.
-- De app vergelijkt daarna de hash, nooit het wachtwoord zelf.
SELECT id, voornaam, wachtwoord_hash, weergave, tekstgrootte
FROM gebruiker
WHERE email = 'maria.declercq@voorbeeld.be';
-- Verwacht: 1 rij: id 1, Maria, fictieve-hash-001, eenvoudig, extra groot.

-- 2. Welke rekeningen ziet Godelieve na het aanmelden?
SELECT r.id, r.naam, t.rol
FROM toegang t
INNER JOIN rekening r ON r.id = t.rekening_id
WHERE t.gebruiker_id = 3
ORDER BY r.naam;
-- Verwacht: 1 rij: rekening 2, Gezamenlijke rekening Roger en Godelieve, partner.

-- 3. Wie heeft toegang tot de gezamenlijke rekening?
SELECT g.voornaam, g.naam, t.rol, t.sinds
FROM toegang t
INNER JOIN gebruiker g ON g.id = t.gebruiker_id
WHERE t.rekening_id = 2
ORDER BY t.sinds;
-- Verwacht: 2 rijen: Roger Vanhoutte (eigenaar, sinds 2026-09-01) en Godelieve Maes (partner, sinds 2026-09-03).

-- 4. Raadplegen: de uitgaven van rekening 2 in november, met wie ze invoerde.
SELECT u.datum, u.omschrijving, c.naam AS categorie, c.soort, u.bedrag, g.voornaam AS door
FROM uitgave u
INNER JOIN categorie c ON c.id = u.categorie_id
INNER JOIN gebruiker g ON g.id = u.gebruiker_id
WHERE u.rekening_id = 2
  AND u.datum BETWEEN '2026-11-01' AND '2026-11-30'
ORDER BY u.datum;
-- Verwacht: 11 rijen, van Supermarkt 92,60 (4 november, Roger) tot Winterjas 129,00 (26 november, Roger).
-- 7 rijen zijn ingevoerd door Roger, 4 door Godelieve.

-- 5. Zoeken: uitgaven met 'super' in de omschrijving.
SELECT datum, omschrijving, bedrag
FROM uitgave
WHERE rekening_id = 1 AND omschrijving ILIKE '%super%'
ORDER BY datum;
-- Verwacht: 3 rijen: Supermarkt 58,40 (6 oktober), 64,35 (3 november) en 71,10 (10 november).

-- 6. Dashboard: totaal en aantal per categorie in november.
SELECT c.naam AS categorie, count(u.id) AS aantal, sum(u.bedrag) AS totaal
FROM uitgave u
INNER JOIN categorie c ON c.id = u.categorie_id
WHERE u.rekening_id = 1
  AND u.datum BETWEEN '2026-11-01' AND '2026-11-30'
GROUP BY c.naam
ORDER BY totaal DESC;
-- Verwacht: 6 rijen: Cadeaus 2 keer, samen 490,00 | Boodschappen 4 keer, 175,40 | Apotheek en dokter 2 keer, 53,90 |
-- Hobby 1 keer, 27,00 | Vervoer 1 keer, 17,00 | Uit eten 1 keer, 12,50.

-- 7. Businessregel 1: een jaarlijkse kost telt elke maand voor een twaalfde.
SELECT naam, frequentie, bedrag,
  CASE WHEN frequentie = 'jaarlijks' THEN round(bedrag / 12, 2) ELSE bedrag END AS per_maand
FROM vaste_kost
WHERE rekening_id = 2 AND actief = true
ORDER BY per_maand DESC;
-- Verwacht: 6 rijen: Elektriciteit en gas 160,00 | Onroerende voorheffing 780,00 per jaar = 65,00 | Telefoon en internet 62,00 |
-- Autoverzekering 540,00 per jaar = 45,00 | Water 41,00 | Verkeersbelasting 312,00 per jaar = 26,00.

-- 8. Het cirkeldiagram per rekening: vast, noodzaak, vrije tijd, nog te besteden.
-- Elke som staat in een eigen WITH, anders tel je dubbel (les 7.13).
WITH ink AS (
  SELECT rekening_id, sum(bedrag) AS totaal
  FROM inkomst
  WHERE datum BETWEEN '2026-11-01' AND '2026-11-30'
  GROUP BY rekening_id
),
vast AS (
  SELECT rekening_id,
    sum(CASE WHEN frequentie = 'jaarlijks' THEN bedrag / 12 ELSE bedrag END) AS totaal
  FROM vaste_kost
  WHERE actief = true
  GROUP BY rekening_id
),
uit AS (
  SELECT u.rekening_id,
    sum(CASE WHEN c.soort = 'noodzaak' THEN u.bedrag ELSE 0 END) AS noodzaak,
    sum(CASE WHEN c.soort = 'vrije tijd' THEN u.bedrag ELSE 0 END) AS vrije_tijd
  FROM uitgave u
  INNER JOIN categorie c ON c.id = u.categorie_id
  WHERE u.datum BETWEEN '2026-11-01' AND '2026-11-30'
  GROUP BY u.rekening_id
)
SELECT r.naam,
  coalesce(ink.totaal, 0) AS inkomsten,
  round(coalesce(vast.totaal, 0), 2) AS vast,
  coalesce(uit.noodzaak, 0) AS noodzaak,
  coalesce(uit.vrije_tijd, 0) AS vrije_tijd,
  round(coalesce(ink.totaal, 0) - coalesce(vast.totaal, 0)
    - coalesce(uit.noodzaak, 0) - coalesce(uit.vrije_tijd, 0), 2) AS nog_te_besteden
FROM rekening r
LEFT JOIN ink ON ink.rekening_id = r.id
LEFT JOIN vast ON vast.rekening_id = r.id
LEFT JOIN uit ON uit.rekening_id = r.id
ORDER BY r.id;
-- Verwacht: 3 rijen (inkomsten | vast | noodzaak | vrije tijd | nog te besteden):
--   Zichtrekening Maria: 1650,00 | 859,00 | 246,30 | 529,50 | 15,20
--   Gezamenlijke rekening Roger en Godelieve: 3445,00 | 399,00 | 468,15 | 187,70 | 2390,15
--   Zichtrekening Andre: 0 | 0,00 | 0 | 0 | 0,00

-- 9. De zichtrekening: beginsaldo plus het overschot van elke afgesloten maand.
SELECT r.naam, r.beginsaldo,
  coalesce(sum(m.overschot), 0) AS overgebleven,
  r.beginsaldo + coalesce(sum(m.overschot), 0) AS saldo
FROM rekening r
LEFT JOIN maandsaldo m ON m.rekening_id = r.id
GROUP BY r.id
ORDER BY r.id;
-- Verwacht: 3 rijen (beginsaldo + overgebleven = saldo):
--   Maria 420,00 + 686,60 = 1106,60 | Roger en Godelieve 1250,00 + 2776,30 = 4026,30 | Andre 0,00 + 0 = 0,00.

-- 10. Businessregel 2: de "klopt dit?"-controle.
-- Een uitgave boven het alarmbedrag van wie ze invoerde, met wie hij kan bellen.
SELECT g.voornaam, u.datum, u.omschrijving, u.bedrag, g.alarm_bedrag,
  v.naam AS bel_eerst, v.telefoon
FROM uitgave u
INNER JOIN gebruiker g ON g.id = u.gebruiker_id
LEFT JOIN vertrouwenspersoon v ON v.gebruiker_id = g.id
WHERE u.bedrag > g.alarm_bedrag
ORDER BY u.bedrag DESC;
-- Verwacht: 2 rijen, allebei voor de Cadeaubon via telefoon van 450,00 (alarmbedrag van Maria: 200,00):
-- één rij per vertrouwenspersoon, Katrien Declercq (0470 12 34 56) en Luc Desmet (0471 22 33 44).

-- 11. Gebruikers zonder vertrouwenspersoon: de app vraagt hen er een toe te voegen.
SELECT g.voornaam, g.naam
FROM gebruiker g
WHERE NOT EXISTS (
  SELECT 1 FROM vertrouwenspersoon v WHERE v.gebruiker_id = g.id
);
-- Verwacht: 1 rij: Andre Lambrecht.

-- 12. Soorten uitgaven die nog nooit gebruikt zijn.
-- De soorten vaste kosten doen niet mee: die horen bij vaste_kost, niet bij uitgave.
SELECT c.naam
FROM categorie c
LEFT JOIN uitgave u ON u.categorie_id = c.id
WHERE u.id IS NULL AND c.soort IN ('noodzaak', 'vrije tijd')
ORDER BY c.naam;
-- Verwacht: 2 rijen: Andere uitgaven en Sport.

-- De volgende blokken wijzigen gegevens. Ze staan in een transactie met
-- ROLLBACK, zodat de testgegevens na het tonen ongewijzigd blijven.

-- 13. Een account maken, met een eigen zichtrekening.
BEGIN;
INSERT INTO gebruiker (voornaam, naam, email, wachtwoord_hash)
VALUES ('Jeanne', 'Callens', 'jeanne.callens@voorbeeld.be', 'fictieve-hash-005')
RETURNING id, voornaam, weergave, tekstgrootte, alarm_bedrag;
INSERT INTO rekening (naam, koppelcode)
VALUES ('Zichtrekening Jeanne', 'BERK-5527')
RETURNING id, naam, beginsaldo;
INSERT INTO toegang (gebruiker_id, rekening_id, rol, sinds)
SELECT g.id, r.id, 'eigenaar', '2026-11-30'
FROM gebruiker g
CROSS JOIN rekening r
WHERE g.email = 'jeanne.callens@voorbeeld.be' AND r.koppelcode = 'BERK-5527'
RETURNING gebruiker_id, rekening_id, rol;
ROLLBACK;
-- Verwacht: de nieuwe gebruiker krijgt id 5 (standaard, groot, alarmbedrag 250,00), de rekening id 4 (beginsaldo 0,00),
-- en de toegang is gebruiker 5, rekening 4, eigenaar. Na ROLLBACK is alles weer weg.

-- 14. Verbinden: Andre tikt de koppelcode van Maria en wordt partner op haar rekening.
BEGIN;
INSERT INTO toegang (gebruiker_id, rekening_id, rol, sinds)
SELECT 4, r.id, 'partner', '2026-11-30'
FROM rekening r
WHERE r.koppelcode = 'ROOS-4821'
RETURNING gebruiker_id, rekening_id, rol;
ROLLBACK;
-- Verwacht: 1 rij: gebruiker 4, rekening 1, partner.

-- 15. November afsluiten: het overgebleven geld gaat naar de zichtrekening.
-- INSERT ... SELECT (les 5.2) maakt één rij per rekening. Elke som is een
-- subquery in de SELECT (les 7.10), zodat geen enkele som dubbel telt (les 7.13).
BEGIN;
INSERT INTO maandsaldo (rekening_id, jaar, maand, overschot)
SELECT r.id, 2026, 11,
  round(
    coalesce((SELECT sum(i.bedrag) FROM inkomst i
              WHERE i.rekening_id = r.id
                AND i.datum BETWEEN '2026-11-01' AND '2026-11-30'), 0)
    - coalesce((SELECT sum(CASE WHEN v.frequentie = 'jaarlijks' THEN v.bedrag / 12 ELSE v.bedrag END)
                FROM vaste_kost v
                WHERE v.rekening_id = r.id AND v.actief = true), 0)
    - coalesce((SELECT sum(u.bedrag) FROM uitgave u
                WHERE u.rekening_id = r.id
                  AND u.datum BETWEEN '2026-11-01' AND '2026-11-30'), 0)
  , 2)
FROM rekening r
RETURNING rekening_id, jaar, maand, overschot;
ROLLBACK;
-- Verwacht: 3 rijen: rekening 1 houdt 15,20 over, rekening 2 houdt 2390,15 over, rekening 3 houdt 0,00 over.
-- Dat zijn dezelfde bedragen als "nog te besteden" in query 8.

-- 16. Een uitgave toevoegen, wijzigen en verwijderen.
BEGIN;
INSERT INTO uitgave (rekening_id, gebruiker_id, categorie_id, omschrijving, bedrag, datum)
VALUES (1, 1, 1, 'Bakker', 6.40, '2026-11-28')
RETURNING id, omschrijving, bedrag;
UPDATE uitgave SET bedrag = 7.40
WHERE rekening_id = 1 AND omschrijving = 'Bakker' AND datum = '2026-11-28';
DELETE FROM uitgave
WHERE rekening_id = 1 AND omschrijving = 'Bakker' AND datum = '2026-11-28';
ROLLBACK;
-- Verwacht: INSERT geeft id 28, Bakker, 6,40. Daarna UPDATE 1 en DELETE 1.

-- 17. De integriteitsregels testen. Elke regel hieronder moet een fout geven.
-- Haal de twee streepjes weg, voer één regel uit en lees de foutmelding.
-- INSERT INTO uitgave (rekening_id, gebruiker_id, categorie_id, omschrijving, bedrag, datum) VALUES (1, 1, 1, 'Test', -5, '2026-11-28');
--   Verwacht: fout. CHECK: het bedrag moet groter zijn dan 0 (uitgave_bedrag_check).
-- INSERT INTO uitgave (rekening_id, gebruiker_id, categorie_id, omschrijving, bedrag, datum) VALUES (1, 1, 99, 'Test', 5, '2026-11-28');
--   Verwacht: fout. FOREIGN KEY: categorie 99 bestaat niet (uitgave_categorie_id_fkey).
-- INSERT INTO gebruiker (voornaam, naam, email, wachtwoord_hash) VALUES ('Maria', 'Dubbel', 'maria.declercq@voorbeeld.be', 'fictieve-hash-006');
--   Verwacht: fout. UNIQUE: dit e-mailadres bestaat al (gebruiker_email_key).
-- INSERT INTO toegang (gebruiker_id, rekening_id, rol, sinds) VALUES (3, 2, 'partner', '2026-11-30');
--   Verwacht: fout. PRIMARY KEY: Godelieve heeft al toegang tot rekening 2 (toegang_pkey).
-- INSERT INTO maandsaldo (rekening_id, jaar, maand, overschot) VALUES (1, 2026, 10, 50);
--   Verwacht: fout. PRIMARY KEY: oktober is al afgesloten voor rekening 1 (maandsaldo_pkey).
-- INSERT INTO maandsaldo (rekening_id, jaar, maand, overschot) VALUES (1, 2026, 13, 50);
--   Verwacht: fout. CHECK: maand 13 bestaat niet (maandsaldo_maand_check).
-- DELETE FROM gebruiker WHERE id = 1;
--   Verwacht: fout. FOREIGN KEY: Maria heeft nog uitgaven (uitgave_gebruiker_id_fkey).

-- ---------- Budgetten en contact ----------

-- 18. Businessregel 6: de budgetten voor soorten uitgaven van rekening 1 in november, met de toestand.
-- Onder 80 % is binnen budget, vanaf 80 % bijna op, vanaf 100 % overschreden.
-- De som staat in een eigen WITH (les 7.13); een categorie zonder uitgaven telt als 0.
WITH verbruik AS (
  SELECT rekening_id, categorie_id, sum(bedrag) AS totaal
  FROM uitgave
  WHERE datum BETWEEN '2026-11-01' AND '2026-11-30'
  GROUP BY rekening_id, categorie_id
)
SELECT c.naam AS categorie, b.bedrag AS budget,
  coalesce(v.totaal, 0) AS uitgegeven,
  round(coalesce(v.totaal, 0) / b.bedrag * 100) AS procent,
  CASE
    WHEN coalesce(v.totaal, 0) >= b.bedrag THEN 'overschreden'
    WHEN coalesce(v.totaal, 0) >= b.bedrag * 0.8 THEN 'bijna op'
    ELSE 'binnen budget'
  END AS toestand
FROM budget b
INNER JOIN categorie c ON c.id = b.categorie_id
LEFT JOIN verbruik v ON v.rekening_id = b.rekening_id AND v.categorie_id = b.categorie_id
WHERE b.rekening_id = 1 AND c.soort IN ('noodzaak', 'vrije tijd')
ORDER BY procent DESC;
-- Verwacht: 4 rijen (budget | uitgegeven | procent | toestand):
--   Cadeaus 100,00 | 490,00 | 490 | overschreden
--   Boodschappen 200,00 | 175,40 | 88 | bijna op
--   Apotheek en dokter 80,00 | 53,90 | 67 | binnen budget
--   Uit eten 50,00 | 12,50 | 25 | binnen budget

-- 19. Businessregel 7: past een nieuwe uitgave van 30 euro aan boodschappen nog in het budget?
-- Exact het budget bereiken mag; erboven vraagt de app eerst om bevestiging.
SELECT c.naam AS categorie, b.bedrag AS budget,
  coalesce(sum(u.bedrag), 0) AS al_uitgegeven,
  coalesce(sum(u.bedrag), 0) + 30 AS na_de_uitgave,
  CASE
    WHEN coalesce(sum(u.bedrag), 0) + 30 > b.bedrag THEN 'eerst bevestigen'
    ELSE 'past in het budget'
  END AS besluit
FROM budget b
INNER JOIN categorie c ON c.id = b.categorie_id
LEFT JOIN uitgave u ON u.rekening_id = b.rekening_id
  AND u.categorie_id = b.categorie_id
  AND u.datum BETWEEN '2026-11-01' AND '2026-11-30'
WHERE b.rekening_id = 1 AND b.categorie_id = 1
GROUP BY c.naam, b.bedrag;
-- Verwacht: 1 rij: Boodschappen, budget 200,00, al uitgegeven 175,40, na de uitgave 205,40, eerst bevestigen.

-- 20. Voor welke soorten uitgaven heeft rekening 1 nog geen budget?
SELECT c.naam, c.soort
FROM categorie c
WHERE c.soort IN ('noodzaak', 'vrije tijd')
  AND NOT EXISTS (
    SELECT 1 FROM budget b WHERE b.categorie_id = c.id AND b.rekening_id = 1
  )
ORDER BY c.naam;
-- Verwacht: 7 rijen: Andere uitgaven, Hobby, Kleding, Sport, Tuin, Uitstappen en Vervoer.

-- 21. Contact: de berichten die nog niet beantwoord zijn, de oudste eerst.
-- LEFT JOIN: een bericht van een bezoeker zonder account heeft geen gebruiker.
SELECT b.verstuurd_op, b.naam, b.onderwerp, g.voornaam AS account, b.bericht
FROM contactbericht b
LEFT JOIN gebruiker g ON g.id = b.gebruiker_id
WHERE b.status = 'nieuw'
ORDER BY b.verstuurd_op;
-- Verwacht: 2 rijen: 27 november, Roger Vanhoutte, probleem, account Roger; en 28 november, Lea Bogaert,
-- account, zonder account (de kolom account is leeg).

-- 22. Contact: hoeveel berichten kwamen er per onderwerp binnen?
SELECT onderwerp, count(id) AS aantal
FROM contactbericht
GROUP BY onderwerp
ORDER BY aantal DESC, onderwerp;
-- Verwacht: 3 rijen: account 1, probleem 1, vraag 1.

-- 23. Een budget toevoegen, wijzigen en verwijderen, en een bericht versturen.
BEGIN;
INSERT INTO budget (rekening_id, categorie_id, bedrag)
VALUES (1, 3, 40.00)
RETURNING rekening_id, categorie_id, bedrag;
UPDATE budget SET bedrag = 45.00
WHERE rekening_id = 1 AND categorie_id = 3
RETURNING rekening_id, categorie_id, bedrag;
DELETE FROM budget
WHERE rekening_id = 1 AND categorie_id = 3;
INSERT INTO contactbericht (gebruiker_id, naam, email, onderwerp, bericht, verstuurd_op)
VALUES (4, 'Andre Lambrecht', 'andre.lambrecht@voorbeeld.be', 'idee', 'Een overzicht per jaar zou handig zijn.', '2026-11-30')
RETURNING id, onderwerp, status;
ROLLBACK;
-- Verwacht: INSERT geeft 1, 3, 40,00. UPDATE geeft 1, 3, 45,00. Daarna DELETE 1.
-- Het bericht krijgt id 4, onderwerp idee, status nieuw.

-- 24. Businessregel 6 voor de vaste kosten: de budgetten per soort vaste kost, voor alle rekeningen.
-- De vaste kosten die nog lopen, staan per soort opgeteld in een eigen WITH;
-- een jaarlijkse kost telt voor een twaalfde (zoals in query 8).
WITH vast AS (
  SELECT rekening_id, categorie_id,
    sum(CASE WHEN frequentie = 'jaarlijks' THEN bedrag / 12 ELSE bedrag END) AS totaal
  FROM vaste_kost
  WHERE actief = true
  GROUP BY rekening_id, categorie_id
)
SELECT b.rekening_id, c.naam AS soort_vaste_kost, b.bedrag AS budget,
  round(coalesce(vast.totaal, 0), 2) AS per_maand,
  round(coalesce(vast.totaal, 0) / b.bedrag * 100) AS procent,
  CASE
    WHEN coalesce(vast.totaal, 0) >= b.bedrag THEN 'overschreden'
    WHEN coalesce(vast.totaal, 0) >= b.bedrag * 0.8 THEN 'bijna op'
    ELSE 'binnen budget'
  END AS toestand
FROM budget b
INNER JOIN categorie c ON c.id = b.categorie_id
LEFT JOIN vast ON vast.rekening_id = b.rekening_id AND vast.categorie_id = b.categorie_id
WHERE c.soort = 'vast'
ORDER BY b.rekening_id, procent DESC;
-- Verwacht: 4 rijen (rekening | soort | budget | per maand | procent | toestand):
--   1 | Huur 650,00 | 620,00 | 95 | bijna op
--   1 | Gas en elektriciteit 180,00 | 135,00 | 75 | binnen budget
--   2 | Belastingen 100,00 | 91,00 (312,00 + 780,00 per jaar) | 91 | bijna op
--   2 | Verzekeringen 60,00 | 45,00 (540,00 per jaar) | 75 | binnen budget

-- 25. De integriteitsregels van budget, contactbericht en de soorten vaste kosten. Elke regel moet een fout geven.
-- INSERT INTO budget (rekening_id, categorie_id, bedrag) VALUES (1, 1, 300);
--   Verwacht: fout. PRIMARY KEY: rekening 1 heeft al een budget voor boodschappen (budget_pkey).
-- INSERT INTO budget (rekening_id, categorie_id, bedrag) VALUES (1, 3, 0);
--   Verwacht: fout. CHECK: het bedrag moet groter zijn dan 0 (budget_bedrag_check).
-- INSERT INTO budget (rekening_id, categorie_id, bedrag) VALUES (1, 99, 50);
--   Verwacht: fout. FOREIGN KEY: categorie 99 bestaat niet (budget_categorie_id_fkey).
-- INSERT INTO contactbericht (naam, email, onderwerp, bericht, verstuurd_op) VALUES ('Test', 'test@voorbeeld.be', 'reclame', 'Test', '2026-11-30');
--   Verwacht: fout. CHECK: 'reclame' is geen toegelaten onderwerp (contactbericht_onderwerp_check).
-- INSERT INTO contactbericht (naam, email, onderwerp, verstuurd_op) VALUES ('Test', 'test@voorbeeld.be', 'vraag', '2026-11-30');
--   Verwacht: fout. NOT NULL: het bericht zelf ontbreekt.
-- INSERT INTO vaste_kost (rekening_id, categorie_id, naam, bedrag) VALUES (1, 99, 'Test', 10);
--   Verwacht: fout. FOREIGN KEY: categorie 99 bestaat niet (vaste_kost_categorie_id_fkey).
-- INSERT INTO categorie (naam, soort) VALUES ('Luxe', 'luxe');
--   Verwacht: fout. CHECK: 'luxe' is geen toegelaten soort (categorie_soort_check).
