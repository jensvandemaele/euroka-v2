// pagina-aanmelden.ts
// Het startbestand van login.html: geeft de functies van dit scherm door aan startPagina.
// Er valt niets leeg te maken of te tekenen: de twee formulieren staan in de HTML.

import { startPagina } from "./start";
import { koppelAanmelden } from "./scherm-aanmelden";

startPagina("aanmelden", koppelAanmelden, () => {}, () => {});
