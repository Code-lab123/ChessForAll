/* game-stats.js — one honest reading of a player's own games and mistakes.
   Used by Insights, Practice Plan, Blunder Dojo and Game Review. Needs chess-core.js. Makes no server calls. */
(function() {
  'use strict';
  var C = window.ChessCore;

  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' ? v : fallback; } catch (e) { return fallback; }
  }
  function userKey() { return String(localStorage.getItem('chessSiteCurrentUser') || '').trim().toLowerCase(); }
  function account() { return read('chessSiteUsersDB', {})[userKey()] || {}; }
  function rawGames() {
    var g = userKey() ? account().botGames : read('cfaGuestGames', []);
    return (Array.isArray(g) ? g : []).filter(Boolean);
  }

  // Finds the move a piece of text means, in any style the site has used: Nf3, Ng1-f3, e2e4, exd5, O-O, OO, e8=Q
  function resolve(st, text) {
    var t = String(text || '').replace(/^\d+\.+\s*/, '').replace(/[+#?!]/g, '').trim(), all = C.pseudoMoves(st), hit;
    if (/^[O0]-?[O0](-?[O0])?$/i.test(t)) {
      var side = t.replace(/-/g, '').length === 3 ? 'q' : 'k';
      hit = all.filter(function(m) { return m.cas && m.cas.toLowerCase() === side; });
    } else {
      var p = /^([KQRBN])?([a-h])?([1-8])?[-x]?([a-h][1-8])=?([QRBNqrbn])?$/.exec(t);
      if (!p) return null;
      var to = C.nSq(p[4]), long = p[2] && p[3], promo = (p[5] || 'q').toLowerCase();
      hit = all.filter(function(m) {
        var name = C.sqN(m.from), kind = st.b[m.from].toUpperCase();
        if (m.to !== to || (m.promo && m.promo.toLowerCase() !== promo)) return false;
        if (p[1] ? kind !== p[1] : (!long && kind !== 'P')) return false;
        return (!p[2] || name.charAt(0) === p[2]) && (!p[3] || name.charAt(1) === p[3]);
      });
    }
    if (hit.length > 1 || (hit[0] && hit[0].cas)) {
      var legal = C.legalMoves(st).map(C.moveToUci);
      hit = hit.filter(function(m) { return legal.indexOf(C.moveToUci(m)) !== -1; });
    }
    return hit[0] || null;
  }

  function boardOf(fen) { return String(fen || '').trim().split(/\s+/).slice(0, 2).join(' '); }

  // Plays a game through. each(position, move, ply) is called before every move. Returns how far it got.
  function replay(game, each) {
    var fen = /\[FEN\s+"([^"]+)"\]/i.exec(game.pgn || ''), st = C.parseFEN(fen ? fen[1] : C.START_FEN), n = 0, list = game.moves || [];
    for (; n < list.length; n++) {
      var m = resolve(st, list[n]);
      if (!m) break;
      if (each) each(st, m, n);
      st = C.stepMove(st, m);
    }
    return { end: st, plies: n, whole: n === list.length };
  }

  function sideOf(g) {
    if (g.playerIsWhite === false || g.isWhite === false) return 'B';
    if (g.playerIsWhite === true || g.isWhite === true) return 'W';
    var c = String(g.playerColor || g.color || g.side || g.myColor || g.userColor || '').trim().toUpperCase().charAt(0);
    if (c === 'B' || c === 'W') return c;
    var me = userKey(), black = /\[Black\s+"([^"]+)"\]/i.exec(g.pgn || ''), white = /\[White\s+"([^"]+)"\]/i.exec(g.pgn || '');
    if ((me && black && black[1].toLowerCase() === me) || (white && /^(club bot|bot|stockfish)/i.test(white[1]))) return 'B';
    if ((me && white && white[1].toLowerCase() === me) || (black && /^(club bot|bot|stockfish)/i.test(black[1]))) return 'W';
    return '';
  }

  function resultOf(g, side) {
    var r = String(g.result || '').toLowerCase();
    if (r === 'win' || r === 'loss') return r;
    if (r === '1-0' || r === '0-1') return side ? ((r === '1-0') === (side === 'W') ? 'win' : 'loss') : '';
    return ['draw', '1/2-1/2', 'agreed', 'stalemate', 'repetition', 'insufficient', '50move'].indexOf(r) !== -1 ? 'draw' : '';
  }

  // When the game was really played. Older imports were stamped with the day they were imported.
  function whenOf(g) {
    var ms = typeof g.date === 'number' ? g.date : new Date(g.date || NaN).getTime(), pgn = g.pgn || '';
    var day = /\[(?:UTCDate|Date)\s+"(\d{4})\.(\d\d)\.(\d\d)"\]/i.exec(pgn), time = /\[UTCTime\s+"(\d\d):(\d\d)/i.exec(pgn);
    if (day && !/\[Event "Ch(ess Club Practice|ess For All Online)"\]/.test(pgn)) {
      var played = Date.UTC(+day[1], day[2] - 1, +day[3], time ? +time[1] : 12, time ? +time[2] : 0);
      if (isNaN(ms) || Math.abs(ms - played) > 2 * 86400000) return { ms: played, hour: Boolean(time) };
    }
    return { ms: isNaN(ms) ? 0 : ms, hour: !isNaN(ms) && !g.noTime };
  }

  function isBot(g) {
    if (/\[Event "Chess For All Online"\]/.test(g.pgn || '')) return false;
    return g.gameType ? g.gameType === 'bot' : !g.isImported;
  }

  var OPENINGS = [
    ['e4 e5 Nf3 Nc6 Bb5 f5', 'Schliemann Defense', 'schliemann-defense.html'], ['e4 e5 Nf3 Nc6 Bb5', 'Ruy Lopez', 'Ruy-Lopez.html'],
    ['e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'Evans Gambit', 'Evans-Gambit.html'], ['e4 e5 Nf3 Nc6 Bc4 Nf6', 'Two Knights Defense', '2Knights.html'],
    ['e4 e5 Nf3 Nc6 Bc4', 'Italian Game', 'Italian.html'], ['e4 e5 Nf3 Nc6 d4', 'Scotch Game', 'Scotch-Game.html'],
    ['e4 e5 Nf3 Nc6 c3', 'Ponziani Opening', 'ponziani-opening.html'], ['e4 e5 Nf3 Nc6 Nc3 Nf6', 'Four Knights Game', 'Four-Knights.html'],
    ['e4 e5 Nf3 Nf6', "Petrov's Defense", 'Petrov.html'], ['e4 e5 Nf3 d6', 'Philidor Defense', 'philidor-defense.html'],
    ['e4 e5 f4', "King's Gambit", 'Kings-Gambit.html'], ['e4 e5 Nc3', 'Vienna Game', 'Vienna.html'], ['e4 e5 d4 exd4 c3', 'Danish Gambit', 'danish-gambit.html'],
    ['e4 c5 c3', 'Alapin Sicilian', 'alapin-sicilian.html'], ['e4 c5 d4 cxd4 c3', 'Smith-Morra Gambit', 'smith-morra-gambit.html'],
    ['e4 c5', 'Sicilian Defense', 'Sicillian.html'], ['e4 e6', 'French Defense', 'French-Defense.html'], ['e4 c6', 'Caro-Kann Defense', 'Caro-Kann.html'],
    ['e4 d5', 'Scandinavian Defense', 'Scandinavian.html'], ['e4 d6', 'Pirc Defense', 'Perc.html'], ['e4 g6', 'Modern Defense', 'Perc.html'],
    ['e4 Nf6', "Alekhine's Defense", 'Alekhines-Defense.html'],
    ['d4 Nf6 Bg5', 'Trompowsky Attack', 'trompowsky-attack.html'], ['d4 f5', 'Dutch Defense', 'Dutch-Defense.html'],
    ['d4 d5 c4 c6', 'Slav Defense', 'Slav.html'], ['d4 d5 c4', "Queen's Gambit", 'Queens-Gambit.html'],
    ['d4 Nf6 c4 e5', 'Budapest Gambit', 'budapest-gambit.html'], ['d4 Nf6 c4 c5 d5 b5', 'Benko Gambit', 'benko-gambit.html'], ['d4 Nf6 c4 c5', 'Benoni Defense', 'Benoni.html'],
    ['d4 Nf6 c4 g6 Nc3 d5', 'Grünfeld Defense', 'Grunfeld.html'], ['d4 Nf6 c4 g6', "King's Indian Defense", 'kings-indian-defense.html'],
    ['d4 Nf6 c4 e6 g3', 'Catalan Opening', 'Catalan.html'], ['d4 Nf6 c4 e6 Nc3 Bb4', 'Nimzo-Indian Defense', 'Nimzo-Indian.html'],
    ['d4 Nf6 c4 e6 Nf3 b6', "Queen's Indian Defense", 'queens-indian-defense.html'], ['d4 Nf6 c4 e6 Nf3 Bb4+', 'Bogo-Indian Defense', 'bogo-indian-defense.html'],
    ['c4', 'English Opening', 'English.html'], ['f4', "Bird's Opening", 'birds-opening.html'], ['b3', "Larsen's Opening", 'larsens-opening.html'], ['Nf3', 'Réti Opening', 'reti-opening.html'],
    ['e4 e5', 'Open Game', 'Openings.html'], ['e4', "King's Pawn Opening", 'Openings.html'], ['d4', "Queen's Pawn Opening", 'Openings.html']
  ].map(function(o) { return { m: o[0].split(' '), name: o[1], url: o[2] }; });

  function openingOf(sans) {
    if (!sans.length) return null;
    var white = sans.filter(function(x, i) { return i % 2 === 0; }).slice(0, 4);
    if (sans[0] === 'd4' && white.indexOf('Bf4') !== -1 && white.indexOf('c4') === -1) return { name: 'London System', url: 'London.html' };
    for (var i = 0; i < OPENINGS.length; i++) {
      if (OPENINGS[i].m.every(function(x, k) { return sans[k] === x; })) return OPENINGS[i];
    }
    return { name: 'Starting with ' + sans[0], url: 'Openings.html' };
  }

  var memo = { sig: null, list: [] };
  // Every finished game, oldest first
  function games() {
    var raw = rawGames(), last = raw[raw.length - 1] || {}, sig = userKey() + '|' + raw.length + '|' + last.date + '|' + (last.moves || []).length;
    if (memo.sig === sig) return memo.list;
    memo.sig = sig;
    memo.list = raw.map(function(g) {
      var side = sideOf(g), result = resultOf(g, side), sans = [];
      if (!result || !Array.isArray(g.moves) || !g.moves.length) return null;
      var done = replay(g, function(st, m, ply) { if (ply < 10) sans.push(C.toSan(st, m)); });
      var when = whenOf(g), rating = Number(g.opponentElo) || Number((/\((\d{3,4})\)\s*$/.exec(g.botName || '') || [])[1]) || 0;
      return {
        raw: g, side: side, result: result, plies: g.moves.length, ms: when.ms, hour: when.hour, bot: isBot(g),
        mate: /#/.test(g.moves[g.moves.length - 1]) || (done.whole && C.inCheck(done.end, done.end.turn === 'w') && !C.legalMoves(done.end).length),
        opening: /\[FEN\s/i.test(g.pgn || '') ? null : openingOf(sans), opponentElo: rating, playerElo: Number(g.playerElo) || 0
      };
    }).filter(Boolean).sort(function(a, b) { return a.ms - b.ms; });
    return memo.list;
  }

  // Which side the player had in the game now open in Game Review: 'w', 'b', or '' when it is not one of theirs
  function sideOfGame(finalFen, plies) {
    var want = boardOf(finalFen), all = rawGames();
    for (var i = all.length - 1; i >= 0; i--) {
      if (!Array.isArray(all[i].moves) || all[i].moves.length !== plies) continue;
      var end = replay(all[i]);
      if (end.whole && boardOf(C.toFEN(end.end)) === want) return sideOf(all[i]).toLowerCase();
    }
    return '';
  }

  function vaultLists() {
    var a = account();
    return { local: [].concat(read('clubBlunderVault', [])), acct: Array.isArray(a.blunderVault) ? a.blunderVault : [],
      removed: [].concat(read('clubRemovedBlunders', []), Array.isArray(a.removedBlunders) ? a.removedBlunders : []) };
  }

  // The player's saved mistakes, without removed ones and without old sample drills
  function vault() {
    var v = vaultLists(), seen = {};
    return v.local.concat(v.acct).filter(function(x) {
      if (!x || !x.fen) return false;
      var id = String(x.id || x.fen + '|' + x.playedSan);
      if (seen[id] || id.indexOf('drill_') === 0 || v.removed.indexOf(x.id) !== -1) return false;
      return (seen[id] = true);
    });
  }

  // Game Review used to save the opponent's mistakes too. Take out the ones a saved game proves were the opponent's.
  function clean() {
    var items = vault().filter(function(x) { return x.id; }), all = rawGames();
    var sig = userKey() + '|' + all.length + '|' + items.map(function(x) { return x.id; }).join();
    if (!items.length || !all.length || localStorage.getItem('cfaVaultChecked') === sig) return 0;
    var want = {}, mine = {}, theirs = {};
    items.forEach(function(x) {
      var st = C.parseFEN(x.fen), m = resolve(st, x.playedSan);
      if (m) { var k = boardOf(C.toFEN(st)) + ' ' + C.moveToUci(m); (want[k] = want[k] || []).push(x.id); }
    });
    all.forEach(function(g) {
      var side = sideOf(g).toLowerCase();
      if (side) replay(g, function(st, m) {
        var k = boardOf(C.toFEN(st)) + ' ' + C.moveToUci(m);
        if (want[k]) (st.turn === side ? mine : theirs)[k] = true;
      });
    });
    var out = [];
    Object.keys(theirs).forEach(function(k) { if (!mine[k]) out = out.concat(want[k]); });
    if (out.length) {
      var keep = function(x) { return !x || out.indexOf(x.id) === -1; }, v = vaultLists(), removed = v.removed.concat(out).filter(function(x, i, l) { return l.indexOf(x) === i; }).slice(-60);
      localStorage.setItem('clubBlunderVault', JSON.stringify(v.local.filter(keep)));
      localStorage.setItem('clubRemovedBlunders', JSON.stringify(removed));
      // Remember how many were only tidied away, so they never count toward the Blunder Dojo badges
      var badges = read('clubUnlockedAchievements', {});
      badges.n_tidied = (Number(badges.n_tidied) || 0) + out.length;
      localStorage.setItem('clubUnlockedAchievements', JSON.stringify(badges));
      var key = userKey(), db = key && window.ChessAuth ? window.ChessAuth.getUsers() : {};
      if (key && db[key]) {
        db[key].blunderVault = (db[key].blunderVault || []).filter(keep);
        db[key].removedBlunders = removed;
        db[key].unlockedAchievements = Object.assign({}, db[key].unlockedAchievements, badges);
        window.ChessAuth.saveUsers(db);
      }
      if (typeof window.refreshCfaSidebarAlerts === 'function') window.refreshCfaSidebarAlerts();
    }
    localStorage.setItem('cfaVaultChecked', userKey() + '|' + all.length + '|' + vault().filter(function(x) { return x.id; }).map(function(x) { return x.id; }).join());
    return out.length;
  }

  window.CfaGames = { userKey: userKey, account: account, games: games, vault: vault, clean: clean, resolve: resolve, sideOfGame: sideOfGame };
})();
