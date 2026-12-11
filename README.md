♟️ ChessForAll — Project Documentary, Architecture & AI Collaboration Guide

Purpose of This Document: This README.md is the complete technical, architectural, and creative briefing for any AI assistant collaborating on ChessForAll. Read every rule, workflow convention, file map, and egress guardrail below before suggesting or writing a single line of code.

1. Identity, Mission & Sustainable Monetization

• Platform Name: ChessForAll
• Creator & Maintainer: Student developer & former 5th-grade international tournament champion (psmith@sageridge.org)
• Target Audience: Students, school chess clubs (anchored at Sage Ridge School in Reno, NV), Chromebooks, iPads, and mobile players everywhere.
• Core Mission: Deliver a 100% free, zero-paywall, school-firewall-safe chess playing, learning, tournament, and analysis platform that rivals and beats Chess.com's core toolkit—with zero subscriptions, zero paywalled lessons/puzzles/analysis, zero external CDNs, and zero blocked domains.
• Current Scale & Egress Capacity: Live in production with 28+ real launch users, engineered on Supabase's free tier (5 GB monthly egress cap) to comfortably handle 1,500–3,000+ daily active students (~10–15 KB per session).
• Monetization & Ad Guardrails (Zero Gameplay Interference):
	• Non-Intrusive Ad Slots Only: Ads are allowed on hub/directory pages (index.html, Leaderboard.html, Watch.html, History-of-Chess.html) but never inside active chessboard viewports (Play-Online.html, Play-Bot.html, Puzzle-Rush.html, Lessons.html) so mobile screens (360px+) never suffer misclicks or lag. Prefer lightweight static sponsor banners or firewall-safe ad slots that never break school Wi-Fi filters.
	• Zero-Paywall Core + Optional Revenue Streams: Every puzzle, lesson, tournament, and Depth-12 game review stays 100% free. Optional monetization includes Supporter Cosmetic Packs (profile borders, custom titles, bonus streak flames), 1-on-1 Coaching Bookings, School/Tournament Organizer Pro Branding, Physical Tournament Gear Affiliates (boards, clocks, books), and Community Server Tip Jars.

2. Strict AI Collaboration & Code-Handling Rules

The creator manages school, chores, two dogs, and ~3 hours/day of development directly on GitHub (main branch) without browser DevTools, relying on clean, surgical, copy-pasteable edits. Every AI response MUST obey these 6 rules without exception:
1. Talk Through & Confirm First ("Thinking Caps On"):
	• Before writing code for any multi-part feature, redesign, or cross-file hook, discuss the UX plan, trade-offs, and Supabase egress impact first. Wait for explicit confirmation before generating code.
2. Maximum ~150–200 Lines Per Code Block (Chunked Delivery):
	• Never dump a 400–1,200 line file in one message (long outputs get truncated or corrupted during copy-paste). Split larger files or updates into numbered sequential parts (Part 1 of 4, Part 2 of 4, etc.) of ≤ 150–200 lines each, waiting for "next" between parts.
