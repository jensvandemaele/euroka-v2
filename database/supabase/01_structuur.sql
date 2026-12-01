-- supabase/01_structuur.sql
-- Euroka in Supabase: dezelfde elf tabellen als de lokale database (database/01_structuur.sql),
-- met één verschil in de tabel gebruiker: het wachtwoord staat niet meer bij ons maar bij
-- Supabase Auth, en de kolom auth_id zegt welk account van Supabase bij welke gebruiker hoort.
-- Uitvoeren in de SQL Editor van Supabase, op een leeg project, vóór 02_beveiliging.sql.
-- Volgorde: eerst de ouder, dan het kind (les 6.3).
-- Weggooien gebeurt in de omgekeerde volgorde.

DROP TABLE IF EXISTS contactbericht;
DROP TABLE IF EXISTS budget;
DROP TABLE IF EXISTS maandsaldo;
DROP TABLE IF EXISTS uitgave;
DROP TABLE IF EXISTS vaste_kost;
DROP TABLE IF EXISTS inkomst;
DROP TABLE IF EXISTS toegang;
DROP TABLE IF EXISTS vertrouwenspersoon;
DROP TABLE IF EXISTS categorie;
DROP TABLE IF EXISTS rekening;
DROP TABLE IF EXISTS gebruiker;

-- 1. Een gebruiker van de app. Aanmelden gebeurt bij Supabase Auth (de tabel auth.users,
-- die Supabase zelf beheert). auth_id verwijst naar dat account; het is leeg (NULL) voor de
-- voorbeeldpersonen uit de testgegevens tot iemand zich met hun e-mailadres registreert.
-- weergave: 'standaard' voor alle leeftijden, 'eenvoudig' is de seniorenweergave.
CREATE TABLE gebruiker (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  auth_id uuid UNIQUE REFERENCES auth.users (id) ON DELETE SET NULL,
  voornaam text NOT NULL,
  naam text NOT NULL,
  email text NOT NULL UNIQUE,
  weergave text NOT NULL DEFAULT 'standaard'
    CHECK (weergave IN ('standaard', 'eenvoudig')),
  tekstgrootte text NOT NULL DEFAULT 'groot'
    CHECK (tekstgrootte IN ('normaal', 'groot', 'extra groot')),
  alarm_bedrag numeric(10, 2) NOT NULL DEFAULT 250 CHECK (alarm_bedrag > 0),
  aangemaakt_op date NOT NULL DEFAULT CURRENT_DATE
);

-- 2. De zichtrekening: hier komt elke maand het overgebleven geld op.
-- Met de koppelcode kan een partner zich aan de rekening verbinden.
CREATE TABLE rekening (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  naam text NOT NULL,
  beginsaldo numeric(10, 2) NOT NULL DEFAULT 0,
  koppelcode text NOT NULL UNIQUE,
  aangemaakt_op date NOT NULL DEFAULT CURRENT_DATE
);

-- 3. Een categorie hoort bij één soort. 'noodzaak' en 'vrije tijd' zijn soorten uitgaven;
-- 'vast' is een soort vaste kost (huur, water, verzekeringen, ...).
CREATE TABLE categorie (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  naam text NOT NULL UNIQUE,
  soort text NOT NULL CHECK (soort IN ('noodzaak', 'vrije tijd', 'vast'))
);

-- 4. Iemand die de gebruiker vertrouwt (kind, buur, mantelzorger).
CREATE TABLE vertrouwenspersoon (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  gebruiker_id integer NOT NULL REFERENCES gebruiker (id) ON DELETE CASCADE,
  naam text NOT NULL,
  relatie text NOT NULL,
  telefoon text NOT NULL,
  mag_meekijken boolean NOT NULL DEFAULT false
);

