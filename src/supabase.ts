// supabase.ts
// De verbinding met Supabase. createClient komt uit de bibliotheek van Supabase en geeft
// een object waarmee de app kan aanmelden en tabellen kan lezen en schrijven.

import { createClient } from "@supabase/supabase-js";
import { SUPABASE_SLEUTEL, SUPABASE_URL } from "./config";

// Zijn het adres en de sleutel ingevuld in config.ts?
export const isIngesteld = SUPABASE_URL !== "" && SUPABASE_SLEUTEL !== "";

// Zonder adres kan createClient niet starten; dan krijgt het een adres dat nergens heen leidt
// en toont de app een melding (zie startPagina in start.ts).
export const supabase = createClient(
  isIngesteld ? SUPABASE_URL : "https://nog-niet-ingesteld.supabase.co",
  isIngesteld ? SUPABASE_SLEUTEL : "nog-niet-ingesteld",
);
