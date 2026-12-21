
♟️ Chess For All — Master Engineering, SQL, Design & Audit Bible


1. Platform Vision, Mission & Architectural Philosophy

Chess For All is a 100% free, zero-paywall, zero-ad, school-ready chess education, training, and live competition platform built to rival Chess.com Diamond, Lichess, and Chessable Pro in a single self-contained web application.
• Zero Paywalls, Forever: Unlimited Stockfish 19 WASM game reviews, Syzygy 7-piece endgame tablebases, FSRS spaced-repetition trainers, 2.5M+ master game opening explorer, 380+ interactive skill-tree lessons, 60 playable chess variants, Role-Neutral Classrooms, and custom bot/puzzle studios are completely free for every student, school club, and self-taught player.
• School, Chromebook & Offline Engineered: Zero external npm/React/CDN dependencies, zero blocked third-party scripts, lightweight Staunton vector SVGs, local Web Workers (stockfish/stockfish-19-lite-single.js), local 66,000+ master games (immortal-games.js), local puzzle bank (puzzles(2).json), automatic document.hidden tab-throttling protection, and a full Offline PWA Service Worker (sw.js + manifest.json).
• Closed-Loop Adaptive Improvement Pipeline:
	1. Play (Play-Bot.html / Play-Online.html / Variants.html): Records completed games into user.botGames with exact playerColor ('W' or 'B'), gameType ('online' or 'bot'), moves, pgn, and date.
	2. Analyze (Analysis.html): Stockfish 19 MultiPV=2 + Syzygy 7-piece tablebases classify every move (!!, !, ★, 📖, ✓, ?!, ?, ??), calculate CAPS logistic accuracy & Game Rating (estElo), and export real tactical mistakes (i >= 7) into blunderVault.
	3. Retain (Blunder-Dojo.html & Repertoire-Builder.html): The FSRS (Free Spaced Repetition Scheduler) tracks memory stability (fsrsStability), difficulty (fsrsDifficulty), repetitions (fsrsReps), and due timestamps (nextReviewAt), surfacing Due Now ⏰ positions at optimal forgetting thresholds with interactive recall grading (Again, Hard, Good, Easy) and plain-English Grandmaster tactical explanations.
	4. Adapt & Organize (Practice-Plan.html, Insights.html & Classroom.html): Live telemetry drives #1 Priority (with an interactive mini-blunder solver board), the 4-Pillar Skill Radar, 7-day consistency streaks, rating/color analytics, and live classroom assignments.

2. Design System & Visual Identity ("Obsidian Mint Studio")

Every page strictly adheres to these CSS tokens and layout rules:
• Surface Hierarchy:
	• Page Canvas: #16161b (Deep Obsidian) or radial-gradient(circle at top right, #1b202c 0%, #111217 65%) on flagship views (Lessons.html, index.html).
	• Primary Card: #1e1e24 with 1px solid #3c4043 border and border-radius: 12px–18px.
	• Elevated Panel / Control: #25252e or #2b2b36.
	• Inset Well / Stat Pill / Code Box: #14151c or #16161b with 1px solid #2e3039.
	• Coach & Status Callout: #16161b with border-left: 4px solid #7fffd4 (#ef5350 / #ca3431 on errors; #4caf50 on success).