3. Avoid Raw Bracket Literals & Raw URLs That Markdown Parsers Corrupt:
	• When writing JS arrays, regex character classes, or XML/SVG namespaces in chat, prefer new Array(...), .at(0), character-index checks, and new Array('http:', '', 'www.w3.org', '2000', 'svg').join('/') so markdown formatting never strips bracketed literals ([1400, 750] → ;) or truncates URLs (http://www.w3.org/2000/svg → http://w3.org).
4. Surgical Edits Over Full Rewrites When Possible:
	• For large existing files like sidebar.js (~1,200+ lines), auth.js, Play-Online.html, Account.html, and Analysis.html, provide exact Ctrl+F search anchors and small replacement blocks rather than rewriting the entire file.
5. Zero External Dependencies & No Style.css in New Pages:
	• 100% static Vanilla HTML / CSS / JS hosted on GitHub Pages (main branch).
	• No React/Vue build steps, no external fonts/CDNs, no Lichess APIs, and no third-party iframes (school firewalls block external chess/gaming domains).
	• Do NOT link Style.css in new/updated pages—global styling, board themes, SVG pieces, sound packs, PWA manifest, mobile drawer, and pro board ergonomics are injected automatically by sidebar.js.
6. 100% Mobile-Friendly & Zero-Error Standard:
	• Every page must work cleanly on desktop, Chromebooks, tablets, and narrow phones (360px+) using responsive CSS (min(88vw, 460px), grid-template-columns: repeat(8, 1fr)), never fixed pixel boards that overflow mobile screens.

3. Core Technical Architecture & Supabase Egress Guardrails


A. Database & Realtime WebSocket Guardrails

• Realtime WebSockets Over Polling (0 KB Read Egress):
	• Live multiplayer games (Play-Online.html, Variants.html, Watch.html) use realtime:chess_room_<code> (broadcast) and realtime:public:live_rooms (postgres_changes) with an initial snapshot query and 0 KB background polling.
	• Multi-group tournaments (Arena.html) sync standings, pairings, and bracket updates over realtime:arena_<code> (broadcast) with 0 KB polling.
	• Social pings, instant chat, friend requests, live lobby presence, new sign-up broadcasts (new_user), and live tournament announcements (arena_live) use realtime:club_social_pulse and realtime:club_live_lobby so open tabs update in < 200 ms with 0 bytes of database read egress.
• Minimal Write Headers (0 Bytes Response Egress):
	• All Supabase PATCH/POST writes (upsertUsers, saveRoom, upsertPuzzles) use Prefer: return=minimal (or resolution=merge-duplicates,return=minimal).
• Lightweight Public Views:
	• Public directories and leaderboards read from club_leaderboard_view (security_invoker = true, omitting heavy fields like passwordHash, dms, and blunderVault).
• Throttled Background Sync & Idle/Hidden Tab Protection:
	• auth.js syncs on initial page load and every 5 minutes (300000 ms) when active, pausing completely when document.hidden is true or after 15 minutes (900000 ms) of user inactivity.
	• Per-device caches (cfaLessonsDone_<user>, cfaExamsDone_<user>, cfaLessonCoach, clubBlunderVault, etc.) are cleared on logout/account switch (clearUserDeviceCache()) so shared school Chromebooks remain isolated per student.

4. Complete File & Feature Map


Shared Core Scripts (Loaded Across Pages)

• auth.js:
	• Local-first account system (chessSiteUsersDB, chessSiteCurrentUser) synced to Supabase club_users.
	• Hydrates cross-device stats on login (onlineElo, elo, botElo, unlockedAchievements, blunderVault, lessonsDone, examsDone, lessonCoach, tournamentMedals, studioPrefs).
	• Retractable Top-Right Account Pill (#chessUserBadge): Collapses via ▴/▾ into a compact corner pill ([Avatar 🔥Streak ▾]); expands to show username, .chess portable file export, Log Out, Daily Streak bar (50+ days unlocks Pink Flame), and live ☁️ X club users count.
	• Instant Broadcast (window.broadcastClubPulse): Pushes new_user, social_ping, and arena_live events across all open tabs.
• sidebar.js:
	• Hover-expandable left rail (60px → 220px) on desktop + slide-out mobile drawer (<= 680px).
	• Navigation Structure:
		• Home: index.html
		• Play ▾: Play-Online.html, Play-Bot.html, Variants.html
		• Puzzles ▾: Puzzle.html, Puzzle-Rush.html, Daily-Puzzle.html, Puzzle-Maker.html
		• Learn ▾: Lessons.html, Train.html, Openings.html, Blunder-Dojo.html, Analysis.html
		• Community ▾: Friends.html, Leaderboard.html, Watch.html
		• Tournaments (Standalone): Arena.html
		• Account: Account.html
		• More ▾: History-of-Chess.html, Legal.html
	• Global Visual & Audio Engine: Injects 16 SVG piece themes (CFA_SVG_THEMES), 18 board color themes, 8 WebAudio procedural sound packs (wood, marble, pop, cyber, sword, piano, retro, taiko), 8 move animations (classic, slide, arc, battle, warp, crosshair, drop, none), and text-presentation scrubbing (\uFE0E).
	• Zero-Egress Universal Alert Badges (.cfa-nav-badge): Live badges on sidebar links and parent dropdown headers for unread DMs/requests (Friends.html), unmastered blunders (Blunder-Dojo.html), unsolved daily puzzle (NEW on Daily-Puzzle.html), live club games (LIVE on Watch.html), live tournaments (LIVE + toast banner on Arena.html), and new achievements (! on Account.html).
	• Universal Pro Board Ergonomics (installProBoardErgonomics): Automatically upgrades every board across the site (#onlineBoard, #tbl, #puzBoard, #rushBoard, #dailyBoard, #tr-board, #ca-board, #ls-board, #theaterBoard, #cfaOpBoard, .pm-board, .vr-board) with:
		• 60fps Drag-and-Drop Pieces (with ghost piece preview) alongside full Click-to-Move support.
		• Multi-Color Tactical Arrows & Square Highlights (Shift + Drag, Right-Click Drag, or Two-Finger Tap Square A → Square B for trackpads; Coral Red default, 
		• Universal 1-Move Premoves (Play-Online.html, Play-Bot.html, Variants.html) with crimson square highlights, right-click cancel, and instant auto-execution.
