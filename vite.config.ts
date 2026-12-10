import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [VitePWA({
    registerType: "autoUpdate",
    includeAssets: ["icon-192.png", "icon-512.png"],
    workbox: { globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,webmanifest}"], navigateFallback: "/index.html" },
    manifest: {
      name: "Fizz Pass", short_name: "Fizz Pass", description: "Offline pass-the-phone party game",
      display: "standalone", orientation: "portrait", start_url: "/", scope: "/",
      background_color: "#F59E0B", theme_color: "#F59E0B",
      icons: [
        { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
      ]
    }
  })]
});
