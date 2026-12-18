# ♟️ Chess For All — Master Engineering, SQL, Design & Audit Bible

## 1. Platform Vision, Mission & Architectural Philosophy
**Chess For All** is a 100% free, zero-paywall, zero-ad, school-ready chess education, training, and live competition platform built to rival **Chess.com Diamond**, **Lichess**, and **Chessable Pro** in a single self-contained web application.

* **Zero Paywalls, Forever:** Unlimited **Stockfish 19 WASM** game reviews, **Syzygy 7-piece endgame tablebases**, **FSRS spaced-repetition trainers**, **2.5M+ master game opening explorer**, **380+ interactive skill-tree lessons**, and **custom bot/puzzle studios** are completely free for every student, school club, and self-taught player.
* **School & Chromebook Engineered:** Zero external npm/React/CDN dependencies, zero blocked third-party scripts, lightweight Staunton vector SVGs, local Web Workers (`stockfish/stockfish-19-lite-single.js#stockfish-19-lite-single.wasm`), local 66,000+ master games (`immortal-games.js`), local puzzle bank (`puzzles(2).json`), and automatic `document.hidden` tab-throttling protection.
* **Closed-Loop Adaptive Improvement Pipeline:**
  1. **Play (`Play-Bot.html` / `Play-Online.html`):** Records completed games into `user.botGames` with exact `playerColor` (`'W'` or `'B'`), `gameType` (`'online'` or `'bot'`), `moves`, `pgn`, and `date`.
  2. **Analyze (`Analysis.html`):** Stockfish 19 MultiPV=2 + Syzygy 7-piece tablebases classify every move (`!!`, `!`, `★`, `📖`, `✓`, `?!`, `?`, `??`), calculate CAPS logistic accuracy & Game Rating (`estElo`), and export real tactical mistakes (`i >= 7`) into `blunderVault`.
  3. **Retain (`Blunder-Dojo.html` & `Repertoire-Builder.html`):** The **FSRS (Free Spaced Repetition Scheduler)** tracks memory stability (`fsrsStability`), difficulty (`fsrsDifficulty`), repetitions (`fsrsReps`), and due timestamps (`nextReviewAt`), surfacing **Due Now ⏰** positions at optimal forgetting thresholds.
  4. **Adapt (`Practice-Plan.html` & `Insights.html`):** Live telemetry drives `#1 Priority` (with an interactive mini-blunder solver board), the 4-Pillar Skill Radar, 7-day consistency streaks, and rating/color analytics.

---

## 2. Design System & Visual Identity ("Obsidian Mint Studio")
Every page must strictly adhere to these CSS tokens and layout rules:

* **Surface Hierarchy:**
  * **Page Canvas:** `#16161b` (Deep Obsidian) or `radial-gradient(circle at top right, #1b202c 0%, #111217 65%)` on flagship views (`Lessons.html`).
  * **Primary Card:** `#1e1e24` with `1px solid #3c4043` border and `border-radius: 12px–18px`.
  * **Elevated Panel / Control:** `#25252e` or `#2b2b36`.
  * **Inset Well / Stat Pill / Code Box:** `#14151c` or `#16161b` with `1px solid #2e3039`.
  * **Coach & Status Callout:** `#16161b` with `border-left: 4px solid #7fffd4` (`#ef5350` / `#ca3431` on errors; `#4caf50` on success).
* **Brand Color Tokens:**
  * **Electric Aquamarine (`#7fffd4`):** Primary CTA buttons (`color: #16161b; font-weight: 900`), active tabs, positive evals, headings (`#64e6bc` hover).
  * **Championship Gold (`#ffd54f`):** Elo ratings, mastery crests, hints, streaks, and `Due Now ⏰` pills.
  * **Alert Coral (`#ff7f7f` / `#ca3431` / `#ff5252`):** Blunders, resignations, low clock warnings (`<= 15s`), and sidebar notification pills.
  * **Emerald Success (`#4caf50` / `#69f0ae`):** Mastered lessons, solved drills, and accuracy wins.
