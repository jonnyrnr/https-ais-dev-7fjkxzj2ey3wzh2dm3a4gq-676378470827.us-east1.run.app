<div align="center">
<img src="docs/banner.svg" alt="Coven" width="100%">

<a href="https://jonnyrnr.github.io/https-ais-dev-7fjkxzj2ey3wzh2dm3a4gq-676378470827.us-east1.run.app/"><img alt="demo live" src="https://img.shields.io/badge/demo-live-b8894a?style=for-the-badge&logo=githubpages&logoColor=fff"></a>
<a href="https://github.com/jonnyrnr/https-ais-dev-7fjkxzj2ey3wzh2dm3a4gq-676378470827.us-east1.run.app/actions"><img alt="deploy" src="https://img.shields.io/github/actions/workflow/status/jonnyrnr/https-ais-dev-7fjkxzj2ey3wzh2dm3a4gq-676378470827.us-east1.run.app/pages.yml?style=for-the-badge&label=build"></a>
<a href="LICENSE"><img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge"></a>

<img alt="React" src="https://img.shields.io/badge/React-20232a?style=flat-square&logo=react&logoColor=61DAFB">
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=fff">
<img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=fff">
<img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff">
<img alt="Gemini" src="https://img.shields.io/badge/Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=fff">

### An arcane ritual lab: write an intention, and Gemini weaves a full rite matched to the current moon phase and the Wheel of the Year.

**[▶ Open the live app](https://jonnyrnr.github.io/https-ais-dev-7fjkxzj2ey3wzh2dm3a4gq-676378470827.us-east1.run.app/)**

</div>

<p align="center"><img src="docs/screenshot.png" alt="Coven screenshot" width="820"></p>

> Repo name is a leftover AI Studio URL; it is meant to be renamed to **`coven`** (Settings → General → Repository name). GitHub redirects the old URL.

## ✨ Features

- **Ritual Lab**: free-text intention or templates (protection, prosperity, healing…) → generated rite
- **Live astronomy**: current moon phase and nearest sabbat computed locally (`src/lib/astronomy.ts`)
- **Sacred tools** suggestions (resins, minerals, blades) per rite
- **Sigils + mantra audio** for each ritual
- **Grimoire**: save rituals to your book of shadows
- Dark parchment-and-gold design with Motion animations

## 🧠 How it works

```mermaid
flowchart LR
  I[Intention / template] --> G[Gemini<br/>src/services/geminiService.ts]
  A[astronomy.ts<br/>moon phase · sabbat] --> G
  G --> R[Rite: steps · tools · mantra · sigil]
  R --> B[(Grimoire<br/>localStorage)]
```

## 🚀 Run it

```bash
git clone https://github.com/jonnyrnr/https-ais-dev-7fjkxzj2ey3wzh2dm3a4gq-676378470827.us-east1.run.app.git coven && cd coven
npm install
npm run dev
```

### 🔑 AI features & your API key

The public site ships **without any API key** and every screen works without one: AI buttons fall back to built-in demo output that is labelled as such. To use real Gemini output, tap **🔑 Add AI key** (bottom-right), paste a free key from [aistudio.google.com/apikey](https://aistudio.google.com/app/apikey) and press **Save & test**: the key is checked against Google's model list, a current model the key can use is picked automatically (e.g. `gemini-3.5-flash-lite`), and calls go straight from your browser to `generativelanguage.googleapis.com`. The key is stored only in this browser's `localStorage`. If Google rejects a call, its error message is shown in the app.

> For a production deployment, move Gemini calls behind a small server proxy so no key ever reaches the browser.


## 🗺️ Roadmap

- [ ] Print / PDF export of a rite
- [ ] Shareable ritual cards
- [ ] Rename repo to `coven`

## 📄 License

MIT © Jonathan Wiese ([@jonnyrnr](https://github.com/jonnyrnr)). See [LICENSE](LICENSE).
