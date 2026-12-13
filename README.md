# ♟️ ChessForAll — Master Architecture & Engineering Blueprint

**ChessForAll** is a 100% static, firewall-safe, zero-paywall school & club chess platform built in pure HTML5, CSS3, and Vanilla ES5/ES6 JavaScript. Engineered to surpass **Chess.com Diamond** without external servers, paid APIs, or heavy database reads.

---

## 1. Core Architectural Rules (Strict Constraints)
1. **Zero `Style.css` on Functional Pages:** Every interactive page (`Play-Online.html`, `Play-Bot.html`, `Analysis.html`, `Puzzle.html`, `Train.html`, `Blunder-Dojo.html`, `Insights.html`, `Guess-Elo.html`, `Variants.html`, `Account.html`, `Leaderboard.html`) uses self-contained `<style>` rules and loads `auth.js` + `sidebar.js`.
2. **School Firewall & Offline Resilience:** Zero external CDN dependencies (no Stockfish.js CDN, external fonts, or third-party WebSockets). All engines, UI icons, and sound synthesis (`AudioContext`) run 100% locally in the browser.
3. **Supabase Free-Tier Egress Protection (`< 5 GB / month`):**
   - **Never** run `setInterval` REST polling against Supabase.
   - All live rooms (`Play-Online.html`, `Arena.html`, `Variants.html`, `Leaderboard.html`) communicate via **ephemeral Supabase Realtime WebSocket Broadcasts** (`0 KB` database egress).
   - Writes use `Prefer: return=minimal` (`0 bytes` response egress).
   - `Leaderboard.html` reads from the lightweight SQL view `club_leaderboard_view` (`select=username,data`, omitting `dms`, `blunderVault`, and `passwordHash`).
4. **JavaScript Array Safety:** Prefer `new Array(...)` and `.at(...)` where appropriate so HTML/template parsers never corrupt bracket syntax.

---

## 2. Complete File & Feature Inventory

### Core Play & Competition
- **`Play-Online.html`**: Real-time PvP rooms (`CFA-XXXX`), WebSocket move sync, disconnect auto-forfeit recovery (`15s` grace timer), captured piece & material advantage bars, rematch flow, and PGN export to `Analysis.html`.
- **`Play-Bot.html`**: 9-tier adaptive bot (`200` to `3200 Unbeatable`), top & bottom captured-piece strips, toggleable **🛡️ Blunder Radar** (runs `quickTacticalEval` before/after candidate moves to warn against hanging pieces/mates while allowing equal defended trades), and instant `?fen=...&side=w|b` auto-start vs. 1600 Master Bot from `Analysis.html`.
- **`Variants.html`**: **Chess960 (Fischer Random)**, **King of the Hill**, **Three-Check**, and **Atomic Chess** (vs. Bot or Live Room), top/bottom material strips, **Threefold Repetition** draw detection, and `recordVariantWin()` leaderboard integration.
- **`Arena.html`**: Live Club Tournaments with Swiss/Arena pairings, automatic standings, and Gold/Silver/Bronze medal awards (`user.tournamentMedals`).

### Analysis, Training & Arcade (Surpassing Chess.com Diamond)
- **`Analysis.html`**: Depth-16 Fast-Pruning Alpha-Beta + Quiescence engine (Zobrist TT with castling/EP hashing, Null-Move, LMR, Aspiration re-search), **Interactive Evaluation Sparkline Graph**, **⚔️ Practice vs. Bot** (`Play-Bot.html?fen=...&side=...`), **Send Blunders to Dojo**, and **100% iPhone Safari responsive layout**.
- **`Guess-Elo.html`**: Arcade mode sampling both **🏛️ Master Archive (66k)** (`window.IMMORTAL_GAMES_LIBRARY`) and **🏫 Club Game Performance** matches, auto-playing from Move 1 or jumping into **♟️ Endgame Clips**, scoring true move-quality Game Performance Elo (`tacSearch` + development/mate heuristics), and unlocking 9 achievements + `🎭 ELO DETECTIVE` title.
- **`Insights.html`**: Free Diamond-grade analytics dashboard covering White vs. Black win splits, Opening/Middlegame/Endgame phase performance, Blunder Piece & Danger-Zone diagnostics, Time-of-Day peak win rates, White/Black Opening Repertoire Matrix, Rating Canvas Chart, and Personalized Coach Action Plan.
- **`Blunder-Dojo.html`**: Spaced-repetition trainer drilling mistakes saved from `Analysis.html` and `Play-Bot.html`.
- **`Train.html`, `Puzzle.html`, `Puzzle-Rush.html`, `Endgame.html`**: Tactical puzzles, 3-minute/5-minute/Survival Puzzle Rush, Coordinate Vision trainer, and Endgame drills.
- **`Lessons.html` & `Openings.html` (+ 41 Opening Pages)**: 380+ GM-coached interactive lessons, 6 Mastery Exams/Crests, and 41 dedicated interactive opening guides (`Sicillian.html`, `London.html`, `Ruy-Lopez.html`, etc.).