• Brand Color Tokens:
	• Electric Aquamarine (#7fffd4): Primary CTA buttons (color: #16161b; font-weight: 900), active tabs, positive evals, headings (#64e6bc hover).
	• Championship Gold (#ffd54f): Elo ratings, mastery crests, hints, streaks, classroom assignments, and Due Now ⏰ pills.
	• Alert Coral (#ff7f7f / #ca3431 / #ff5252): Blunders, resignations, low clock warnings (<= 15s), and sidebar notification pills.
	• Emerald Success (#4caf50 / #69f0ae): Mastered lessons, solved drills, and accuracy wins.
• Typography, Sidebar Clearance & Mobile Breakpoints:
	• Fonts: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (font-weight: 800–900 on headers/buttons); monospace for FEN, PGN, clocks, and evals.
	• Desktop Clearance: Every page includes <script src="sidebar.js"></script> and sets body { padding-left: 82px–88px; } to clear the fixed 60px collapsed sidebar (220px expanded on hover).
	• Mobile (<= 900px / <= 680px): Collapses grids to 1fr, sets body { padding: 62px 10px 84px 10px !important; }, sizes boards to min(90vw, 400px), forces font-size: 16px on <input>/<select>/<textarea> (preventing iOS Safari auto-zoom), and sets min-height: 40px + touch-action: manipulation on buttons.

3. Global Systems & Shared Runtime Contracts (auth.js, sidebar.js, chess-core.js & sw.js)

Every HTML page loads auth.js and sidebar.js (which auto-inject chess-core.js, manifest.json, and sw.js). Never duplicate or break these global contracts:

A. auth.js — Authentication, Hybrid Sync & Telemetry API

• Local Storage Keys:
	• chessSiteCurrentUser: Lowercase username string of logged-in player (empty string if guest).
	• cfaSessionPassHash_<user>: Session SHA-256 password hash used to authenticate private RPC reads/writes without storing plaintext passwords.
	• chessSiteUsersDB: JSON dictionary mapping lowercase usernames to full user objects (username, displayName, elo, onlineElo, botElo, peakPuzElo, peakOnlineElo, peakBotElo, botGames, blunderVault, removedBlunders, lessonsDone, examsDone, trainProgress, visionStats, studioPrefs, friends, friendRequests, dms, achievements, dailySolved, lessonCoach, variantStats, tournamentMedals, guessEloStats).
	• cfaMyClassrooms_<user>: Cached classrooms owned or joined by the user (powers instant cross-page teacher assignment banners).
	• clubPuzEloPersistent, clubOnlineEloPersistent, clubBotEloPersistent: Persistent rating fallbacks.
	• clubBlunderVault & clubRemovedBlunders: Local blunder vault & cleared blunder ID list.
• Global Methods Exposed on window:
	• window.ChessAuth.getCurrentAccount() / getUser() / getUsers() / saveUsers(db, delta) / syncFromCloud() / deleteAccount(key)
	• window.ClubDB.ready, window.ClubDB.url, window.ClubDB.key, window.ClubDB.ensureSession(), window.ClubDB.getHeaders(prefer), window.ClubDB.getSingleUser(key, passHash), window.ClubDB.upsertUsers(db, delta), window.ClubDB.deleteUser(key), window.ClubDB.getRoom(code), window.ClubDB.saveRoom(code, payload)
	• window.recordBotGame(gameObj) — appends completed games to user.botGames with playerColor ('W'/'B'), gameType ('online'/'bot'), moves, pgn, date.
	• window.recordClubBlunder(blunderObj) — deduplicates blunders, ignores removedBlunders, and syncs blunderVault.
	• window.calculateEloDelta(myElo, oppElo, score, kFactor) — standardized Elo rating delta calculator.
	• window.isCleanClubText(str) — school-safe profanity, slur, email, and phone-number moderation filter.
	• window.ClubAntiCheat — match accuracy, tab-visibility switch, and move-cadence variance telemetry reporter.

B. chess-core.js — Unified Chess Engine & FSRS Library (window.ChessCore)

• Single-source-of-truth engine exposing START_FEN, UNI, PIECE_VAL, parseFEN, toFEN, posKey, pseudoMoves, stepMove, isSquareAttacked, inCheck, legalMoves, perft, toSan, moveToUci, uciToMove, and fsrsStep.

C. sidebar.js — Themes, SVG Pieces, Pro Ergonomics, Audio, Student Banners & Smart Alerts

• 18 Board Themes (localStorage.chessSiteBoardTheme) & 16 Custom Staunton SVG Piece Themes (localStorage.chessSitePieceStyle) via MutationObserver glyph upgrade.
• Pro Board Ergonomics (installProBoardErgonomics): Pointer drag-and-drop with .cfa-ergo-ghost, multi-color right-click/Shift arrows & square highlights (Red, Blue, Yellow, Green + L-shaped knight polylines), premoves (#onlineBoard, #tbl, .vr-board), and universal keyboard shortcuts (ArrowLeft, ArrowRight, F, Space).
• Procedural Web Audio FX (window.ClubFX): 8 sound packs (wood, marble, pop, cyber, sword, piano, retro, taiko) + 7 WAAPI move animations (slide, classic, arc, battle, warp, crosshair, drop).
• FSRS-Aware Sidebar Alert Badges (window.refreshCfaSidebarAlerts) & Student Assignment Banners (renderStudentClassBanner): Displays due Blunder Dojo drills, unread social pings, daily puzzle status, live arenas/games, and active classroom assignments on index.html and Practice-Plan.html.

D. manifest.json & sw.js — Offline-First Progressive Web App (PWA)

• Pre-caches all 25 HTML pages, Style.css, favicon.svg, auth.js, sidebar.js, chess-core.js, puzzles(2).json, and Stockfish 19 WASM binaries (chess-for-all-v1) so the entire app installs natively on Chromebooks, iOS, Android, and desktop OSes and works 100% offline.

4. Supabase SQL Backend, Hardened RLS Security, WebSockets & Egress Protection

All cloud persistence, live multiplayer games, classrooms, tournaments, and anti-cheat reporting run on Supabase (Postgres + Realtime WebSockets) via window.ClubDB (auth.js).

A. Complete Hardened Postgres Table Schema

1. public.club_users (Player profiles, ratings, and synced JSON progress):
	• username (text, Primary Key — always normalized to lowercase .trim().toLowerCase())
	• data (jsonb — stores username, displayName, passwordHash, elo, onlineElo, botElo, peakPuzElo, peakOnlineElo, peakBotElo, botGames, blunderVault, removedBlunders, lessonsDone, examsDone, trainProgress, visionStats, studioPrefs, friends, friendRequests, dms, achievements, dailySolved, lessonCoach, variantStats, tournamentMedals, guessEloStats)
* sync_version (integer, default 1 — optimistic concurrency lock)
* is_banned (boolean, default false)
* updated_at (timestamptz, default now())
2. public.club_leaderboard_view (Sanitized public view over club_users):
* Exposes only non-banned accounts (WHERE is_banned = false) with sensitive secrets (passwordHash, passwordEnc, passwordDisplay) stripped for safe public leaderboard & classroom roster reads.
3. public.club_classrooms (Role-neutral classrooms & chess clubs):
* code (text, Primary Key — CLASS-XXXX)
* owner_username (text, not null)
* title (text, not null)
* is_pro (boolean, default true)
* data (jsonb — stores code, owner, title, members up to 50, assignments, announcement, focusMode, activeArenaCode, createdAt)
* created_at & updated_at (timestamptz)
4. public.live_rooms (Live multiplayer games, matchmaking queue, and tournaments):
* code (text, Primary Key — CLUB-1234, QUEUE-<USER>-<ID>, GLOBAL_MATCH_QUEUE, REMATCH-<ID>, ARENA-<CODE>, VAR-<CODE>)
* data (jsonb)
* updated_at (timestamptz — upsert conflict target: ?on_conflict=code)
5. public.fair_play_reports (Automated anti-cheat telemetry from Play-Online.html):
* id (bigint / uuid, Primary Key), username (text), accuracy (numeric), reason (text), status (text, default 'open'), created_at (timestamptz)

B. Hardened Row-Level Security (RLS) & SECURITY DEFINER RPCs

• Zero Direct Table Access on Sensitive Tables:
	• public.club_users, public.club_classrooms, and public.club_school_keys have RLS enabled with FOR ALL USING (false) WITH CHECK (false), completely blocking raw REST SELECT, INSERT, UPDATE, and DELETE calls from anonymous clients.
• Password-Authenticated SECURITY DEFINER RPCs (POST /rest/v1/rpc/<fn_name>):
	• rpc_register_club_user(p_username, p_pass_hash, p_data) — atomically creates new accounts, prevents account overwrite hijacking, and enforces calibrated starting ratings (1100 Puzzle / 1000 Online / 1000 Bot).
	• rpc_get_club_user(p_username, p_pass_hash) — always strips passwordHash and redacts private fields (dms, chatGroups, friendRequests, sentRequests, blunderVault) unless p_pass_hash matches the stored SHA-256 hash.
	• rpc_sync_club_user(p_username, p_pass_hash, p_expected_version, p_patch, p_elo_delta) — verifies p_pass_hash, locks row (FOR UPDATE), strips privileged keys (passwordHash, isAdmin), and clamps all rating deltas server-side (±36 Online / ±45 Puzzle & Bot) within ``.
	• rpc_delete_club_user(p_username, p_pass_hash) — requires a verified SHA-256 password hash match before deleting a user row.
	• rpc_create_classroom, rpc_join_classroom, rpc_manage_classroom, and rpc_get_my_classrooms — enforce password-hash auth, atomic FOR UPDATE roster updates, 5-class/50-student limits, and organizer-only modification rights.

C. Realtime WebSocket Channels & Egress Protection Rules

1. Zero-Egress WebSocket Broadcasts (wss://<project>.supabase.co/realtime/v1/websocket with 25s Phoenix heartbeats):
	• realtime:club_live_lobby (event: 'lobby_pulse') — broadcasts active online player chips every 10s in Play-Online.html with 0 DB writes.
	• realtime:club_social_pulse (event: 'social_ping') — broadcasts instant friend requests, DMs, new signups, leaderboard updates, and live tournament toasts (arena_live) across all pages via sidebar.js.
	• realtime:chess_room_<code> & realtime:club_var_<code> — streams moves, draw offers, rematches, and connection heartbeats in real time.
	• realtime:club_class_<code> (event: 'class_refresh') — pushes live roster, announcement, assignment, and class tournament updates to all classroom members.
2. REST Polling & Payload Caps:
	• REST polling pauses automatically when document.hidden === true (Chromebook background-tab protection).
	• blunderVault is trimmed to max 30 entries, removedBlunders to max 60 entries, and chat threads to max 60 messages before syncing to Postgres.

5. Completed & Audited Platform Suite (25 / 25 Pages & Core Modules Verified)

Every single page and core module across Chess For All has passed full edge-case auditing (legal rules, castling-through-check, en passant pins, underpromotions, 3-fold repetition, timer race guards, Stockfish 19 UCI sync, FSRS scheduling, RLS security, XSS sanitization, and mobile responsiveness):
1. index.html: Homepage with real puzzle warmup (puzzles(2).json + heroGenId timer guard), XSS-safe Top Tacticians card, Command Center with smart Recommended Next Step action bar, auto-displayed Teacher Assignments, 8 interactive opening spotlights, and 16-mode showcase grid.
2. Play-Online.html: Real-time WebSocket multiplayer, matchmaking queue, 1-click invite links, premoves, arrows, mid-game reconnect, connection watchdog, and Fair-Play telemetry.
3. Play-Bot.html: Stockfish 19 WASM + Zobrist alpha-beta fallback across 8 calibrated Elo tiers (200–3200), Blunder Radar (>= 220cp warning), and ?fen= custom position launch.
4. Variants.html (60 Playable Variants): Searchable, category-filtered dropdown drawer (Official, Explosive, Armies, Rule-Twists) with 60 complete variants (Chess960, King of the Hill, Three-Check, Five-Check, Atomic, Nuclear Atomic, Horde, Mirror Horde, Racing Kings, Fog of War, Blindfold, Anti-Chess, Anti-King, Knightmate, Maharajah, Circe Rebirth with square-color home respawns, Kamikaze, Monster Chess double-move, Berolina Pawns, Torpedo Pawns, Double-Royal, Amazon Royale, Center Vortex Kings, Sudden Death, Ultimate Omega960, and 35 more) + underpromotion modal.
5. Analysis.html: Unlimited Stockfish 19 WASM MultiPV=2 + 7-Piece Syzygy Tablebases, CAPS accuracy, Game Rating (estElo), interactive eval sparkline, Retry Mistakes mode, and 1-click export to Blunder Dojo.
6. Blunder-Dojo.html: FSRS spaced-repetition engine with interactive recall grading (Again, Hard, Good, Easy), Stockfish 19 eval verification, Grandmaster Plain-English Tactical Coach (detecting forks, hanging pieces, passed pawns, and forced mates), X-Ray scanner, underpromotion picker, and 1-click export to Analysis.html (1. <playedSan>).
7. Repertoire-Builder.html: FSRS opening repertoire trainer (Due Now ⏰ prioritization), PGN import (rbImportPgnLine), per-line drilling, JSON backup, and Spar vs. Bot.
8. Opening-Explorer.html: 2.5M+ Master games explorer + local fallback with live Stockfish 19 best-move arrow and 1-click Save to Repertoire.
9. Lessons.html: 380+ interactive lessons across 6 skill trees, 6 Mastery Final Exams (>= 8/10 for Section Crests), and 6 switchable GM Coaches.
10. Train.html: 41 opening mainlines, 12 opening traps, 32 Stockfish 19 defended endgames with 3-Star Move-Par, and 30s Blindfold Coordinate Sprint.
11. Practice-Plan.html: Interactive Mini-Blunder Warm-Up board, 4-Pillar Skill Radar, 7-day consistency streak, and unified FSRS Due Now queue.
12. Insights.html: Filterable analytics studio (Best Win Streak, White vs. Black splits, blunder piece radar, time-of-day win rates, and Elo curves).
13. Puzzle.html: Rated tactical puzzles (puzzles(2).json) with theme filtering, SVG hint arrows, underpromotions, and persistent Elo.
14. Puzzle-Rush.html: Unlimited 3-Min, 5-Min, and Survival Rush with combo streak bonuses, 3 strikes, and high-score cloud sync.
15. Daily-Puzzle.html: Daily midnight-rollover puzzle challenge with calendar archive and streak flame updates.
16. Puzzle-Maker.html: Custom board editor (FEN validation, king/pawn guards), up to Mate-in-6 solution recording, Stockfish 19 solution verifier, and community feed.
17. Bot-Maker.html: Custom personality bot studio with 5 playstyle sliders, avatar picker, and custom trash-talk triggers.
18. Classroom.html: 100% free, role-neutral dual-mode hub to join (CLASS-XXXX) or organize up to 5 classrooms (50 members each) with live sortable progress matrices, 1-click assignments, announcements, printable whiteboard join posters, CSV gradebook export, and 1-click class tournaments.
19. Arena.html: Live Swiss, Arena, and Knockout tournaments with WebSocket scoreboards and automatic Play-Online.html result reporting.
20. Friends.html: Real-time friend search, incoming/outgoing requests, DMs & group chat with seasonal reactions, 1-click time-control challenges (3+0, 5+0, 10+0, 15+10), inline mini-FEN board sharing, and isCleanClubText filtering.
21. Watch.html: Live game spectator hub with real-time move streaming, Stockfish 19 eval bar, and 66,000+ Immortal GM classics.
22. Leaderboard.html: 9-category leaderboard (Puzzles, Puzzle Rush, Online, Bot, dynamic Variants (60), Medals, Guess Elo, Streaks, Wins) with Top-3 Champions Podium, search, and 📍 My Rank.
23. Guess-Elo.html: Interactive rating estimation arcade with accuracy streaks and bullseye tracking.
24. Account.html: Profile & title customization, Appearance & Battle Studio (18 board themes, 16 SVG piece sets, 7 animations, 8 sound packs), Game History search/filter, Replay modal (ArrowLeft/ArrowRight/Flip), and .json account backup/restore.
25. tests.html: 19-point automated Perft, FSRS, Stockfish 19 WASM, Supabase RPC, moderation, and 24-page HTTP 200 diagnostic suite.

6. Zero-Cost High School Growth Playbook (Right Now)

Because engineering is complete and infrastructure costs $0/month, focus 100% of effort on organic user and school-club adoption:
1. Seed Your Home School Club First:
	• Create a classroom in Classroom.html for your school chess club or friend group, print the Whiteboard Join Poster, assign a weekly Lessons.html goal, and host a 4-round Swiss tournament in Arena.html.
2. School & Library Chess Advisor Outreach (Highest-Leverage Channel):
	• Email middle school, high school, and public library chess club advisors in your city and state. Highlight the 3 unbeatable advantages for schools:
		1. 100% Free Forever (saves school clubs $500–$2,000/yr vs. ChessKid/Chess.com).
		2. Zero Ads & Chromebook Unblocked (self-contained static assets with no external ad trackers or student email requirements).
		3. All-in-One Classroom & Tournament Tools (CLASS-XXXX join codes, live progress matrix, CSV gradebook export, and 1-click Swiss pairings).
3. Viral Student Loops:
	• Encourage players to share 1-Click DM Time-Control Challenges, Inline FEN Boards, Custom Bots (Bot-Maker.html), and Custom Puzzles (Puzzle-Maker.html) with friends at other schools.
4. Near-Zero Maintenance Cadence:
	• Keep compute 100% client-side (Stockfish WASM runs on users' devices), batch any small updates over school breaks, bump CACHE_NAME in sw.js when deploying updates, and run tests.html (19 / 19 green) before every GitHub push.

7. Future Enterprise Scale Roadmap (At 50,000+ Concurrent Users)

When traffic scales beyond free-tier static hosting into tens of thousands of simultaneous daily players, these upgrades unlock global commercial scale:
1. Dedicated Authoritative Game Server (Node.js / Rust WebSockets):
	• Move live clock countdowns, move validation, and Glicko-2 rating calculations off the browser onto stateful backend workers to guarantee zero clock-tampering and sub-50ms global matchmaking.
2. Automated CI/CD & Server-Side Anti-Cheat Pipeline:
	• Run tests.html Perft + Playwright end-to-end checks automatically on every GitHub Pull Request, and pair browser telemetry with server-side move-correlation ML models.
3. Multi-Branch Interactive Repertoire Tree (Repertoire-Builder.html v2):
	• Upgrade linear saved lines into a full branching variation graph with automatic FEN transposition detection and master win-rate overlays.
4. Native iOS & Android App Store Releases (Capacitor):
	• Package the PWA into native Apple App Store and Google Play binaries with push notifications for friend challenges, daily streaks, and tournament rounds.
5. Optional Institutional District Licensing & Patronage (Age 18+):
	• Add self-serve Stripe billing for optional School District Pro tiers (district-wide inter-school leagues and SSO integration) while keeping student access 100% free forever.

8. Mandatory Coding, Security & Output Chunking Rules

1. Strict Chunk Size Limit (< 75 Lines / ~7,500 Characters per Block):
	• Always deliver large file updates in sequential blocks (< 75 lines per block) or as targeted FIND / REPLACE WITH blocks so responses never truncate.
2. Zero External Dependencies / 100% Vanilla HTML, CSS & JS:
	• Keep every page completely self-contained without npm, React, or external CDNs. Always preserve window.ClubDB, window.ChessAuth, window.ChessCore, and window.ClubFX.
3. Mandatory Chess Engine Edge-Case Checklist:
	• Timer Race Protection: Always increment a generation counter (genId++) whenever loading a new puzzle, drill, or board state so pending setTimeout callbacks cannot corrupt a new position.
	• Full Legal Rules: Always enforce castling-through-check, en passant, threefold repetition, 50-move rule, insufficient material, and underpromotions (=N, =R, =B) alongside =Q.
	• Input & Mobile Guards: Ignore keyboard listeners when document.activeElement is INPUT, TEXTAREA, or SELECT, and ensure mobile viewports (<= 900px) stack cleanly with font-size: 16px inputs and min-height: 40px touch targets.