* **Typography, Sidebar Clearance & Mobile Breakpoints:**
  * **Fonts:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` (`font-weight: 800–900` on headers/buttons); `monospace` for FEN, PGN, clocks, and evals.
  * **Desktop Clearance:** Every page includes `<script src="sidebar.js"></script>` and sets `body { padding-left: 82px–88px; }` to clear the fixed `60px` collapsed sidebar (`220px` expanded on hover).
  * **Mobile (`<= 900px` / `<= 680px`):** Collapses grids to `1fr`, sets `body { padding: 62px 10px 84px 10px !important; }`, sizes boards to `min(90vw, 400px)`, forces `font-size: 16px` on `<input>`/`<select>`/`<textarea>` (preventing iOS Safari auto-zoom), and sets `min-height: 40px` + `touch-action: manipulation` on buttons.
---

## 3. Global Systems & Shared Runtime Contracts (`auth.js` & `sidebar.js`)

Every HTML page loads `auth.js` and `sidebar.js`. Never duplicate or break these global contracts:

### A. `auth.js` — Authentication, Hybrid Sync & Telemetry API
* **Local Storage Keys:**
  * `chessSiteCurrentUser`: Lowercase username string of logged-in player (empty string if guest).
  * `chessSiteUsersDB`: JSON dictionary mapping lowercase usernames to full user objects (`username`, `displayName`, `elo`, `onlineElo`, `botElo`, `peakPuzElo`, `peakOnlineElo`, `peakBotElo`, `botGames`, `blunderVault`, `removedBlunders`, `lessonsDone`, `examsDone`, `trainProgress`, `visionStats`, `studioPrefs`, `friends`, `friendRequests`, `dms`, `achievements`, `dailySolved`, `lessonCoach`).
  * `clubPuzEloPersistent`, `clubOnlineEloPersistent`, `clubBotEloPersistent`: Persistent rating fallbacks.
  * `clubBlunderVault` & `clubRemovedBlunders`: Local blunder vault & cleared blunder ID list.
* **Global Methods Exposed on `window`:**
  * `window.ChessAuth.getCurrentAccount()` / `getUser()` / `getUsers()` / `saveUsers(db, delta)` / `syncFromCloud()`
  * `window.ClubDB.ready`, `window.ClubDB.url`, `window.ClubDB.key`, `window.ClubDB.ensureSession()`, `window.ClubDB.getHeaders(prefer)`, `window.ClubDB.getRoom(code)`, `window.ClubDB.saveRoom(code, payload)`
  * `window.recordBotGame(gameObj)` — appends completed games to `user.botGames` with `playerColor` (`'W'`/`'B'`), `gameType` (`'online'`/`'bot'`), `moves`, `pgn`, `date`.
  * `window.recordClubBlunder(blunderObj)` — deduplicates blunders, ignores `removedBlunders`, and syncs `blunderVault`.
  * `window.calculateEloDelta(myElo, oppElo, score, kFactor)` — standardized Elo rating delta calculator.

### B. `sidebar.js` — Themes, SVG Pieces, Pro Ergonomics, Audio & Smart Alerts
* **18 Board Themes (`localStorage.chessSiteBoardTheme`):**
  * Sets `--board-light` and `--board-dark` dynamically across `green`, `classic`, `blue`, `purple`, `midnight`, `walnut`, `emerald`, `crimson`, `ocean`, `coral`, `cyber`, `sand`, `goldobsidian`, `sakura`, `arctic`, `matcha`, `volcanic`, `blueprint`.
* **16 Custom Staunton SVG Piece Themes (`localStorage.chessSitePieceStyle`):**
  * `installProSvgChessPieces()` runs a `MutationObserver` that upgrades text chess glyphs (`♔♕♖♗♘♙♚♛♜♝♞♟`) into crisp vector `<svg viewBox="0 0 45 45">` elements styled via `--cfa-wf`, `--cfa-ws`, `--cfa-bf`, `--cfa-bs`, `--cfa-bl`, `--cfa-fx` (`classic`, `outline`, `minimal`, `blueprint`, `royal`, `emerald`, `crimson`, `sapphire`, `rosegold`, `amethyst`, `neon`, `shadow`, `solar`, `toxic`, `frost`, `mono`).
* **Pro Board Ergonomics (`installProBoardErgonomics`):**
  * **Drag & Drop:** Pointer-driven piece dragging with floating `.cfa-ergo-ghost` (`scale(1.22)`).
  * **Multi-Color Tactical Arrows & Highlights:** Right-click or `Shift+Click` draws arrows/squares in Red (default), Blue (`Alt`), Yellow (`Ctrl/Cmd`), and Green (`Shift+Right`), automatically rendering L-shaped knight polylines.
  * **Premoves:** Supported on `#onlineBoard`, `#tbl`, and `.vr-board` when `!isMyTurnNow(brd)`.
  * **Universal Keyboard Shortcuts:** `ArrowLeft` (prev move), `ArrowRight` (next move), `F` (flip board), `Space` (next puzzle/step)—strictly ignored when `document.activeElement` is `INPUT`, `TEXTAREA`, `SELECT`, or `contentEditable`.
