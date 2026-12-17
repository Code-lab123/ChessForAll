# ♟️ Chess For All — Complete Platform Architecture & AI Engineering Guide

**Live Domain:** `https://chessforall.org`  
**Owner / Admin:** `Chess-Master` (`psmith@sageridge.org`)  
**Stack:** Pure Vanilla HTML5 / CSS3 / ES6+ JavaScript, Stockfish 19 Lite Single-Threaded WASM, Lichess Public Explorer & Syzygy Tablebase APIs, Chess.com & Lichess Profile Sync APIs, and Supabase PostgreSQL + Realtime WebSockets.  
**Core Mission:** A 100% free, zero-paywall, school-Wi-Fi-compatible all-in-one chess training, playing, analysis, and community platform—combining the free access of Lichess with the guided coaching of Chess.com Diamond and Aimchess.

---

## 1. Strict Engineering & Zero-Egress Rules (CRITICAL FOR ALL AIs)

Any AI or contributor editing this codebase **MUST** obey these architectural rules:

1. **Zero-Egress Supabase Budget (`5 GB/month` Free Tier):**
   * **NEVER** poll Supabase REST tables with `setInterval`.
   * All cross-tab and live social/arena alerts use **Supabase Realtime Broadcast WebSockets** (`realtime:club_social_pulse`), which consume **0 bytes of database egress**.
   * `auth.js` caches `chessSiteUsersDB` in `localStorage` with a **5-minute TTL** and writes via **single-row delta PATCH/UPSERT** (`syncSingleUserToCloud`), never bulk-overwriting all users.
   * User-generated bots (`Bot-Maker.html`) and puzzles (`Puzzle-Maker.html`) are cached locally for 5 minutes and shareable via **zero-egress Base64 URL hashes** (`?bot=...`).
2. **School Wi-Fi & Chromebook Compatibility:**
   * **No external CDN script dependencies** (CDNs like `cdnjs` or `jsdelivr` are blocked on school networks). All JS, SVG piece vectors, audio synthesizers, and Stockfish WASM binaries are hosted inside the repository.
   * **Single-Threaded Stockfish Only:** GitHub Pages does not support `Cross-Origin-Opener-Policy` (`SharedArrayBuffer`). Always use `stockfish-19-lite-single.js#stockfish-19-lite-single.wasm` (`1.7 MB`) with a **6-second warmup timeout** and an **automatic fallback** to the built-in Zobrist/Alpha-Beta JS engine if a locked-down Chromebook blocks `.wasm`.
3. **No Broken Links or Missing Files:**
   * Always verify filenames before linking: Academy is `Learn.html` (or `Lessons.html` if aliased), Puzzles is `Puzzles.html` / `Puzzle.html`, Practice Plan is `Practice-Plan.html`, Opening Explorer is `Opening-Explorer.html`, Repertoire Trainer is `Repertoire-Builder.html`.
4. **Moderation & Security:**
   * All public inputs (usernames, bios, chat messages, custom bot names/trash talk) pass through `window.isCleanClubText()` in `auth.js`.
   * External Chess.com / Lichess Elo & PGN imports require ownership verification (`CFA-XXXX` code placed in Chess.com **Location/Name** or Lichess **Bio**).

---

## 2. Complete Site Map & File Inventory (30+ Tools & Pages)

### Core Navigation & Shared Infrastructure
* **`index.html`** — Landing page, quick-launch cards, live stats, and platform overview.
* **`auth.js`** — Authentication (`ChessAuth`), PBKDF2 password hashing, single-user cloud delta sync (`ClubDB`), Fair Play anti-cheat reporter & admin moderation panel (`Chess-Master`), daily activity streak tracker (50-day Pink Flame unlock), achievement unlock engine, and `localStorage` account isolation (`USER_SCOPED_STORAGE_KEYS`).
* **`sidebar.js`** — Universal responsive navigation (collapsible left rail on desktop, slide-out drawer on mobile `<= 680px`), universal **SVG Chess Piece renderer** (`installProSvgChessPieces` — 16 piece themes), **Web Audio API sound synthesizer** (`ClubFX` — 8 sound packs, 0 MP3 files), **board ergonomics** (drag-and-drop, right-click colored arrows/highlights, premoves), live unread/arena badges, and interactive **Opening Guide move popups**.
* **`sitemap.xml` / `manifest.json` / `favicon.svg`** — SEO indexing for Google Search Console and PWA installability.

