# ♚ Chess For All (`ChessForAll`)

**100% Free • Zero Paywalls • Built for Students & Club Players**  
Live Site: `https://github.io`

---

## 🎯 Mission, Vision & Product Direction
**Chess For All** is a completely free, zero-paywall chess learning, training, creation, and competition platform built for students, school chess clubs, and players everywhere. Every tool—from interactive opening/endgame trainers and custom puzzle creation to real-time cross-school multiplayer—is 100% free with zero subscriptions, zero ads, and zero locked tiers.

### Core Pillars
1. **Learn & Train**:
   * **Blunder Dojo (`Blunder-Dojo.html`)**: Automatically captures blunders/turning points from real bot and online games and turns them into interactive drills with X-Ray Threat Vision.
   * **Training Center (`Train.html`)**: Guided opening lines, endgame drills, and 30-second Coordinate Vision sprints.
   * **Tactics & Daily Modes (`Puzzle.html`, `Puzzle-Rush.html`, `Daily-Puzzle.html`)**: Rated tactical puzzles, 3-Min / 5-Min / Survival Puzzle Rush, and streak-tracked Daily Puzzles.
   * **Openings, Analysis & History (`Openings.html`, `Analysis.html`, `History-of-Chess.html`)**: Opening explorer, self-analysis board, and interactive chess history.
2. **Create & Share**:
   * **Club Puzzle Studio (`Puzzle-Maker.html`)**: Compose custom positions (via piece palette or FEN), record up to Mate-in-6 (11 half-moves) solutions, publish to the shared club feed, upvote/downvote, and share direct `?id=` puzzle links.
3. **Compete & Connect**:
   * **Live Online Arena (`Play-Online.html`)**: Real-time matchmaking queue, custom room codes (`?room=CLUB-XXXX`), live WebSocket lobby presence, and anti-cheat fair-play telemetry.
   * **Bots & Variants (`Play-Bot.html`, `Variants.html`)**: AI opponents across rating tiers plus Chess960, King of the Hill, Three-Check, and Atomic Chess.
   * **Watch, Leaderboard & Social (`Watch.html`, `Leaderboard.html`, `Friends.html`, `Account.html`)**: Immortal Game Theater ("Play From Here"), multi-category Elo leaderboards, friend requests, 1-on-1 DMs with emoji reactions & 1-click challenges, multi-friend group chats, and customizable board/piece/sound studios.

---

## 🎨 Visual Style & Strict Coding Rules (For AI Assistants)
When creating or modifying any file in this repository, **always** obey these rules:
1. **Dark Theme Color System**:
   * Background: `#16161b`
   * Card / Panel Surface: `#1e1e24`
   * Elevated Inputs / Rows / Hover: `#2b2b36` (or `#25252e`)
   * Borders: `#3c4043`
   * Primary Accent: `#7fffd4` (mint/aquamarine)
   * Secondary Highlights: `#ffd54f` (gold), `#ff7f7f` / `#ff5252` (alerts/losses), `#81b64c` (positive/daily)
   * Primary Text: `#ffffff` | Secondary Text: `#dcdcdc` | Muted Text: `#aaaaaa` / `#888888`
2. **Never Link `Style.css`**: Do **not** include `<link href="Style.css" rel="stylesheet">` in any file. Every page uses self-contained dark-mode `<style>` rules alongside `sidebar.js` and `auth.js`.
3. **Zero External CDNs**: Never import scripts, fonts, or CSS from external CDNs (`cdnjs`, `unpkg`, `jsdelivr`, Google Fonts, etc.). School firewalls block third-party CDNs—keep all JS/CSS 100% self-contained vanilla code.
4. **Required Global Scripts**: Every HTML page must load `<script src="auth.js"></script>` and `<script src="sidebar.js"></script>` inside `<body>` before page-specific scripts.
5. **Exact Case-Sensitive Filenames**: GitHub Pages is case-sensitive. Always preserve exact capitalization (e.g., `Legal.html`, `Account.html`, `Play-Online.html`, `Play-Bot.html`, `Puzzle-Maker.html`, `Blunder-Dojo.html`, `Puzzle-Rush.html`, `Daily-Puzzle.html`, `History-of-Chess.html`).
6. **Unicode Chess Piece Rendering**: Always set `font-variant-emoji: text;` and use `"Segoe UI Symbol", "Noto Sans Symbols", "DejaVu Sans", "Apple Symbols", sans-serif` on board squares so `♔♕♖♗♘♙♚♛♜♝♞♟` never render as colored OS emojis.

---

## 🗄️ Supabase Backend & Egress Guardrails
The site runs on static GitHub Pages backed by **Supabase** (PostgreSQL REST API + Realtime WebSockets). To stay well within Supabase Free Tier limits (**500 MB DB**, **5 GB/month egress**, **200 concurrent WebSocket connections**):

### Database Tables
* `club_users` (`username text primary key`, `data jsonb`, `updated_at timestamptz`): Stores each account's ratings (`elo`, `onlineElo`, `botElo`), streaks, peak ratings, capped recent `botGames` (max 25), `blunderVault` (max 30), `friends`, `dms` (max 60 per thread), `chatGroups`, `privacy`, and `agreedTermsAt`.
* `club_puzzles` (`id text primary key`, `data jsonb`, `created_at timestamptz`): Stores community-created puzzles (`title`, `fen`, `side`, `solution`, `difficulty`, `hint`, `upvotes`, `downvotes`, `solves`, `solvedBy`).
* `live_rooms` (`code text primary key`, `data jsonb`, `updated_at timestamptz`): Stores active/waiting multiplayer match rooms and `GLOBAL_MATCH_QUEUE`.
* `fair_play_reports` (`id bigint generated always as identity`, `username text`, `opponent text`, `reason text`, `accuracy int`, `tab_switches int`, `pgn text`, `created_at timestamptz`): Logs automated fair-play flags from `Play-Online.html`.

