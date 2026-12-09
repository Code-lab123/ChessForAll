# ChessForAll
# Chess For All — Complete Project Architecture, Roadmap & Supabase Guide

## 1. Mission & Audience
- **Platform**: **Chess For All** — a free, fast, zero-dependency chess club web platform hosted on GitHub Pages.
- **Users**: Middle and high school chess club students across two schools (Sage Ridge School and partner school), primarily using school Chromebooks, laptops, and tablets.
- **Core Philosophy**:
  - **100% Vanilla Stack**: Pure HTML5, CSS3, and vanilla JavaScript (ES5/ES6 compatible). No React, Vite, npm, or build steps—every `.html` file runs directly in the browser.
  - **Self-Contained Modules**: Inline `<style>` and `<script>` blocks per page, sharing global state and UI shells via `auth.js` and `sidebar.js`.
  - **Brand Vibe**: Homey, welcoming school-club community paired with a crisp, technical dark-mode interface.

---

## 2. Visual Design System & Layout Rules
- **Color Palette**:
  - **Page Canvas**: Solid `#16161b` (deep charcoal-slate — never use radial gradients or the legacy white `Style.css`).
  - **Primary Cards**: `#1e1e24` with `1px solid #3c4043` borders and `12px–14px` rounded corners.
  - **Secondary Panels / Buttons**: `#2b2b36` (cool blue-slate).
  - **Primary Electric Mint Accent**: `#7fffd4` (primary CTA buttons, active filter tabs, Elo numbers, brand highlights).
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

## 3. Core Shared Scripts & Data Files
1. **`auth.js` (Global Account, Stats & Cloud Sync Engine)**:
   - Manages `localStorage` keys (`chessSiteCurrentUser`, `chessSiteUsers`) and exposes `window.ChessAuth` (`getUsers()`, `saveUsers(db)`).
   - Tracks per-user: `password`, `elo`, `puzzleElo`, `rushBest3`, `rushBest5`, `rushBestSurvival`, `streak`, `lastActiveDate`, `gamesPlayed`, `wins`, `losses`, `draws`, `gameHistory[]`, `clubBlunders[]`, `customPuzzles[]`, and `lastUpdated` timestamp.
   - Injects floating top-right user profile pill and daily streak counter on all pages.
   - Syncs user objects bidirectionally with Supabase (`users` / `profiles` table) using `lastUpdated` conflict resolution.
2. **`sidebar.js` (Global Navigation, Board Themes & UI Polish)**:
   - Renders the fixed left navigation rail across all ~60 HTML pages.
   - Stores and applies global board theme CSS variables (`--board-light`, `--board-dark`) and piece styles.
   - Auto-injects `favicon.svg` across every page.
3. **`puzzles.json` (996+ Lichess Tactical Puzzles)**:
   - Used by `Puzzle.html` (rated Tactics Trainer) and `Puzzle-Rush.html` (3-Min, 5-Min, and Survival modes).
   - Schema: `{ fen, moves: ["e2e4", ...], rating, themes }`.
4. **`immortal-games.js` (161,000-Line / 5.89 MB Master Archive)**:
   - Loaded on `index.html` for the **Immortal Game Theater** (features Bobby Fischer, Alexander Alekhine, Magnus Carlsen, Garry Kasparov, and classic world champions).

---

## 4. Key Pages & Features Built
- **`index.html` (Home Dashboard & Immortal Game Theater)**: Custom SVG King logo header, player command card (live Elo, Puzzle Elo, Rush Best, Streak), quick-launch buttons, and auto-playing Grandmaster theater with "Play From Here" mode.
- **`Play-Online.html` (Live Multiplayer)**: Real-time peer/room matchmaking across both schools using Supabase Realtime channels.
- **`Play-Bot.html` (Adaptive AI & Post-Game Grader)**: 5 difficulty tiers (`200` Beginner to `3200` Unbeatable), trash-talk reactions, move-by-move accuracy grader (`Brilliant !!`, `Great !`, `Best ★`, `Book`, `Inaccuracy ?!`, `Mistake ?`, `Blunder ??`), and automatic blunder export (`window.recordClubBlunder`) to `Blunder-Dojo.html`.
- **`Blunder-Dojo.html` (Personal Mistake Trainer)**: Imports real blunders from `Play-Bot.html` and `Play-Online.html`, lets students replay the exact position to find the winning move, offers X-Ray vision hints, and syncs mastered blunders to Supabase.
- **`Puzzle.html` & `Puzzle-Rush.html`**: Rated tactics trainer + 3-strike timed/survival puzzle rush with castling support and Supabase high-score sync.
- **`Train.html` (Training Center)**: Interactive opening drill trainer + endgame/tactical drills.
- **`Openings.html` + 41 Dedicated Opening Pages**: Searchable opening library with live checkered board emblems synced to user theme.
- **`Analysis.html`**: Free-play analysis board, evaluation bar, PGN/FEN import & export, and full game review.
- **`Watch.html`**: Master game PGN theater (planned upgrade: 3-tab switcher for `Immortal Showdowns`, `Lichess Top TV` live NDJSON stream, and `Live School Club Games`).
- **`History-of-Chess.html`**: Interactive filterable timeline from 6th-century Chaturanga to modern digital chess.

