// pagina-contact.ts
// Het startbestand van contact.html: geeft de functies van dit scherm door aan startPagina.
// Deze pagina werkt ook zonder aanmelden.

import { startPagina } from "./start";
import { koppelContact, leegContactFormulier, tekenContact } from "./scherm-contact";

startPagina("contact", koppelContact, leegContactFormulier, tekenContact);
