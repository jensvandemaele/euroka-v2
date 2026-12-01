// pagina-instellingen.ts
// Het startbestand van instellingen.html: geeft de functies van dit scherm door aan startPagina.

import { startPagina } from "./start";
import { koppelInstellingen, leegVertrouwenFormulier, tekenInstellingen } from "./scherm-instellingen";

startPagina("instellingen", koppelInstellingen, leegVertrouwenFormulier, tekenInstellingen);