### Play & Compete
* **`Play-Bot.html`** — 8 calibrated bot tiers (`200` Novice to `3200` Unbeatable) powered by **Stockfish 19 WASM** (`Skill Level 0–20`, `UCI_LimitStrength`, `Hash 64`, `2600ms` max search) with automatic fallback to the built-in **Zobrist + LMR JS engine**, live trash talk, **Blunder Radar**, and post-game Accuracy/CAPS report.
* **`Bot-Maker.html`** — **Custom Bot Studio:** Build custom AI bots with **5 engine playstyle sliders** (`Aggression`, `Vision`, `Greed`, `Positional`, `Endgame`), custom rating (`200–2600`), and 6 custom trash-talk triggers. Uses **Stockfish 19 `MultiPV 3`** weighted by the 5 slider heuristics (with automatic Zobrist slider fallback).
* **`Play-Online.html`** — Real-time multiplayer chess with matchmaking, custom room codes, time controls, and fair-play accuracy monitoring.
* **`Variants.html`** — 4 playable chess variants (**King of the Hill**, **Three-Check**, **Atomic**, **Horde**) with board theme sync.
* **`Arena.html`** — Live scheduled club & online Swiss/Arena tournaments with real-time broadcast join toasts.
* **`Watch.html`** — Live game spectator theater.

### Grandmaster Analysis & Automated Coaching Loop
* **`Analysis.html`** — **Unlimited Plain-English Game Review & Analysis:**
  * Powered by **Stockfish 19 WASM (`MultiPV 2`)** + **7-Piece Syzygy Endgame Tablebase API** (`tablebase.lichess.ovh/standard` when `<= 7` pieces remain) + automatic JS fallback.
  * Classifies moves (`Brilliant !!`, `Great !`, `Best ★`, `Book 📖`, `Good ✓`, `Inaccuracy ?!`, `Mistake ?`, `Blunder ??`), computes Chess.com-style CAPS accuracy & Game Rating, draws best-move SVG arrows, explains *why* moves failed/succeeded in plain English, supports **Retry Mistakes Mode**, and exports blunders straight to **Blunder Dojo**.
* **`Blunder-Dojo.html`** — Spaced-repetition mistake trainer that auto-captures blunders from Game Review and Bot matches, using a time-capped (`35ms`) tactical verifier so Chromebooks never freeze.
* **`Insights.html`** — Lifetime analytics dashboard (win rates by color/time control, accuracy trends, opening performance, and link to `Practice-Plan.html`).
* **`Practice-Plan.html`** — Automated personal study plan inspecting `botGames`, `blunderVault`, puzzle rating, and lessons to generate prioritized drills, a mini blunder preview board, and a checkable **20-Minute Daily Session** (`cfaPracticePlan_YYYY-MM-DD`).

### Openings, Academy & Encyclopedia
* **`Opening-Explorer.html`** — **Master Opening Explorer:** Queries Lichess's **2.5M+ Master Games API** (`explorer.lichess.ovh/masters`) with in-memory FEN caching and automatic fallback to the local **66,000+ Master Archive (`immortal-games.js`)**, paired with live **Stockfish 19** evaluation and 1-click **"Spar Position vs. Bot"** (`Play-Bot.html?fen=...`).
* **`Repertoire-Builder.html`** — **Personal Opening Repertoire & Quiz Trainer:** Build White & Black opening lines with coach notes in `localStorage` (`cfaOpeningRepertoireV1`), export JSON backups, and drill lines in **Spaced-Repetition Quiz Mode** with streak tracking.
* **`Openings.html` + 41 Dedicated Opening Pages** (`Sicillian.html`, `Italian.html`, `Ruy-Lopez.html`, `London.html`, `Queens-Gambit.html`, `French.html`, `Caro-Kann.html`, `Kings-Indian.html`, `Nimzo-Indian.html`, etc.) — Interactive move lists, traps, and mainlines with clickable board popups.
* **`Learn.html` / `Lessons.html`** — Structured interactive academy curriculum with board challenges and certification exams (`examsDone`).
* **`Train.html`** — Endgame & Tactical Drill Studio (opposition, Lucena/Philidor, checkmate patterns).
* **`Chess-Rules.html` & `History-of-Chess.html`** — Complete illustrated rules reference and chess history timeline.

