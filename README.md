# Chess For All — Complete Architecture, Launch Plan & AI Context Guide

## 1. Mission, Launch Plan & Target Audience
- **Platform**: **Chess For All** (`Code-lab123/ChessForAll`) — a zero-dependency, school-safe chess platform hosted on GitHub Pages.
- **Immediate Rollout Plan (Week 1 Launch)**:
  - **2 (potentially 3) schools launching in the first week** of release (anchored by Sage Ridge School in Reno, NV, plus 1–2 partner school chess clubs).
  - **Primary Hardware**: School Chromebooks, laptops, and iPads running behind strict school network filters (designed to work 100% without Twitch, YouTube, or blocked third-party video embeds).
- **Core Engineering Philosophy**:
  - **100% Vanilla Stack**: Pure HTML5, CSS3, and vanilla JavaScript (ES5/ES6). Zero React, Vite, npm, or build steps—every `.html` file runs natively in the browser and can be edited directly via GitHub.
  - **Self-Contained Pages + Global Shell**: Inline `<style>` and `<script>` blocks per page, unified by `auth.js` and `sidebar.js`.
  - **Brand Vibe**: Homey, welcoming school-club community paired with a crisp, technical dark-mode interface.

---

## 2. Visual Design System & Layout Standards
- **Color Palette**:
  - **Page Canvas**: Solid `#16161b` (deep charcoal-slate; never use radial gradients or the legacy white `Style.css`).
  - **Primary Cards**: `#1e1e24` with `1px solid #3c4043` borders and `12px–14px` rounded corners.
  - **Secondary Panels / Buttons**: `#2b2b36` (cool blue-slate).
  - **Primary Electric Mint Accent**: `#7fffd4` (primary CTAs, active filter tabs, Elo numbers, brand highlights).
  - **Secondary Warm Gold Accent**: `#ffd54f` (daily streaks, puzzle ratings, achievement badges).
  - **Alert / Blunder Coral**: `#ff7f7f` (strikes, blunders, reset actions).
- **Page Shell & Spacing**:
  - Every page loads `<script src="auth.js"></script>` and `<script src="sidebar.js"></script>`.
  - Standard `<body>` rule: `margin: 0; padding: 88px 24px 36px 88px; background: #16161b; color: #ffffff; font-family: system-ui, -apple-system, sans-serif; min-height: 100vh; box-sizing: border-box;`
  - Top `88px` clears the floating top-right `auth.js` account/streak bar; left `88px` clears the fixed `sidebar.js` navigation rail.
- **Full-Screen Board Standard**:
  - Main game/training widgets use `max-width: 1220px`, `min-height: calc(100vh - 124px)`, 2-column CSS Grid (`540px–560px` board column left, controls/moves column right).
  - Board dimensions: `512px × 512px` (`64px` squares, `42px` pieces) or `534px × 534px` (`64px` squares + `22px` coordinate gutters).
  - All boards read CSS variables `--board-light` and `--board-dark` injected by `sidebar.js` so student board themes sync across every page.
- **Brand Identity & Logo**:
  - Custom Staunton SVG King badge (`favicon.svg` in repo root + inline SVG header on `index.html`) in `#1e1e24` rounded square with `#7fffd4` border/body, `#ffffff` collar/base, and `#ffd54f` cross/orb.

---

## 3. Core Shared Scripts, Data Engines & Egress Protection
1. **`auth.js` (Global Account, Stats & Egress-Audited Cloud Sync)**:
   - Audited for multi-school scale (1,000+ students across 60+ HTML pages) to stay well within Supabase's free 5 GB/month egress tier:
     - **Single-Row Sync**: Fetches only the logged-in student's row (`?username=eq.<currentUser>`) rather than downloading the entire user table on every page navigation; lightweight leaderboard columns (`username, elo, puzzleElo, rushBest3`) are queried only on demand.
     - **Payload Caps**: Trims `gameHistory[]` and `clubBlunders[]` before syncing so per-user JSON blobs stay compact (~15 KB max).
     - **Sync Cooldown / Dirty-Flag**: Prevents redundant database reads on rapid page clicks.
   - Manages `localStorage` (`chessSiteCurrentUser`, `chessSiteUsers`) and exposes `window.ChessAuth`.
2. **`sidebar.js` (Global Navigation, Board Themes & UI Polish)**:
   - Renders the fixed left navigation rail across all ~60 HTML pages.
   - Applies global board theme CSS variables (`--board-light`, `--board-dark`) and piece styles.
   - Auto-injects `favicon.svg` and subtle dark-mode scrollbars/hover states site-wide.
3. **`puzzles.json` (996+ Lichess Tactical Puzzles)**:
   - Powers `Puzzle.html` (rated Tactics Trainer) and `Puzzle-Rush.html` (3-Min, 5-Min, and Survival modes) with full castling and promotion support.
