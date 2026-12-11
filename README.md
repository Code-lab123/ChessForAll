# ♟️ ChessForAll — Project Documentary, Architecture & AI Collaboration Guide

> **Purpose of This Document:** This `README.md` is a complete technical and creative briefing for any AI assistant collaborating on **ChessForAll**. Read every rule, architectural pattern, and workflow convention below before suggesting or writing any code.

---

## 1. Identity & Mission

* **Platform Name:** **ChessForAll**
* **Creator & Maintainer:** Student developer & former 5th-grade international tournament champion (`psmith@sageridge.org`)
* **Target Audience:** Students, school chess clubs (anchored at Sage Ridge School in Reno, NV), Chromebooks, iPads, and mobile players everywhere.
* **Core Mission:** Deliver a **100% free, zero-paywall, school-firewall-safe** chess learning, playing, and analysis platform that rivals Chess.com's core toolkit—without subscriptions, ads, external CDNs, or blocked domains.
* **Current Milestone:** Recently launched with **28+ real launch users**, scalable architecture engineered for **1,000+ concurrent/active school users** on Supabase's free tier.

---

## 2. How We Collaborate (Strict AI Workflow Rules)

The creator manages school, chores, two dogs, and ~3 hours/day of development on GitHub (`main` branch) without browser DevTools—relying on surgical, copy-pasteable edits. **Every AI response MUST follow these exact rules:**

1. **Talk Through & Confirm First ("Thinking Caps On"):**
   * Before writing code for any multi-part feature or page redesign, **discuss the plan, UX trade-offs, and egress impact first**. Wait for explicit confirmation before generating code.
2. **Maximum ~150–200 Lines Per Code Block (Chunked Delivery):**
   * **Never** dump a 500–1,200 line file in one response (long outputs get truncated or corrupted during copy-paste).
   * Split larger files or updates into **numbered sequential parts (`Part 1 of 4`, `Part 2 of 4`, etc.)** of **≤ 150–200 lines each**, waiting for `"next"` between parts.
3. **Avoid Raw Bracket Literals That Can Get Stripped:**
   * When writing JS arrays or regexes in chat, prefer `new Array(...)`, `.at(0)`, and `new RegExp(...)` where needed so markdown/parser formatting never strips bracketed literals (`[1400, 750]` → `;`).
4. **Surgical Edits Over Full Rewrites When Possible:**
   * For large existing files like `sidebar.js` (~900 lines) or `auth.js`, give exact `Ctrl+F` search anchors and small replacement blocks rather than rewriting the entire file.
5. **100% Mobile-Friendly & Zero-Error Standard:**
   * Every page must work cleanly on desktop, Chromebooks, tablets, and narrow phones (`360px+`) using responsive CSS (`min(88vw, 460px)`, `grid-template-columns: repeat(8, 1fr)`), never fixed pixel boards that overflow mobile screens.

---

## 3. Core Technical Architecture & Guardrails

### A. Hosting & School-Firewall Compatibility
* **100% Static Vanilla HTML / CSS / JS** hosted on GitHub Pages (`main` branch).
* **Zero External Dependencies:** No React/Vue build steps, no external fonts/CDNs, no Lichess APIs, and no third-party iframes (many school firewalls block external chess/gaming domains).
* **Do NOT link `Style.css`** in new/updated pages—global styling, board themes, SVG pieces, sound packs, PWA manifest, and mobile drawer are injected automatically by `sidebar.js`.

### B. Strict Supabase Egress Guardrails (`0 KB` Target)
We run on Supabase's free tier (`5 GB` egress limit) and engineer every feature so **1,000+ users consume near-zero database egress**:
* **Realtime WebSockets Over Polling:**
  * Live games (`Play-Online.html`, `Variants.html`, `Watch.html`) use `realtime:public:live_rooms` (`postgres_changes`) with an initial snapshot query and **0 KB** background polling.
  * Social pings, instant chat, friend requests, presence, and live sign-up broadcasts (`new_user`) use `realtime:club_social_pulse` (`broadcast`) so open tabs update in `< 200 ms` with **0 bytes** of database read egress.
