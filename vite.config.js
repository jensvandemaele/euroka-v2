// Vite bundelt alleen de CSS en de JavaScript: het leest index.html, volgt het script
// (src/start.ts) en de stijl (src/input.css) en schrijft het resultaat naar de map dist.
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // "./" maakt alle paden relatief, zodat de app ook werkt in een submap op GitHub Pages.
  base: "./",
  // De officiële Tailwind-plugin: zet de klassen uit index.html en src/ om naar CSS.
  plugins: [tailwindcss()],
});
