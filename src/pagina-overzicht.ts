// pagina-overzicht.ts
// Het startbestand van overzicht.html: geeft de functies van dit scherm door aan startPagina.
// Het overzicht heeft geen formulier om leeg te maken.

import { startPagina } from "./start";
import { koppelOverzicht, tekenOverzicht } from "./scherm-overzicht";

startPagina("overzicht", koppelOverzicht, () => {}, tekenOverzicht);