* **Minimal Write Headers:** All Supabase `PATCH`/`POST` writes use `Prefer: return=minimal` (**0 bytes** response egress).
* **Lightweight Public Views:** Public directories and leaderboards read from `club_leaderboard_view` (`security_invoker = true`, omitting heavy fields like `passwordHash`, `dms`, and `blunderVault`).
* **Idle & Hidden Tab Protection:** WebSocket heartbeats and any timers **must pause** when `document.hidden` is true or after 15 minutes of inactivity.

---

## 4. Complete File & Feature Map

### Shared Core Scripts (Loaded Across Pages)
* **`auth.js`:**
  * Local-first account system (`chessSiteUsersDB`, `chessSiteCurrentUser`) synced to Supabase `club_users`.
  * **Retractable Top-Right Account Pill (`#chessUserBadge`):** Collapses via `▴`/`▾` into a compact corner pill (`[Avatar 🔥Streak ▾]`) so boards are never obstructed; expands to show username, `.chess` portable file export, Log Out, Daily Streak bar (50+ days unlocks Pink Flame), and live `☁️ X club users` count.
  * **Instant Sign-Up Broadcast (`window.broadcastClubPulse`):** Broadcasts `new_user` events on registration so open tabs and `Leaderboard.html` update immediately.
* **`sidebar.js`:**
  * Hover-expandable left rail (`60px` → `224px`) on desktop + slide-out mobile drawer (`<= 680px`).
  * **Organized Navigation Groups:**
    * **Home** (`index.html`)
    * **Play:** `Play-Online.html`, `Play-Bot.html`, `Variants.html`
    * **Puzzles:** `Puzzle.html`, `Puzzle-Rush.html`, `Daily-Puzzle.html`, `Puzzle-Maker.html`
    * **Learn:** `Lessons.html`, `Train.html`, `Openings.html`, `Blunder-Dojo.html`, `Analysis.html`
    * **Community:** `Friends.html`, `Leaderboard.html`, `Watch.html`
    * **Account** (`Account.html`)
    * **More:** `History-of-Chess.html`, `Legal.html`
  * **Global Visual & Audio Engine:** Injects 16 SVG piece themes (`CFA_SVG_THEMES`), 12+ board color themes, 8 WebAudio procedural sound packs (`wood`, `marble`, `pop`, `cyber`, `sword`, `piano`, `retro`, `taiko`), 7 move animations (`slide`, `arc`, `battle`, `warp`, `crosshair`, `drop`, `classic`), and automatic text-presentation scrubbing (`\uFE0E`) so chess symbols never turn into mobile emojis.
  * **Zero-Egress Universal Alert Badges (`.cfa-nav-badge`):** Pinned badges on sidebar links (and parent dropdown headers) showing live unread DMs/requests (`Friends.html`), unmastered blunders (`Blunder-Dojo.html`), unsolved daily puzzle (`NEW` on `Daily-Puzzle.html`), live club broadcasts (`LIVE` on `Watch.html`), and new achievements (`!` on `Account.html`).

