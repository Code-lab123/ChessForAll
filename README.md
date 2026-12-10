# ♚ Chess For All (`ChessForAll`)

**100% Free • Zero Paywalls • Built for Students & Club Players**  
Live Site: `https://github.io`

---

## 🎯 Mission, Vision & Creator Goals
**Chess For All** is a completely free, zero-paywall chess learning, training, creation, and competition platform built for students, school chess clubs, and players everywhere.

### Creator Wants & Core Principles (Non-Negotiable)
1. **100% Free Forever**: Every single feature—from interactive trainers and custom puzzle creation to real-time cross-school multiplayer—must remain 100% free with zero paywalls, zero subscriptions, zero ads, and zero locked tiers.
2. **Learn & Train First, Compete Together**: The site is designed first and foremost to be an amazing place for learning and training chess (via **Blunder Dojo**, **Puzzle Maker**, guided openings/endgames, Coordinate Vision, and game theater) while also offering full competitive play (ranked online matches, bots, variants, and leaderboards).
3. **Instant, Frictionless Speed**: Pages, chats, friend requests, and games must feel fast and automatic—never forcing users to manually click "Sync" buttons to see updates.
4. **Ultra-Low Supabase Egress**: All database reads, writes, and realtime features must stay aggressively optimized for Supabase's Free Tier so the site can scale to thousands of students without hitting bandwidth or storage caps.
5. **School-Network Compatible**: Zero external CDNs or third-party scripts that school firewalls block; every page must also degrade gracefully into local backup mode if a network blocks external APIs.
6. **Student Privacy & Safety**: Nickname-only accounts (no real full names or emails collected), clickwrap Terms & Privacy acceptance (`Legal.html`), profile visibility controls, and one-click permanent account deletion.

### Core Pillars & Features
* **Blunder Dojo (`Blunder-Dojo.html`)**: Automatically captures blunders/turning points from real bot and online games and turns them into interactive drills with X-Ray Threat Vision.
* **Club Puzzle Studio (`Puzzle-Maker.html`)**: Compose custom positions (via piece palette or FEN), record up to Mate-in-6 (11 half-moves) solutions, publish to the shared club feed, upvote/downvote, and share direct `?id=` puzzle links.
* **Training Center (`Train.html`) & Tactics (`Puzzle.html`, `Puzzle-Rush.html`, `Daily-Puzzle.html`)**: Guided opening lines, endgame drills, 30-second Coordinate Vision sprints, rated puzzles, Puzzle Rush, and streak-tracked Daily Puzzles.
* **Live Online Arena (`Play-Online.html`)**: Real-time matchmaking queue, custom room codes (`?room=CLUB-XXXX`), live WebSocket lobby presence, and anti-cheat fair-play telemetry.
* **Bots, Variants & Theater (`Play-Bot.html`, `Variants.html`, `Watch.html`)**: AI opponents across rating tiers, Chess960 / King of the Hill / Three-Check / Atomic Chess, and Immortal Game Theater ("Play From Here").
* **Leaderboard, Social & Customization (`Leaderboard.html`, `Friends.html`, `Account.html`)**: Multi-category Elo leaderboards, friend requests, 1-on-1 DMs with emoji reactions & 1-click challenges, group chats, and customizable board/piece/sound studios.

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
3. **Zero External CDNs**: Never import scripts, fonts, or CSS from external CDNs (`cdnjs`, `unpkg`, `jsdelivr`, Google Fonts, etc.). Keep all JS/CSS 100% self-contained vanilla code.
4. **Required Global Scripts**: Every HTML page must load `<script src="auth.js"></script>` and `<script src="sidebar.js"></script>` inside `<body>` before page-specific scripts.
5. **Exact Case-Sensitive Filenames**: GitHub Pages is case-sensitive. Always preserve exact capitalization (e.g., `Legal.html`, `Account.html`, `Play-Online.html`, `Play-Bot.html`, `Puzzle-Maker.html`, `Blunder-Dojo.html`, `Puzzle-Rush.html`, `Daily-Puzzle.html`, `History-of-Chess.html`).
6. **Unicode Chess Piece Rendering**: Always set `font-variant-emoji: text;` and use `"Segoe UI Symbol", "Noto Sans Symbols", "DejaVu Sans", "Apple Symbols", sans-serif` on board squares so `♔♕♖♗♘♙♚♛♜♝♞♟` never render as colored OS emojis.

---

