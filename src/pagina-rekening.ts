// pagina-rekening.ts
// Het startbestand van rekening.html: geeft de functies van dit scherm door aan startPagina.

import { startPagina } from "./start";
import { koppelRekening, tekenRekening } from "./scherm-rekening";

startPagina("rekening", koppelRekening, () => {}, tekenRekening);