### Feature Pages
* **`index.html`:** Landing hub & quick-launch dashboard.
* **`Play-Online.html` & `Variants.html`:** Real-time multiplayer rooms (`CLUB-XXXX`, `VAR-XXXX`) with clocks, draw/resign, variant rulesets, and `0 KB` Realtime sync.
* **`Play-Bot.html`:** Custom multi-tier AI opponents ranging from beginner up to **3200 Unbeatable**, with post-game Undo lockout and automatic blunder capture into Blunder Dojo.
* **`Puzzle.html` & `Puzzle-Rush.html`:** Tactical trainer and timed Puzzle Rush powered by `puzzles(2).json`.
* **`Daily-Puzzle.html`:** Deterministic daily ≥1800-rated puzzle calendar with consecutive streak tracking, 2-step hints, 4-piece underpromotion picker, Wordle-style spoiler-free **📤 Share** card, and **🔍 Analyze** export.
* **`Puzzle-Maker.html`:** Custom board editor & shareable `?id=` puzzle studio.
* **`Lessons.html`:** **6-Section Visual Skill Tree Academy (380+ self-validating lessons + 6 Mastery Final Exams)** covering *Foundations*, *Tactical Weapons*, *Attacking & Mates*, *Master Combos*, *Endgame Mastery*, and *GM Masterclasses* (generated from `puzzles(2).json` and `immortal-games.js`), plus a Sandbox unlock toggle.
* **`Train.html` & `Openings.html`:** Opening repertoire trainer & endgame drills.
* **`Blunder-Dojo.html`:** Spaced-repetition vault storing real blunders from finished games (`clubBlunderVault`) so players must replay and master their own mistakes.
* **`Analysis.html`:** **Depth-12 Fast-Pruning Game Review Studio** featuring typed-array Zobrist Transposition Table (`65,536` slots), Null-Move Pruning, Late Move Reductions (LMR), Futility Pruning, Aspiration Windows, move classifications (`!!`, `!`, `★`, `📖`, `✓`, `?!`, `?`, `??`), accuracy & performance Elo estimation, SVG best-move arrows on every ply, protected Main Line with `🌿 Side Variations` (`↩ Back to Main Line`), and one-click `🥋 Send Blunders to Dojo`.
* **`Watch.html`:** Zero-scroll broadcast hub with **🎬 Immortal Showdowns** (`immortal-games.js` archive with auto-play, speed toggle, move list, and commentary) and **🏫 Live Matches** (`0 KB` Realtime spectator switcher for active club rooms).
* **`Friends.html`:** Instant live player search, request organizer (`Friends`, `Received`, `Sent`, `All Accounts`), multi-friend Group Chats (`Leave Group`, unread dots), quick-chat presets, message reply quotes, automatic seasonal reactions (`❄️⛄🎄🎁` in winter, etc.), and `10-min` expiring **⚔️ 1-Click Chess Challenges**.
* **`Leaderboard.html`, `Account.html`, `History-of-Chess.html`, `Legal.html`, `flyer.html`:** Club rankings, avatar/theme studio & achievement badges, chess history timeline, terms/privacy, and printable QR recruitment flyer.

---

## 5. Extensive Goal List & Future Roadmap

### Immediate Priorities (Post-Launch Polish)
- [ ] **Visual Opening Explorer Upgrade (`Openings.html` / `Train.html`):** Give every opening an interactive visual move-tree explorer with colored candidate-move arrows, win-rate/idea notes, and a "Play From This Tabiya" drill button.
- [ ] **Cross-Device Sync Verification:** Confirm `Lessons.html` completion crests and `Blunder-Dojo.html` mastery states sync cleanly via `auth.js` without inflating row payload sizes.
- [ ] **Final Pre-100-User Load Check:** Verify all pages stay under `10 KB` per session in Supabase egress as school adoption grows from 28 → 100+ students.

### Upcoming Feature Updates
• Live Club Tournaments & Lunchtime Arenas (Arena.html): Automated 15–30 minute Swiss or Arena pairings for school club meetings, featuring live standings and automatic Watch.html featured-board broadcasting.
• Coach / Classroom Assignment Mode: Allow club captains or teachers to assign specific Lessons.html skill tree tiers or custom Puzzle-Maker.html sets via a single shareable link.
• Opening Trap & Gambit Bootcamp: Dedicated interactive trap-buster drills (punishing early Queen attacks, Fried Liver, Stafford/Englund Gambits, etc.).
• Endgame Tablebase & Mate-Pattern Drills: Expand Train.html with interactive Lucena, Philidor, Vancura, and Bishop+Knight mate trainers against the Depth-12 engine.
• Seasonal Club Events & Badges: Automated seasonal badge unlocks and themed profile borders in Account.html tied to school tournaments and streak milestones.