## 🌐 Custom Domain Migration Checklist
Currently hosted at `https://github.io`. When connecting a custom root domain (e.g., `https://yourdomain.com`):
1. **GitHub Pages Settings**: Add the custom domain in Repository Settings → Pages (creates `CNAME` file) and enable **Enforce HTTPS**.
2. **`404.html`**: Change `<base href="/ChessForAll/" />` to `<base href="/" />`.
3. **`index.html` Open Graph Tags**: Update `og:url` to `https://yourdomain.com` and `og:image` to `https://yourdomain.com`.
4. **`sitemap.xml` & `robots.txt`**: Find & replace `code-lab123.github.io/ChessForAll` with `yourdomain.com` across `sitemap.xml` and the `Sitemap:` line in `robots.txt`.

---

## 🗄️ Supabase Backend & Egress Guardrails
Backed by **Supabase** (PostgreSQL REST API + Realtime WebSockets) within Free Tier limits (**500 MB DB**, **5 GB/month egress**, **200 concurrent WebSocket connections**):

### Database Tables
* `club_users` (`username text primary key`, `data jsonb`, `updated_at timestamptz`): Stores account ratings (`elo`, `onlineElo`, `botElo`), streaks, peak ratings, capped recent `botGames` (max 25), `blunderVault` (max 30), `friends`, `dms` (max 60 per thread), `chatGroups`, `privacy`, and `agreedTermsAt`.
* `club_puzzles` (`id text primary key`, `data jsonb`, `created_at timestamptz`): Stores community-created puzzles (`title`, `fen`, `side`, `solution`, `difficulty`, `hint`, `upvotes`, `downvotes`, `solves`, `solvedBy`).
* `live_rooms` (`code text primary key`, `data jsonb`, `updated_at timestamptz`): Stores active/waiting multiplayer match rooms and `GLOBAL_MATCH_QUEUE`.
* `fair_play_reports` (`id bigint generated always as identity`, `username text`, `opponent text`, `reason text`, `accuracy int`, `tab_switches int`, `pgn text`, `created_at timestamptz`): Logs automated fair-play flags from `Play-Online.html`.

### Mandatory Egress Rules
* **Scoped User Upserts (`auth.js`)**: `ClubDB.upsertUsers()` must **never** re-upload the entire user database—only upsert the logged-in user (and directly modified friend accounts within the last 12s).
* **True HTTP `DELETE`**: Account deletion (`Account.html` / `auth.js`) and puzzle deletion (`Puzzle-Maker.html`) must issue `DELETE /rest/v1/<table>?<pk>=eq.<id>` rather than leaving orphaned rows.
* **WebSocket Realtime Over Polling**: `Play-Online.html` (moves & `club_live_lobby` presence) and `Friends.html` (`club_social_pulse` DM/request pings) use native Supabase Realtime WebSockets (`0 KB` database egress per move/ping), triggering instant single-row fetches (`?username=eq.<key>`) on incoming events.
* **Single-Row Puzzle Sync (`Puzzle-Maker.html`)**: Voting, solving, publishing, and editing send only `[puzzleObj]` (1 row) and cache `GET` responses for 30 seconds.

---

## 🔌 Global JavaScript APIs (`auth.js` & `sidebar.js`)
* **`window.ChessAuth`** (`auth.js`): `getUser()`, `getCurrentAccount()`, `getUsers()`, `saveUsers(db)`, `syncFromCloud()`, `saveWidgetStatsToUser()`, `deleteAccount(usernameKey)`, `hashPassword(pw)`.
* **`window.ClubDB`** (`auth.js`): `ready`, `url`, `key`, `getAllUsers()`, `upsertUsers(db)`, `deleteUser(key)`, `getAllPuzzles()`, `upsertPuzzles(list)`, `getRoom(code)`, `saveRoom(code, data)`.
* **`window.recordClubBlunder(tpObj)`** & **`window.calculateEloDelta(myElo, oppElo, score, kFactor)`** (`auth.js`).
* **`window.ClubFX`** (`sidebar.js`): Global board move animations (`classic`, `slide`, `arc`, `battle`, `none`) and Web Audio synthesized sound packs (`wood`, `marble`, `pop`, `cyber`, `sword`, `muted`).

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
* `404.html` — Branded dark-theme error fallback page
* `manifest.json`, `favicon.svg`, `robots.txt`, `sitemap.xml` — PWA & SEO launch files

---

## 📬 Contact & Support