---

## 5. Supabase Setup & Pre-Launch Checklist (Two-School Rollout)
To ensure smooth multi-school multiplayer, leaderboards, and cross-device account sync when students log in on Chromebooks:

1. **Database Tables & Columns**:
   - **`club_users` (or `profiles`)**: `username` (text, primary key), `data` (jsonb — stores full user stats, `gameHistory`, `clubBlunders`, `puzzleElo`, `rushBest`), `updated_at` (bigint / timestamptz).
   - **`live_rooms` (for `Play-Online.html` & `Watch.html` Live Club TV)**: `room_code` (text, primary key), `white_user` (text), `black_user` (text), `fen` (text), `pgn` (text), `status` (text: `'waiting' | 'active' | 'finished'`), `updated_at` (timestamptz).
   - **`tournaments` / `announcements` (Planned)**: For inter-school club ladders and weekly tournament pairings.
2. **Row Level Security (RLS) & Realtime**:
   - Enable **Supabase Realtime** (`Replication` -> toggle ON) for `live_rooms` and `club_users` so live moves and leaderboard updates push instantaneously without page reloads.
   - Verify RLS policies allow `anon` key `SELECT`, `INSERT`, and `UPDATE` on `club_users` and `live_rooms` (or scope updates by `username` match) so student Chromebooks never hit `401/403` permission errors.
3. **Cleanup & Maintenance**:
   - Add a client-side cleanup rule in `Play-Online.html` that ignores or deletes `live_rooms` older than `2 hours` so abandoned test games don't clutter the live lobby or Live Club TV tab.

---

## 6. Planned Features & Future Roadmap
1. **3-Tab `Watch.html` Broadcast Hub**:
   - Tab 1: **Immortal Showdowns** (existing PGN viewer).
   - Tab 2: **Lichess Top TV** (connects to free CORS-enabled `https://lichess.org` NDJSON stream with live clocks—works even when school firewalls block Twitch/YouTube).
   - Tab 3: **Live Club Games** (spectate active matches happening between students at both schools via `live_rooms`).
2. **Inter-School Leaderboard & Club Battle Mode**:
   - Aggregate Elo, Puzzle Rush high scores, and win rates by school tag (`Sage Ridge` vs. `Partner School`) for friendly school-vs-school competitions.
3. **Teacher / Club Coach Admin Panel**:
   - Password-protected view to reset forgotten student passwords, assign weekly homework puzzles (`customPuzzles`), and export tournament results.
4. **Custom `.com` Domain & Progressive Web App (PWA)**:
   - Connect custom domain via GitHub Pages DNS + add `manifest.json` using the SVG King icon so students can install **Chess For All** as a standalone app on iPads, phones, and Chromebooks.
5. **Mobile / Tablet Responsive Polish**:
   - Add `@media (max-width: 900px)` rules across the 2-column widgets so boards shrink smoothly from `512px` to `min(92vw, 420px)` on phones and portrait iPads.

---

## 7. Rules for Any AI Assistant Helping With This Repo
- **Never output raw HTML/CSS files over ~15 lines in a single response if an output summarizer is active**—break edits into small, targeted replacements or clean snippets.
- **Never re-introduce `Style.css`** or light-mode backgrounds; always preserve `#16161b` / `#1e1e24` / `#7fffd4` styling.
- **Always validate turn order (`fen.split(' ')[1]`)** before recording blunders or tactical solutions so opponent replies are never saved as player moves.
- **Keep everything zero-build vanilla JS/HTML/CSS** so files can be edited directly in GitHub and deployed immediately via GitHub Pages.
