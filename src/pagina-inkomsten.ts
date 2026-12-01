// pagina-inkomsten.ts
// Het startbestand van inkomsten.html: geeft de functies van dit scherm door aan startPagina.

import { startPagina } from "./start";
import { koppelInkomsten, leegInkomstFormulier, tekenInkomsten } from "./scherm-inkomsten";

startPagina("inkomsten", koppelInkomsten, leegInkomstFormulier, tekenInkomsten);