### Community & Progression
- **`Account.html`**: Profile hub, 50+ achievements across 7 categories (including **Guess the Elo Arcade**), **Earned Profile Title Selector** (`⚡ RUSHER`, `🧩 TACTICIAN`, `🎓 SCHOLAR`, `👑 VALEDICTORIAN`, `🥇 CHAMPION`, `🎲 MAVERICK`, `🔥 UNSTOPPABLE`, `🏛️ GRANDMASTER`, `🎭 ELO DETECTIVE`, `💎 CHESSFORALL LEGEND`), and Board/Piece Theme Studio.
- **`Leaderboard.html`**: Instant WebSocket-synced standings across **Puzzle Elo**, **Online Elo**, **Puzzle Rush**, **🎲 Variants**, **🏅 Medals**, and **⚔️ Wins**, displaying each player's custom equipped title.
- **`Friends.html`, `Watch.html`, `sidebar.js`**: Friend requests, DMs, Live Match Spectating, Immortal Games theater, and unified responsive navigation (`Guess-Elo.html` and `Insights.html` placed inside `More ▾` above `Legal.html`).

---

## 3. Queued Implementation Tasks (Ready for Next Session)

### Task A: Add Plain-English Tactical Coach Explanations to `Analysis.html`
*(Pending paste into `Analysis.html` — replaces generic move verdicts with Chess.com Diamond-style plain-English tactical diagnostics)*

1. **In `Analysis.html`, press `Ctrl+F` to find inside `caDraw()`:**
```javascript
    if (ent.isVariation) {
      borderCol = '#ffd54f';
      nt.innerHTML = varBanner + 'Variation move <b>' + ent.san + '</b>' + (ent.best ? ' · Engine follow-up: <b>' + ent.best + '</b>' : '');
    } else if (ent.cls) {
      if (ent.cls.k === 'blunder') borderCol = '#ca3431';
      else if (ent.cls.k === 'mistake') borderCol = '#e58f2a';
      else if (ent.cls.k === 'inaccuracy') borderCol = '#f7c631';
      else if (ent.cls.k === 'brilliant') borderCol = '#1baca6';
      nt.innerHTML = varBanner + '<b>' + ent.san + '</b> is <b>' + ent.cls.lbl + '</b>' + (prevEnt && prevEnt.best && prevEnt.best !== ent.san ? ' · Best move was <b>' + prevEnt.best + '</b> (shown with mint arrow).' : ' — optimal choice!');
```

2. **Replace with:**
```javascript
    if (ent.isVariation) {
      borderCol = '#ffd54f';
      nt.innerHTML = varBanner + 'Variation move <b>' + ent.san + '</b>' + (ent.best ? ' · Engine follow-up: <b>' + ent.best + '</b>' : '');
    } else if (ent.cls) {
      if (ent.cls.k === 'blunder') borderCol = '#ca3431';
      else if (ent.cls.k === 'mistake') borderCol = '#e58f2a';
      else if (ent.cls.k === 'inaccuracy') borderCol = '#f7c631';
      else if (ent.cls.k === 'brilliant') borderCol = '#1baca6';
      var whyTxt = buildCoachExplanation(prevEnt, ent);
      nt.innerHTML = varBanner + '<b>' + ent.san + '</b> is <b>' + ent.cls.lbl + '</b> — ' + whyTxt + (prevEnt && prevEnt.best && prevEnt.best !== ent.san ? ' Best was <b>' + prevEnt.best + '</b>.' : '');
```