### Mandatory Egress Rules
* **Scoped User Upserts (`auth.js`)**: `ClubDB.upsertUsers()` must **never** re-upload the entire user database—only upsert the logged-in user (and directly modified friend accounts within the last 12s).
* **True HTTP `DELETE`**: Account deletion (`Account.html` / `auth.js`) and puzzle deletion (`Puzzle-Maker.html`) must issue `DELETE /rest/v1/<table>?<pk>=eq.<id>` rather than leaving orphaned rows.
* **WebSocket Realtime Over Polling**: `Play-Online.html` (moves & `club_live_lobby` presence) and `Friends.html` (`club_social_pulse` DM/request pings) use native Supabase Realtime WebSockets (`0 KB` database egress per move/ping).
* **Single-Row Puzzle Sync (`Puzzle-Maker.html`)**: Voting, solving, publishing, and editing send only `[puzzleObj]` (1 row) and cache `GET` responses for 30 seconds.

---

## 🔌 Global JavaScript APIs (`auth.js` & `sidebar.js`)
* **`window.ChessAuth`** (`auth.js`):
  * `getUser()` / `getCurrentAccount()` — Returns active logged-in user object (`null` if guest).
  * `getUsers()` / `saveUsers(db)` — Reads/writes `chessSiteUsersDB` in `localStorage` and triggers scoped Supabase sync.
  * `syncFromCloud()` — Pulls latest user records from Supabase (`club_users`).
  * `saveWidgetStatsToUser()` — Persists Elo, streaks, Rush bests, and achievements to the active user.
  * `deleteAccount(usernameKey)` — Deletes account from Supabase `club_users` and clears local session.
  * `hashPassword(pw)` — SHA-256 password hashing via Web Crypto API.
* **`window.ClubDB`** (`auth.js`):
  * `ready`, `url`, `key`, `getAllUsers()`, `upsertUsers(db)`, `deleteUser(key)`, `getAllPuzzles()`, `upsertPuzzles(list)`, `getRoom(code)`, `saveRoom(code, data)`.
* **`window.recordClubBlunder(tpObj)`** (`auth.js`): Saves a game turning point into the player's Blunder Dojo vault.
* **`window.calculateEloDelta(myElo, oppElo, score, kFactor)`** (`auth.js`): Standard Elo rating calculator.
* **`window.ClubFX`** (`sidebar.js`): Global board move animations (`classic`, `slide`, `arc`, `battle`, `none`) and Web Audio synthesized sound packs (`wood`, `marble`, `pop`, `cyber`, `sword`, `muted`).

---

## 🔒 Privacy, Safety & Legal Compliance
* **No Real Names or Emails**: Registration (`auth.js`) explicitly instructs students to use a nickname/username rather than their real full name.
* **Clickwrap Terms & Privacy Gate (`Legal.html` + `auth.js`)**: All new and existing accounts must accept `Legal.html` (Terms of Use, Fair Play Policy, and Privacy Policy) before accessing club features.
* **User Controls (`Account.html`)**: Players can reveal/change credentials, customize board/piece/sound themes, set profile visibility (`public`, `friends`, `private`), toggle friend requests/DMs, and permanently self-delete their account + cloud data anytime.

---

## 📁 Repository Map
* `index.html` — Club Command Center homepage, live stats, and Open Graph metadata
* `auth.js` — Authentication, Supabase REST client, Elo/Blunder helpers, and Legal gate
* `sidebar.js` — Responsive sidebar drawer, mobile navigation, board themes, sound/move FX, and PWA manifest injector
* `Play-Online.html` — Live multiplayer arena, room codes, and WebSocket lobby
* `Play-Bot.html` — AI bot opponents across rating levels
* `Puzzle-Maker.html` — Club Puzzle Studio (create, solve, vote, share)
* `Blunder-Dojo.html` — Automated game-mistake trainer with X-Ray Threat Vision
* `Train.html` — Opening lines, endgame drills, and Coordinate Vision trainer
* `Puzzle.html` / `Puzzle-Rush.html` / `Daily-Puzzle.html` — Tactical puzzle modes
* `Variants.html` — Chess960, King of the Hill, Three-Check, and Atomic Chess
* `Watch.html` — Immortal Game Theater & "Play From Here"
* `Openings.html` / `Analysis.html` / `History-of-Chess.html` — Study & reference pages
* `Leaderboard.html` — Multi-category club rankings with privacy filtering
* `Friends.html` — Friend requests, DMs, group chats, and 1-click challenges
* `Account.html` — Profile stats, avatars, Appearance & Battle Studio, privacy, and self-deletion
* `Legal.html` — Terms of Use, Fair Play Policy, and Privacy Policy
* `manifest.json` & `favicon.svg` — PWA install manifest and site emblem

---

## 📬 Contact & Support
Bug reports, feedback, or club inquiries: **`psmith@sageridge.org`**
