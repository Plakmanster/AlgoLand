# AlgoLand — Project Context

**Project:** Learn Algorithms Junior / AlgoLand — Το Κάστρο των Αλγορίθμων  
**Audience:** Primary-school children  
**Stack:** React, TypeScript, Vite, dnd-kit, Lucide React, Web Audio API  
**Repository:** https://github.com/Plakmanster/AlgoLand  
**Deployment:** Existing Vercel project connected to GitHub (`master` was the production branch at v8.2.0).  
**Updated:** 2026-12-05

## 1. Vision and educational approach

AlgoLand is a Greek-language, colorful, story-driven environment for learning algorithms and computational thinking. The student explores the Castle of Knowledge (Κάστρο της Γνώσης) with AlgoBot and a chosen avatar. The experience should feel like an interactive learning adventure, not a worksheet website. Support effort, curiosity, sequencing, clear instructions and debugging through meaningful feedback.

## 2. Baseline and release status

- Historical recovery point: v8.2.0 (`fd3daf9`), previously deployed to Vercel.
- Previous stable baseline: v8.6.0 (27/11/2026). Includes mobile orientation improvements, Puzzle Luna and redesigned courtyard gates.
- Current version: **v8.8.0**. Feedback Update; v8.7.0 remains the previous stable audio and branding baseline. Verify the Git tag and remote before marking the release published.
- v13 cleanup completed on the user's Windows machine on 05/12/2026: 19 unused files removed, Framer Motion uninstalled, production build passed. A verified backup was retained outside the project.
- v14: favicon, HTML metadata and documentation. Keep both package manifests at version 8.8.0 without restoring removed dependencies.

## 3. Current student flow and state

Welcome → Avatar Selection → Magical Courtyard → freely accessible Theory / Activity / Quiz / Results.

- `src/App.tsx` holds screen, student name, avatar, score, completion date and the celebration flag in React state.
- Selecting a new avatar resets score and completion state. The Results screen supports entry before or after a completed quiz.
- Student progress is transient; there is no persistent learner profile or progress database in this implementation. Audio preferences are persisted locally.
- Preserve approved artwork and layouts. Mobile orientation prompts are portrait for Welcome/Avatar, landscape after avatar confirmation. The shared `RotateDeviceNotice` is rendered as a portal.

## 4. Avatars and educational rooms

Avatar IDs: `explorer-max`, `tech-nova`, `puzzle-luna`, `wizard-of-logic`. Assets under `public/assets/avatars/`: `ExplorerMax.png`, `TechNova.png`, `PuzzleLuna.png`, `WizardOfLogic.png`. AlgoBot: `public/assets/AlgoBot.png`.

| Screen | Current implementation |
| --- | --- |
| Welcome / Avatar | Name entry, selectable React/CSS avatar cards |
| Home | Magical courtyard with four interactive gates |
| Theory | Magical library, five chapters and companion dialogue |
| Activity | Three sequencing missions with drag & drop, hints and feedback |
| Quiz | Ten questions, multiple choice and ordering, no correctness sound cues |
| Results | Bronze/silver/gold trophy, supportive feedback, personalized PDF certificate after quiz completion |

Keep both AlgoBot and the selected avatar in the educational rooms; do not hard-code a replacement avatar. Keep dialogue concise and age-appropriate. The certificate is generated client-side by `src/Components/achievementCertificate.ts`.

The active courtyard gate artwork and masks are in `src/assets/`; room backgrounds and other shared artwork are in `public/assets/`. The redundant public gate images were removed in v13.

## 5. Audio architecture — approved behavior

- `src/audio/gameAudio.ts`: single Web Audio engine, decoded buffers, looping tracks, crossfade, music/effects gains, saved preferences under `algoland.audio.v1`.
- `src/audio/AudioControls.tsx`: global native dialog, independent volume controls, mute, effect test and attribution links. Keep approved responsive placement, especially bottom-left inside Welcome artwork on portrait mobile.
- `12-enchanted-adventure.mp3`: Through The Woods, continuous from Welcome through all rooms, including direct entry to Results.
- `16-victory.mp3`: The Victory Of Heroes, activated only when `QuizScreen.onFinish` sets `celebrating` to true. Leaving Results or entering directly from Home clears the flag. Do not map all Results visits to the victory track.
- Hover on courtyard gates uses `14-portal-hover.mp3`; gate selection and other effects remain in the active sound map. No correctness cues during assessment.
- Best-effort autoplay on load, with trusted pointer/key interaction fallback. Browsers may block audible autoplay; this is expected, not a defect in the MP3.
- Music credits in the audio dialog, README and the two `public/assets/audio/*-credits.txt` files: Shane Ivers / Silverman Sound Studios, CC BY 4.0, track-specific source links. Keep attribution when distributing the tracks.

## 6. Branding and project hygiene

The favicon is a simplified purple shield and golden crown inspired by the existing achievements hall crest. HTML uses `lang="el"` and the title `AlgoLand – Το Κάστρο των Αλγορίθμων`. The npm package identifier stays `learn-algorithms-junior` for compatibility; the version is `8.8.0`.

Keep `package.json` and `package-lock.json` synchronized. Do not reintroduce Framer Motion, the removed old soundtrack files, unused template assets or retired components. Do not commit `node_modules`, `dist`, local backups, ZIP distributions or secrets.

## 7. Working agreements and release checklist

1. Work incrementally; preserve user-approved screens and functionality.
2. Use complete copy-ready files or ZIP patches with explicit PowerShell instructions.
3. Test `npm.cmd run build` and the local dev server on desktop and a real mobile device. Check all gates, learning rooms, orientation prompts, audio settings, victory trigger and certificate download.
4. Review `git status` and diff before any commit; confirm branch and user approval before push or tag. Do not push experiments to production.
5. After release approval, create the version tag, verify the Vercel deployment if publishing, and create the NAS backup. Do not claim completion until confirmed.

## 8. Future work (not implemented or approved for this release)

Persistent learning progress, further accessibility and pedagogical evaluation, expanded learning activities. No new features are required for v8.7.0; prioritize stability and final testing.

## Feedback Update (v8.8.0)

- `FeedbackDialog.tsx`, `FeedbackDialog.css`, `feedbackTransport.ts` and `ResultsScreen.tsx` implement adult pilot feedback from the achievements room.
- Rating 1–5 is required; name/pseudonym and both comment fields are optional. No automatic student profile or score transmission. Formspree receives the submitted fields.
- User verified delivery with and without a name on desktop and Android; mobile testing via Tailscale.
- Before child use, review privacy and data handling. Next priorities: accessibility and multilingual support.