### Puzzles, Arcade & Community
* **`Puzzle.html` / `Puzzles.html`** — Rated tactical puzzles with Elo progression (`clubPuzEloPersistent`).
* **`Puzzle-Rush.html`** — Timed 3-minute / 5-minute / Survival tactical sprint (`clubRushBest_3min`).
* **`Daily-Puzzle.html`** — Daily global puzzle challenge with streak rewards.
* **`Puzzle-Maker.html`** — Custom puzzle creator & community cloud publisher.
* **`Guess-Elo.html`** — **Guess the Elo Arcade:** Plays clips from the 66k Master Archive and real club games with **Stockfish 19** live eval bar and key-moment blunder highlights.
* **`Account.html`** — Player profile, 18 Board Themes, 10 Piece Styles, 8 Sound Packs, 7 Move Animations, Match History replay board, and **Verified External Chess.com & Lichess Stats/PGN Importer**.
* **`Friends.html` / `Leaderboard.html` / `Legal.html`** — Social friends list, real-time DMs/group chat, club leaderboards, and privacy/terms.

---

## 3. Stockfish 19 WASM & Tablebase Configuration

Both Stockfish files live in `/stockfish/` (and/or root):
* `stockfish/stockfish-19-lite-single.js`
* `stockfish/stockfish-19-lite-single.wasm`

**Standard Worker Initialization Pattern Used Across Pages:**
```javascript
var worker = new Worker('stockfish/stockfish-19-lite-single.js#stockfish-19-lite-single.wasm');
// Fallback path if hosted at root: 'stockfish-19-lite-single.js#stockfish-19-lite-single.wasm'
// Warmup timeout: 6000ms -> on timeout/error, seamlessly falls back to local JS engine.
```

---

## 4. Supabase Database Schema & Row-Level Security (RLS) SQL

Run these exact SQL commands in the **Supabase SQL Editor** to provision or audit all tables, indexes, and strict **Row-Level Security (RLS)** policies for **Chess For All**:

```sql
-- ============================================================================
-- 1. EXTENSIONS & CORE TABLES
-- ============================================================================
create extension if not exists "pgcrypto";

-- Main Club Users & Account State Table (keyed by lowercase username)
create table if not exists public.club_users (
  username text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Community Puzzles & Custom Bots Table
create table if not exists public.club_puzzles (
id text primary key,
data jsonb not null default '{}'::jsonb,
created_at timestamptz not null default now()
);
-- Live Multiplayer Rooms & Arenas Table
create table if not exists public.club_rooms (
id text primary key,
data jsonb not null default '{}'::jsonb,
updated_at timestamptz not null default now()
);
-- Fair Play Anti-Cheat Reports Table
create table if not exists public.fair_play_reports (
id uuid primary key default gen_random_uuid(),
username text not null,
accuracy numeric(5,2) not null default 0,
reason text not null,
status text not null default 'open' check (status in ('open', 'dismissed', 'banned')),
created_at timestamptz not null default now()
);
-- ============================================================================
-- 2. INDEXES FOR FAST, LOW-EGRESS QUERIES
-- ============================================================================
create index if not exists idx_club_users_updated_at on public.club_users (updated_at desc);
create index if not exists idx_club_puzzles_created_at on public.club_puzzles (created_at desc);
create index if not exists idx_club_rooms_updated_at on public.club_rooms (updated_at desc);
create index if not exists idx_fair_play_status on public.fair_play_reports (status, created_at desc);
-- ============================================================================
-- 3. ENABLE ROW-LEVEL SECURITY (RLS) ON ALL TABLES
-- ============================================================================
alter table public.club_users enable row level security;
alter table public.club_puzzles enable row level security;
alter table public.club_rooms enable row level security;
alter table public.fair_play_reports enable row level security;
-- ============================================================================
-- 4. RLS POLICIES (ANON + AUTHENTICATED SESSIONS)
-- Note: Chess For All uses Supabase Anonymous Sign-Ins (auth.role() = 'authenticated')
-- with client-side PBKDF2 password verification and single-row delta updates.
-- ============================================================================
-- CLUB_USERS POLICIES
drop policy if exists "club_users_select_all" on public.club_users;
create policy "club_users_select_all"
on public.club_users for select
using (auth.role() in ('anon', 'authenticated'));
drop policy if exists "club_users_insert_valid" on public.club_users;
create policy "club_users_insert_valid"
on public.club_users for insert
with check (
auth.role() in ('anon', 'authenticated')
and length(trim(username)) between 2 and 24
and jsonb_typeof(data) = 'object'
);
drop policy if exists "club_users_update_valid" on public.club_users;
create policy "club_users_update_valid"
on public.club_users for update
using (auth.role() in ('anon', 'authenticated'))
with check (
auth.role() in ('anon', 'authenticated')
and length(trim(username)) between 2 and 24
and jsonb_typeof(data) = 'object'
);
-- Block direct DELETE from client (admin bans set bannedReason inside JSON)
drop policy if exists "club_users_no_delete" on public.club_users;
create policy "club_users_no_delete"
on public.club_users for delete
using (false);
-- CLUB_PUZZLES (CUSTOM PUZZLES & CUSTOM BOTS) POLICIES
drop policy if exists "club_puzzles_select_all" on public.club_puzzles;
create policy "club_puzzles_select_all"
on public.club_puzzles for select
using (auth.role() in ('anon', 'authenticated'));
drop policy if exists "club_puzzles_insert_valid" on public.club_puzzles;
create policy "club_puzzles_insert_valid"
on public.club_puzzles for insert
with check (
auth.role() in ('anon', 'authenticated')
and length(trim(id)) between 3 and 80
and jsonb_typeof(data) = 'object'
);
drop policy if exists "club_puzzles_update_valid" on public.club_puzzles;
create policy "club_puzzles_update_valid"
on public.club_puzzles for update
using (auth.role() in ('anon', 'authenticated'))
with check (auth.role() in ('anon', 'authenticated'));
-- CLUB_ROOMS (MULTIPLAYER & ARENAS) POLICIES
drop policy if exists "club_rooms_select_all" on public.club_rooms;
create policy "club_rooms_select_all"
on public.club_rooms for select
using (auth.role() in ('anon', 'authenticated'));
drop policy if exists "club_rooms_upsert_all" on public.club_rooms;
create policy "club_rooms_upsert_all"
on public.club_rooms for insert
with check (auth.role() in ('anon', 'authenticated') and length(trim(id)) between 2 and 64);
drop policy if exists "club_rooms_update_all" on public.club_rooms;
create policy "club_rooms_update_all"
on public.club_rooms for update
using (auth.role() in ('anon', 'authenticated'));
drop policy if exists "club_rooms_delete_stale" on public.club_rooms;
create policy "club_rooms_delete_stale"
on public.club_rooms for delete
using (auth.role() in ('anon', 'authenticated'));
-- FAIR_PLAY_REPORTS POLICIES
drop policy if exists "fair_play_insert_any" on public.fair_play_reports;
create policy "fair_play_insert_any"
on public.fair_play_reports for insert
with check (
auth.role() in ('anon', 'authenticated')
and length(trim(username)) between 2 and 24
and status = 'open'
);
drop policy if exists "fair_play_select_all" on public.fair_play_reports;
create policy "fair_play_select_all"
on public.fair_play_reports for select
using (auth.role() in ('anon', 'authenticated'));
drop policy if exists "fair_play_update_status" on public.fair_play_reports;
create policy "fair_play_update_status"
on public.fair_play_reports for update
using (auth.role() in ('anon', 'authenticated'))
with check (status in ('open', 'dismissed', 'banned'));
-- ============================================================================
-- 5. OPTIONAL: AUTO-CLEANUP OLD MULTIPLAYER ROOMS (> 24 HOURS) TO SAVE STORAGE
-- ============================================================================
create or replace function public.cleanup_stale_club_rooms()
returns void
language sql
security definer
as $$
delete from public.club_rooms
where updated_at < now() - interval '24 hours';
$$;
```