* **Procedural Web Audio FX (`window.ClubFX`):**
  * `window.ClubFX.playSound('move' | 'capture' | 'mate')` synthesizes audio via Web Audio API across 8 packs (`wood`, `marble`, `pop`, `cyber`, `sword`, `piano`, `retro`, `taiko`) stored in `clubSoundMove`, `clubSoundCapture`, `clubSoundMate`.
  * `window.ClubFX.animateSquare(toSq, isCap, isMate, fromSq)` runs WAAPI animations across 7 modes (`slide`, `classic`, `arc`, `battle`, `warp`, `crosshair`, `drop`) stored in `clubMoveAnim`.
* **FSRS-Aware Sidebar Alert Badges (`window.refreshCfaSidebarAlerts`):**
  * Updates red/mint `.cfa-nav-badge` pills on `Friends.html`, `Blunder-Dojo.html`, `Daily-Puzzle.html`, `Watch.html`, `Arena.html`, and `Account.html`.
  * **Blunder Dojo Badge Rule:** Only counts items where `!x.mastered`, ID is not in `clubRemovedBlunders`, and `(!x.nextReviewAt || Date.now() >= Number(x.nextReviewAt))`.
---

## 4. Supabase SQL Backend, RLS Security, WebSockets & Egress Protection

All cloud persistence, live multiplayer games, tournaments, and anti-cheat reporting run on **Supabase (Postgres + Realtime WebSockets)** via `window.ClubDB` (`auth.js`).

### A. Complete Postgres Table Schema
1. **`public.club_users`** (Player profiles, ratings, and synced JSON progress):
   * `username` (`text`, Primary Key — always normalized to lowercase `.trim().toLowerCase()`)
   * `display_name` (`text` — preserves user capitalization)
   * `password_hash` (`text` — salted SHA-256 hash)
   * `is_admin` (`boolean`, default `false`)
   * `is_banned` (`boolean`, default `false`)
   * `elo` (`integer`, default `1100` — Puzzle Rating)
   * `online_elo` (`integer`, default `1000` — Online Arena Rating)
   * `bot_elo` (`integer`, default `1000` — Bot Challenge Rating)
   * `profile_json` (`jsonb` — stores `botGames`, `blunderVault`, `removedBlunders`, `lessonsDone`, `examsDone`, `trainProgress`, `visionStats`, `studioPrefs`, `friends`, `friendRequests`, `dms`, `achievements`, `dailySolved`, `lessonCoach`)
   * `updated_at` (`timestamptz`, default `now()`)
