// pagina-uitgaven.ts
// Het startbestand van uitgaven.html: geeft de functies van dit scherm door aan startPagina.
// Deze pagina heeft twee formulieren en twee lijsten: uitgaven en vaste kosten.

import { startPagina } from "./start";
import {
  koppelUitgaven, leegUitgaveFormulier, leegVastFormulier, tekenUitgaven, tekenVasteKosten,
} from "./scherm-uitgaven";

startPagina("uitgaven", koppelUitgaven,
  () => {
    leegUitgaveFormulier();
    leegVastFormulier();
  },
  () => {
    tekenUitgaven();
    tekenVasteKosten();
  });
