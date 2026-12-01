-- supabase/02_beveiliging.sql
-- De beveiliging in Supabase. Uitvoeren in de SQL Editor, na 01_structuur.sql.
--
-- WAAROM DIT NODIG IS
-- De app praat rechtstreeks vanuit de browser met de database, met een sleutel die iedereen
-- kan zien (de publishable key). Zonder dit script zou iedereen dus alles kunnen lezen en
-- wijzigen. Row Level Security (RLS) laat de database bij elke rij nakijken of de aangemelde
-- gebruiker ze mag zien of wijzigen. De controle zit zo in de database, niet in de frontend.
--
-- DIT SCRIPT VALT BUITEN DE LEERSTOF (SQL tot en met hoofdstuk 9): functies, plpgsql,
-- RLS en policies. Het kan niet anders: zonder is een online database niet veilig.
--
-- auth.uid() is een functie van Supabase: ze geeft het id van het aangemelde account
-- (uit de tabel auth.users), of NULL als niemand aangemeld is.

-- ---------- Twee hulpfuncties ----------
-- SECURITY DEFINER: de functie leest de tabellen met de rechten van haar maker, dus zonder
-- RLS. Dat is nodig, anders zou een regel op de tabel toegang zichzelf moeten raadplegen.

-- Het id (in onze tabel gebruiker) van wie aangemeld is.
CREATE OR REPLACE FUNCTION mijn_gebruiker_id() RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT id FROM gebruiker WHERE auth_id = auth.uid();
$$;

-- De rekeningen waartoe wie aangemeld is, toegang heeft (businessregel 5).
CREATE OR REPLACE FUNCTION mijn_rekeningen() RETURNS SETOF integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT rekening_id FROM toegang WHERE gebruiker_id = mijn_gebruiker_id();
$$;

-- ---------- RLS aanzetten: zonder regel mag niemand iets ----------

ALTER TABLE gebruiker ENABLE ROW LEVEL SECURITY;
ALTER TABLE rekening ENABLE ROW LEVEL SECURITY;
ALTER TABLE toegang ENABLE ROW LEVEL SECURITY;
ALTER TABLE categorie ENABLE ROW LEVEL SECURITY;
ALTER TABLE vertrouwenspersoon ENABLE ROW LEVEL SECURITY;
ALTER TABLE inkomst ENABLE ROW LEVEL SECURITY;
ALTER TABLE vaste_kost ENABLE ROW LEVEL SECURITY;
ALTER TABLE uitgave ENABLE ROW LEVEL SECURITY;
ALTER TABLE maandsaldo ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget ENABLE ROW LEVEL SECURITY;
ALTER TABLE contactbericht ENABLE ROW LEVEL SECURITY;

-- ---------- De regels (policies) ----------
-- USING: welke bestaande rijen mag je zien, wijzigen of verwijderen?
-- WITH CHECK: aan welke voorwaarde moet een nieuwe of gewijzigde rij voldoen?
-- "authenticated" is iedereen die aangemeld is, "anon" is een bezoeker zonder account.

-- gebruiker: jezelf, en wie een rekening met je deelt (om te tonen wie een uitgave invoerde).
CREATE POLICY gebruiker_lezen ON gebruiker FOR SELECT TO authenticated
  USING (id = mijn_gebruiker_id()
    OR id IN (SELECT gebruiker_id FROM toegang WHERE rekening_id IN (SELECT mijn_rekeningen())));

-- Je eigen voorkeuren wijzigen. Alleen deze drie kolommen: je e-mailadres en auth_id niet.
CREATE POLICY gebruiker_wijzigen ON gebruiker FOR UPDATE TO authenticated
  USING (id = mijn_gebruiker_id()) WITH CHECK (id = mijn_gebruiker_id());
REVOKE UPDATE ON gebruiker FROM authenticated, anon;
GRANT UPDATE (weergave, tekstgrootte, alarm_bedrag) ON gebruiker TO authenticated;

