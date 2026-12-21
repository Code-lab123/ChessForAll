/* chess-core.js — Unified Chess Engine, Rules, SAN & FSRS Core for Chess For All */
(function(global) {
  'use strict';

  var START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var UNI = { K:'♔', Q:'♕', R:'♖', B:'♗', N:'♘', P:'♙', k:'♚', q:'♛', r:'♜', b:'♝', n:'♞', p:'♟' };
  var PIECE_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

  function isW(p) { return Boolean(p && p === p.toUpperCase()); }
  function onBd(r, c) { return r >= 0 && r <= 7 && c >= 0 && c <= 7; }
  function sqN(i) { return 'abcdefgh'.charAt(i % 8) + (8 - Math.floor(i / 8)); }
  function nSq(s) {
    if (!s || s === '-') return -1;
    var f = 'abcdefgh'.indexOf(s.charAt(0).toLowerCase());
    var rk = parseInt(s.charAt(1), 10);
    return (f < 0 || isNaN(rk) || rk < 1 || rk > 8) ? -1 : (8 - rk) * 8 + f;
  }

  function parseFEN(fen) {
    var parts = String(fen || START_FEN).trim().split(/\s+/);
    var rows = (parts[0] || '8/8/8/8/8/8/8/8').split('/');
    var b = new Array(64).fill(null);
    for (var r = 0; r < 8; r++) {
      var c = 0, row = rows[r] || '';
      for (var i = 0; i < row.length; i++) {
        var ch = row.charAt(i);
        if (ch >= '1' && ch <= '8') c += parseInt(ch, 10);
        else if (c < 8) { b[r * 8 + c] = ch; c++; }
      }
    }
    return {
      b: b,
      turn: parts[1] === 'b' ? 'b' : 'w',
      cas: parts[2] || '-',
      ep: parts[3] || '-',
      half: parseInt(parts[4] || '0', 10) || 0,
      full: parseInt(parts[5] || '1', 10) || 1
    };
  }

  function toFEN(st) {
    var rows = [];
    for (var r = 0; r < 8; r++) {
      var row = '', emp = 0;
      for (var c = 0; c < 8; c++) {
        var p = st.b[r * 8 + c];
        if (!p) emp++;
        else { if (emp) { row += emp; emp = 0; } row += p; }
      }
      if (emp) row += emp;
      rows.push(row);
    }
    return rows.join('/') + ' ' + st.turn + ' ' + (st.cas || '-') + ' ' + (st.ep || '-') + ' ' + (st.half || 0) + ' ' + (st.full || 1);
  }

  function posKey(st) {
    return st.b.map(function(x) { return x || '.'; }).join('') + '|' + st.turn + '|' + (st.cas || '-') + '|' + (st.ep || '-');
  }

  function pseudoMoves(st) {
    var m = [], wt = st.turn === 'w', b = st.b, epIdx = nSq(st.ep);
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (!p || isW(p) !== wt) continue;
      var r = Math.floor(i / 8), c = i % 8, t = p.toLowerCase();
      if (t === 'p') {
        var d = wt ? -1 : 1, sr = wt ? 6 : 1, pr = wt ? 0 : 7, f1 = (r + d) * 8 + c;
        if (onBd(r + d, c) && !b[f1]) {
          if (r + d === pr) ['q','r','b','n'].forEach(function(q) { m.push({ from: i, to: f1, promo: wt ? q.toUpperCase() : q }); });
          else m.push({ from: i, to: f1 });
          if (r === sr && !b[(r + d * 2) * 8 + c]) m.push({ from: i, to: (r + d * 2) * 8 + c });
        }
        [-1, 1].forEach(function(dc) {
          if (!onBd(r + d, c + dc)) return;
          var tg = (r + d) * 8 + c + dc;
          if ((b[tg] && isW(b[tg]) !== wt) || tg === epIdx) {
            if (r + d === pr) ['q','r','b','n'].forEach(function(q) { m.push({ from: i, to: tg, promo: wt ? q.toUpperCase() : q }); });
            else m.push({ from: i, to: tg, ep: tg === epIdx });
          }
        });
      } else if (t === 'n') {
        [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(function(dd) {
          var nr = r + dd[0], nc = c + dd[1];
          if (onBd(nr, nc) && (!b[nr * 8 + nc] || isW(b[nr * 8 + nc]) !== wt)) m.push({ from: i, to: nr * 8 + nc });
        });
      } else if (t === 'k') {
        for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          var nr = r + dr, nc = c + dc;
          if (onBd(nr, nc) && (!b[nr * 8 + nc] || isW(b[nr * 8 + nc]) !== wt)) m.push({ from: i, to: nr * 8 + nc });
        }
        if (wt && i === 60) {
          if (st.cas.indexOf('K') !== -1 && !b[61] && !b[62] && b[63] === 'R') m.push({ from: 60, to: 62, cas: 'K' });
          if (st.cas.indexOf('Q') !== -1 && !b[59] && !b[58] && !b[57] && b[56] === 'R') m.push({ from: 60, to: 58, cas: 'Q' });
        } else if (!wt && i === 4) {
          if (st.cas.indexOf('k') !== -1 && !b[5] && !b[6] && b[7] === 'r') m.push({ from: 4, to: 6, cas: 'k' });
          if (st.cas.indexOf('q') !== -1 && !b[3] && !b[2] && !b[1] && b[0] === 'r') m.push({ from: 4, to: 2, cas: 'q' });
        }
      } else {
        var dirs = [];
        if (t === 'r' || t === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
        if (t === 'b' || t === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
        dirs.forEach(function(dd) {
          var nr = r + dd[0], nc = c + dd[1];
          while (onBd(nr, nc)) {
            var tg = nr * 8 + nc;
            if (!b[tg]) m.push({ from: i, to: tg });
            else { if (isW(b[tg]) !== wt) m.push({ from: i, to: tg }); break; }
            nr += dd[0]; nc += dd[1];
          }
        });
      }
    }
    return m;
  }

  function stepMove(st, m) {
    var nx = {
      b: st.b.slice(),
      turn: st.turn === 'w' ? 'b' : 'w',
      cas: st.cas || '-',
      ep: '-',
      half: (st.half || 0) + 1,
      full: (st.full || 1) + (st.turn === 'b' ? 1 : 0)
    };
    var p = nx.b[m.from], cap = !!nx.b[m.to] || !!m.ep;
    if ((p && p.toLowerCase() === 'p') || cap) nx.half = 0;
    nx.b[m.from] = null;
    nx.b[m.to] = m.promo || p;
    if (m.ep) nx.b[m.to + (st.turn === 'w' ? 8 : -8)] = null;
    if (m.cas === 'K') { nx.b[61] = 'R'; nx.b[63] = null; }
    if (m.cas === 'Q') { nx.b[59] = 'R'; nx.b[56] = null; }
    if (m.cas === 'k') { nx.b[5] = 'r'; nx.b[7] = null; }
    if (m.cas === 'q') { nx.b[3] = 'r'; nx.b[0] = null; }
    if (p === 'K') nx.cas = nx.cas.replace(/[KQ]/g, '');
    if (p === 'k') nx.cas = nx.cas.replace(/[kq]/g, '');
    if (m.from === 63 || m.to === 63) nx.cas = nx.cas.replace('K', '');
    if (m.from === 56 || m.to === 56) nx.cas = nx.cas.replace('Q', '');
    if (m.from === 7 || m.to === 7) nx.cas = nx.cas.replace('k', '');
    if (m.from === 0 || m.to === 0) nx.cas = nx.cas.replace('q', '');
    if (!nx.cas) nx.cas = '-';
    if (p && p.toLowerCase() === 'p' && Math.abs(m.to - m.from) === 16) nx.ep = sqN((m.from + m.to) / 2);
    return nx;
  }

  function isSquareAttacked(b, sq, byWhite) {
    var r = Math.floor(sq / 8), c = sq % 8;
    var pDir = byWhite ? 1 : -1, pChar = byWhite ? 'P' : 'p';
    if (onBd(r + pDir, c - 1) && b[(r + pDir) * 8 + (c - 1)] === pChar) return true;
    if (onBd(r + pDir, c + 1) && b[(r + pDir) * 8 + (c + 1)] === pChar) return true;
    var nChar = byWhite ? 'N' : 'n';
    var kMoves = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (var i = 0; i < 8; i++) {
      var nr = r + kMoves[i][0], nc = c + kMoves[i][1];
      if (onBd(nr, nc) && b[nr * 8 + nc] === nChar) return true;
    }
    var kgChar = byWhite ? 'K' : 'k';
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      var kr = r + dr, kc = c + dc;
      if (onBd(kr, kc) && b[kr * 8 + kc] === kgChar) return true;
    }
    var rChar = byWhite ? 'R' : 'r', bChar = byWhite ? 'B' : 'b', qChar = byWhite ? 'Q' : 'q';
    var orth = [[-1,0],[1,0],[0,-1],[0,1]], diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (var d1 = 0; d1 < 4; d1++) {
      var rr = r + orth[d1][0], cc = c + orth[d1][1];
      while (onBd(rr, cc)) {
        var pc = b[rr * 8 + cc];
        if (pc) { if (pc === rChar || pc === qChar) return true; break; }
        rr += orth[d1][0]; cc += orth[d1][1];
      }
    }
    for (var d2 = 0; d2 < 4; d2++) {
      var dr2 = r + diag[d2][0], dc2 = c + diag[d2][1];
      while (onBd(dr2, dc2)) {
        var pc2 = b[dr2 * 8 + dc2];
        if (pc2) { if (pc2 === bChar || pc2 === qChar) return true; break; }
        dr2 += diag[d2][0]; dc2 += diag[d2][1];
      }
    }
    return false;
  }

  function inCheck(st, whiteKing) {
    var k = st.b.indexOf(whiteKing ? 'K' : 'k');
    return k === -1 ? true : isSquareAttacked(st.b, k, !whiteKing);
  }

  function legalMoves(st) {
    var wt = st.turn === 'w';
    return pseudoMoves(st).filter(function(m) {
      if (m.cas) {
        if (inCheck(st, wt) || isSquareAttacked(st.b, (m.from + m.to) / 2, !wt)) return false;
      }
      return !inCheck(stepMove(st, m), wt);
    });
  }

  function perft(st, depth) {
    if (depth === 0) return 1;
    var ms = legalMoves(st);
    if (depth === 1) return ms.length;
    var nodes = 0;
    for (var i = 0; i < ms.length; i++) nodes += perft(stepMove(st, ms[i]), depth - 1);
    return nodes;
  }

  function toSan(st, m, allLegal) {
    var all = allLegal || legalMoves(st);
    if (m.cas === 'K' || m.cas === 'k') return 'O-O';
    if (m.cas === 'Q' || m.cas === 'q') return 'O-O-O';
    var p = st.b[m.from], t = p.toUpperCase(), cap = !!st.b[m.to] || !!m.ep, out = '';
    if (t === 'P') {
      if (cap) out += 'abcdefgh'.charAt(m.from % 8) + 'x';
      out += sqN(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '');
    } else {
      out += t;
      var dup = all.filter(function(o) { return o.from !== m.from && o.to === m.to && st.b[o.from] === p; });
      if (dup.length) {
        if (!dup.some(function(o) { return o.from % 8 === m.from % 8; })) out += 'abcdefgh'.charAt(m.from % 8);
        else if (!dup.some(function(o) { return Math.floor(o.from / 8) === Math.floor(m.from / 8); })) out += (8 - Math.floor(m.from / 8));
        else out += sqN(m.from);
      }
      if (cap) out += 'x';
      out += sqN(m.to);
    }
    var nx = stepMove(st, m);
    if (inCheck(nx, nx.turn === 'w')) out += legalMoves(nx).length === 0 ? '#' : '+';
    return out;
  }

  function moveToUci(m) {
    return sqN(m.from) + sqN(m.to) + (m.promo ? m.promo.toLowerCase() : '');
  }

  function uciToMove(st, uci) {
    var clean = String(uci || '').trim();
    if (clean.length < 4) return null;
    var f = nSq(clean.slice(0, 2)), t = nSq(clean.slice(2, 4));
    var pr = clean.length >= 5 ? clean.charAt(4).toLowerCase() : '';
    var ms = legalMoves(st);
    return ms.find(function(m) {
      return m.from === f && m.to === t && (!pr || (m.promo && m.promo.toLowerCase() === pr));
    }) || null;
  }

  function fsrsStep(card, grade) {
    var now = Date.now(), DAY = 86400000;
    var s = Number(card.fsrsStability) || 0;
    var diff = Number(card.fsrsDifficulty) || 5.0;
    var reps = Number(card.fsrsReps) || 0;

    if (grade === 1) {
      s = Math.max(0.4, s * 0.35);
      diff = Math.min(10, diff + 0.8);
      reps = 0;
      card.mastered = false;
    } else {
      if (reps === 0) {
        s = grade === 2 ? 0.5 : (grade === 3 ? 1.0 : 2.5);
      } else {
        var gain = grade === 2 ? 1.4 : (grade === 3 ? 2.4 : 3.2);
        s = Math.min(180, Math.max(1, s * gain * (1.15 - diff * 0.04)));
      }
      diff = Math.max(1, Math.min(10, diff + (3 - grade) * 0.35));
      reps += 1;
      card.mastered = (reps >= 2 && s >= 2.2);
    }

    card.fsrsStability = Number(s.toFixed(2));
    card.fsrsDifficulty = Number(diff.toFixed(2));
    card.fsrsReps = reps;
    card.streak = reps;
    card.lastReviewedAt = now;
    card.nextReviewAt = now + Math.round(s * DAY);
    return card;
  }

  global.ChessCore = {
    START_FEN: START_FEN,
    UNI: UNI,
    PIECE_VAL: PIECE_VAL,
    isW: isW,
    onBd: onBd,
    sqN: sqN,
    nSq: nSq,
    parseFEN: parseFEN,
    toFEN: toFEN,
    posKey: posKey,
    pseudoMoves: pseudoMoves,
    stepMove: stepMove,
    isSquareAttacked: isSquareAttacked,
    inCheck: inCheck,
    legalMoves: legalMoves,
    perft: perft,
    toSan: toSan,
    moveToUci: moveToUci,
    uciToMove: uciToMove,
    fsrsStep: fsrsStep
  };
})(window);