5. LocalStorage Key Reference (For Cross-Page Sync)


Key	Purpose
chessSiteCurrentUser	Active logged-in username (lowercase).
chessSiteUsersDB	Cached dictionary of user profiles, ratings, botGames, blunderVault, lessonsDone, examsDone, and studioPrefs.
clubPuzEloPersistent / clubOnlineEloPersistent	Persistent Puzzle and Online ratings across sessions.
clubBlunderVault / clubRemovedBlunders	Unmastered and mastered Blunder Dojo drill positions.
clubDailyStreakCount / clubDailyStreakLastDate	Daily site activity streak counter (unlocks Pink Flame at 50 days).
cfaOpeningRepertoireV1	Saved White & Black opening lines and notes for Repertoire-Builder.html.
cfaPracticePlan_YYYY-MM-DD	Daily 3-step training checklist state for Practice-Plan.html.
chessSiteBoardTheme / chessSitePieceStyle	Active board color theme (18 options) and SVG piece style (16 options).
clubMoveAnim / clubSoundMove / clubSoundCapture / clubSoundMate	Active piece animation mode and Web Audio sound pack preferences.
chessPendingAnalysisPgn	Handoff PGN buffer when clicking "Analyze Game" from Play-Bot, Guess the Elo, or Opening Explorer.


6. Deployment & Maintenance Notes

• Hosting: Static GitHub Pages (main branch root). No build step (npm / webpack) is required—every .html and .js file runs natively in the browser.
• SEO: Whenever adding a new .html page, add its canonical URL (https://chessforall.org) to sitemap.xml and request re-indexing in Google Search Console.