2. **`public.club_rooms`** (Live multiplayer games, matchmaking queue, and tournaments):
   * `code` (`text`, Primary Key — e.g., `CLUB-1234`, `QUEUE-<USER>-<ID>`, `GLOBAL_MATCH_QUEUE`, `REMATCH-<ID>`, or `ARENA-<CODE>`)
   * `data` (`jsonb` — stores `status`, `hostKey`, `hostName`, `hostElo`, `hostAvatar`, `guestKey`, `guestName`, `guestElo`, `guestAvatar`, `baseSec`, `incSec`, `moves`, `wTimeSec`, `bTimeSec`, `lastMoveObj`, `drawOfferBy`, `drawDeclinedBy`, `rematchBy`, `rematchRoom`, `endedBy`, `reason`, `matches`, `players`, `updatedAt`)
   * `updated_at` (`bigint` / `timestamptz` — upsert conflict target: `?on_conflict=code`)
3. **`public.fair_play_reports`** (Automated anti-cheat telemetry from `Play-Online.html`):
   * `id` (`bigint` / `uuid`, Primary Key)
   * `username` (`text`)
   * `accuracy` (`integer`)
   * `reason` (`text`)
   * `created_at` (`timestamptz`, default `now()`)

### B. Row-Level Security (RLS) & `SECURITY DEFINER` RPC Rules
* **RLS Enabled on All Tables:** Anonymous clients (`SUPABASE_ANON_KEY`) cannot run unrestricted `DELETE` or mass `UPDATE` queries across other users' rows.
* **Hardened `SECURITY DEFINER` RPCs (`POST /rest/v1/rpc/<fn_name>`):**
  * Sensitive cross-user or privileged mutations—such as **Admin Ban/Unban**, **Elo Updates (`calculateEloDelta`)**, **Password Resets**, and **Cross-User Friend Requests / DM Delivery**—must execute via `SECURITY DEFINER` Postgres functions rather than raw client table overwrites, preventing browser DevTools tampering.
  * Whenever modifying `auth.js` or SQL migrations, preserve `window.ClubDB.ensureSession()`, `window.ClubDB.getHeaders('return=minimal')`, and the `club_rooms` upsert header `Prefer: resolution=merge-duplicates`.

### C. Realtime WebSocket Channels & Egress Protection Rules
To keep the site 100% free for school clubs and hundreds of students without exceeding Supabase Free Tier bandwidth/egress limits:
1. **Zero-Egress WebSocket Broadcasts (`wss://<project>.supabase.co/realtime/v1/websocket`):**
   * `realtime:club_live_lobby` (`event: 'lobby_pulse'`) — broadcasts active online player chips every `10s` in `Play-Online.html` with **0 DB writes**.
   * `realtime:club_social_pulse` (`event: 'social_ping'`) — broadcasts instant friend requests, DMs, new signups, and live tournament toasts (`arena_live`) across all pages via `sidebar.js`.
   * `realtime:chess_room_<code>` (`events: 'room_patch'`, `'conn_ping'`, `'conn_leave'`) — streams moves, draw offers, rematches, and connection heartbeats in real time.
2. **REST Polling & Payload Caps:**
   * REST room polling in `Play-Online.html` is throttled to `>= 1800ms` when Realtime WebSockets are active and pauses automatically when `document.hidden === true` (Chromebook background-tab protection).
   * `blunderVault` is trimmed to max `30` entries and `removedBlunders` to max `60` entries before syncing `profile_json` to `club_users`.
   * External API lookups (`syzygyCache` for Lichess 7-piece tablebases and `oeApiCache` for Lichess Masters Explorer) are cached in memory per session; **Stockfish 19 WASM**, `immortal-games.js` (66,000+ games), and `puzzles(2).json` run 100% client-side.
---

## 5. Completed & Audited Pages (10 / 22 Verified — 0 Edge Cases)

Each of the 10 pages below has undergone a full edge-case audit (covering legal chess rules, underpromotions, en passant, castling rights, 3-fold repetition, timer race conditions, cloud sync, and mobile responsiveness) and received pro-grade feature upgrades:

