// pagina-budgetten.ts
// Het startbestand van budgetten.html: geeft de functies van dit scherm door aan startPagina.

import { startPagina } from "./start";
import { koppelBudgetten, leegBudgetFormulier, tekenBudgetten } from "./scherm-budgetten";

startPagina("budgetten", koppelBudgetten, leegBudgetFormulier, tekenBudgetten);