3. **Right above `function caDraw() {` in `Analysis.html`, paste `buildCoachExplanation`:**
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
    var destSqName = sqN(ent.to);

    if (k === 'book') return 'standard opening theory developing toward the center.';
    if (k === 'brilliant') return 'a bold tactical sacrifice that breaks open the opponent\'s defenses!';
    if (k === 'great') return 'the only move that keeps your advantage under pressure!';
    if (k === 'best') return oppInCheck ? 'delivers check while maintaining maximum pressure.' : 'the strongest engine continuation.';
    if (k === 'good') return 'a playable move, though slightly less active than the top engine line.';

    if (ent.mate !== null && ((wMoved && ent.mate < 0) || (!wMoved && ent.mate > 0))) {
      return 'this allows forced checkmate in ' + Math.abs(ent.mate) + ' move' + (Math.abs(ent.mate) === 1 ? '' : 's') + '!';
    }
    if (prevEnt.mate !== null && ((wMoved && prevEnt.mate > 0) || (!wMoved && prevEnt.mate < 0))) {
      return 'you missed a forced mate-in-' + Math.abs(prevEnt.mate) + ' attack!';
    }

    var oppMoves = legalMoves(stAfter);
    var attackers = oppMoves.filter(function(m) { return m.to === ent.to; });
    if (attackers.length > 0 && movedPc !== 'pawn') {
      var testCap = stepMove(stAfter, attackers[0]);
      var recaptures = legalMoves(testCap).filter(function(m) { return m.to === ent.to; });
      if (!recaptures.length) {
        return 'moving your ' + movedPc + ' to ' + destSqName + ' leaves it undefended to capture!';
      }
      var attPcVal = VAL[stAfter.b[attackers[0].from].toLowerCase()] || 100;
      var myPcVal = VAL[stAfter.b[ent.to].toLowerCase()] || 300;
      if (attPcVal < myPcVal) {
        return 'your ' + movedPc + ' on ' + destSqName + ' can be won by a lower-value ' + (pNames[stAfter.b[attackers[0].from].toLowerCase()] || 'piece') + '!';
      }
    }

    var bigOppCap = oppMoves.find(function(m) { return stAfter.b[m.to] && (VAL[stAfter.b[m.to].toLowerCase()] || 0) >= 320; });
    if (bigOppCap) {
      var hungName = pNames[stAfter.b[bigOppCap.to].toLowerCase()] || 'piece';
      return 'this ignores a threat against your ' + hungName + ' on ' + sqN(bigOppCap.to) + '!';
    }

    if (prevEnt.best && prevEnt.best.indexOf('x') !== -1) {
      return 'you missed a winning capture with ' + prevEnt.best + '.';
    }
if (prevEnt.best && prevEnt.best.indexOf('+') !== -1) {
return 'you missed a strong checking attack starting with ' + prevEnt.best + '.';
}
return 'this concedes space and initiative, letting the opponent seize control.';
}
```

Task B: Train.html Complete Overhaul & Endgame Tablebase Drills

• Goal: Upgrade Train.html into an interactive Endgame & Tactical Drill Studio rivaling Chess.com Diamond's Endgame Drills.
• Technical Plan:
	1. Add curated theoretical endgame drills (Lucena Position, Philidor Defense, King & Pawn Opposition, Rook vs. Pawn, Queen vs. 7th-Rank Pawn, Bishop + Knight Mate) where an embedded Alpha-Beta endgame solver plays optimal resistance (4–6 ply with passed-pawn and king-opposition scaling) until the student converts the win or holds the draw.
	2. Make Train.html 100% iPhone & Chromebook responsive (min(86vw, 460px) board scaling, touch-action: manipulation, and thumb-sized controls).
	3. Add plain-English coach feedback (buildCoachExplanation) explaining why a wrong drill move lost opposition or allowed promotion.

Task C: Blunder-Dojo.html Plain-English Tactical Coach Upgrade

• Goal: Replace generic "You lost X pawns of evaluation" messages in Blunder-Dojo.html with Plain-English Tactical Explanations.
• Technical Plan:
	1. Embed buildCoachExplanation + legalMoves / inCheck / VAL into Blunder-Dojo.html.
	2. On every Dojo blunder card (item.fen, item.playedSan, item.bestSan), display:
		• Why playedSan failed (e.g., "Moving your Knight to f6 leaves it undefended to capture!" or "This ignores a threat against your Rook on a1!").
		• Why bestSan works (e.g., "Delivers check while maintaining maximum pressure" or "Captures material and defends the threat").
	3. Add a "⚔️ Practice This Position vs. Bot" button (Play-Bot.html?fen=...) on every Dojo card.