4. **`immortal-games.js` (161,000-Line / 5.89 MB Master Archive)**:
   - Loaded on `index.html` and `Watch.html` featuring games from Bobby Fischer, Alexander Alekhine, Magnus Carlsen, Garry Kasparov, and classic world champions.

---

## 4. Complete Page Inventory & Recent Upgrades
- **`index.html` (Home Dashboard & Immortal Game Theater)**: Custom Staunton SVG King title header, player command card (Elo, Puzzle Elo, Rush Best, Streak), quick-launch buttons, and auto-playing Grandmaster theater with "Play From Here" mode.
- **`Watch.html` (3-Mode Live Broadcast & Theater Hub)**:
  - **Lichess TV Directory**: Streams live top-rated games via Lichess's free public CORS API (`https://lichess.org` & `/api/tv/feed`) with zero Supabase egress and full school-firewall compatibility.
  - **Live School Club Broadcasting**: Uses ephemeral Supabase Realtime `broadcast` packets (`club-tv` channel sending ~90-byte `{ room, fen, white, black, lastMove }` payloads) so classmates across both/all three schools can spectate live matches with near-zero database egress.
  - **Immortal Showdowns**: Classic PGN grandmaster game viewer.
- **`Play-Online.html` (Live Inter-School Multiplayer)**: Real-time matchmaking across all participating schools via Supabase Realtime + live broadcast integration into `Watch.html`.
- **`Play-Bot.html` (Adaptive AI & Post-Game Grader)**: 5 difficulty tiers (`200` to `3200`), trash-talk reactions, move-by-move accuracy grader (`Brilliant !!` to `Blunder ??`), turn-verified blunder export (`window.recordClubBlunder`) to `Blunder-Dojo.html`, and expanded zero-"Unorthodox" ECO opening detector.
- **`Blunder-Dojo.html` (Personal Mistake Trainer)**: Imports verified player blunders from `Play-Bot.html` and `Play-Online.html`, lets students replay the exact position to find the best move, offers X-Ray vision hints, and syncs mastered blunders to Supabase.
- **`Puzzle.html` & `Puzzle-Rush.html`**: Full-screen `534×534` rated Tactics Trainer and 3-strike Puzzle Rush (3-Min, 5-Min, Survival).
- **`Train.html` & `Openings.html` (+ 41 Opening Pages)**: Interactive opening drill trainer and searchable opening library with theme-synced checkered emblems.
- **`Analysis.html`**: `512×512` free-play analysis board, live evaluation bar, PGN/FEN import & export, and full game review.
- **`History-of-Chess.html`**: Interactive filterable timeline from 6th-century Chaturanga to modern digital chess.

---

## 5. Multi-School Launch Roadmap (Next Phases)
1. **Phase 1 — Week 1 Multi-School Launch (2–3 Schools)**:
   - Roll out to Sage Ridge and 1–2 partner schools; monitor Supabase Realtime room cleanup (auto-expiring stale rooms older than 2 hours) and verify `auth.js` egress stays minimal under peak club-meeting traffic.
   - Add a **School Tag / Affiliation selector** (`Sage Ridge`, `School 2`, `School 3`) on signup/profile so every student is linked to their school.
2. **Phase 2 — Inter-School Leaderboards & Club vs. Club Battles**:
   - Aggregate Elo, Puzzle Rush high scores, and win rates by school for live **School vs. School Standings** and weekly inter-school arena tournaments.
3. **Phase 3 — Coach / Teacher Admin Dashboard**:
   - Password-protected coach view to reset forgotten student passwords, assign weekly custom homework puzzles (`customPuzzles`), and export club tournament standings.
4. **Phase 4 — Custom `.com` Domain, PWA & Mobile Polish**:
   - Connect custom `.com` domain via GitHub Pages DNS + add `manifest.json` using `favicon.svg` so students can install **Chess For All** as an app on iPads, phones, and Chromebooks.
   - Add `@media (max-width: 900px)` responsive stacking across 2-column widgets so boards scale cleanly (`min(92vw, 420px)`) on smaller screens.

---

## 6. Rules for Any AI Assistant Helping With This Repo
- **Provide complete, ready-to-paste code blocks by default**; only switch to small ~15-line snippets if a previous message in the chat was collapsed into a summary.
- **Never re-introduce `Style.css`** or light-mode backgrounds; always preserve `#16161b` / `#1e1e24` / `#7fffd4` styling.
- **Protect Supabase egress**: Never add un-filtered `select=*` queries on user tables, cap growing arrays (`gameHistory`, `clubBlunders`), and prefer Supabase Realtime `broadcast` over database polling for live spectators.
- **Always validate turn order (`fen.split(' ')[1]`)** before recording blunders or tactical solutions so opponent replies are never saved as player moves.
- **Keep everything zero-build vanilla JS/HTML/CSS** so files can be edited directly in GitHub and deployed immediately via GitHub Pages.
