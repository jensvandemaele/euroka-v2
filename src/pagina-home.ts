// pagina-home.ts
// Het startbestand van index.html (de homepage): geeft de functies van dit scherm door aan startPagina.
// De homepage werkt ook zonder aanmelden.

import { startPagina } from "./start";
import { koppelHome } from "./scherm-home";

startPagina("home", koppelHome, () => {}, () => {});