1. **`Play-Bot.html` (Stockfish 19 WASM + Calibrated 200–3200 Elo Bots):**
   * Loads `stockfish/stockfish-19-lite-single.js#stockfish-19-lite-single.wasm` via Web Worker with automatic fallback to an iterative-deepening Zobrist-hashed JS alpha-beta engine (`botJsFallback()`).
   * 8 calibrated Elo tiers (`200` Novice → `3200` Unbeatable) using UCI `Skill Level`, `UCI_LimitStrength`, `UCI_Elo`, and realistic human slip probabilities (`blunderRate`) for `200–1200` tiers.
   * Includes **Blunder Radar** (`quickTacticalEval` 2-ply + quiescence) warning before dropping `>= 220` centipawns, URL FEN loading (`?fen=...&side=W|B`), dynamic trash talk, and explicit `playerColor: 'W'|'B'` match saving.
2. **`Play-Online.html` (Real-Time WebSocket Arena & Matchmaking):**
   * Live matchmaking via `GLOBAL_MATCH_QUEUE` + private room codes (`CLUB-XXXX`), 1-click invite links (`?room=...&tc=...`), prominent Draw/Rematch banners, mid-game reconnect (`cfaActiveOnlineMatch`), and tournament auto-reporting (`reportResultToArena`).
   * Connection watchdog (`startConnWatchdog`) tracks opponent heartbeats (`conn_ping`/`conn_leave`) with Chromebook `document.hidden` protection; Fair-Play Guard (`initFairPlayGuard`) flags extreme accuracy paired with tab-switching or robotic pacing to `fair_play_reports`.
   * Saves every completed online match to account history (`gameType: 'online'`, `playerColor: playerIsWhite ? 'W' : 'B'`); bogus 1-ply opening blunder detector removed.
3. **`Analysis.html` (Stockfish 19 WASM + Syzygy 7-Piece Tablebase Review):**
   * Evaluates every move using Stockfish 19 `MultiPV=2` + automatic **Syzygy 7-Piece Tablebase** queries (`querySyzygyTablebase` returning exact `DTM`/`DTZ` when `<= 7` pieces remain).
   * Computes logistic **CAPS Accuracy (`moveAcc`)** and **Game Rating (`estElo`)**, classifies moves (`!!`, `!`, `★`, `📖`, `✓`, `?!`, `?`, `??`), renders an interactive evaluation sparkline (`#ca-spark`), supports **Retry Mistakes Mode**, and skips opening moves (`i < 7`) when exporting to Blunder Dojo so book moves (`1...e5`, `1.c4`) are never flagged as blunders.
4. **`Lessons.html` (380+ Interactive Skill-Tree Lessons & GM Coaches):**
   * 6 complete Skill Trees (*1. Foundations*, *2. Tactical Weapons*, *3. Attacking & Mates*, *4. Master Combos*, *5. Endgame Mastery*, *6. GM Masterclasses* from `IMMORTAL_GAMES_LIBRARY`) + 6 Mastery Final Exams (`>= 8/10` to earn Section Crests).
   * 6 switchable GM Coaches (*Carlsen*, *Hikaru*, *Tal*, *Polgár*, *Capablanca*, *Fischer*) with geometry-aware tactical explanations (`buildCoachWhyCorrect`), 2-stage hints (gold piece pulse → mint arrow), `drillGenId` timer guards, underpromotions, and Sandbox Unlock toggle.
5. **`Blunder-Dojo.html` (FSRS Spaced-Repetition Mistake Trainer):**
   * Powered by the **FSRS (Free Spaced Repetition Scheduler)** memory-decay engine (`fsrsReview`, `fsrsStability`, `fsrsDifficulty`, `fsrsReps`, `nextReviewAt`), automatically sorting **Due Now ⏰** blunders first and refreshing `sidebar.js` badges immediately upon solve.
   * Auto-purges legacy Move 1–2 opening noise, guards `previewBlunder()` timers with `drillGen`, supports underpromotions, and includes **X-Ray undefended piece scanner** + **Spar vs. Bot**.
