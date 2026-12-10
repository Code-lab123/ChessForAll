# ♚ Chess For All (`ChessForAll`) — Technical Architecture & Engineering Specification

**100% Free • Zero Paywalls • Zero External CDNs • Multi-School Scalable**  
**Production URL:** `https://github.io`  
**Maintainer / Creator:** 8th Grade Student Developer (`psmith@sageridge.org`)

---

## 🤖 MANDATORY RULES FOR AI ASSISTANTS (READ FIRST)

When assisting with, debugging, or generating code for this repository, **every AI assistant MUST obey these strict operational rules**:

1. **Chunked Code Delivery (Max 200 Lines)**: When outputting large files or multi-function rewrites, **never** paste more than **200 lines** in a single response. Split large files into numbered parts (`Part 1 of 3`, etc.) and wait for the user to say `"next"` or `"done"` before outputting the next chunk.
2. **Surgical Edits When User Pastes Existing Code (≤ 15 Lines)**: Whenever the user pastes an existing snippet of code from their file to ask for a fix or verification, respond **only** with the exact corrected replacement snippet of **15 lines or fewer** (plus clear line-anchor instructions). Never re-dump the entire file or surrounding functions.
3. **One Function / Step at a Time**: For multi-spot modifications across `auth.js` or HTML files, walk through **one function or one spot per message** with exact `Ctrl+F` search strings rather than dumping multiple edits at once.
4. **Never Link `Style.css`**: Never add `<link href="Style.css" rel="stylesheet">` to any HTML page. Every page uses self-contained dark-mode `<style>` rules paired with `auth.js` and `sidebar.js`.
5. **Zero External CDNs or Third-Party Scripts**: Never import external libraries (`cdnjs`, `jsdelivr`, `unpkg`, Google Fonts, QR APIs, etc.). School firewalls block external CDNs; all chess logic, audio synthesis, canvas rendering, and UI components must be 100% self-contained vanilla JS/CSS/HTML.
6. **Strict Dark-Theme Palette**:
   * Primary Canvas: `#16161b` | Surface / Cards: `#1e1e24` | Elevated Controls: `#2b2b36` | Borders: `#3c4043`
   * Primary Accent: `#7fffd4` (aquamarine/mint) | Highlights: `#ffd54f` (gold), `#ff7f7f` / `#ff5252` (alerts/losses), `#81b64c` (positive)
   * Text: `#ffffff` (primary), `#dcdcdc` (body), `#aaaaaa` / `#888888` (muted)
7. **Exact Case-Sensitive Paths**: GitHub Pages runs on Linux and is strictly case-sensitive (`Account.html`, `Legal.html`, `Play-Online.html`, `Play-Bot.html`, `Puzzle-Maker.html`, `Blunder-Dojo.html`, `Puzzle-Rush.html`, `Daily-Puzzle.html`, `History-of-Chess.html`).
8. **Unicode Chess Piece Rendering**: Always enforce `font-variant-emoji: text;` and `"Segoe UI Symbol", "Noto Sans Symbols", "DejaVu Sans", "Apple Symbols", sans-serif` on board squares so `♔♕♖♗♘♙♚♛♜♝♞♟` never render as colored OS emojis.

---

## 🎯 Creator Mission & Product Roadmap
* **Core Philosophy**: 100% free forever with zero paywalls, zero subscriptions, zero ads, and zero locked tiers. Built first and foremost as an elite chess training and learning environment (**Blunder Dojo**, **Puzzle Studio**, guided openings/endgames, Coordinate Vision, Game Theater) alongside competitive cross-school multiplayer.
* **Growth & `.com` Milestone**: Currently hosted on GitHub Pages (`code-lab123.github.io/ChessForAll/`) with a target of **1,000+ active student/club users** across multiple schools over the next 5–7 months before migrating to a custom `.com` domain.

---

## 🏗️ System Architecture & Backend Infrastructure

### 1. Supabase Configuration (`auth.js`)
* **Project URL**: `https://supabase.co` *(Note: Must NEVER include `/rest/v1/` or trailing slashes in `SUPABASE_URL`, as `ClubDB` appends `/rest/v1/...` and `/auth/v1/...`)*.
* **Publishable API Key**: `sb_publishable__oPBEXNpwM-uhv8hdDJTfA_CMsz9nJ6`.
* **Publishable Key Header Guard (`getAuthHeaders`)**: Because Supabase's `sb_publishable_...` keys are non-JWT strings (1 segment instead of a 3-part `eyJ...` JWT), `getAuthHeaders()` attaches `apikey: SUPABASE_ANON_KEY` on all requests and **only** attaches `Authorization: Bearer <token>` when `clubSupaAnonSessionV1` holds a valid, unexpired 3-part JWT (`token.split('.').length === 3`). Sending `Authorization: Bearer sb_publishable_...` triggers a PostgREST `401 Invalid JWT` error and is strictly prevented.