-- ---------- Rechten per tabel ----------
-- Een nieuw Supabase-project geeft de rollen van de app geen rechten op nieuwe tabellen.
-- We geven precies wat de app nodig heeft; welke RIJEN iemand ziet, bepalen de regels hierboven
-- en hieronder. anon = niet aangemeld, authenticated = aangemeld.
GRANT SELECT ON gebruiker, rekening, toegang, categorie, vertrouwenspersoon, inkomst,
  vaste_kost, uitgave, maandsaldo, budget, contactbericht TO authenticated;
GRANT INSERT, UPDATE, DELETE ON vertrouwenspersoon, inkomst, vaste_kost, uitgave, budget TO authenticated;
GRANT INSERT ON maandsaldo, contactbericht TO authenticated;
GRANT INSERT ON contactbericht TO anon;

-- rekening en toegang: alleen lezen. Een rekening maken of je verbinden gaat via de
-- functies maak_account en verbind_met_rekening hieronder.
CREATE POLICY rekening_lezen ON rekening FOR SELECT TO authenticated
  USING (id IN (SELECT mijn_rekeningen()));
CREATE POLICY toegang_lezen ON toegang FOR SELECT TO authenticated
  USING (rekening_id IN (SELECT mijn_rekeningen()));

-- categorie: iedereen die aangemeld is, mag de lijst lezen. Niemand mag ze wijzigen.
CREATE POLICY categorie_lezen ON categorie FOR SELECT TO authenticated
  USING (true);

-- vertrouwenspersoon: alleen die van jezelf.
CREATE POLICY vertrouwenspersoon_alles ON vertrouwenspersoon FOR ALL TO authenticated
  USING (gebruiker_id = mijn_gebruiker_id()) WITH CHECK (gebruiker_id = mijn_gebruiker_id());

-- inkomst, vaste kost en budget: alles op je eigen rekeningen.
CREATE POLICY inkomst_alles ON inkomst FOR ALL TO authenticated
  USING (rekening_id IN (SELECT mijn_rekeningen())) WITH CHECK (rekening_id IN (SELECT mijn_rekeningen()));
CREATE POLICY vaste_kost_alles ON vaste_kost FOR ALL TO authenticated
  USING (rekening_id IN (SELECT mijn_rekeningen())) WITH CHECK (rekening_id IN (SELECT mijn_rekeningen()));
CREATE POLICY budget_alles ON budget FOR ALL TO authenticated
  USING (rekening_id IN (SELECT mijn_rekeningen())) WITH CHECK (rekening_id IN (SELECT mijn_rekeningen()));

-- uitgave: alles op je eigen rekeningen, en een uitgave die je bewaart staat op jouw naam.
-- Dit is de regel die de lokale database niet kon bewaken (zie de README).
CREATE POLICY uitgave_alles ON uitgave FOR ALL TO authenticated
  USING (rekening_id IN (SELECT mijn_rekeningen()))
  WITH CHECK (rekening_id IN (SELECT mijn_rekeningen()) AND gebruiker_id = mijn_gebruiker_id());

-- maandsaldo: lezen en toevoegen. Een afgesloten maand kan je niet wijzigen of verwijderen.
CREATE POLICY maandsaldo_lezen ON maandsaldo FOR SELECT TO authenticated
  USING (rekening_id IN (SELECT mijn_rekeningen()));
CREATE POLICY maandsaldo_toevoegen ON maandsaldo FOR INSERT TO authenticated
  WITH CHECK (rekening_id IN (SELECT mijn_rekeningen()));

-- contactbericht: iedereen mag een bericht sturen, ook zonder account (dan zonder gebruiker).
-- Lezen kan je alleen je eigen berichten.
CREATE POLICY contactbericht_sturen ON contactbericht FOR INSERT TO anon, authenticated
  WITH CHECK (gebruiker_id IS NULL OR gebruiker_id = mijn_gebruiker_id());
CREATE POLICY contactbericht_lezen ON contactbericht FOR SELECT TO authenticated
  USING (gebruiker_id = mijn_gebruiker_id());

-- ---------- Twee functies die de app aanroept ----------