-- 5. De koppeltabel: wie heeft toegang tot welke rekening (les 6.6).
-- Een gebruiker kan meer rekeningen hebben, een rekening meer gebruikers.
-- De samengestelde sleutel: hetzelfde paar kan maar één keer (les 6.7).
CREATE TABLE toegang (
  gebruiker_id integer NOT NULL REFERENCES gebruiker (id) ON DELETE CASCADE,
  rekening_id integer NOT NULL REFERENCES rekening (id) ON DELETE CASCADE,
  rol text NOT NULL DEFAULT 'eigenaar' CHECK (rol IN ('eigenaar', 'partner')),
  sinds date NOT NULL,
  PRIMARY KEY (gebruiker_id, rekening_id)
);

-- 6. Geld dat op de rekening binnenkomt: pensioen, huurinkomsten, ...
CREATE TABLE inkomst (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rekening_id integer NOT NULL REFERENCES rekening (id) ON DELETE CASCADE,
  omschrijving text NOT NULL,
  bedrag numeric(10, 2) NOT NULL CHECK (bedrag > 0),
  datum date NOT NULL
);

-- 7. Wat vast betaald moet worden: elke maand of één keer per jaar.
-- categorie_id zegt welke soort vaste kost het is; daarmee werkt het budget per soort.
CREATE TABLE vaste_kost (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rekening_id integer NOT NULL REFERENCES rekening (id) ON DELETE CASCADE,
  categorie_id integer NOT NULL REFERENCES categorie (id),
  naam text NOT NULL,
  bedrag numeric(10, 2) NOT NULL CHECK (bedrag > 0),
  frequentie text NOT NULL DEFAULT 'maandelijks'
    CHECK (frequentie IN ('maandelijks', 'jaarlijks')),
  actief boolean NOT NULL DEFAULT true
);

-- 8. Een uitgave: van welke rekening, en wie ze invoerde.
-- gebruiker_id en categorie_id hebben geen ON DELETE: een account of een
-- categorie met uitgaven kan je niet zomaar weggooien (les 6.4).
CREATE TABLE uitgave (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rekening_id integer NOT NULL REFERENCES rekening (id) ON DELETE CASCADE,
  gebruiker_id integer NOT NULL REFERENCES gebruiker (id),
  categorie_id integer NOT NULL REFERENCES categorie (id),
  omschrijving text NOT NULL,
  bedrag numeric(10, 2) NOT NULL CHECK (bedrag > 0),
  datum date NOT NULL
);

-- 9. Het overgebleven geld van een afgesloten maand.
-- Per rekening hoogstens één rij per maand. Een overschot mag negatief zijn.
CREATE TABLE maandsaldo (
  rekening_id integer NOT NULL REFERENCES rekening (id) ON DELETE CASCADE,
  jaar integer NOT NULL CHECK (jaar >= 2020),
  maand integer NOT NULL CHECK (maand BETWEEN 1 AND 12),
  overschot numeric(10, 2) NOT NULL,
  PRIMARY KEY (rekening_id, jaar, maand)
);

-- 10. Een budget: hoeveel er elke maand hoogstens naar één categorie mag gaan.
-- Dat kan een soort uitgave zijn (boodschappen) of een soort vaste kost (huur).
-- Per rekening hoogstens één budget per categorie (samengestelde sleutel, les 6.7).
-- categorie_id heeft geen ON DELETE: een categorie met een budget gooi je niet zomaar weg.
CREATE TABLE budget (
  rekening_id integer NOT NULL REFERENCES rekening (id) ON DELETE CASCADE,
  categorie_id integer NOT NULL REFERENCES categorie (id),
  bedrag numeric(10, 2) NOT NULL CHECK (bedrag > 0),
  PRIMARY KEY (rekening_id, categorie_id)
);

-- 11. Een bericht van het scherm "Contact en hulp".
-- gebruiker_id mag leeg zijn (NULL): ook een bezoeker zonder account mag een bericht sturen.
CREATE TABLE contactbericht (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  gebruiker_id integer REFERENCES gebruiker (id) ON DELETE CASCADE,
  naam text NOT NULL,
  email text NOT NULL,
  onderwerp text NOT NULL CHECK (onderwerp IN ('vraag', 'probleem', 'account', 'idee')),
  bericht text NOT NULL,
  status text NOT NULL DEFAULT 'nieuw' CHECK (status IN ('nieuw', 'beantwoord')),
  verstuurd_op date NOT NULL
);
