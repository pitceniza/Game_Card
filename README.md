# Fizz Pass PWA
Dev: `npm install && npm run dev`  ·  Build: `npm run build` (outputs `dist/`)
Deploy `dist/` to any HTTPS static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages).
Open it once online; the service worker precaches everything, then it runs in Airplane Mode.
On a phone use Share/Menu → Add to Home Screen.
Structure: src/data.ts (cards + categories), src/lib.ts (helpers, IndexedDB), src/main.ts (state + views).
