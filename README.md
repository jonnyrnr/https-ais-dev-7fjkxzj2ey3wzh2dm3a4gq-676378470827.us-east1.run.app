# Coven — Arcane Ritual Generator

An AI ritual generator and celestial guide: describe an intention and Gemini drafts a ritual; the app adds the current moon phase / transit, a generated sigil, a mantra space with ambient audio, and a personal "grimoire" to save rituals.

> Suggested repository name: **`coven`** (the current name is an auto-generated AI Studio preview URL).

<!-- Screenshot: add a capture of the running app at docs/screenshot.png and uncomment the line below -->
<!-- ![Screenshot](docs/screenshot.png) -->

## Features

- **Ritual Lab:** AI-drafted rituals from your intention (Gemini 3 Flash preview)
- **Celestial context:** moon phase and Wheel-of-the-Year info computed locally (`src/lib/astronomy.ts`)
- **Sigil generator:** geometric / organic / abstract styles, animated
- **Mantra Sanctum** with Web Audio chimes and drones
- **Psychic Mirror** (camera-based reflection view)
- **Personal Grimoire** saved in `localStorage`

## Tech stack

React 19 · TypeScript · Vite 6 · Tailwind CSS 4 · Motion · lucide-react · `@google/genai`

## Getting started

**Prerequisites:** Node.js 18+ and a free [Gemini API key](https://aistudio.google.com/app/apikey) for the AI features.

```bash
npm install
cp .env.example .env.local   # or create .env.local
# then put your key in .env.local:
# GEMINI_API_KEY=your_key_here
npm run dev                  # http://localhost:3000 (or the port Vite prints)
```

Production build:

```bash
npm run build && npm run preview
```

> **Security note:** Vite inlines `GEMINI_API_KEY` into the browser bundle, so this setup is for local use and demos. For a public deployment, move the Gemini calls behind a small server/proxy so the key never ships to the browser. Never commit `.env.local`.

## Status

Builds and type-checks cleanly (fixed a missing `AnimatePresence` import and missing React type packages; the app no longer crashes on load when no API key is set).

**Next steps:** export rituals as PDF/print view; remove unused template deps (`express`).

## License

MIT — see [LICENSE](LICENSE).