### 2. School-Wi-Fi Anonymous Auth & `429` Rate-Limit Resilience (`ensureAnonSession`)
* **Silent Anonymous Sign-Ins**: On initial load, `ensureAnonSession()` calls `POST /auth/v1/signup` with `{"data":{}}` to mint a cryptographic `auth.uid()` JWT stored in `localStorage['clubSupaAnonSessionV1']`.
* **Shared-IP Rate-Limit Backoff**: School networks route hundreds of Chromebooks through a single NAT IP, which can hit Supabase's ~30/hr anonymous signup IP rate limit (`HTTP 429`).
  * `clubSupaAnonSessionV1` is intentionally **excluded** from `USER_SCOPED_STORAGE_KEYS` so logging out or switching students on a shared Chromebook reuses the browser's existing JWT without minting a new one.
  * If `POST /auth/v1/signup` returns `429`, `_anonBackoffUntil` pauses auth signup retries for **5 minutes** (`300,000 ms`) while database operations continue seamlessly via the publishable key.

### 3. Shared-Device Session Isolation (`clearUserDeviceCache`)
* `localStorage.removeItem` and `localStorage.setItem` are intercepted in `auth.js` for `SESSION_KEY` (`chessSiteCurrentUser`). Whenever a user logs out, signs up, or switches accounts on a shared school Chromebook, `clearUserDeviceCache()` immediately purges all 18 user-scoped keys (`clubPuzEloPersistent`, `clubOnlineEloPersistent`, `clubBotEloPersistent`, `clubBlunderVault`, `clubUnlockedAchievements`, `clubRushBest_*`, `clubUserAvatar`, etc.) to prevent cross-student stat bleed.

---

## 🗄️ PostgreSQL Schema, Views, Triggers & RLS Security

### Tables
1. **`club_users`**:
   * `username text primary key` (with unique index `club_users_username_uidx`)
   * `data jsonb not null default '{}'::jsonb` (stores ratings, streaks, peak stats, capped `botGames` [max 25], capped `blunderVault` [max 30], `friends`, capped `dms` [max 60/thread], `groupChats`, `privacy`, `agreedTermsAt`, and one-way SHA-256 `passwordHash`)
   * `updated_at timestamptz default now()`
   * `owner_id uuid default auth.uid()`
2. **`club_leaderboard_view` (97% Egress-Reduction SQL View)**:
   * Server-side PostgreSQL view projecting only lightweight profile and rating fields (`username`, `displayName`, `avatar`, `elo`, `onlineElo`, `botElo`, `solved`, `attempts`, `rush3`, `rush5`, `rushSurv`, `bestStreak`, `onlineGames`, `botGamesCount`, `privacy`, `lastUpdated`) while stripping heavy arrays (`botGames`, `blunderVault`, `chats`).
   * Shrinks per-player payload from **~10 KB** down to **~0.35 KB** (~97% reduction).
3. **`club_puzzles`**:
   * `id text primary key`, `data jsonb`, `created_at timestamptz`, `owner_id uuid default auth.uid()`.
4. **`live_rooms`**:
   * `code text primary key` (with unique index `live_rooms_code_uidx`), `data jsonb`, `updated_at timestamptz`.
5. **`fair_play_reports`**:
   * `id bigint generated always as identity primary key`, `username text`, `opponent text`, `reason text`, `accuracy int`, `tab_switches int`, `pgn text`, `created_at timestamptz`.

### Security & Row-Level Security (RLS) Architecture
* **Zero Reversible Passwords**: Plain-text and base64-encoded passwords (`passwordEnc`, `passwordDisplay`) are completely eliminated from `auth.js` and `Account.html`. `ClubDB.upsertUsers()` actively strips both keys before `POST /rest/v1/club_users?on_conflict=username`. Only one-way SHA-256 hashes (`passwordHash`) are persisted.
* **Row Ownership (`owner_id` Triggers & RLS)**:
  * `BEFORE INSERT OR UPDATE` trigger (`stamp_and_lock_owner`) stamps `new.owner_id := auth.uid()` on insert and prevents transferring `owner_id` once claimed.
  * `club_users` & `club_puzzles`: `UPDATE` and `DELETE` policies enforce `owner_id is null or owner_id = auth.uid()`, while `INSERT` allows `with check (true)` so school-Wi-Fi `429` rate limits never block new student registrations.
  * `fair_play_reports`: Locked to `INSERT`-only (`for insert with check (auth.uid() is not null)`), preventing flagged players from reading or deleting cheat telemetry.

