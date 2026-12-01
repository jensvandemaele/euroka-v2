// Vite bundelt alleen de CSS en de JavaScript. Het leest elk HTML-bestand hieronder, volgt
// het script (src/pagina-….ts) en de stijl (src/input.css) en schrijft het resultaat naar dist.
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // "./" maakt alle paden relatief, zodat de app ook werkt in een submap op een server.
  base: "./",
  // De officiële Tailwind-plugin: zet de klassen uit de HTML en uit src/ om naar CSS.
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      // Eén ingang per pagina. Zonder deze lijst bouwt Vite alleen index.html.
      input: [
        "index.html",
        "login.html",
        "overzicht.html",
        "inkomsten.html",
        "uitgaven.html",
        "budgetten.html",
        "rekening.html",
        "instellingen.html",
        "contact.html",
      ],
    },
  },
});