-- Na het registreren bij Supabase Auth: maakt de gebruiker in onze tabel, met een eigen
-- zichtrekening en de toegang als eigenaar (zoals query 13 in de lokale database).
-- Bestaat er al een voorbeeldpersoon met dit e-mailadres zonder account, dan krijgt het
-- nieuwe account die persoon en zijn gegevens. Geeft het id van de gebruiker terug.
CREATE OR REPLACE FUNCTION maak_account(p_voornaam text, p_naam text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_email text;
  v_gebruiker_id integer;
  v_rekening_id integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'U bent niet aangemeld.';
  END IF;

  -- Heeft dit account al een gebruiker? Dan is er niets te doen.
  SELECT id INTO v_gebruiker_id FROM gebruiker WHERE auth_id = auth.uid();
  IF v_gebruiker_id IS NOT NULL THEN
    RETURN v_gebruiker_id;
  END IF;

  SELECT lower(email) INTO v_email FROM auth.users WHERE id = auth.uid();

  -- Een voorbeeldpersoon met dit e-mailadres die nog geen account heeft.
  UPDATE gebruiker SET auth_id = auth.uid()
  WHERE lower(email) = v_email AND auth_id IS NULL
  RETURNING id INTO v_gebruiker_id;
  IF v_gebruiker_id IS NOT NULL THEN
    RETURN v_gebruiker_id;
  END IF;

  IF trim(p_voornaam) = '' OR trim(p_naam) = '' THEN
    RAISE EXCEPTION 'Vul uw voornaam en uw familienaam in.';
  END IF;

  INSERT INTO gebruiker (auth_id, voornaam, naam, email)
  VALUES (auth.uid(), trim(p_voornaam), trim(p_naam), v_email)
  RETURNING id INTO v_gebruiker_id;

  -- De koppelcode hangt af van het nummer van de rekening, dat we pas na de INSERT kennen.
  INSERT INTO rekening (naam, koppelcode)
  VALUES ('Zichtrekening ' || trim(p_voornaam), 'NIEUW-' || v_gebruiker_id)
  RETURNING id INTO v_rekening_id;
  UPDATE rekening SET koppelcode = 'REK-' || (1000 + v_rekening_id * 137) WHERE id = v_rekening_id;

  INSERT INTO toegang (gebruiker_id, rekening_id, rol, sinds)
  VALUES (v_gebruiker_id, v_rekening_id, 'eigenaar', CURRENT_DATE);

  RETURN v_gebruiker_id;
END;
$$;

-- Businessregel 5: verbinden met de rekening van een partner via de koppelcode (query 14).
-- De app kan dit niet zelf: je mag een rekening pas lezen als je er toegang toe hebt.
-- Geeft het nummer van de rekening terug, of een fout met de reden.
CREATE OR REPLACE FUNCTION verbind_met_rekening(p_code text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_gebruiker_id integer;
  v_rekening_id integer;
BEGIN
  v_gebruiker_id := mijn_gebruiker_id();
  IF v_gebruiker_id IS NULL THEN
    RAISE EXCEPTION 'U bent niet aangemeld.';
  END IF;

  SELECT id INTO v_rekening_id FROM rekening WHERE koppelcode = upper(trim(p_code));
  IF v_rekening_id IS NULL THEN
    RAISE EXCEPTION 'Deze koppelcode bestaat niet. Kijk de code na en probeer opnieuw.';
  END IF;

  IF EXISTS (SELECT 1 FROM toegang WHERE gebruiker_id = v_gebruiker_id AND rekening_id = v_rekening_id) THEN
    RAISE EXCEPTION 'U bent al verbonden met deze rekening.';
  END IF;

  INSERT INTO toegang (gebruiker_id, rekening_id, rol, sinds)
  VALUES (v_gebruiker_id, v_rekening_id, 'partner', CURRENT_DATE);
  RETURN v_rekening_id;
END;
$$;

-- Alleen wie aangemeld is, mag de twee functies aanroepen.
REVOKE EXECUTE ON FUNCTION maak_account(text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION verbind_met_rekening(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION maak_account(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION verbind_met_rekening(text) TO authenticated;
