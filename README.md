# ♟️ ChessForAll — Exhaustive Master Architecture, Design System & Future Vision

**ChessForAll** is a 100% static, firewall-safe, zero-paywall school and club chess platform built in pure HTML5, CSS3, and Vanilla ES5/ES6 JavaScript. Designed and engineered for **Sage Ridge School Chess Club** (contact: `psmith@sageridge.org`) to **surpass Chess.com Diamond** without paid subscriptions, external servers, CDNs, or heavy cloud database reads.

---
## 🌐 Live Website & Direct Mode Links
- **Play & Home:** [Chess For All Homepage](https://code-lab123.github.io/ChessForAll/index.html)
- **Live Multiplayer:** [Play Online](https://code-lab123.github.io/ChessForAll/Play-Online.html) · [Club Tournaments](https://code-lab123.github.io/ChessForAll/Arena.html) · [Chess Variants](https://code-lab123.github.io/ChessForAll/Variants.html)
- **Puzzles & Arcade:** [Rated Tactics](https://code-lab123.github.io/ChessForAll/Puzzle.html) · [Unlimited Puzzle Rush](https://code-lab123.github.io/ChessForAll/Puzzle-Rush.html) · [Daily Puzzle](https://code-lab123.github.io/ChessForAll/Daily-Puzzle.html) · [Puzzle Studio](https://code-lab123.github.io/ChessForAll/Puzzle-Maker.html) · [Guess the Elo](https://code-lab123.github.io/ChessForAll/Guess-Elo.html)
- **Analysis & Coaching:** [Depth-16 Game Review](https://code-lab123.github.io/ChessForAll/Analysis.html) · [Blunder Dojo](https://code-lab123.github.io/ChessForAll/Blunder-Dojo.html) · [Chess Insights](https://code-lab123.github.io/ChessForAll/Insights.html) · [Training Center](https://code-lab123.github.io/ChessForAll/Train.html) · [Lessons](https://code-lab123.github.io/ChessForAll/Lessons.html)
- **Opening Explorer (41 Guides):** [Browse All Openings](https://code-lab123.github.io/ChessForAll/Openings.html) · [Evans Gambit](https://code-lab123.github.io/ChessForAll/Evans-Gambit.html) · [King's Indian Defense](https://code-lab123.github.io/ChessForAll/kings-indian-defense.html) · [Smith-Morra Gambit](https://code-lab123.github.io/ChessForAll/smith-morra-gambit.html) · [Catalan Opening](https://code-lab123.github.io/ChessForAll/Catalan.html) · [Grünfeld Defense](https://code-lab123.github.io/ChessForAll/Grunfeld.html)

## 1. Product Vision & Strategic Philosophy

### Core Mission
Deliver every single tool locked behind a **Chess.com Diamond** subscription—plus viral community modes Chess.com doesn't even offer—completely free, instant, offline-resilient, and unblocked on school networks.

### How ChessForAll Surpasses Chess.com Diamond
1. **Unlimited Depth-16 Game Review (`Analysis.html`):** Full Alpha-Beta + Quiescence search with Zobrist Transposition Tables, Null-Move Pruning, Late Move Reductions (LMR), Aspiration Re-Search, interactive Evaluation Sparkline Graph, Plain-English Coach Explanations, and 1-click **"⚔️ Practice vs. Bot"** (`Play-Bot.html?fen=...&side=...`) from any position.
2. **Addictive Viral Arcade (`Guess-Elo.html`):** Built-in *Guess the Elo* game mode sampling from both a **66,000-game Master Archive** (`immortal-games.js`) and **anonymized Club Game Performance** matches, auto-playing from Move 1 or jumping into **♟️ Endgame Clips**, scoring true move-quality Game Performance Elo, and unlocking 9 dedicated achievements + the `🎭 ELO DETECTIVE` title.
3. **Free Diamond-Grade Analytics (`Insights.html`):** Full personal analytics studio breaking down White vs. Black win rates, Opening/Middlegame/Endgame phase performance, Blunder Piece & Danger-Zone diagnostics, Time-of-Day peak win hours, White/Black Opening Repertoire Matrix, Rating Radar Chart, and Personalized AI Coach Action Plan.
4. **Spaced-Repetition Blunder Training (`Blunder-Dojo.html`) + Real-Time Blunder Radar (`Play-Bot.html`):** Automatically captures user mistakes from Game Review and Bot matches, drills them with spaced repetition, and offers a toggleable **🛡️ Blunder Radar** during live bot practice.
5. **Zero-Egress Real-Time Multiplayer (`Play-Online.html`, `Arena.html`, `Variants.html`):** Instant room codes (`CFA-XXXX`, `VAR-XXXX`), Swiss/Arena club tournaments, Chess960, King of the Hill, Three-Check, and Atomic chess powered by ephemeral Supabase Realtime WebSockets (`0 KB` database egress).

---

## 2. Exact Design System & Color Schemes

### Global Dark UI Palette (Strict Hex Tokens)
Every interactive page uses this cohesive high-contrast dark studio palette:
- **Primary Page Canvas Background:** `#16161b` (Deep Obsidian Slate)
- **Primary Container / Card Background:** `#1e1e24` (Elevated Charcoal Card)
- **Secondary Panel / Sub-Card Background:** `#25252e` & `#2b2b36` (Interactive Surface)
- **Card & Input Borders:** `#3c4043` (Subtle Steel Border) and `#2e3039` (Inner Divider)
- **Primary Brand Accent (CTAs, Active Tabs, Mint Arrows, Win Bars):** `#7fffd4` (Electric Aquamarine / Mint) with dark text `#16161b` (`hover: #64e6bc`)
- **Secondary Gold Accent (Titles, Medals, Peak Stats, Warnings):** `#ffd54f` (Warm Trophy Gold)
- **Alert / Blunder / Opponent Capture Accent:** `#ff7f7f` (Soft Coral Red) and `#ca3431` (Blunder Crimson)
- **Primary Typography:** `#ffffff` (Crisp White), Secondary Muted Text: `#aaaaaa` / `#9aa0ad`, Font Stack: `system-ui, -apple-system, sans-serif` (and `monospace` for PGN/FEN/clocks).

### Move Classification Badge Colors (`Analysis.html`)
- **Brilliant (`!!`):** `#1baca6` (Teal)
- **Great Move (`!`):** `#5c8bb0` (Steel Blue)
- **Best Move (`★`):** `#96bc4b` (Lime Green)
- **Good Move (`✓`):** `#769656` (Forest Green)
- **Book Move (`📖`):** `#a88865` (Warm Parchment Brown)
- **Inaccuracy (`?!`):** `#f7c631` with `#161512` text (Amber Yellow)
- **Mistake (`?`):** `#e58f2a` (Tangerine Orange)
- **Blunder (`??`):** `#ca3431` (Crimson Red)

### All 18 Unlockable & Selectable Board Themes (`localStorage.chessSiteBoardTheme`)
Stored in `localStorage` and injected via CSS custom properties `--board-light` and `--board-dark` across `Play-Online.html`, `Play-Bot.html`, `Analysis.html`, `Guess-Elo.html`, `Puzzle.html`, `Train.html`, and `Account.html`:
1. **`green` (Default Club Tournament):** `['#eeeed2', '#769656']`
2. **`classic` (Wood Tournament):** `['#f0d9b5', '#b58863']`
3. **`blue` (Ice Tournament):** `['#dee3e6', '#8ca2ad']`
4. **`purple` (Royal Amethyst):** `['#e8e0f5', '#7b61a8']`
5. **`midnight` (Stealth Slate):** `['#9aa0a6', '#3c4043']`
6. **`walnut` (Grandmaster Mahogany):** `['#d7ba89', '#6f4e37']`
7. **`emerald` (Mint Studio):** `['#e3f5ee', '#2e8b6e']`
8. **`crimson` (Arena Red):** `['#f5dede', '#a63a3a']`
9. **`ocean` (Deep Pacific):** `['#d6eaf8', '#2874a6']`
10. **`coral` (Sunset Amber):** `['#fdebd0', '#d35400']`
11. **`cyber` (Neon Obsidian):** `['#2b2b36', '#14141a']`
12. **`sand` (Desert Dune):** `['#faf0ca', '#c29b61']`
13. **`goldobsidian` (VIP Gold & Black):** `['#d4af37', '#1c1c24']`
14. **`sakura` (Cherry Blossom):** `['#fce4ec', '#ad1457']`
15. **`arctic` (Glacier Frost):** `['#edf6f9', '#457b9d']`
16. **`matcha` (Zen Moss):** `['#e9edc9', '#606c38']`
17. **`volcanic` (Basalt Ash):** `['#4a4e69', '#22223b']`
18. **`blueprint` (Tactical Schematic):** `['#1d3557', '#0d1b2a']`

---

## 3. Strict Technical & Supabase Egress Rules

1. **Zero `Style.css` on Interactive Pages:** Never link `Style.css` on interactive game/tool pages—it breaks full-viewport responsive layouts and mobile touch targets. Every interactive page uses self-contained `<style>` rules and loads `auth.js` + `sidebar.js`.
2. **Zero External CDNs:** Never load `Stockfish.js` from external CDNs, Google Fonts, or external icon libraries—school firewalls block them. Keep all engines, SVG arrows, and `AudioContext` sound synthesis 100% inline.
3. **Supabase Free-Tier Egress Protection (`< 5 GB / month`):**
   - **NEVER** use `setInterval` REST polling against Supabase.
   - All live rooms (`Play-Online.html`, `Arena.html`, `Variants.html`, `Leaderboard.html`) use **ephemeral Supabase Realtime WebSocket Broadcasts** (`0 KB` database egress).
   - Database writes (`ChessAuth.saveUsers`) use `Prefer: return=minimal` (`0 bytes` response egress).
   - `Leaderboard.html` queries the lightweight SQL view `club_leaderboard_view` (`select=username,data` — omitting `dms`, `blunderVault`, and `passwordHash`).
4. **JavaScript Array Literal Safety:** Prefer `new Array(...)` and `.at(...)` where appropriate to prevent template/HTML parsers from corrupting bracket syntax.

---

## 4. Complete File & Feature Map

### Navigation & Core Infrastructure
- **`sidebar.js`**: Unified collapsible left rail (desktop) and bottom bar (mobile) with `More ▾` flyout containing `🎭 Guess the Elo` (`Guess-Elo.html`), `📊 Chess Insights` (`Insights.html`), `📜 History of Chess` (`History-of-Chess.html`), and `⚖️ Privacy & Terms` (`Legal.html`).
- **`auth.js`**: Local-first + Supabase cloud account sync (`chessSiteUsersDB`, `chessSiteCurrentUser`), `ChessAuth.saveUsers`, and `broadcastClubPulse`.
- **`immortal-games.js`**: 66,000+ master tournament PGN library exposed on `window.IMMORTAL_GAMES_LIBRARY`.

### Play & Competitive Modes
- **`Play-Online.html`**: Real-time PvP (`CFA-XXXX`), disconnect auto-forfeit recovery (`15s` grace timer), top/bottom captured piece & material advantage bars, rematch flow, and PGN export to `Analysis.html`.
- **`Play-Bot.html`**: 9 bot levels (`200` to `3200 Unbeatable`), top & bottom captured-piece strips (`#botCapturedStrip`, `#playerCapturedStrip`), toggleable **🛡️ Blunder Radar** (`quickTacticalEval` before/after candidate moves), and instant `?fen=...&side=w|b` auto-start vs. 1600 Master Bot.
- **`Variants.html`**: **Chess960**, **King of the Hill**, **Three-Check**, and **Atomic** (vs. Bot or Live Room), top/bottom material strips, **Threefold Repetition** draw detection (`variantRepCounts`), and `recordVariantWin()` leaderboard integration.
- **`Arena.html`**: Live Club Tournaments with Swiss/Arena pairings and Gold/Silver/Bronze medal awards (`user.tournamentMedals`).

### Analysis, Arcade & Analytics
- **`Analysis.html`**: Depth-16 Fast-Pruning engine, Zobrist TT (hashing board, turn, castling, and en-passant), interactive **Evaluation Sparkline Graph** (`#ca-spark`), compact scrollable move list (`108px`), **⚔️ Practice vs. Bot**, **Send Blunders to Dojo**, and 100% iPhone Safari responsive layout (`font-size: 16px` inputs, safe-area padding).
- **`Guess-Elo.html`**: Auto-plays from Move 1 or **♟️ Endgame Clips**, displays explicit `🎯 Guess ♔ WHITE's Elo` / `♚ BLACK's Elo` target banner, evaluates true move-quality Game Performance Elo (`tacSearch` + development/mate heuristics), shows a visual pin-gauge reveal card, and unlocks 9 achievements + `🎭 ELO DETECTIVE` title.
- **`Insights.html`**: Full analytics page with All/Online/Bot filter, KPI overview, White vs. Black split, Game Phase breakdown (Opening/Mid/End), Blunder Piece & Danger-Zone diagnostics, Time-of-Day win rates, White & Black Opening Repertoire Matrix (linking directly to each opening's guide), Rating Canvas Chart, and AI Coach Action Plan.
- **`Account.html`**: Profile hub, 50+ achievements across 7 categories (including **Guess the Elo Arcade**), **Earned Profile Title Selector** (`⚡ RUSHER`, `🧩 TACTICIAN`, `🎓 SCHOLAR`, `👑 VALEDICTORIAN`, `🥇 CHAMPION`, `🎲 MAVERICK`, `🔥 UNSTOPPABLE`, `🏛️ GRANDMASTER`, `🎭 ELO DETECTIVE`, `💎 CHESSFORALL LEGEND`), and Board/Piece Theme Studio.
- **`Leaderboard.html`**: Instant WebSocket-synced standings across **Puzzle Elo**, **Online Elo**, **Puzzle Rush**, **🎲 Variants**, **🏅 Medals**, and **⚔️ Wins**, rendering equipped profile titles (with gold/mint shimmer on `💎 CHESSFORALL LEGEND`).

---

## 5. Immediate Next Roadmap & Ready-to-Apply Upgrades

### Upgrade 1: Plain-English Tactical Coach Explanations in `Analysis.html`
Add buildCoachExplanation(prevEnt, ent) to Analysis.html so every mistake/inaccuracy/blunder explains why it failed in plain English (undefended piece, lower-value attacker, ignored threat on another square, missed mate-in-N, or missed winning capture/check) alongside the mint best-move arrow:
1. In Analysis.html, find inside caDraw():
javascript } else if (ent.cls) { if (ent.cls.k === 'blunder') borderCol = '#ca3431'; else if (ent.cls.k === 'mistake') borderCol = '#e58f2a'; else if (ent.cls.k === 'inaccuracy') borderCol = '#f7c631'; else if (ent.cls.k === 'brilliant') borderCol = '#1baca6'; nt.innerHTML = varBanner + '<b>' + ent.san + '</b> is <b>' + ent.cls.lbl + '</b>' + (prevEnt && prevEnt.best && prevEnt.best !== ent.san ? ' · Best move was <b>' + prevEnt.best + '</b> (shown with mint arrow).' : ' — optimal choice!'); 
2. Replace with:
javascript } else if (ent.cls) { if (ent.cls.k === 'blunder') borderCol = '#ca3431'; else if (ent.cls.k === 'mistake') borderCol = '#e58f2a'; else if (ent.cls.k === 'inaccuracy') borderCol = '#f7c631'; else if (ent.cls.k === 'brilliant') borderCol = '#1baca6'; var whyTxt = buildCoachExplanation(prevEnt, ent); nt.innerHTML = varBanner + '<b>' + ent.san + '</b> is <b>' + ent.cls.lbl + '</b> — ' + whyTxt + (prevEnt && prevEnt.best && prevEnt.best !== ent.san ? ' Best was <b>' + prevEnt.best + '</b>.' : ''); 
3. Paste buildCoachExplanation right above function caDraw() { in Analysis.html:
```javascript
function buildCoachExplanation(prevEnt, ent) {
if (!prevEnt || !ent) return 'solid positional continuation.';
var k = ent.cls ? ent.cls.k : 'good';
var wMoved = (caIdx % 2 === 1);
var stBefore = parseF(prevEnt.fen);
var stAfter = parseF(ent.fen);
var oppInCheck = inCheck(stAfter, !wMoved);
var pNames = { p: 'pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
var movedPc = stBefore.b[ent.from] ? (pNames[stBefore.b[ent.from].toLowerCase()] || 'piece') : 'piece';
var destSqName = sqN(ent.to);if (k === 'book') return 'standard opening theory developing toward the center.';
if (k === 'brilliant') return 'a bold tactical sacrifice that breaks open the opponent's defenses!';
if (k === 'great') return 'the only move that keeps your advantage under pressure!';
if (k === 'best') return oppInCheck ? 'delivers check while maintaining maximum pressure.' : 'the strongest engine continuation.';
if (k === 'good') return 'a playable move, though slightly less active than the top engine line.';if (ent.mate !== null && ((wMoved && ent.mate < 0) || (!wMoved && ent.mate > 0))) {
return 'this allows forced checkmate in ' + Math.abs(ent.mate) + ' move' + (Math.abs(ent.mate) === 1 ? '' : 's') + '!';
}
if (prevEnt.mate !== null && ((wMoved && prevEnt.mate > 0) || (!wMoved && prevEnt.mate < 0))) {
return 'you missed a forced mate-in-' + Math.abs(prevEnt.mate) + ' attack!';
}var oppMoves = legalMoves(stAfter);
var attackers = oppMoves.filter(function(m) { return m.to === ent.to; });
if (attackers.length > 0 && movedPc !== 'pawn') {
var testCap = stepMove(stAfter, attackers);
var recaptures = legalMoves(testCap).filter(function(m) { return m.to === ent.to; });
if (!recaptures.length) {
return 'moving your ' + movedPc + ' to ' + destSqName + ' leaves it undefended to capture!';
}
var attPcVal = VAL[stAfter.b[attackers.from].toLowerCase()] || 100;
var myPcVal = VAL[stAfter.b[ent.to].toLowerCase()] || 300;
if (attPcVal < myPcVal) {
return 'your ' + movedPc + ' on ' + destSqName + ' can be won by a lower-value ' + (pNames[stAfter.b[attackers.from].toLowerCase()] || 'piece') + '!';
}
}var bigOppCap = oppMoves.find(function(m) { return stAfter.b[m.to] && (VAL[stAfter.b[m.to].toLowerCase()] || 0) >= 320; });
if (bigOppCap) {
var hungName = pNames[stAfter.b[bigOppCap.to].toLowerCase()] || 'piece';
return 'this ignores a threat against your ' + hungName + ' on ' + sqN(bigOppCap.to) + '!';
}if (prevEnt.best && prevEnt.best.indexOf('x') !== -1) {
return 'you missed a winning capture with ' + prevEnt.best + '.';
}
if (prevEnt.best && prevEnt.best.indexOf('+') !== -1) {
return 'you missed a strong checking attack starting with ' + prevEnt.best + '.';
}
return 'this concedes space and initiative, letting the opponent seize control.';
}
```

Upgrade 2: Train.html Complete Overhaul & Endgame Drills

• Upgrade Train.html into a 100% iPhone-friendly Endgame & Tactical Drill Studio featuring curated theoretical endgames (Lucena Position, Philidor Defense, King & Pawn Opposition, Rook vs. Pawn, Queen vs. 7th-Rank Pawn, Bishop + Knight Mate) with a 4–6 ply endgame Alpha-Beta defender and plain-English coach feedback.

Upgrade 3: Blunder-Dojo.html Plain-English Tactical Coach Upgrade

• Reuse buildCoachExplanation inside Blunder-Dojo.html so every blunder card explains why your move failed AND why the best move works in plain English, paired with a 1-click "⚔️ Practice vs. Bot" button (Play-Bot.html?fen=...).

6. Long-Term Vision (Post-Dojo Roadmap)

1. Live Club Title Belt / Weekly King of the Hill: Optional rotating club crown badge earned by defeating the current holder in rated Play-Online.html or Arena.html matches (0 KB egress via Realtime broadcast).
2. 1-Click Club Meeting Assignments (Lessons.html?assign=... & Puzzle.html?goal=...): Shareable URL parameters for club captains/coaches to assign specific tactics or opening drills with a live completion banner.
3. Unified Local Chess Core (chess-core.js): Consolidate parseF, legalMoves, stepMove, inCheck, toSan, and buildCoachExplanation into one shared local script so all pages share identical rule validation and plain-English coaching with zero code duplication.
