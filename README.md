# IELTS Crumbs

A calm, minimalist personal workspace for IELTS Academic preparation — styled after a warm paper notebook with both **Paper** (light) and **Warm Dark** themes. Available as a web app, an installable **PWA** (iOS & Android), and a native **Android APK** built with Capacitor.

## Mobile Preview

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/showcase/card-1-dashboard.png" alt="Dashboard — Daily study rhythm" width="100%" />
    </td>
    <td align="center" width="50%">
      <img src="docs/showcase/card-2-writing.png" alt="Writing Studio — Charts, prompts, and quiet focus" width="100%" />
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/showcase/card-3-reading.png" alt="Reading Split-View — Highlight text, read with clarity" width="100%" />
    </td>
    <td align="center" width="50%">
      <img src="docs/showcase/card-4-ai-chat.png" alt="Warm Dark AI Tutor — Ask grammar, even past midnight" width="100%" />
    </td>
  </tr>
</table>

## Features

- **Personalized Onboarding & Study Profile** — Calm 3-step first-launch setup capturing your name, IELTS track (Academic / General Training), current CEFR level (`A2–C2`), target Band (`5.5–9.0`), exam date (synced to Dashboard countdown), priority skills, and preferred AI explanation language (`Auto / English / Русский`). Editable anytime from the header.
- **Dashboard & Exam Countdown** — Live summary stats from local data (essays written, words learned, mock exams taken, rolling Overall Band average of the last 3 tests), editable Weekly Focus notes, interactive day-by-day countdown grid to your exam date, Mock Score history with automatic IELTS rounding, and one-click JSON backup & restore.
- **Writing Studio** — Task 1 (`20 min`, `150+` words) and Task 2 (`40 min`, `250+` words) practice with live word counter, countdown warning (`< 5 min`), draft history, copy-for-review prompt export, optional notebook backgrounds (**Blank / Ruled / Grid**), **24 built-in prompts** (18 Task 2 + 6 Task 1 with custom SVG line charts, bar charts, dual pie charts, coastal maps, and HTML tables), plus AI prompt generation and 4-criteria essay grading.
- **Reading Split-View** — Side-by-side passage & workspace with Edit/Read toggle, yellow `<mark>` text highlighter (with reset), 20 / 60 min timer presets, **4 academic passages** (T/F/NG, Multiple Choice A–D, Short Answer with explanations), and AI question generation.
- **Listening Studio** — Hybrid listening workspace featuring **4 realistic Parts 1–4 scripts** with built-in Web Speech API playback (`0.85×–1.15×`, pause/resume, live animated wave bars, clickable transcript lines), interactive fill-in-the-blank & MCQ checks with estimated **Listening Band**, local audio file player (`.mp3`/`.wav`/`.m4a` with `−5s`/`+5s` replay, scrubber, speed control, and 1–10 / 1–40 answer sheet), scratchpad notes, and AI-generated practice scripts.
- **Speaking Simulator** — **12 built-in cue cards** (Parts 1, 2, and 3) plus custom card creation, Part 2 two-phase timer (`1:00` prep with notes → `2:00` answer), in-app voice recorder with playback and `.webm` download, post-answer self-review notes, and AI Part 3 follow-up generation.
- **Vocabulary & Mistakes Bank** — Track words, collocations, grammar mistakes, definitions, examples, tags, and mastery status (`new`, `review`, `learned`). Includes fast search/filters, interactive **Flashcard Mode** (click or `Space` to reveal), and an AI word & collocation generator.
- **Mock Exam** — Timed 2- or 3-passage Reading test (12 or 18 questions) with optional Writing Task 2 essay, official IELTS Academic Reading band conversion, detailed answer review, and Overall Band calculation saved directly to your Dashboard history.
- **AI Tutor Chat** — Dedicated study chat for grammar, vocabulary, idioms, and band-boosting rewrites with styled Markdown responses (bold, italic, highlights, tables, code chips, and lists).

---

## Mobile App Download & Install

### Android (`.apk`)

1. Open the [Latest Release](https://github.com/Bre4dGC/IELTS-crumbs/releases/latest) and download **`ielts-crumbs-*-android.apk`**.
   - You can also grab the newest APK from any successful run in the [Actions](https://github.com/Bre4dGC/IELTS-crumbs/actions/workflows/android-apk.yml) tab (`ielts-crumbs-android-apk` artifact).
2. Open the `.apk` file on your Android phone and allow **Install unknown apps** if prompted.
3. Launch **IELTS Crumbs**. Native Android builds enable `CapacitorHttp`, so AI API requests run directly over native HTTP without browser CORS restrictions.

### iOS & Android (PWA)

1. Open **`https://bre4dgc.github.io/IELTS-crumbs/`** in **Safari** (iOS) or **Chrome** (Android).
2. Tap **Share → Add to Home Screen** (iOS) or **⋮ → Install app** (Android).
3. The app installs offline-ready with the IELTS Crumbs icon and Paper/Dark status bar matching your selected theme.

---

## AI Configuration & Privacy

- **No API keys are committed to this repository.**
- To use AI features (Writing evaluation, prompt generation, Vocabulary generator, Reading questions, Speaking Part 3 follow-ups, and AI Tutor Chat):
  1. Click the **sliders icon** (**AI settings & diagnostics**) in the top bar.
  2. Enter any OpenAI-compatible `/chat/completions` URL, API key, and model name.
  3. Click **Test connection** to inspect status code, latency, and diagnostics.
- **Local `.env.local` (optional):** Copy `.env.example` to `.env.local` and set `VITE_AI_API_KEY=...` to pre-fill a default key during local development.
- **Local Vite Dev Proxy:** In `npm run dev`, direct requests to `freeai.com` may be blocked by browser CORS. Open **AI settings** and click **Use local Vite proxy** to route through `/api/freeai`.
- **GitHub Actions builds (optional):** Add a repository secret named `VITE_AI_API_KEY` under **Settings → Secrets and variables → Actions** if you want CI builds (APK / GitHub Pages) to bundle a default key.
- **Privacy & Backups:** All essays, vocabulary, notes, mock scores, chat history, and preferences stay locally in `localStorage`. You can export/import JSON backups from the **Dashboard**. Your `ielts_ai_config` (API key) is intentionally excluded from JSON backups.

---

## Local Development

```bash
npm install
npm run dev
```

Useful scripts:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server (with `/api/freeai` CORS proxy) |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Type-check and build production web/PWA bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run cap:sync` | Build `dist/` and sync web assets into `android/` |
| `npm run android:open` | Open the native project in Android Studio |

### Building the Android APK Locally

Requires **Node.js 20+**, **Java 21**, and **Android SDK** (or Android Studio):

```bash
npm run cap:sync
cd android
./gradlew assembleDebug
```

The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| UI & Routing | React 19, TypeScript (strict), Tailwind CSS v4, React Router v7 (`HashRouter`), `lucide-react` |
| Typography | Newsreader (editorial headings) & Inter (UI / `tabular-nums`) |
| Build & PWA | Vite 6, `vite-plugin-pwa` (Workbox offline precaching + web manifest) |
| Mobile Native | Capacitor 7 (Android, `CapacitorHttp`, microphone permissions) |
| CI / CD | GitHub Actions (automated Android APK releases & GitHub Pages PWA deploy) |
