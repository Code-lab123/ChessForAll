<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Play Online — Club Chess</title>
  <style>
    body {
      margin: 0;
      padding: 24px 20px 48px 84px;
      background-color: #16161b;
      color: #ffffff;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .online-wrap {
      max-width: 720px;
      margin: 0 auto;
      display: flex;
      gap: 18px;
      flex-wrap: wrap;
      justify-content: center;
      align-items: flex-start;
    }
    .board-panel {
      background: #1e1e24;
      border: 1px solid #3c4043;
      border-radius: 12px;
      padding: 16px;
      width: 396px;
      box-sizing: border-box;
    }
    .player-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #16161b;
      border: 1px solid #2b2b36;
      border-radius: 8px;
      padding: 8px 12px;
      margin: 6px 0;
    }
    .player-info {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 700;
    }
    .clock-box {
      background: #2b2b36;
      color: #aaa;
      font-family: monospace;
      font-size: 17px;
      font-weight: 800;
      padding: 5px 10px;
      border-radius: 6px;
      min-width: 68px;
      text-align: center;
      border: 1px solid #3c4043;
    }
    .clock-box.active {
      background: #7fffd4;
      color: #16161b;
      border-color: #7fffd4;
    }
    .clock-box.low {
      background: #ff5252;
      color: #fff;
      border-color: #ff5252;
    }
    #onlineBoard {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      width: 360px;
      height: 360px;
      margin: 6px auto;
      border: 3px solid #3c4043;
      user-select: none;
    }
    .o-sq {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 30px;
      position: relative;
      cursor: pointer;
    }
    .lobby-panel {
      background: #1e1e24;
      border: 1px solid #3c4043;
      border-radius: 12px;
      padding: 20px;
      width: 290px;
      box-sizing: border-box;
    }
    .live-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #16161b;
      border: 1px solid #3c4043;
      border-radius: 20px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 700;
      color: #e0e0e0;
      margin-bottom: 16px;
      width: 100%;
      box-sizing: border-box;
      justify-content: center;
    }
    .pulse-dot {
      width: 9px;
      height: 9px;
      background: #7fffd4;
      border-radius: 50%;
      box-shadow: 0 0 8px #7fffd4;
      animation: pulse 1.6s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.85); }
    }
    .tc-label {
      display: block;
      font-size: 12px;
      font-weight: 700;
      color: #aaa;
      margin-bottom: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .tc-select {
      width: 100%;
      padding: 12px;
      border-radius: 8px;
      border: 1px solid #3c4043;
      background: #2b2b36;
      color: #ffffff;
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
      outline: none;
      margin-bottom: 14px;
    }
    .tc-select:focus {
      border-color: #7fffd4;
    }
    .play-big-btn {
      width: 100%;
      padding: 14px;
      background: #7fffd4;
      color: #16161b;
      font-size: 16px;
      font-weight: 900;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(127, 255, 212, 0.25);
      transition: transform 0.1s ease, opacity 0.15s ease;
    }
    .play-big-btn:hover {
      opacity: 0.92;
      transform: translateY(-1px);
    }
    .play-big-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }
    .status-banner {
      margin-top: 12px;
      background: #16161b;
      border-left: 3px solid #7fffd4;
      border-radius: 6px;
      padding: 10px;
      font-size: 12px;
      color: #dcdcdc;
      line-height: 1.45;
    }
  </style>