6. **`Repertoire-Builder.html` (FSRS Opening Repertoire & Quiz Trainer):**
   * Upgraded Quiz Mode with **FSRS spaced repetition** (`Due Now ⏰` prioritization + interval scheduling `1d → 2.4d → 5.8d`).
   * Includes **📤 Import PGN** parser (`rbImportPgnLine`), 1-click **🎯 Drill** button on individual lines, JSON backup export, `quizGen` timer race protection, underpromotion support, and **⚔️ Spar Line vs. Bot**.
7. **`Opening-Explorer.html` (2.5M+ Master Games + Live Stockfish 19):**
   * Queries live Lichess Masters API with automatic fallback to local `IMMORTAL_GAMES_LIBRARY` + saved Club games.
   * Features a live **Stockfish 19 best-move SVG arrow** (`#oe-best-svg`) that stays synced on board flip, plus a 1-click **💾 Save Line** button (`oeSaveToRepertoire`) that exports lines straight into `Repertoire-Builder.html`.
8. **`Train.html` (Interactive Training Hub — Openings, Traps, Endgames & Vision):**
   * **41 Opening Mainlines** with 1-click **📚 Save Line** to Repertoire, **12 Opening Traps**, **32 Theoretical Endgames** defended by **Stockfish 19 WASM** with a **⭐⭐⭐ 3-Star Move-Par System**, and **30s Vision Sprint** with **🙈 Blindfold Mode** (`Hide Coords`).
   * Embedded `Chess` engine enforces full legal rules including en passant, castling rights, insufficient material, and **threefold repetition** (`in_threefold_repetition()`), protected by `trainGenId`.
9. **`Practice-Plan.html` (Adaptive Coaching Dashboard):**
   * Interactive **Mini-Blunder Warm-Up Board** (`renderInteractiveMiniBlunder`) inside `#1 Priority`, **4-Pillar Skill Radar** (*Tactics*, *Openings*, *Endgames*, *Precision*), **7-Day Consistency Streak** strip, and **⚡ 10m / 🎯 20m / 🔥 45m** session duration switcher.
   * Pulls unified FSRS `Due Now` items from both Blunder Dojo and Repertoire Builder; all dead links fixed (`Puzzle.html`, `Lessons.html`).
10. **`Insights.html` (Deep Chess Analytics Studio):**
    * Filterable by mode (`All`, `Online`, `Bot`) and timeframe (`All Time`, `Last 30 Days`, `Last 7 Days`), tracking **Best Win Streak 🔥**, White vs. Black splits (`detectPlayerSide`), blunder piece radar, time-of-day win rates, and persistent Elo charts.

---

## 6. Remaining Pages Edge-Case Audit Queue (12 / 22 Pages Left)

In future sessions, paste **one file at a time** from this remaining checklist for a full edge-case audit + #1 feature upgrade:

1. **`Puzzle.html`** — Audit rated tactical puzzle progression, persistent Puzzle Elo (`clubPuzEloPersistent`), theme filtering (`puzzles(2).json`), underpromotions (`=N`, `=R`, `=B`), hint arrows, and `setTimeout` race guards.
2. **`Puzzle-Rush.html`** — Audit 3-minute / 5-minute / Survival countdown clocks, 3-strike game-over logic, high-score cloud sync (`peakRushScore`), rapid board reset timers, and underpromotions.
3. **`Daily-Puzzle.html`** — Audit local-midnight date-key rollover (`chessDailySolved_global` & `chessDailySolved_<user>`), cloud sync, and immediate `sidebar.js` `NEW` badge clearing upon solve.
4. **`Arena.html`** — Audit live tournament lobby creation, Swiss/Arena pairing generation, WebSocket scoreboard updates (`ARENA-<CODE>`), round countdown timers, and automatic result reporting from `Play-Online.html` (`reportResultToArena`).
5. **`Friends.html`** — Audit friend search, incoming/outgoing friend requests, real-time DM threads, 1-click challenge links (`Play-Online.html?room=...&tc=...`), and unread badge clearing (`cfaUnreadSocial_<user>`).
6. **`Watch.html`** — Audit live active room discovery from `club_rooms`, real-time spectator move streaming (`realtime:chess_room_<code>`), Stockfish 19 live eval bar for spectators, and board flip.
7. **`Puzzle-Maker.html`** — Audit custom board editor FEN generation/validation (king counts, pawn placement on ranks 1/8, castling rights), custom solution recording, and saving/sharing custom puzzles.
8. **`Bot-Maker.html`** — Audit custom bot personality creation, rating/aggression/style sliders, avatar selection, and launching `Play-Bot.html` with custom bot parameters.
9. **`Variants.html`** — Audit custom variant rules (King of the Hill, Three-Check, Horde, Chess960, Atomic, etc.), win-condition triggers, legal move generation, and AI opponent timers.
10. **`Account.html`** — Audit profile customization, avatar upload/selection, **Studio Preferences** (`studioPrefs`: board theme, SVG piece style, move animation, Web Audio sound packs) cloud sync, and admin panel RPC controls.
11. **`Leaderboard.html`** — Audit global player rankings across Puzzle Elo, Online Elo, and Bot Elo, banned-user filtering (`!is_banned`), and profile modal previews.
12. **`index.html`** — Audit homepage hero CTAs, live club telemetry counters, quick-launch cards, and mobile layout responsiveness.

---

## 7. Future Product Roadmap (Post-Audit Expansion)
* **Club Classrooms & Teacher Dashboard:** Private classroom join codes for school chess advisors/teachers to assign specific `Lessons.html` skill trees or `Train.html` endgames and monitor student completion progress.
* **Formal Swiss & Round-Robin Brackets (`Arena.html` v2):** Expand beyond Arena scoring to support multi-round Swiss pairings, Buchholz & Sonneborn-Berger tie-breaks, and printable crosstables for school club tournaments.
* **Multi-Branch Variation Tree (`Repertoire-Builder.html` v2):** Upgrade linear saved lines into an interactive branching variation tree with automatic FEN transposition detection and master win-rate overlays.
* **Expanded Multi-Category Leaderboards (`Leaderboard.html` v2):** Dedicated leaderboards for **3-Minute Puzzle Rush High Scores**, **Vision Sprint Best Scores**, and **FSRS Mastery Streaks**.

---

## 8. Mandatory Coding, Security & Output Chunking Rules
1. **Strict Chunk Size Limit (< 75 Lines / ~7,500 Characters per Block):**
   * AI responses truncate around ~94 lines (~9,800 characters). **Never** request or output more than **75 lines of code in a single block**. Deliver large file updates in sequential blocks (waiting for `"next"`) or as targeted `FIND` / `REPLACE WITH` blocks.
2. **Zero External Dependencies / 100% Vanilla HTML, CSS & JS:**
   * Keep every page completely self-contained without npm, React, or external CDNs. Always preserve `window.ClubDB`, `window.ChessAuth`, and `window.ClubFX`.
3. **Mandatory Chess Engine Edge-Case Checklist:**
   * **Timer Race Protection:** Always increment a generation counter (`genId++`) whenever loading a new puzzle, drill, or board state so pending `setTimeout` callbacks cannot corrupt a new position.
   * **Full Legal Rules:** Always enforce castling-through-check, en passant, threefold repetition, 50-move rule, insufficient material, and **underpromotions (`=N`, `=R`, `=B`)** alongside `=Q`.
   * **Input & Mobile Guards:** Ignore keyboard listeners when `document.activeElement` is `INPUT`, `TEXTAREA`, or `SELECT`, and ensure mobile viewports (`<= 900px`) stack cleanly with `font-size: 16px` inputs and `min-height: 40px` touch targets.