---

## ⚡ Egress & Bandwidth Guardrails (Supabase Free Tier: 5 GB/mo)
1. **Single-Row Reads on Non-Social Pages (`getSingleUser`)**: `syncFromCloud()` detects the active route; on all pages except `Leaderboard.html` and `Friends.html`, it queries `/rest/v1/club_users?username=eq.<key>&select=username,data` (1 row, ~10 KB) instead of scanning the table.
2. **SQL View on Leaderboard & Friends (`getAllUsers`)**: Queries `/rest/v1/club_leaderboard_view?select=username,data` with a 15-second cooldown (`FULL_SYNC_COOLDOWN_MS`), then refreshes only the active user's full row via `getSingleUser(curKey)` so local `botGames`/`blunderVault`/`chats` are never overwritten by the lightweight view.
3. **Scoped Upserts (`Prefer: return=minimal`)**: `ClubDB.upsertUsers()` filters strictly to `low === curKey`, rows modified within `< 12,000 ms`, or local-only accounts missing from cloud (`!cloudUsers[k]`), using `?on_conflict=username` and `return=minimal` (0 bytes response egress).
4. **Native WebSocket Realtime (`0 KB` DB Egress)**: `Play-Online.html` (`club_live_lobby` presence & move broadcasts) and `Friends.html` (`club_social_pulse` DM/request pings) transmit moves and notifications over Supabase Realtime WebSockets rather than database polling.

---

## 🌐 Custom `.com` Domain Migration Checklist
When migrating from `https://github.io` to a custom root `.com` domain:
1. **GitHub Pages Settings**: Add custom domain in Repository Settings → Pages (`CNAME`) and enable **Enforce HTTPS**.
2. **`404.html`**: Update `<base href="/ChessForAll/" />` to `<base href="/" />`.
3. **`index.html` Open Graph Tags**: Update `og:url` to `https://yourdomain.com` and `og:image` to `https://yourdomain.com`.
4. **`sitemap.xml` & `robots.txt`**: Replace `code-lab123.github.io/ChessForAll` with `yourdomain.com` across all `<loc>` entries and the `Sitemap:` directive.
5. **`flyer.html`**: Update `SITE_URL` to `https://yourdomain.com` and regenerate `qr.png` for the new `.com` URL.

---

## 📁 Complete File & Asset Inventory
* `index.html` — Club Command Center, live telemetry, PWA & Open Graph metadata
* `auth.js` — Anonymous JWT session manager, `ClubDB` REST client, `429` backoff, shared-device cache scrubber, Elo/Blunder helpers, Legal gate, and on-screen sync telemetry
* `sidebar.js` — Responsive navigation drawer, board/piece themes, Web Audio sound synthesizer, move animations, and PWA manifest injector
* `Account.html` — Profile stats, personal bests, 12-piece Unicode/image avatar picker, PGN game replay, opening repertoire analyzer, achievement badges, privacy controls, and self-service account deletion
* `Legal.html` — Comprehensive Terms of Use, Student/Youth Safety rules, Fair Play & Anti-Cheat Policy, UGC license, and Privacy Policy
* `Play-Online.html` — Real-time matchmaking queue, custom room codes, WebSocket presence, and fair-play telemetry
* `Blunder-Dojo.html` — Automated mistake extractor & interactive drill trainer with X-Ray Threat Vision
* `Puzzle-Maker.html` — Custom puzzle composer (board editor + FEN), Mate-in-6 recording, voting, and `?id=` deep links
* `Train.html`, `Puzzle.html`, `Puzzle-Rush.html`, `Daily-Puzzle.html`, `Play-Bot.html`, `Variants.html`, `Watch.html`, `Openings.html`, `Analysis.html`, `History-of-Chess.html`, `Leaderboard.html`, `Friends.html` — Core training, competitive, reference, and social modules
* `404.html`, `manifest.json`, `favicon.svg`, `robots.txt`, `sitemap.xml`, `flyer.html`, `qr.png` — Routing fallback, PWA, SEO, and offline printable club flyers