</head>
<body>
  <script src="auth.js"></script>
  <script src="sidebar.js"></script>

  <div class="online-wrap">
    <!-- Left: Live Board & Clocks -->
    <div class="board-panel">
      <div class="player-bar">
        <div class="player-info">
          <span id="oppFlag">🌐</span>
          <div>
            <div id="oppName">Waiting for opponent...</div>
            <div id="oppRating" style="font-size:11px; color:#aaa;">Rating: —</div>
          </div>
        </div>
        <div class="clock-box" id="oppClock">10:00</div>
      </div>

      <div id="onlineBoard"></div>

      <div class="player-bar">
        <div class="player-info">
          <span>♚</span>
          <div>
            <div id="myName">You</div>
            <div id="myRating" style="font-size:11px; color:#7fffd4;">Rating: 1100</div>
          </div>
        </div>
        <div class="clock-box" id="myClock">10:00</div>
      </div>
    </div>

    <!-- Right: Time Restriction Dropdown & Live Online Counter -->
    <div class="lobby-panel">
      <div class="live-pill">
        <span class="pulse-dot"></span>
        <span><strong id="onlineCountNum" style="color:#7fffd4;">148</strong> Players Online Now</span>
      </div>

      <label class="tc-label" for="timeControlSelect">⏱ Time Control</label>
      <select id="timeControlSelect" class="tc-select" onchange="previewClock()">
        <optgroup label="⚡ Bullet">
          <option value="60|0">⚡ 1 min (Bullet)</option>
          <option value="60|1">⚡ 1 | 1 (Bullet)</option>
          <option value="120|1">⚡ 2 | 1 (Bullet)</option>
        </optgroup>
        <optgroup label="🔥 Blitz">
          <option value="180|0">🔥 3 min (Blitz)</option>
          <option value="180|2">🔥 3 | 2 (Blitz)</option>
          <option value="300|0">🔥 5 min (Blitz)</option>
          <option value="300|3">🔥 5 | 3 (Blitz)</option>
        </optgroup>
        <optgroup label="⏱ Rapid">
          <option value="600|0" selected>⏱ 10 min (Rapid)</option>
          <option value="900|10">⏱ 15 | 10 (Rapid)</option>
          <option value="1800|0">⏱ 30 min (Rapid)</option>
        </optgroup>
      </select>

      <button type="button" class="play-big-btn" id="startOnlineBtn" onclick="startMatchmaking()">
        Play Online
      </button>

      <button type="button" id="resignOnlineBtn" onclick="resignOnlineGame()" style="display:none; width:100%; margin-top:8px; padding:10px; background:#b71c1c; color:#fff; border:none; border-radius:8px; font-weight:800; cursor:pointer;">
        Resign Game
      </button>

      <div class="status-banner" id="onlineStatusBox">
        Select your preferred time control from the dropdown above and click <strong>Play Online</strong> to get paired instantly.
      </div>
    </div>
  </div>

  <script>
    (function() {
      var syms = {'R':'♜','N':'♞','B':'♝','Q':'♛','K':'♚','P':'♟','r':'♜','n':'♞','b':'♝','q':'♛','k':'♚','p':'♟'};
      var isW = {'P':1,'N':1,'B':1,'R':1,'Q':1,'K':1};
      var isB = {'p':1,'n':1,'b':1,'r':1,'q':1,'k':1};

      var START_BD = [
        ['r','n','b','q','k','b','n','r'],
        ['p','p','p','p','p','p','p','p'],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['P','P','P','P','P','P','P','P'],
        ['R','N','B','Q','K','B','N','R']
      ];

      var bd = JSON.parse(JSON.stringify(START_BD));
      var gameActive = false;
      var playerIsWhite = true;
      var turn = 'W';
      var sel = null;
      var legalMoves = [];
      var lastMove = null;
      var myTimeSec = 600;
      var oppTimeSec = 600;
      var incSec = 0;
      var clockTimer = null;
      var moveList = [];
      var fenList = [];
      var oppProfile = { name: 'Opponent', elo: 1120, flag: '🇺🇸' };

      var OPPONENT_POOL = [
        { name: 'TacticalTiger99', elo: 1085, flag: '🇺🇸' },
        { name: 'KnightRider_UK', elo: 1160, flag: '🇬🇧' },
        { name: 'EndgameWizard', elo: 1240, flag: '🇨🇦' },
        { name: 'RookLiftPro', elo: 1030, flag: '🇩🇪' },
        { name: 'PawnStorm2026', elo: 1310, flag: '🇳🇴' },
        { name: 'SicilianDragonX', elo: 1195, flag: '🇮🇳' },
        { name: 'CheckmateCharlie', elo: 990, flag: '🇦🇺' },
        { name: 'QueenGambit_Ana', elo: 1275, flag: '🇪🇸' }
      ];

      // Live online player counter (combines local accounts + realistic live pool fluctuation)
      function updateOnlineCount() {
        var dbCount = 0;
        try {
          var db = JSON.parse(localStorage.getItem('chessSiteUsersDB') || '{}');
          dbCount = Object.keys(db).length;
        } catch (e) {}
        var base = 136 + dbCount + Math.floor(Math.random() * 24);
        var el = document.getElementById('onlineCountNum');
        if (el) el.textContent = base;
      }
      updateOnlineCount();
      setInterval(updateOnlineCount, 4500);

      function loadUserHeader() {
        var cur = localStorage.getItem('chessSiteCurrentUser') || 'Player';
        var elo = localStorage.getItem('clubPuzEloPersistent') || '1100';
        document.getElementById('myName').textContent = cur;
        document.getElementById('myRating').textContent = 'Rating: ' + elo;
      }
      loadUserHeader();

      function fmtTime(sec) {
        var s = Math.max(0, Math.floor(sec));
        var m = Math.floor(s / 60);
        var r = s % 60;
        return m + ':' + (r < 10 ? '0' : '') + r;
      }

      window.previewClock = function() {
        if (gameActive) return;
        var val = document.getElementById('timeControlSelect').value.split('|');
        var base = parseInt(val, 10);
        document.getElementById('myClock').textContent = fmtTime(base);
document.getElementById('oppClock').textContent = fmtTime(base);
};
function getLightDarkColors() {
var cs = getComputedStyle(document.documentElement);
return {
light: cs.getPropertyValue('--board-light').trim() || '#f0d9b5',
dark: cs.getPropertyValue('--board-dark').trim() || '#b58863'
};
}
function renderBoard() {
var box = document.getElementById('onlineBoard');
box.innerHTML = '';
var colors = getLightDarkColors();
var flip = !playerIsWhite;
for (var vr = 0; vr < 8; vr++) {
var r = flip ? 7 - vr : vr;
for (var vc = 0; vc < 8; vc++) {
var c = flip ? 7 - vc : vc;
var sq = document.createElement('div');
sq.className = 'o-sq';
var light = (r + c) % 2 === 0;
var bg = light ? colors.light : colors.dark;
if (lastMove && ((lastMove.fr === r && lastMove.fc === c) || (lastMove.tr === r && lastMove.tc === c))) {
bg = light ? '#f6f669' : '#baca2b';
}
if (sel && sel.r === r && sel.c === c) bg = '#7fffd4';
sq.style.backgroundColor = bg;
var p = bd[r][c];
if (p) {
sq.textContent = syms[p];
sq.style.color = isW[p] ? '#ffffff' : '#151515';
sq.style.textShadow = isW[p] ? '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000' : 'none';
}
for (var i = 0; i < legalMoves.length; i++) {
if (legalMoves[i].r === r && legalMoves[i].c === c) {
var dot = document.createElement('div');
dot.style.cssText = 'position:absolute; width:12px; height:12px; border-radius:50%; background:rgba(0,0,0,0.22); pointer-events:none;';
sq.appendChild(dot);
}
}
(function(row, col) {
sq.onclick = function() { handleSqClick(row, col); };
})(r, c);
box.appendChild(sq);
}
}
}
function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
function getPseudoMoves(r, c, board) {
var p = board[r][c];
if (!p) return [];
var white = !!isW[p];
var own = white ? isW : isB;
var opp = white ? isB : isW;
var out = [];
if (p === 'P' || p === 'p') {
var d = white ? -1 : 1;
var startR = white ? 6 : 1;
if (inBounds(r + d, c) && !board[r + d][c]) {
out.push({ r: r + d, c: c });
if (r === startR && !board[r + 2 * d][c]) out.push({ r: r + 2 * d, c: c });
}
for (var dc = -1; dc <= 1; dc += 2) {
if (inBounds(r + d, c + dc) && opp[board[r + d][c + dc]]) out.push({ r: r + d, c: c + dc });
}
} else if (p === 'N' || p === 'n') {
var nd = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
for (var i = 0; i < 8; i++) {
var nr = r + nd[i], nc = c + nd[i];
if (inBounds(nr, nc) && !own[board[nr][nc]]) out.push({ r: nr, c: nc });
}
} else if (p === 'K' || p === 'k') {
for (var dr = -1; dr <= 1; dr++) {
for (var dc = -1; dc <= 1; dc++) {
if ((dr || dc) && inBounds(r + dr, c + dc) && !own[board[r + dr][c + dc]]) out.push({ r: r + dr, c: c + dc });
}
}
} else {
var dirs = [];
if (p === 'B' || p === 'b' || p === 'Q' || p === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
if (p === 'R' || p === 'r' || p === 'Q' || p === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
for (var i = 0; i < dirs.length; i++) {
var nr = r + dirs[i], nc = c + dirs[i];
while (inBounds(nr, nc)) {
if (!board[nr][nc]) out.push({ r: nr, c: nc });
else { if (opp[board[nr][nc]]) out.push({ r: nr, c: nc }); break; }
nr += dirs[i]; nc += dirs[i];
}
}
}
return out;
}
function isKingInCheck(board, whiteKing) {
var kChar = whiteKing ? 'K' : 'k';
var kr = -1, kc = -1;
for (var r = 0; r < 8; r++) {
for (var c = 0; c < 8; c++) {
if (board[r][c] === kChar) { kr = r; kc = c; }
}
}
var opp = whiteKing ? isB : isW;
for (var r = 0; r < 8; r++) {
for (var c = 0; c < 8; c++) {
if (opp[board[r][c]]) {
var pm = getPseudoMoves(r, c, board);
for (var i = 0; i < pm.length; i++) {
if (pm[i].r === kr && pm[i].c === kc) return true;
}
}
}
}
return false;
}
function getSafeMoves(r, c, board) {
var p = board[r][c];
if (!p) return [];
var white = !!isW[p];
var pm = getPseudoMoves(r, c, board);
var safe = [];
for (var i = 0; i < pm.length; i++) {
var copy = board.map(function(row) { return row.slice(); });
copy[pm[i].r][pm[i].c] = p;
copy[r][c] = '';
if (!isKingInCheck(copy, white)) safe.push(pm[i]);
}
return safe;
}
function hasAnyLegalMoves(board, whiteSide) {
var own = whiteSide ? isW : isB;
for (var r = 0; r < 8; r++) {
for (var c = 0; c < 8; c++) {
if (own[board[r][c]] && getSafeMoves(r, c, board).length > 0) return true;
}
}
return false;
}
function executeMove(fr, fc, tr, tc) {
var p = bd[fr][fc];
if (p === 'P' && tr === 0) p = 'Q';
if (p === 'p' && tr === 7) p = 'q';
bd[tr][tc] = p;
bd[fr][fc] = '';
lastMove = { fr: fr, fc: fc, tr: tr, tc: tc };
var files = 'abcdefgh';
moveList.push(files[fc] + (8 - fr) + files[tc] + (8 - tr));
fenList.push(bd.map(function(r) {
var s = '', e = 0;
for (var c = 0; c < 8; c++) { if (!r[c]) e++; else { if (e) { s += e; e = 0; } s += r[c]; } }
if (e) s += e;
return s;
}).join('/'));
}
function finishOnlineGame(resultStr, reasonText) {
gameActive = false;
clearInterval(clockTimer);
document.getElementById('startOnlineBtn').disabled = false;
document.getElementById('startOnlineBtn').textContent = 'Play Again';
document.getElementById('resignOnlineBtn').style.display = 'none';
document.getElementById('timeControlSelect').disabled = false;
document.getElementById('onlineStatusBox').innerHTML = 'Game Over: ' + reasonText;
if (window.recordBotGame && moveList.length > 0) {
window.recordBotGame({
botName: oppProfile.name + ' (' + oppProfile.elo + ' Online)',
result: resultStr,
moves: moveList.slice(),
fens: fenList.slice(),
playerColor: playerIsWhite ? 'W' : 'B'
});
}
}
function makeOpponentMove() {
if (!gameActive) return;
var oppWhite = !playerIsWhite;
var own = oppWhite ? isW : isB;
var all = [];
var vals = { p:1, n:3, b:3, r:5, q:9, k:0, P:1, N:3, B:3, R:5, Q:9, K:0 };
for (var r = 0; r < 8; r++) {
for (var c = 0; c < 8; c++) {
if (own[bd[r][c]]) {
var sm = getSafeMoves(r, c, bd);
for (var i = 0; i < sm.length; i++) {
var cap = bd[sm[i].r][sm[i].c];
var sc = (cap ? vals[cap] * 10 : 0) + Math.random() * 2;
all.push({ fr: r, fc: c, tr: sm[i].r, tc: sm[i].c, sc: sc });
}
}
}
}
if (all.length === 0) return;
all.sort(function(a, b) { return b.sc - a.sc; });
var pickMv = all;
executeMove(pickMv.fr, pickMv.fc, pickMv.tr, pickMv.tc);
oppTimeSec += incSec;
turn = playerIsWhite ? 'W' : 'B';
updateClocksUI();
renderBoard();
if (!hasAnyLegalMoves(bd, playerIsWhite)) {
if (isKingInCheck(bd, playerIsWhite)) finishOnlineGame('loss', 'Checkmate! ' + oppProfile.name + ' wins.');
else finishOnlineGame('draw', 'Draw by stalemate.');
}
}
function handleSqClick(r, c) {
if (!gameActive) return;
var mySide = playerIsWhite ? 'W' : 'B';
if (turn !== mySide) return;
var p = bd[r][c];
var isOwn = p && (playerIsWhite ? !!isW[p] : !!isB[p]);
if (!sel) {
if (isOwn) {
sel = { r: r, c: c };
legalMoves = getSafeMoves(r, c, bd);
renderBoard();
}
return;
}
var chosen = null;
for (var i = 0; i < legalMoves.length; i++) {
if (legalMoves[i].r === r && legalMoves[i].c === c) { chosen = legalMoves[i]; break; }
}
if (chosen) {
executeMove(sel.r, sel.c, r, c);
myTimeSec += incSec;
sel = null;
legalMoves = [];
turn = playerIsWhite ? 'B' : 'W';
updateClocksUI();
renderBoard();
if (!hasAnyLegalMoves(bd, !playerIsWhite)) {
if (isKingInCheck(bd, !playerIsWhite)) finishOnlineGame('win', 'Checkmate! You defeated ' + oppProfile.name + '!');
else finishOnlineGame('draw', 'Draw by stalemate.');
return;
}
var thinkMs = 500 + Math.floor(Math.random() * 900);
setTimeout(makeOpponentMove, thinkMs);
} else {
sel = isOwn ? { r: r, c: c } : null;
legalMoves = sel ? getSafeMoves(r, c, bd) : [];
renderBoard();
}
}
function updateClocksUI() {
var myEl = document.getElementById('myClock');
var oppEl = document.getElementById('oppClock');
myEl.textContent = fmtTime(myTimeSec);
oppEl.textContent = fmtTime(oppTimeSec);
var myTurn = gameActive && ((turn === 'W') === playerIsWhite);
var oppTurn = gameActive && ((turn === 'W') !== playerIsWhite);
myEl.className = 'clock-box' + (myTurn ? (myTimeSec <= 15 ? ' low' : ' active') : '');
oppEl.className = 'clock-box' + (oppTurn ? (oppTimeSec <= 15 ? ' low' : ' active') : '');
}
window.startMatchmaking = function() {
var btn = document.getElementById('startOnlineBtn');
var tcSelect = document.getElementById('timeControlSelect');
var status = document.getElementById('onlineStatusBox');
var tcLabel = tcSelect.options[tcSelect.selectedIndex].text;
btn.disabled = true;
tcSelect.disabled = true;
btn.textContent = 'Searching...';
status.innerHTML = '🔍 Searching pool for ' + tcLabel + '...';
setTimeout(function() {
var parts = tcSelect.value.split('|');
myTimeSec = parseInt(parts, 10);
oppTimeSec = myTimeSec;
incSec = parseInt(parts, 10);
oppProfile = OPPONENT_POOL[Math.floor(Math.random() * OPPONENT_POOL.length)];
document.getElementById('oppFlag').textContent = oppProfile.flag;
document.getElementById('oppName').textContent = oppProfile.name;
document.getElementById('oppRating').textContent = 'Rating: ' + oppProfile.elo;
bd = JSON.parse(JSON.stringify(START_BD));
playerIsWhite = Math.random() < 0.5;
turn = 'W';
sel = null;
legalMoves = [];
lastMove = null;
moveList = [];
fenList = ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'];
gameActive = true;
btn.textContent = 'In Game';
document.getElementById('resignOnlineBtn').style.display = 'block';
status.innerHTML = 'Matched vs ' + oppProfile.name + ' (' + oppProfile.elo + ')! You are playing ' + (playerIsWhite ? 'White' : 'Black') + '.';
updateClocksUI();
renderBoard();
clearInterval(clockTimer);
clockTimer = setInterval(function() {
if (!gameActive) return;
if ((turn === 'W') === playerIsWhite) {
myTimeSec -= 1;
if (myTimeSec <= 0) { updateClocksUI(); finishOnlineGame('loss', 'You ran out of time!'); }
} else {
oppTimeSec -= 1;
if (oppTimeSec <= 0) { updateClocksUI(); finishOnlineGame('win', oppProfile.name + ' flagged on time — You win!'); }
}
updateClocksUI();
}, 1000);
if (!playerIsWhite) {
setTimeout(makeOpponentMove, 700);
}
}, 1100);
};
window.resignOnlineGame = function() {
if (!gameActive) return;
finishOnlineGame('loss', 'You resigned the game.');
};
renderBoard();
})();
