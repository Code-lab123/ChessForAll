window.SUPABASE_URL = "https://kpvvgyivxznpgkaymyea.supabase.co";
window.SUPABASE_ANON_KEY = "sb_publishable__oPBEXNpwM-uhv8hdDJTfA_CMsz9nJ6";

(function injectKingFavicon() {
  var lk = document.querySelector('link[rel*="icon"]') || document.createElement('link');
  lk.rel = 'icon';
  lk.type = 'image/svg+xml';
  lk.href = 'favicon.svg?v=2';
  (document.head || document.documentElement).appendChild(lk);
})();


(function() {
var SUPABASE_URL = 'https://kpvvgyivxznpgkaymyea.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable__oPBEXNpwM-uhv8hdDJTfA_CMsz9nJ6';

  var HEADERS = {
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'resolution=merge-duplicates,return=representation'
  };
  if (SUPABASE_ANON_KEY.indexOf('eyJ') === 0) {
    HEADERS['Authorization'] = 'Bearer ' + SUPABASE_ANON_KEY;
  }

  window.ClubDB = {
    url: SUPABASE_URL,
    key: SUPABASE_ANON_KEY,
    ready: (SUPABASE_URL.indexOf('supabase.co') !== -1 && SUPABASE_ANON_KEY.length > 20),

    getAllUsers: async function() {
      if (!this.ready) return null;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_users?select=username,data', { headers: HEADERS });
      if (!res.ok) throw new Error('Supabase users fetch failed: ' + res.status);
      var rows = await res.json();
      var map = {};
      rows.forEach(function(r) { if (r && r.username) map[r.username.toLowerCase()] = r.data || {}; });
      return map;
    },

    upsertSingleUser: async function(username, userObj) {
      if (!this.ready || !username || !userObj) return false;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_users', {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify([{
          username: username.toLowerCase(),
          data: userObj,
          updated_at: new Date().toISOString()
        }])
      });
      return res.ok;
    },

    upsertUsers: async function(usersMap) {
      if (!this.ready || !usersMap) return false;
      var curUser = (localStorage.getItem('chessSiteCurrentUser') || '').trim().toLowerCase();
      var keys = Object.keys(usersMap);
      // If a full map of >5 users is passed, only push the current user (and any record touched in the last 10s)
      var now = Date.now();
      var filteredKeys = keys.filter(function(k) {
        var kl = k.toLowerCase();
        var rec = usersMap[k];
        return kl === curUser || (rec && rec.lastUpdated && (now - rec.lastUpdated < 10000));
      });
      if (!filteredKeys.length && keys.length <= 5) filteredKeys = keys;
      var payload = filteredKeys.map(function(k) {
        return { username: k.toLowerCase(), data: usersMap[k], updated_at: new Date().toISOString() };
      });
      if (!payload.length) return true;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_users', {
        method: 'POST', headers: HEADERS, body: JSON.stringify(payload)
      });
      return res.ok;
    },
    
    getAllPuzzles: async function() {
      if (!this.ready) return null;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_puzzles?select=id,data&order=created_at.desc', { headers: HEADERS });
      if (!res.ok) throw new Error('Supabase puzzles fetch failed: ' + res.status);
      var rows = await res.json();
      return rows.map(function(r) { return r.data; }).filter(Boolean);
    },

    upsertPuzzles: async function(puzzleList) {
      if (!this.ready || !Array.isArray(puzzleList)) return false;
      var payload = puzzleList.map(function(p) { return { id: String(p.id), data: p }; });
      if (!payload.length) return true;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_puzzles', {
        method: 'POST', headers: HEADERS, body: JSON.stringify(payload)
      });
      return res.ok;
    },

    getRoom: async function(code) {
      if (!this.ready || !code) return null;
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms?room_code=eq.' + encodeURIComponent(code), { headers: HEADERS });
      if (!res.ok) return null;
      var rows = await res.json();
      return (rows && rows[0]) ? rows[0].state : null;
    },

    saveRoom: async function(code, stateObj) {
      if (!this.ready || !code) return false;
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms', {
        method: 'POST', headers: HEADERS,
        body: JSON.stringify([{ room_code: String(code), state: stateObj, updated_at: new Date().toISOString() }])
      });
      return res.ok;
    }
  };
})();


(function() {
  window.calculateEloDelta = function(myElo, oppElo, actualScore, kFactor) {
  var myR = Number(myElo) || 1000;
  var oppR = Number(oppElo) || 1000;
  var k = Number(kFactor) || 24;
  var expected = 1 / (1 + Math.pow(10, (oppR - myR) / 400));
  return Math.round(k * (actualScore - expected));
};
  window.recordClubBlunder = function(entry) {
  if (!entry || !entry.fen || !entry.bestSan) return;
  var drill = {
    id: 'b_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    source: String(entry.source || 'Club Match'),
    fen: String(entry.fen).trim(),
    side: entry.side === 'b' ? 'b' : 'w',
    playedSan: String(entry.playedSan || '??'),
    bestSan: String(entry.bestSan).trim(),
    whyFailed: String(entry.whyFailed || 'This move allowed your opponent to seize a decisive tactical advantage.'),
    whyBest: String(entry.whyBest || 'Maintains control and creates a winning tactical threat.'),
    streak: 0,
    mastered: false,
    savedAt: Date.now()
  };

  var localVault = [];
  try { localVault = JSON.parse(localStorage.getItem('clubBlunderVault') || '[]'); } catch (e) {}
  if (!Array.isArray(localVault)) localVault = [];

  if (!localVault.some(function(x) { return x && x.fen === drill.fen && x.playedSan === drill.playedSan; })) {
    localVault.unshift(drill);
    localVault = localVault.slice(0, 30);
    localStorage.setItem('clubBlunderVault', JSON.stringify(localVault));
  }

  if (window.ChessAuth && typeof window.ChessAuth.getCurrentAccount === 'function') {
    var me = window.ChessAuth.getCurrentAccount();
    var db = window.ChessAuth.getUsers ? (window.ChessAuth.getUsers() || {}) : {};
    var myKey = me && me.username ? me.username.toLowerCase() : (me && me.displayName ? me.displayName.toLowerCase() : '');
    if (myKey && db[myKey]) {
      if (!Array.isArray(db[myKey].blunderVault)) db[myKey].blunderVault = [];
      if (!db[myKey].blunderVault.some(function(x) { return x && x.fen === drill.fen && x.playedSan === drill.playedSan; })) {
        db[myKey].blunderVault.unshift(drill);
        db[myKey].blunderVault = db[myKey].blunderVault.slice(0, 30);
        if (typeof window.ChessAuth.saveUsers === 'function') window.ChessAuth.saveUsers(db);
        else localStorage.setItem('chessSiteUsersDB', JSON.stringify(db));
      }
    }
  }
};


  var USERS_KEY = 'chessSiteUsersDB';
  var SESSION_KEY = 'chessSiteCurrentUser';
  var LAST_ACTIVE_KEY = 'chessSiteLastActive';
  var FORTY_DAYS_MS = 40 * 24 * 60 * 60 * 1000;

var GITHUB_GIST_ID = 'afe413d7ca0f7df3ef26d72e22ceff82';
var GITHUB_TOKEN = 'github_pat_' + '11CT66Z7I0baMbxGqJGr9h_kqwNLP8WpbrtgBqWCi1mtyVyyiDel6yCFnzOXLpKWcwIAZGQWISqGc94wWC';
var GIST_API_URL = atob('aHR0cHM6Ly9hcGkuZ2l0aHViLmNvbS9naXN0cy8=') + GITHUB_GIST_ID;
var PUZZLES_GIST_ID = 'd7f83e646b23d499d8bf36db21a26d8e';
var PUZZLES_API_URL = atob('aHR0cHM6Ly9hcGkuZ2l0aHViLmNvbS9naXN0cy8=') + PUZZLES_GIST_ID;

window.getClubGistCreds = function() {
  return {
    token: GITHUB_TOKEN,
    gistId: GITHUB_GIST_ID,
    puzzlesGistId: PUZZLES_GIST_ID,
    apiUrl: GIST_API_URL,
    puzzlesApiUrl: PUZZLES_API_URL
  };
};


  var cloudStatus = (window.ClubDB && window.ClubDB.ready) ? 'online' : 'local';

  window.safeGistReadFile = async function(gistId, filename, fallbackVal) {
    if (window.ClubDB && window.ClubDB.ready) {
      try {
        if (filename === 'users.json') {
          var uMap = await window.ClubDB.getAllUsers();
          cloudStatus = 'online';
          return (uMap && Object.keys(uMap).length) ? uMap : (fallbackVal || {});
        }
        var row = await window.ClubDB.getRoom('file_' + filename);
        cloudStatus = 'online';
        return (row !== null && row !== undefined) ? row : fallbackVal;
      } catch (e) {
        cloudStatus = 'blocked';
      }
    }
    return fallbackVal;
  };

  window.safeGistWriteFile = async function(gistId, filename, payloadObj, onStatus) {
    if (window.ClubDB && window.ClubDB.ready) {
      try {
        var ok = false;
        if (filename === 'users.json' && payloadObj && typeof payloadObj === 'object') {
          ok = await window.ClubDB.upsertUsers(payloadObj);
        } else {
          ok = await window.ClubDB.saveRoom('file_' + filename, payloadObj);
        }
        if (ok) {
          cloudStatus = 'online';
          if (onStatus) onStatus('☁️ Supabase Live', true);
          return true;
        }
      } catch (e) {
        cloudStatus = 'blocked';
      }
    }
    if (onStatus) onStatus('⚠️ Local Only', false);
    return false;
  };


      function getUsers() {
    try {
      var raw = JSON.parse(localStorage.getItem(USERS_KEY)) || {};
      var cleaned = {};
      Object.keys(raw).forEach(function(k) {
        if (k === 'onlineGames' || isValidUserRecord(k, raw[k])) {
          cleaned[k] = raw[k];
        }
      });
      return cleaned;
    } catch (e) {
      return {};
    }
  }


     var CLUB_BOT_NAMES = [
    'checkmatecharlie', 'rookliftpro', 'tacticaltiger99', 'knightrider_uk',
    'siciliandragonx', 'endgamewizard', 'queengambit_ana', 'pawnstorm2026'
  ];

      function isValidUserRecord(key, obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    var low = String(key || '').toLowerCase();
    var disp = String(obj.displayName || obj.username || '').toLowerCase();
    if (low === 'onlinegames' || low === 'onlinelobby' || low === 'rooms' || low === 'groups' || low === 'chatgroups') return false;
    if (low.indexOf('club-') === 0 || disp.indexOf('club-') === 0) return false;
    if (low.indexOf('queue-') === 0 || disp.indexOf('queue-') === 0) return false;
    if (obj.isBot || CLUB_BOT_NAMES.indexOf(low) !== -1 || CLUB_BOT_NAMES.indexOf(disp) !== -1) return false;
    return true;
  }

  function purgeFakeAccounts(db) {
    if (!db || typeof db !== 'object') return false;
    var changed = false;
    Object.keys(db).forEach(function(k) {
      if (k === 'onlineGames' || k === 'onlineLobby') return;
      if (!isValidUserRecord(k, db[k])) {
        delete db[k];
        changed = true;
      }
    });
    return changed;
  }

  function getUsers() {
    try {
      var raw = JSON.parse(localStorage.getItem(USERS_KEY)) || {};
      var cleaned = {};
      Object.keys(raw).forEach(function(k) {
        if (k === 'onlineGames' || k === 'onlineLobby' || isValidUserRecord(k, raw[k])) {
          cleaned[k] = raw[k];
        }
      });
      return cleaned;
    } catch (e) {
      return {};
    }
  }

  function mergePlayerStatsSafely(localU, cloudU, isCurrentSessionUser) {
    if (!localU) return cloudU;
    if (!cloudU) return localU;
    var base = isCurrentSessionUser
      ? ((cloudU.lastUpdated || 0) > (localU.lastUpdated || 0) ? Object.assign({}, localU, cloudU) : Object.assign({}, cloudU, localU))
      : Object.assign({}, localU, cloudU);

    ['solved', 'attempts', 'rush3', 'rush5', 'rushSurv', 'bestStreak', 'onlineWins', 'botWins', 'botLosses', 'botDraws', 'onlineGames'].forEach(function(statKey) {
      var a = Number(localU[statKey]) || 0;
      var b = Number(cloudU[statKey]) || 0;
      if (a > 0 || b > 0) base[statKey] = Math.max(a, b);
    });

    if ((Number(cloudU.solved) || 0) > (Number(localU.solved) || 0) && !isCurrentSessionUser) {
      base.elo = cloudU.elo;
      base.onlineElo = cloudU.onlineElo || base.onlineElo;
      base.botElo = cloudU.botElo || base.botElo;
      base.avatar = cloudU.avatar || base.avatar;
    }
    base.lastActive = Math.max(Number(localU.lastActive) || 0, Number(cloudU.lastActive) || 0);
        if (localU.dailySolved || cloudU.dailySolved) {
      base.dailySolved = Object.assign({}, cloudU.dailySolved || {}, localU.dailySolved || {});
    }
    var locDate = String(localU.lastActivityDate || '');
    var cldDate = String(cloudU.lastActivityDate || '');
    var locStrk = Number(localU.dailyActivityStreak) || 0;
    var cldStrk = Number(cloudU.dailyActivityStreak) || 0;
    if (locDate > cldDate) { base.lastActivityDate = locDate; base.dailyActivityStreak = locStrk; }
    else if (cldDate > locDate) { base.lastActivityDate = cldDate; base.dailyActivityStreak = cldStrk; }
    else { base.lastActivityDate = locDate || cldDate; base.dailyActivityStreak = Math.max(locStrk, cldStrk); }
    // Sync completed Train.html openings & endgames across all devices via Gist
    if (localU.trainProgress || cloudU.trainProgress) {
      var lTp = localU.trainProgress || {};
      var cTp = cloudU.trainProgress || {};
          if (localU.visionStats || cloudU.visionStats) {
      var lVs = localU.visionStats || {};
      var cVs = cloudU.visionStats || {};
                if (localU.variantStats || cloudU.variantStats) {
      var lVr = localU.variantStats || {};
      var cVr = cloudU.variantStats || {};
      base.variantStats = {
        totalWins: Math.max(Number(lVr.totalWins) || 0, Number(cVr.totalWins) || 0),
        chess960Wins: Math.max(Number(lVr.chess960Wins) || 0, Number(cVr.chess960Wins) || 0),
        kothWins: Math.max(Number(lVr.kothWins) || 0, Number(cVr.kothWins) || 0),
        threecheckWins: Math.max(Number(lVr.threecheckWins) || 0, Number(cVr.threecheckWins) || 0),
        atomicWins: Math.max(Number(lVr.atomicWins) || 0, Number(cVr.atomicWins) || 0),
        onlineWins: Math.max(Number(lVr.onlineWins) || 0, Number(cVr.onlineWins) || 0),
        masterBotWins: Math.max(Number(lVr.masterBotWins) || 0, Number(cVr.masterBotWins) || 0)
      };
    }

      base.visionStats = {
        best: Math.max(Number(lVs.best) || 0, Number(cVs.best) || 0),
        hits: Math.max(Number(lVs.hits) || 0, Number(cVs.hits) || 0),
        clicks: Math.max(Number(lVs.clicks) || 0, Number(cVs.clicks) || 0)
      };
    }

      base.trainProgress = {
        openings: Object.assign({}, cTp.openings || {}, lTp.openings || {}),
        endgames: Object.assign({}, cTp.endgames || {}, lTp.endgames || {})
      };
    }

    return base;
  }

   var lastLocalPushAt = 0;
  var isPushingCloud = false;

     var activeSyncPromise = null;

    async function syncFromCloud() {
    if (window.ClubDB && window.ClubDB.ready) {
      try {
        var supaUsers = await window.ClubDB.getAllUsers();
        if (supaUsers && typeof supaUsers === 'object') {
          var localUsers = getUsers() || {};
          var merged = Object.assign({}, localUsers);
          Object.keys(supaUsers).forEach(function(k) {
            merged[k] = Object.assign({}, merged[k] || {}, supaUsers[k]);
          });
          localStorage.setItem(USERS_KEY, JSON.stringify(merged));
          if (Object.keys(localUsers).length > Object.keys(supaUsers).length) {
            await pushAllToCloud(merged);
          }
          return merged;
        }
      } catch (e) {
        console.error('Supabase syncFromCloud error:', e);
      }
    } else {
      console.warn('ClubDB not ready:', window.ClubDB);
    }
    return getUsers() || {};
  }

   async function pushAllToCloud(dbOverride) {
    var localUsers = dbOverride || getUsers() || {};
    var cleanUsers = {};
    Object.keys(localUsers).forEach(function(k) {
      if (k !== 'onlineGames' && k !== 'onlineLobby' && isValidUserRecord(k, localUsers[k])) {
        cleanUsers[k] = localUsers[k];
      }
    });
    if (window.ClubDB && window.ClubDB.ready) {
      try {
        var ok = await window.ClubDB.upsertUsers(cleanUsers);
        window._lastSupaStatus = ok ? ('☁️ Supabase Synced (' + Object.keys(cleanUsers).length + ')') : '⚠️ Supabase Rejected';
        return ok;
      } catch (e) {
        window._lastSupaStatus = '⚠️ Supabase Error: ' + (e && e.message ? e.message : 'Network');
      }
    } else {
      window._lastSupaStatus = '⚠️ ClubDB Key Missing';
    }
    return false;
  }
  function safeSetLocalDB(db) {
    var current = (localStorage.getItem(SESSION_KEY) || '').toLowerCase();
    if (current && db[current]) {
      db[current].lastUpdated = Date.now();
    }
    purgeFakeAccounts(db);
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(db));
    } catch (e) {
      Object.keys(db).forEach(function(k) {
        if (db[k] && Array.isArray(db[k].botGames)) {
          db[k].botGames = db[k].botGames.slice(-25).map(function(g) {
            return { botName: g.botName, result: g.result, moves: g.moves, pgn: g.pgn, playerColor: g.playerColor, date: g.date };
          });
        }
      });
      try { localStorage.setItem(USERS_KEY, JSON.stringify(db)); } catch (e2) {}
    }
    return pushAllToCloud(db);
  }

  function saveUsers(db) {
    return safeSetLocalDB(db);
  }

    (function autoScrubAllStorageOnLoad() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var lsKey = localStorage.key(i);
        if (!lsKey) continue;
        var lowKey = lsKey.toLowerCase();
        if (lowKey.indexOf('chess') !== -1 || lowKey.indexOf('club') !== -1 || lsKey === USERS_KEY) {
          var rawVal = localStorage.getItem(lsKey);
          if (!rawVal || rawVal.charAt(0) !== '{') continue;
          var parsed = JSON.parse(rawVal);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            var changed = false;
            Object.keys(parsed).forEach(function(k) {
              if (k === 'onlineGames') return;
              if (!isValidUserRecord(k, parsed[k])) {
                delete parsed[k];
                changed = true;
              }
            });
            if (changed) {
              localStorage.setItem(lsKey, JSON.stringify(parsed));
              if (lsKey === USERS_KEY) pushAllToCloud(parsed);
            }
          }
        }
      }
    } catch (e) {}
  })();

  // Immediate purge on script load so no page ever renders CLUB-XXXX fake accounts
  (function immediateHardPurge() {
    try {
      var db = getUsers();
      if (purgeFakeAccounts(db)) {
        localStorage.setItem(USERS_KEY, JSON.stringify(db));
        pushAllToCloud(db);
      }
      // Also scrub any secondary leaderboard/archive keys in localStorage
      ['clubAllKnownUsersArchive', 'chessClubLeaderboard', 'clubLeaderboardCache'].forEach(function(lsKey) {
        var raw = localStorage.getItem(lsKey);
        if (!raw) return;
        var obj = JSON.parse(raw);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          var dirty = false;
          Object.keys(obj).forEach(function(k) {
            if (!isValidUserRecord(k, obj[k])) { delete obj[k]; dirty = true; }
          });
          if (dirty) localStorage.setItem(lsKey, JSON.stringify(obj));
        }
      });
    } catch (e) {}
  })();

  function encodePwDisplay(pw) {
    try { return btoa(unescape(encodeURIComponent(pw))); } catch (e) { return pw; }
  }

  function decodePwDisplay(enc) {
    try { return decodeURIComponent(escape(atob(enc))); } catch (e) { return enc || '••••••'; }
  }

  function ensureUserDefaults(user, fallbackName) {
    if (!user.displayName) user.displayName = fallbackName || 'Member';
    if (typeof user.elo !== 'number') user.elo = 1100;
    if (typeof user.solved !== 'number') user.solved = 0;
    if (typeof user.attempts !== 'number') user.attempts = 0;
    if (typeof user.streak !== 'number') user.streak = 0;
    if (typeof user.bestStreak !== 'number') user.bestStreak = user.streak;
    if (typeof user.onlineElo !== 'number') user.onlineElo = 1000;
    if (typeof user.onlineGames !== 'number') user.onlineGames = 0;
    if (!Array.isArray(user.botGames)) user.botGames = [];
    if (!Array.isArray(user.friends)) user.friends = [];
    if (!Array.isArray(user.friendRequests)) user.friendRequests = [];
    if (!Array.isArray(user.sentRequests)) user.sentRequests = [];
    if (!user.chats || typeof user.chats !== 'object') user.chats = {};
    if (!Array.isArray(user.groupChats)) user.groupChats = [];
    if (!user.privacy || typeof user.privacy !== 'object') {
      user.privacy = { profileVisibility: 'public', allowFriendRequests: true, allowMessages: true };
    }
    if (!user.createdAt) user.createdAt = Date.now();
    return user;
  }

  function getValidSessionUser() {
    var user = (localStorage.getItem(SESSION_KEY) || '').trim();
    if (!user) return '';

    var lastActive = parseInt(localStorage.getItem(LAST_ACTIVE_KEY) || '0', 10);
    var now = Date.now();
    if (lastActive && (now - lastActive) > FORTY_DAYS_MS) {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
      return '';
    }

    var db = getUsers();
    var key = user.toLowerCase();
    if (!db[key]) {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
      return '';
    }

    ensureUserDefaults(db[key], user);
    localStorage.setItem(LAST_ACTIVE_KEY, String(now));
    localStorage.setItem(SESSION_KEY, db[key].displayName);
    return db[key].displayName;
  }

  function startSession(username) {
    localStorage.setItem(SESSION_KEY, username);
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  }

  async function hashPassword(pw) {
    if (window.crypto && window.crypto.subtle) {
      var enc = new TextEncoder().encode(pw);
      var buf = await window.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
    var h = 0;
    for (var i = 0; i < pw.length; i++) { h = ((h << 5) - h) + pw.charCodeAt(i); h |= 0; }
    return 'h_' + h;
  }

  function loadUserStatsIntoWidget(username) {
        if (!u) return;
    if (u.rush3) localStorage.setItem('clubRushBest_3min', String(Math.max(u.rush3, parseInt(localStorage.getItem('clubRushBest_3min') || '0', 10))));
        if (u.avatar) localStorage.setItem('clubUserAvatar', u.avatar);

    if (u.rush5) localStorage.setItem('clubRushBest_5min', String(Math.max(u.rush5, parseInt(localStorage.getItem('clubRushBest_5min') || '0', 10))));
    if (u.rushSurv) localStorage.setItem('clubRushBest_survival', String(Math.max(u.rushSurv, parseInt(localStorage.getItem('clubRushBest_survival') || '0', 10))));
    if (u.bestStreak) localStorage.setItem('clubBestStreakPersistent', String(Math.max(u.bestStreak, parseInt(localStorage.getItem('clubBestStreakPersistent') || '0', 10))));
    if (u.peakPuzElo) localStorage.setItem('clubPeakPuzElo', String(Math.max(u.peakPuzElo, parseInt(localStorage.getItem('clubPeakPuzElo') || '1100', 10))));
    if (u.peakOnlineElo) localStorage.setItem('clubPeakOnlineElo', String(Math.max(u.peakOnlineElo, parseInt(localStorage.getItem('clubPeakOnlineElo') || '1000', 10))));
    if (u.peakBotElo) localStorage.setItem('clubPeakBotElo', String(Math.max(u.peakBotElo, parseInt(localStorage.getItem('clubPeakBotElo') || '1000', 10))));

    if (u.unlockedAchievements) {
        var curAch = JSON.parse(localStorage.getItem('clubUnlockedAchievements') || '{}');
        localStorage.setItem('clubUnlockedAchievements', JSON.stringify(Object.assign({}, u.unlockedAchievements, curAch)));
    }

    var db = getUsers();
       var u = (window.ChessAuth && window.ChessAuth.getUser) ? window.ChessAuth.getUser() : null;
    if (!u) return;

    ensureUserDefaults(user, username);
    localStorage.setItem('clubPuzEloPersistent', String(user.elo));
    localStorage.setItem('clubPuzSolvedPersistent', String(user.solved));
    localStorage.setItem('clubPuzAttemptsPersistent', String(user.attempts));
    localStorage.setItem('clubPuzStreakPersistent', String(user.streak));
    localStorage.setItem('clubOnlineEloPersistent', String(user.onlineElo));
    localStorage.setItem('clubOnlineGamesPersistent', String(user.onlineGames));
        if (u.rush3) localStorage.setItem('clubRushBest_3min', String(u.rush3));
    if (u.rush5) localStorage.setItem('clubRushBest_5min', String(u.rush5));
    if (u.rushSurv) localStorage.setItem('clubRushBest_survival', String(u.rushSurv));
    if (u.bestStreak) localStorage.setItem('clubBestStreakPersistent', String(u.bestStreak));
    if (u.peakPuzElo) localStorage.setItem('clubPeakPuzElo', String(u.peakPuzElo));
    if (u.peakOnlineElo) localStorage.setItem('clubPeakOnlineElo', String(u.peakOnlineElo));
    if (u.peakBotElo) localStorage.setItem('clubPeakBotElo', String(u.peakBotElo));

  }

   function saveWidgetStatsToUser() {
    var current = (localStorage.getItem(SESSION_KEY) || '').trim();
    if (!current) return;
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));

    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) {
      var foundKey = Object.keys(db).filter(function(k) {
        return db[k] && (db[k].displayName || '').toLowerCase() === key;
      })[0];
      if (!foundKey) return;
      key = foundKey;
    }

    var me = db[key];
    ensureUserDefaults(me, current);

    var r3 = parseInt(localStorage.getItem('clubRushBest_3min') || '0', 10);
    var r5 = parseInt(localStorage.getItem('clubRushBest_5min') || '0', 10);
    var rS = parseInt(localStorage.getItem('clubRushBest_survival') || '0', 10);
    var nextElo = parseInt(localStorage.getItem('clubPuzEloPersistent') || String(me.elo || 1100), 10);
    var nextSolved = parseInt(localStorage.getItem('clubPuzSolvedPersistent') || String(me.solved || 0), 10);
    var nextAttempts = parseInt(localStorage.getItem('clubPuzAttemptsPersistent') || String(me.attempts || 0), 10);
    var nextStreak = parseInt(localStorage.getItem('clubPuzStreakPersistent') || String(me.streak || 0), 10);
    var nextBestStreak = Math.max(me.bestStreak || 0, nextStreak, parseInt(localStorage.getItem('clubBestStreakPersistent') || '0', 10));
    var nextOnlineElo = parseInt(localStorage.getItem('clubOnlineEloPersistent') || String(me.onlineElo || 1000), 10);
    var nextOnlineGames = parseInt(localStorage.getItem('clubOnlineGamesPersistent') || String(me.onlineGames || 0), 10);
    var nextBotElo = parseInt(localStorage.getItem('clubBotEloPersistent') || String(me.botElo || 1000), 10);

    var nextRush3 = Math.max(me.rush3 || 0, r3);
    var nextRush5 = Math.max(me.rush5 || 0, r5);
    var nextRushSurv = Math.max(me.rushSurv || 0, rS);
    var nextPeakPuz = Math.max(me.peakPuzElo || 1100, nextElo, parseInt(localStorage.getItem('clubPeakPuzElo') || '1100', 10));
    var nextPeakOn = Math.max(me.peakOnlineElo || 1000, nextOnlineElo, parseInt(localStorage.getItem('clubPeakOnlineElo') || '1000', 10));
    var nextPeakBot = Math.max(me.peakBotElo || 1000, nextBotElo, parseInt(localStorage.getItem('clubPeakBotElo') || '1000', 10));

    var savedAv = localStorage.getItem('clubUserAvatar');
    var nextAvatar = savedAv || me.avatar || '♚';

    var localAch = {};
    try { localAch = JSON.parse(localStorage.getItem('clubUnlockedAchievements') || '{}'); } catch (e) {}
    var mergedAch = Object.assign({}, me.unlockedAchievements || {}, localAch);

    localStorage.setItem('clubRushBest_3min', String(nextRush3));
    localStorage.setItem('clubRushBest_5min', String(nextRush5));
    localStorage.setItem('clubRushBest_survival', String(nextRushSurv));
    localStorage.setItem('clubBestStreakPersistent', String(nextBestStreak));
    localStorage.setItem('clubPeakPuzElo', String(nextPeakPuz));
    localStorage.setItem('clubPeakOnlineElo', String(nextPeakOn));
    localStorage.setItem('clubPeakBotElo', String(nextPeakBot));
    if (nextAvatar) localStorage.setItem('clubUserAvatar', nextAvatar);
    localStorage.setItem('clubUnlockedAchievements', JSON.stringify(mergedAch));

    var changed = (
      me.elo !== nextElo ||
      me.solved !== nextSolved ||
      me.attempts !== nextAttempts ||
      me.streak !== nextStreak ||
      me.bestStreak !== nextBestStreak ||
      me.rush3 !== nextRush3 ||
      me.rush5 !== nextRush5 ||
      me.rushSurv !== nextRushSurv ||
      me.onlineElo !== nextOnlineElo ||
      me.onlineGames !== nextOnlineGames ||
      me.botElo !== nextBotElo ||
      me.avatar !== nextAvatar ||
      Object.keys(mergedAch).length !== Object.keys(me.unlockedAchievements || {}).length
    );

    if (changed) {
      me.elo = nextElo;
      me.solved = nextSolved;
      me.attempts = nextAttempts;
      me.streak = nextStreak;
      me.bestStreak = nextBestStreak;
      me.rush3 = nextRush3;
      me.rush5 = nextRush5;
      me.rushSurv = nextRushSurv;
      me.onlineElo = nextOnlineElo;
      me.peakOnlineElo = nextPeakOn;
      me.onlineGames = nextOnlineGames;
      me.botElo = nextBotElo;
      me.peakBotElo = nextPeakBot;
      me.peakPuzElo = nextPeakPuz;
      me.avatar = nextAvatar;
      me.unlockedAchievements = mergedAch;
      safeSetLocalDB(db);
    }
  }
  function removeOldTestAccounts(db) {
    var OLD_TEST_KEYS = ['chess-master11', 'chess-master12'];
    var CUTOFF_TS = 1796450000000;
    var changed = false;
    OLD_TEST_KEYS.forEach(function(tk) {
      if (db[tk] && (db[tk].createdAt || 0) < CUTOFF_TS) {
        delete db[tk];
        changed = true;
      }
    });
    return changed;
  }

  setInterval(saveWidgetStatsToUser, 5000);
syncFromCloud();
setInterval(function() {
  if (!document.hidden) syncFromCloud();
}, 45000);
  window.recordBotGame = function(gameData) {
    var current = localStorage.getItem(SESSION_KEY) || '';
    if (!current) return;
    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) return;
    ensureUserDefaults(db[key], current);

    db[key].botGames.push({
      botName: gameData.botName || 'Club Bot',
      result: gameData.result || 'draw',
      moves: gameData.moves || [],
      pgn: gameData.pgn || '',
      playerColor: gameData.playerColor || 'W',
      date: Date.now()
    });
    safeSetLocalDB(db);
  };

  function downloadAccountFile(username) {
    saveWidgetStatsToUser();
    var db = getUsers();
    var acct = db[username.toLowerCase()];
    if (!acct) return;
    var blob = new Blob([JSON.stringify(acct, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = acct.displayName + '.chess';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  window.ChessAuth = {
    getUsers: getUsers,
    saveUsers: saveUsers,
    syncFromCloud: syncFromCloud,
    get cloudStatus() { return cloudStatus; },

    getCurrentUsername: function() { return localStorage.getItem(SESSION_KEY) || ''; },
    getCurrentAccount: function() {
      var u = localStorage.getItem(SESSION_KEY) || '';
if (!u) return null;
var db = getUsers();
return db[u.toLowerCase()] ? ensureUserDefaults(db[u.toLowerCase()], u) : null;
},
encodePwDisplay: encodePwDisplay,
decodePwDisplay: decodePwDisplay,
hashPassword: hashPassword,
saveWidgetStatsToUser: saveWidgetStatsToUser
};
     function getTodayDateStr() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getYesterdayDateStr() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getStreakFireStyle(days) {
    if (days <= 0) {
      // 0 days (before first action today): cool grey dormant flame
      return 'background:transparent !important; border:none !important; padding:0 !important; filter: grayscale(100%) brightness(0.95) opacity(0.65); text-shadow: none;';
    }
    if (days >= 50) {
      // 50+ Days: Glowing pink flame that intensifies at 75+ and 100+
      var pinkGlow = days >= 100 ? '0 0 12px #ff4da6, 0 0 22px #ff80bf' :
                     (days >= 75 ? '0 0 10px #ff55b8, 0 0 16px #ff99cc' : '0 0 8px #ff66c4');
      var pinkSat = days >= 100 ? 2.1 : (days >= 75 ? 1.9 : 1.7);
      return 'background:transparent !important; border:none !important; padding:0 !important; filter: hue-rotate(295deg) saturate(' + pinkSat + ') brightness(1.12); text-shadow: ' + pinkGlow + ';';
    }
    // Day 1 ignites warm orange, then steps up every 7 days through Day 49
    var tier = Math.min(7, Math.floor((days - 1) / 7));
    var satPct = 105 + tier * 14;
    var glowAlpha = (0.25 + tier * 0.10).toFixed(2);
    var glowBlur = 3 + tier * 1.4;
    return 'background:transparent !important; border:none !important; padding:0 !important; filter: saturate(' + satPct + '%); text-shadow: 0 0 ' + glowBlur + 'px rgba(255, 145, 0, ' + glowAlpha + ');';
  }

    function showStreakToast(oldDays, newDays) {
    var oldToast = document.getElementById('chessStreakToast');
    if (oldToast) oldToast.remove();

    var toast = document.createElement('div');
    toast.id = 'chessStreakToast';
    var isPink = newDays >= 50;
    var accent = isPink ? '#ff66c4' : '#ffb74d';

    toast.style.cssText =
      'position:fixed; top:16px; left:50%; transform:translateX(-50%) translateY(-20px); opacity:0;' +
      'background:#1e1e24 !important; border:1px solid ' + accent + ' !important; border-radius:12px;' +
      'padding:10px 20px !important; display:flex; align-items:center; gap:10px;' +
      'font-family:system-ui,-apple-system,sans-serif; font-size:14px; font-weight:800; color:#fff;' +
      'box-shadow:0 8px 28px rgba(0,0,0,0.65), 0 0 14px ' + (isPink ? 'rgba(255,102,196,0.4)' : 'rgba(255,183,77,0.35)') + ';' +
      'z-index:999999; pointer-events:none; transition:transform 0.28s cubic-bezier(0.2,0.8,0.2,1), opacity 0.28s ease;';

    var fire = document.createElement('span');
    fire.textContent = '🔥';
    fire.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important; font-size:20px; line-height:1; ' + getStreakFireStyle(newDays);

    var msg = document.createElement('span');
    msg.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important; color:#fff;';
    if (oldDays > 0 && newDays > oldDays) {
      msg.innerHTML = 'Streak Updated! <span style="background:transparent !important; border:none !important; padding:0 !important; color:#aaa; text-decoration:line-through; margin:0 4px;">' + oldDays + 'd</span> ➔ <span style="background:transparent !important; border:none !important; padding:0 !important; color:' + accent + ';">' + newDays + (newDays === 1 ? ' Day' : ' Days') + '</span>';
    } else {
      msg.innerHTML = 'Daily Streak Started! <span style="background:transparent !important; border:none !important; padding:0 !important; color:' + accent + '; margin-left:4px;">' + newDays + (newDays === 1 ? ' Day' : ' Days') + '</span>';
    }

    toast.appendChild(fire);
    toast.appendChild(msg);
    document.body.appendChild(toast);

    requestAnimationFrame(function() {
      toast.style.transform = 'translateX(-50%) translateY(0)';
      toast.style.opacity = '1';
    });

    setTimeout(function() {
      toast.style.transform = 'translateX(-50%) translateY(-20px)';
      toast.style.opacity = '0';
      setTimeout(function() { if (toast.parentNode) toast.remove(); }, 320);
    }, 3400);
  }


  function updateStreakBadgeUI(days) {
    var fireEl = document.getElementById('chessStreakFire');
    var numEl = document.getElementById('chessStreakNum');
    if (fireEl) fireEl.style.cssText = 'font-size:15px; line-height:1; transition:0.3s; ' + getStreakFireStyle(days);
    if (numEl) {
      numEl.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important;';
      numEl.textContent = 'Daily Streak: ' + days + (days === 1 ? ' day' : ' days');
      numEl.style.color = days >= 50 ? '#ff80cc' : (days >= 8 ? '#ffb74d' : (days >= 1 ? '#ffd54f' : '#aaa'));
    }
  }

   function getDisplayStreakState() {
    var current = (localStorage.getItem(SESSION_KEY) || '').trim();
    if (!current) return { days: 0, activeToday: false };
    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) {
      var foundKey = Object.keys(db).filter(function(k) {
        return db[k] && (db[k].displayName || '').toLowerCase() === key;
      })[0];
      if (!foundKey) return { days: 0, activeToday: false };
      key = foundKey;
    }

    var me = db[key];
    var today = getTodayDateStr();
    var yesterday = getYesterdayDateStr();
    var lastDate = String(me.lastActivityDate || '');
    var curStreak = Number(me.dailyActivityStreak) || 0;

    if (lastDate === today) {
      return { days: Math.max(1, curStreak), activeToday: true };
    }
    if (lastDate === yesterday) {
      return { days: curStreak, activeToday: false };
    }
    return { days: 0, activeToday: false };
  }

  function recordDailySiteActivity() {
    var current = (localStorage.getItem(SESSION_KEY) || '').trim();
    if (!current) return 0;
    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) {
      var foundKey = Object.keys(db).filter(function(k) {
        return db[k] && (db[k].displayName || '').toLowerCase() === key;
      })[0];
      if (!foundKey) return 0;
      key = foundKey;
    }

    var me = db[key];
    var today = getTodayDateStr();
    var yesterday = getYesterdayDateStr();
    var lastDate = String(me.lastActivityDate || '');
    var prevStreak = Number(me.dailyActivityStreak) || 0;
    var curStreak = prevStreak;
    var updated = false;

    if (lastDate === today) {
      if (curStreak < 1) {
        curStreak = 1;
        updated = true;
      }
    } else if (lastDate === yesterday) {
      curStreak = prevStreak + 1;
      lastDate = today;
      updated = true;
    } else {
      prevStreak = 0;
      curStreak = 1;
      lastDate = today;
      updated = true;
    }

    if (updated) {
      me.dailyActivityStreak = curStreak;
      me.lastActivityDate = lastDate;
      safeSetLocalDB(db);
      updateStreakBadgeUI(curStreak);
      showStreakToast(prevStreak, curStreak);
    }
    return curStreak;
  }

  var lastActivityPing = 0;
  function onAnyUserAction() {
    var now = Date.now();
    if (now - lastActivityPing < 15000) return;
    lastActivityPing = now;
    recordDailySiteActivity();
  }
  document.addEventListener('click', onAnyUserAction, true);
  document.addEventListener('keydown', onAnyUserAction, true);

  function renderUserBadge(username) {
    var old = document.getElementById('chessUserBadge');
    if (old) old.remove();
    if (!username) return;

    var st = getDisplayStreakState();

    var badge = document.createElement('div');
    badge.id = 'chessUserBadge';
    badge.style.cssText = 'position:fixed; top:12px; right:16px; background:#1e1e24; border:1px solid #3c4043; border-radius:16px; padding:8px 14px; display:flex; flex-direction:column; align-items:stretch; gap:6px; font-family:system-ui,-apple-system,sans-serif; font-size:13px; color:#fff; z-index:9998; box-shadow:0 4px 12px rgba(0,0,0,0.45);';

       var topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex; align-items:center; justify-content:space-between; gap:8px; background:transparent !important; border:none !important; padding:0 !important; margin:0 !important;';

      var db = getUsers() || {};
    var uRec = db[String(username || '').toLowerCase()] || {};
    var av = String(uRec.avatar || '').trim();
    var avatarHtml = '';
    if (av && (av.indexOf('data:image') === 0 || av.indexOf('http') === 0 || av.indexOf('/') === 0 || av.indexOf('.') !== -1)) {
      avatarHtml = '<img src="' + av.replace(/"/g, '&quot;') + '" alt="" style="width:22px; height:22px; border-radius:50%; object-fit:cover; border:1px solid #7fffd4; vertical-align:middle;">';
    } else if (av) {
      avatarHtml = '<span style="font-size:16px; line-height:1; background:transparent !important; border:none !important; padding:0 !important;">' + av + '</span>';
    } else {
      avatarHtml = '<span style="color:#7fffd4; background:transparent !important; border:none !important; padding:0 !important;">♚</span>';
    }

    var link = document.createElement('a');
    link.href = 'Account.html';
    link.style.cssText = 'text-decoration:none; color:#fff; font-weight:700; display:inline-flex; align-items:center; gap:7px; background:transparent !important; border:none !important; padding:0 !important;';
    link.innerHTML = avatarHtml + '<span>' + username + '</span>';

    var saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.textContent = 'Save File';
    saveBtn.title = 'Download your .chess save file to use on any computer';
    saveBtn.style.cssText = 'background:transparent; border:1px solid #7fffd4; color:#7fffd4; border-radius:12px; padding:2px 8px; font-size:11px; font-weight:700; cursor:pointer;';
    saveBtn.onclick = function() { downloadAccountFile(username); };

    var outBtn = document.createElement('button');
    outBtn.type = 'button';
    outBtn.textContent = 'Log Out';
    outBtn.style.cssText = 'background:transparent; border:1px solid #ff7f7f; color:#ff7f7f; border-radius:12px; padding:2px 8px; font-size:11px; font-weight:700; cursor:pointer;';
    outBtn.onclick = function() {
      saveWidgetStatsToUser();
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
      badge.remove();
      showAuthModal();
    };

    topRow.appendChild(link);
    topRow.appendChild(saveBtn);
    topRow.appendChild(outBtn);

    var streakRow = document.createElement('div');
    streakRow.title = 'Daily Activity Streak — click or play each day to power up your flame (50+ days unlocks Pink Flame!)';
        streakRow.style.cursor = 'pointer';
    streakRow.onclick = function() {
      var cur = getDisplayStreakState().days || 1;
      showStreakToast(Math.max(0, cur - 1), cur);
    };

    streakRow.style.cssText = 'width:100%; box-sizing:border-box; display:flex; align-items:center; justify-content:center; gap:6px; font-size:12px; font-weight:800; background:#16161b; border:1px solid #2b2b36; border-radius:10px; padding:4px 10px;';

      var fireSpan = document.createElement('span');
    fireSpan.id = 'chessStreakFire';
    fireSpan.textContent = '🔥';
    fireSpan.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important;';

    var numSpan = document.createElement('span');
    numSpan.id = 'chessStreakNum';
    numSpan.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important;';


    streakRow.appendChild(fireSpan);
    streakRow.appendChild(numSpan);

    badge.appendChild(topRow);
    badge.appendChild(streakRow);
    document.body.appendChild(badge);

    updateStreakBadgeUI(st.days);
  }

  function showAuthModal() {
    if (document.getElementById('chessAuthOverlay')) return;
    var mode = 'login';
    var overlay = document.createElement('div');
    overlay.id = 'chessAuthOverlay';
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100vw; height:100vh; background:radial-gradient(circle at top, #1f222b 0%, #121216 100%); display:flex; align-items:center; justify-content:center; z-index:99999; font-family:system-ui,-apple-system,sans-serif; color:#fff; padding:24px; box-sizing:border-box; overflow-y:auto;';
    var card = document.createElement('div');
    card.style.cssText = 'width:100%; max-width:520px; min-height:520px; background:#1e1e24; border:1px solid #3c4043; border-radius:16px; padding:44px 40px; box-shadow:0 24px 60px rgba(0,0,0,0.85); box-sizing:border-box; display:flex; flex-direction:column; justify-content:center;';
    var logo = document.createElement('div');
    logo.textContent = '♚';
    logo.style.cssText = 'text-align:center; font-size:52px; color:#7fffd4; margin-bottom:6px;';
    var heading = document.createElement('h2');
    heading.textContent = 'Welcome Back';
    heading.style.cssText = 'text-align:center; font-size:25px; font-weight:800; margin:0 0 18px 0; color:#fff;';
    var tabBar = document.createElement('div');
    tabBar.style.cssText = 'display:flex; background:#16161b; border-radius:8px; padding:4px; margin-bottom:18px; border:1px solid #3c4043; gap:4px;';
    var tabSignup = document.createElement('button');
    tabSignup.type = 'button';
    tabSignup.textContent = 'Sign Up';
    var tabLogin = document.createElement('button');
    tabLogin.type = 'button';
    tabLogin.textContent = 'Log In';
    tabBar.appendChild(tabLogin);
    tabBar.appendChild(tabSignup);
    var form = document.createElement('form');
    var uLabel = document.createElement('label');
    uLabel.textContent = 'Username';
    uLabel.style.cssText = 'display:block; font-size:12px; font-weight:700; color:#ccc; margin-bottom:6px;';
    var userInp = document.createElement('input');
    userInp.type = 'text';
    userInp.required = true;
    userInp.placeholder = 'Enter your username';
    userInp.style.cssText = 'width:100%; padding:12px 14px; margin-bottom:16px; border-radius:8px; border:1px solid #3c4043; background:#16161b; color:#fff; font-size:15px; box-sizing:border-box; outline:none;';
    var pLabel = document.createElement('label');
    pLabel.textContent = 'Password';
    pLabel.style.cssText = 'display:block; font-size:12px; font-weight:700; color:#ccc; margin-bottom:6px;';
    var passInp = document.createElement('input');
    passInp.type = 'password';
    passInp.required = true;
    passInp.placeholder = 'Enter password (min 4 chars)';
    passInp.style.cssText = 'width:100%; padding:12px 14px; margin-bottom:16px; border-radius:8px; border:1px solid #3c4043; background:#16161b; color:#fff; font-size:15px; box-sizing:border-box; outline:none;';
    var msgEl = document.createElement('div');
    msgEl.style.cssText = 'font-size:13px; min-height:20px; margin-bottom:14px; font-weight:600;';
    var submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.textContent = 'Log In';
    submitBtn.style.cssText = 'width:100%; padding:13px; background:#7fffd4; color:#16161b; font-weight:800; font-size:15px; border:none; border-radius:8px; cursor:pointer;';
    var fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = '.chess,.json';
    fileInp.style.display = 'none';
    fileInp.onchange = function(ev) {
      var file = ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(e) {
        try {
          var acct = JSON.parse(e.target.result);
          if (!acct || !acct.displayName) throw new Error();
          ensureUserDefaults(acct, acct.displayName);
          var db = getUsers();
          var key = acct.displayName.toLowerCase();
          db[key] = acct;
          safeSetLocalDB(db);
          startSession(acct.displayName);
          loadUserStatsIntoWidget(acct.displayName);
          overlay.remove();
          renderUserBadge(acct.displayName);
        } catch (err) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = '❌ Invalid .chess save file.';
        }
      };
      reader.readAsText(file);
    };
    var loadFileBtn = document.createElement('button');
    loadFileBtn.type = 'button';
    loadFileBtn.textContent = '📂 Load .chess Save File';
    loadFileBtn.style.cssText = 'width:100%; margin-top:10px; padding:10px; background:#262421; color:#7fffd4; border:1px solid #3c4043; font-size:13px; font-weight:700; border-radius:8px; cursor:pointer;';
    loadFileBtn.onclick = function() { fileInp.click(); };
    form.appendChild(uLabel);
    form.appendChild(userInp);
    form.appendChild(pLabel);
    form.appendChild(passInp);
    form.appendChild(msgEl);
    form.appendChild(submitBtn);
    form.appendChild(loadFileBtn);
    form.appendChild(fileInp);
    card.appendChild(logo);
    card.appendChild(heading);
    card.appendChild(tabBar);
    card.appendChild(form);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    var activeTabCss = 'flex:1; padding:10px; border:none; background:#2b2b36; color:#7fffd4; font-weight:700; font-size:14px; border-radius:6px; cursor:pointer;';
    var idleTabCss = 'flex:1; padding:10px; border:none; background:transparent; color:#aaa; font-weight:700; font-size:14px; border-radius:6px; cursor:pointer;';
    function setMode(newMode) {
      mode = newMode;
      msgEl.textContent = '';
      if (mode === 'signup') {
        tabSignup.style.cssText = activeTabCss;
        tabLogin.style.cssText = idleTabCss;
        heading.textContent = 'Create Your Chess Account';
        submitBtn.textContent = 'Create Account';
        userInp.placeholder = 'Choose a unique username';
      } else {
        tabLogin.style.cssText = activeTabCss;
        tabSignup.style.cssText = idleTabCss;
        heading.textContent = 'Welcome Back';
        submitBtn.textContent = 'Log In';
        userInp.placeholder = 'Enter your username';
      }
    }
   window.SUPABASE_URL = "https://supabase.co";
window.SUPABASE_ANON_KEY = "sb_publishable__oPBEXNpwM-uhv8hdDJTfA_CMsz9nJ6";

(function injectKingFavicon() {
  var lk = document.querySelector('link[rel*="icon"]') || document.createElement('link');
  lk.rel = 'icon';
  lk.type = 'image/svg+xml';
  lk.href = 'favicon.svg?v=2';
  (document.head || document.documentElement).appendChild(lk);
})();

(function() {
  var SUPABASE_URL = 'https://supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable__oPBEXNpwM-uhv8hdDJTfA_CMsz9nJ6';

  var HEADERS = {
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'resolution=merge-duplicates,return=representation'
  };
  if (SUPABASE_ANON_KEY.indexOf('eyJ') === 0) {
    HEADERS['Authorization'] = 'Bearer ' + SUPABASE_ANON_KEY;
  }

  function trimUserForCloud(u) {
    if (!u || typeof u !== 'object') return u;
    var copy = Object.assign({}, u);
    if (Array.isArray(copy.botGames) && copy.botGames.length > 25) {
      copy.botGames = copy.botGames.slice(-25).map(function(g) {
        return { botName: g.botName, result: g.result, moves: g.moves, pgn: g.pgn, playerColor: g.playerColor, date: g.date };
      });
    }
    if (Array.isArray(copy.blunderVault) && copy.blunderVault.length > 30) {
      copy.blunderVault = copy.blunderVault.slice(0, 30);
    }
    return copy;
  }

  window.ClubDB = {
    url: SUPABASE_URL,
    key: SUPABASE_ANON_KEY,
    ready: (SUPABASE_URL.indexOf('supabase.co') !== -1 && SUPABASE_ANON_KEY.length > 20),

    getSingleUser: async function(username) {
      if (!this.ready || !username) return null;
      var cleanU = encodeURIComponent(String(username).trim().toLowerCase());
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_users?select=username,data&username=eq.' + cleanU + '&limit=1', { headers: HEADERS });
      if (!res.ok) throw new Error('Supabase single user fetch failed: ' + res.status);
      var rows = await res.json();
      return (rows && rows[0] && rows[0].data) ? rows[0].data : null;
    },

    getAllUsers: async function() {
      if (!this.ready) return null;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_users?select=username,data', { headers: HEADERS });
      if (!res.ok) throw new Error('Supabase users fetch failed: ' + res.status);
      var rows = await res.json();
      var map = {};
      rows.forEach(function(r) { if (r && r.username) map[r.username.toLowerCase()] = r.data || {}; });
      return map;
    },

    upsertSingleUser: async function(username, userObj) {
      if (!this.ready || !username || !userObj) return false;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_users', {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify([{
          username: username.toLowerCase(),
          data: trimUserForCloud(userObj),
          updated_at: new Date().toISOString()
        }])
      });
      return res.ok;
    },

    upsertUsers: async function(usersMap) {
      if (!this.ready || !usersMap) return false;
      var curUser = (localStorage.getItem('chessSiteCurrentUser') || '').trim().toLowerCase();
      var keys = Object.keys(usersMap);
      var now = Date.now();
      var filteredKeys = keys.filter(function(k) {
        var kl = k.toLowerCase();
        var rec = usersMap[k];
        return kl === curUser || (rec && rec.lastUpdated && (now - rec.lastUpdated < 10000));
      });
      if (!filteredKeys.length && keys.length <= 5) filteredKeys = keys;
      var payload = filteredKeys.map(function(k) {
        return { username: k.toLowerCase(), data: trimUserForCloud(usersMap[k]), updated_at: new Date().toISOString() };
      });
      if (!payload.length) return true;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_users', {
        method: 'POST', headers: HEADERS, body: JSON.stringify(payload)
      });
      return res.ok;
    },

    getAllPuzzles: async function() {
      if (!this.ready) return null;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_puzzles?select=id,data&order=created_at.desc', { headers: HEADERS });
      if (!res.ok) throw new Error('Supabase puzzles fetch failed: ' + res.status);
      var rows = await res.json();
      return rows.map(function(r) { return r.data; }).filter(Boolean);
    },

    upsertPuzzles: async function(puzzleList) {
      if (!this.ready || !Array.isArray(puzzleList)) return false;
      var payload = puzzleList.map(function(p) { return { id: String(p.id), data: p }; });
      if (!payload.length) return true;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_puzzles', {
        method: 'POST', headers: HEADERS, body: JSON.stringify(payload)
      });
      return res.ok;
    },

    getRoom: async function(code) {
      if (!this.ready || !code) return null;
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms?room_code=eq.' + encodeURIComponent(code), { headers: HEADERS });
      if (!res.ok) return null;
      var rows = await res.json();
      return (rows && rows[0]) ? rows[0].state : null;
    },

    saveRoom: async function(code, stateObj) {
      if (!this.ready || !code) return false;
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms', {
        method: 'POST', headers: HEADERS,
        body: JSON.stringify([{ room_code: String(code), state: stateObj, updated_at: new Date().toISOString() }])
      });
      return res.ok;
    }
  };
})();

(function() {
  window.calculateEloDelta = function(myElo, oppElo, actualScore, kFactor) {
    var myR = Number(myElo) || 1000;
    var oppR = Number(oppElo) || 1000;
    var k = Number(kFactor) || 24;
    var expected = 1 / (1 + Math.pow(10, (oppR - myR) / 400));
    return Math.round(k * (actualScore - expected));
  };

  window.recordClubBlunder = function(entry) {
    if (!entry || !entry.fen || !entry.bestSan) return;
    var drill = {
      id: 'b_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      source: String(entry.source || 'Club Match'),
      fen: String(entry.fen).trim(),
      side: entry.side === 'b' ? 'b' : 'w',
      playedSan: String(entry.playedSan || '??'),
      bestSan: String(entry.bestSan).trim(),
      whyFailed: String(entry.whyFailed || 'This move allowed your opponent to seize a decisive tactical advantage.'),
      whyBest: String(entry.whyBest || 'Maintains control and creates a winning tactical threat.'),
      streak: 0,
      mastered: false,
      savedAt: Date.now()
    };

    var localVault = [];
    try { localVault = JSON.parse(localStorage.getItem('clubBlunderVault') || '[]'); } catch (e) {}
    if (!Array.isArray(localVault)) localVault = [];

    if (!localVault.some(function(x) { return x && x.fen === drill.fen && x.playedSan === drill.playedSan; })) {
      localVault.unshift(drill);
      localVault = localVault.slice(0, 30);
      localStorage.setItem('clubBlunderVault', JSON.stringify(localVault));
    }

    if (window.ChessAuth && typeof window.ChessAuth.getCurrentAccount === 'function') {
      var me = window.ChessAuth.getCurrentAccount();
      var db = window.ChessAuth.getUsers ? (window.ChessAuth.getUsers() || {}) : {};
      var myKey = me && me.username ? me.username.toLowerCase() : (me && me.displayName ? me.displayName.toLowerCase() : '');
      if (myKey && db[myKey]) {
        if (!Array.isArray(db[myKey].blunderVault)) db[myKey].blunderVault = [];
        if (!db[myKey].blunderVault.some(function(x) { return x && x.fen === drill.fen && x.playedSan === drill.playedSan; })) {
          db[myKey].blunderVault.unshift(drill);
          db[myKey].blunderVault = db[myKey].blunderVault.slice(0, 30);
          if (typeof window.ChessAuth.saveUsers === 'function') window.ChessAuth.saveUsers(db);
          else localStorage.setItem('chessSiteUsersDB', JSON.stringify(db));
        }
      }
    }
  };
  var USERS_KEY = 'chessSiteUsersDB';
  var SESSION_KEY = 'chessSiteCurrentUser';
  var LAST_ACTIVE_KEY = 'chessSiteLastActive';
  var LAST_FULL_SYNC_KEY = 'chessSiteLastFullCloudSync';
  var FORTY_DAYS_MS = 40 * 24 * 60 * 60 * 1000;
  var FULL_SYNC_COOLDOWN_MS = 2 * 60 * 1000;

  var GITHUB_GIST_ID = 'afe413d7ca0f7df3ef26d72e22ceff82';
  var GITHUB_TOKEN = 'github_pat_' + '11CT66Z7I0baMbxGqJGr9h_kqwNLP8WpbrtgBqWCi1mtyVyyiDel6yCFnzOXLpKWcwIAZGQWISqGc94wWC';
  var GIST_API_URL = atob('aHR0cHM6Ly9hcGkuZ2l0aHViLmNvbS9naXN0cy8=') + GITHUB_GIST_ID;
  var PUZZLES_GIST_ID = 'd7f83e646b23d499d8bf36db21a26d8e';
  var PUZZLES_API_URL = atob('aHR0cHM6Ly9hcGkuZ2l0aHViLmNvbS9naXN0cy8=') + PUZZLES_GIST_ID;

  window.getClubGistCreds = function() {
    return {
      token: GITHUB_TOKEN,
      gistId: GITHUB_GIST_ID,
      puzzlesGistId: PUZZLES_GIST_ID,
      apiUrl: GIST_API_URL,
      puzzlesApiUrl: PUZZLES_API_URL
    };
  };

  var cloudStatus = (window.ClubDB && window.ClubDB.ready) ? 'online' : 'local';

  window.safeGistReadFile = async function(gistId, filename, fallbackVal) {
    if (window.ClubDB && window.ClubDB.ready) {
      try {
        if (filename === 'users.json') {
          var uMap = await syncFromCloud(false);
          cloudStatus = 'online';
          return (uMap && Object.keys(uMap).length) ? uMap : (fallbackVal || {});
        }
        var row = await window.ClubDB.getRoom('file_' + filename);
        cloudStatus = 'online';
        return (row !== null && row !== undefined) ? row : fallbackVal;
      } catch (e) {
        cloudStatus = 'blocked';
      }
    }
    return fallbackVal;
  };

  window.safeGistWriteFile = async function(gistId, filename, payloadObj, onStatus) {
    if (window.ClubDB && window.ClubDB.ready) {
      try {
        var ok = false;
        if (filename === 'users.json' && payloadObj && typeof payloadObj === 'object') {
          ok = await window.ClubDB.upsertUsers(payloadObj);
        } else {
          ok = await window.ClubDB.saveRoom('file_' + filename, payloadObj);
        }
        if (ok) {
          cloudStatus = 'online';
          if (onStatus) onStatus('☁️ Supabase Live', true);
          return true;
        }
      } catch (e) {
        cloudStatus = 'blocked';
      }
    }
    if (onStatus) onStatus('⚠️ Local Only', false);
    return false;
  };

  var CLUB_BOT_NAMES = [
    'checkmatecharlie', 'rookliftpro', 'tacticaltiger99', 'knightrider_uk',
    'siciliandragonx', 'endgamewizard', 'queengambit_ana', 'pawnstorm2026'
  ];

  function isValidUserRecord(key, obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    var low = String(key || '').toLowerCase();
    var disp = String(obj.displayName || obj.username || '').toLowerCase();
    if (low === 'onlinegames' || low === 'onlinelobby' || low === 'rooms' || low === 'groups' || low === 'chatgroups') return false;
    if (low.indexOf('club-') === 0 || disp.indexOf('club-') === 0) return false;
    if (low.indexOf('queue-') === 0 || disp.indexOf('queue-') === 0) return false;
    if (obj.isBot || CLUB_BOT_NAMES.indexOf(low) !== -1 || CLUB_BOT_NAMES.indexOf(disp) !== -1) return false;
    return true;
  }

  function purgeFakeAccounts(db) {
    if (!db || typeof db !== 'object') return false;
    var changed = false;
    Object.keys(db).forEach(function(k) {
      if (k === 'onlineGames' || k === 'onlineLobby') return;
      if (!isValidUserRecord(k, db[k])) {
        delete db[k];
        changed = true;
      }
    });
    return changed;
  }

  function getUsers() {
    try {
      var raw = JSON.parse(localStorage.getItem(USERS_KEY)) || {};
      var cleaned = {};
      Object.keys(raw).forEach(function(k) {
        if (k === 'onlineGames' || k === 'onlineLobby' || isValidUserRecord(k, raw[k])) {
          cleaned[k] = raw[k];
        }
      });
      return cleaned;
    } catch (e) {
      return {};
    }
  }

  function mergePlayerStatsSafely(localU, cloudU, isCurrentSessionUser) {
    if (!localU) return cloudU;
    if (!cloudU) return localU;
    var base = isCurrentSessionUser
      ? ((cloudU.lastUpdated || 0) > (localU.lastUpdated || 0) ? Object.assign({}, localU, cloudU) : Object.assign({}, cloudU, localU))
      : Object.assign({}, localU, cloudU);

    ['solved', 'attempts', 'rush3', 'rush5', 'rushSurv', 'bestStreak', 'onlineWins', 'botWins', 'botLosses', 'botDraws', 'onlineGames'].forEach(function(statKey) {
      var a = Number(localU[statKey]) || 0;
      var b = Number(cloudU[statKey]) || 0;
      if (a > 0 || b > 0) base[statKey] = Math.max(a, b);
    });

    if ((Number(cloudU.solved) || 0) > (Number(localU.solved) || 0) && !isCurrentSessionUser) {
      base.elo = cloudU.elo;
      base.onlineElo = cloudU.onlineElo || base.onlineElo;
      base.botElo = cloudU.botElo || base.botElo;
      base.avatar = cloudU.avatar || base.avatar;
    }
    base.lastActive = Math.max(Number(localU.lastActive) || 0, Number(cloudU.lastActive) || 0);
    if (localU.dailySolved || cloudU.dailySolved) {
      base.dailySolved = Object.assign({}, cloudU.dailySolved || {}, localU.dailySolved || {});
    }
    var locDate = String(localU.lastActivityDate || '');
    var cldDate = String(cloudU.lastActivityDate || '');
    var locStrk = Number(localU.dailyActivityStreak) || 0;
    var cldStrk = Number(cloudU.dailyActivityStreak) || 0;
    if (locDate > cldDate) { base.lastActivityDate = locDate; base.dailyActivityStreak = locStrk; }
    else if (cldDate > locDate) { base.lastActivityDate = cldDate; base.dailyActivityStreak = cldStrk; }
    else { base.lastActivityDate = locDate || cldDate; base.dailyActivityStreak = Math.max(locStrk, cldStrk); }

    if (localU.visionStats || cloudU.visionStats) {
      var lVs = localU.visionStats || {};
      var cVs = cloudU.visionStats || {};
      base.visionStats = {
        best: Math.max(Number(lVs.best) || 0, Number(cVs.best) || 0),
        hits: Math.max(Number(lVs.hits) || 0, Number(cVs.hits) || 0),
        clicks: Math.max(Number(lVs.clicks) || 0, Number(cVs.clicks) || 0)
      };
    }

    if (localU.variantStats || cloudU.variantStats) {
      var lVr = localU.variantStats || {};
      var cVr = cloudU.variantStats || {};
      base.variantStats = {
        totalWins: Math.max(Number(lVr.totalWins) || 0, Number(cVr.totalWins) || 0),
        chess960Wins: Math.max(Number(lVr.chess960Wins) || 0, Number(cVr.chess960Wins) || 0),
        kothWins: Math.max(Number(lVr.kothWins) || 0, Number(cVr.kothWins) || 0),
        threecheckWins: Math.max(Number(lVr.threecheckWins) || 0, Number(cVr.threecheckWins) || 0),
        atomicWins: Math.max(Number(lVr.atomicWins) || 0, Number(cVr.atomicWins) || 0),
        onlineWins: Math.max(Number(lVr.onlineWins) || 0, Number(cVr.onlineWins) || 0),
        masterBotWins: Math.max(Number(lVr.masterBotWins) || 0, Number(cVr.masterBotWins) || 0)
      };
    }

    if (localU.trainProgress || cloudU.trainProgress) {
      var lTp = localU.trainProgress || {};
      var cTp = cloudU.trainProgress || {};
      base.trainProgress = {
        openings: Object.assign({}, cTp.openings || {}, lTp.openings || {}),
        endgames: Object.assign({}, cTp.endgames || {}, lTp.endgames || {})
      };
    }

    return base;
  }

  var activeSyncPromise = null;

  async function syncFromCloud(forceFullRoster) {
    if (!window.ClubDB || !window.ClubDB.ready) return getUsers() || {};
    if (activeSyncPromise) return activeSyncPromise;

    activeSyncPromise = (async function() {
      try {
        var localUsers = getUsers() || {};
        var curUser = (localStorage.getItem(SESSION_KEY) || '').trim().toLowerCase();
        var lastFull = parseInt(localStorage.getItem(LAST_FULL_SYNC_KEY) || '0', 10);
        var needFull = Boolean(forceFullRoster) || !curUser || (Object.keys(localUsers).length === 0 && (Date.now() - lastFull > FULL_SYNC_COOLDOWN_MS));

        if (!needFull && curUser) {
          var singleCloud = await window.ClubDB.getSingleUser(curUser);
          if (singleCloud && isValidUserRecord(curUser, singleCloud)) {
            localUsers[curUser] = mergePlayerStatsSafely(localUsers[curUser], singleCloud, true);
            localStorage.setItem(USERS_KEY, JSON.stringify(localUsers));
            loadUserStatsIntoWidget(localUsers[curUser].displayName || curUser);
          }
          cloudStatus = 'online';
          return localUsers;
        }

        if (!forceFullRoster && (Date.now() - lastFull < FULL_SYNC_COOLDOWN_MS) && Object.keys(localUsers).length > 0) {
          return localUsers;
        }

        var supaUsers = await window.ClubDB.getAllUsers();
        if (supaUsers && typeof supaUsers === 'object') {
          localStorage.setItem(LAST_FULL_SYNC_KEY, String(Date.now()));
          var merged = Object.assign({}, localUsers);
          Object.keys(supaUsers).forEach(function(k) {
            if (isValidUserRecord(k, supaUsers[k])) {
              merged[k] = mergePlayerStatsSafely(merged[k], supaUsers[k], k === curUser);
            }
          });
          localStorage.setItem(USERS_KEY, JSON.stringify(merged));
          if (curUser && merged[curUser]) {
            loadUserStatsIntoWidget(merged[curUser].displayName || curUser);
          }
          cloudStatus = 'online';
          return merged;
        }
      } catch (e) {
        console.error('Supabase syncFromCloud error:', e);
      } finally {
        activeSyncPromise = null;
      }
      return getUsers() || {};
    })();

    return activeSyncPromise;
  }

  async function pushAllToCloud(dbOverride) {
    var localUsers = dbOverride || getUsers() || {};
    var cleanUsers = {};
    Object.keys(localUsers).forEach(function(k) {
      if (k !== 'onlineGames' && k !== 'onlineLobby' && isValidUserRecord(k, localUsers[k])) {
        cleanUsers[k] = localUsers[k];
      }
    });
       if (window.ClubDB && window.ClubDB.ready) {
      try {
        var ok = await window.ClubDB.upsertUsers(cleanUsers);
        window._lastSupaStatus = ok ? ('☁️ Supabase Synced (' + Object.keys(cleanUsers).length + ')') : '⚠️ Supabase Rejected';
        return ok;
      } catch (e) {
        window._lastSupaStatus = '⚠️ Supabase Error: ' + (e && e.message ? e.message : 'Network');
      }
    } else {
      window._lastSupaStatus = '⚠️ ClubDB Key Missing';
    }
    return false;
  }

  function safeSetLocalDB(db) {
    var current = (localStorage.getItem(SESSION_KEY) || '').toLowerCase();
    if (current && db[current]) {
      db[current].lastUpdated = Date.now();
    }
    purgeFakeAccounts(db);
    Object.keys(db).forEach(function(k) {
      if (db[k] && Array.isArray(db[k].botGames) && db[k].botGames.length > 25) {
        db[k].botGames = db[k].botGames.slice(-25).map(function(g) {
          return { botName: g.botName, result: g.result, moves: g.moves, pgn: g.pgn, playerColor: g.playerColor, date: g.date };
        });
      }
    });
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(db));
    } catch (e) {}
    return pushAllToCloud(db);
  }

  function saveUsers(db) {
    return safeSetLocalDB(db);
  }

  (function autoScrubAllStorageOnLoad() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var lsKey = localStorage.key(i);
        if (!lsKey) continue;
        var lowKey = lsKey.toLowerCase();
        if (lowKey.indexOf('chess') !== -1 || lowKey.indexOf('club') !== -1 || lsKey === USERS_KEY) {
          var rawVal = localStorage.getItem(lsKey);
          if (!rawVal || rawVal.charAt(0) !== '{') continue;
          var parsed = JSON.parse(rawVal);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            var changed = false;
            Object.keys(parsed).forEach(function(k) {
              if (k === 'onlineGames') return;
              if (!isValidUserRecord(k, parsed[k])) {
                delete parsed[k];
                changed = true;
              }
            });
            if (changed) {
              localStorage.setItem(lsKey, JSON.stringify(parsed));
              if (lsKey === USERS_KEY) pushAllToCloud(parsed);
            }
          }
        }
      }
    } catch (e) {}
  })();

  (function immediateHardPurge() {
    try {
      var db = getUsers();
      if (purgeFakeAccounts(db)) {
        localStorage.setItem(USERS_KEY, JSON.stringify(db));
        pushAllToCloud(db);
      }
      ['clubAllKnownUsersArchive', 'chessClubLeaderboard', 'clubLeaderboardCache'].forEach(function(lsKey) {
        var raw = localStorage.getItem(lsKey);
        if (!raw) return;
        var obj = JSON.parse(raw);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          var dirty = false;
          Object.keys(obj).forEach(function(k) {
            if (!isValidUserRecord(k, obj[k])) { delete obj[k]; dirty = true; }
          });
          if (dirty) localStorage.setItem(lsKey, JSON.stringify(obj));
        }
      });
    } catch (e) {}
  })();

  function encodePwDisplay(pw) {
    try { return btoa(unescape(encodeURIComponent(pw))); } catch (e) { return pw; }
  }

  function decodePwDisplay(enc) {
    try { return decodeURIComponent(escape(atob(enc))); } catch (e) { return enc || '••••••'; }
  }

  function ensureUserDefaults(user, fallbackName) {
    if (!user.displayName) user.displayName = fallbackName || 'Member';
    if (typeof user.elo !== 'number') user.elo = 1100;
    if (typeof user.solved !== 'number') user.solved = 0;
    if (typeof user.attempts !== 'number') user.attempts = 0;
    if (typeof user.streak !== 'number') user.streak = 0;
    if (typeof user.bestStreak !== 'number') user.bestStreak = user.streak;
    if (typeof user.onlineElo !== 'number') user.onlineElo = 1000;
    if (typeof user.onlineGames !== 'number') user.onlineGames = 0;
    if (!Array.isArray(user.botGames)) user.botGames = [];
    if (!Array.isArray(user.friends)) user.friends = [];
    if (!Array.isArray(user.friendRequests)) user.friendRequests = [];
    if (!Array.isArray(user.sentRequests)) user.sentRequests = [];
    if (!user.chats || typeof user.chats !== 'object') user.chats = {};
    if (!Array.isArray(user.groupChats)) user.groupChats = [];
    if (!user.privacy || typeof user.privacy !== 'object') {
      user.privacy = { profileVisibility: 'public', allowFriendRequests: true, allowMessages: true };
    }
    if (!user.createdAt) user.createdAt = Date.now();
    return user;
  }

  function getValidSessionUser() {
    var user = (localStorage.getItem(SESSION_KEY) || '').trim();
    if (!user) return '';

    var lastActive = parseInt(localStorage.getItem(LAST_ACTIVE_KEY) || '0', 10);
    var now = Date.now();
    if (lastActive && (now - lastActive) > FORTY_DAYS_MS) {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
      return '';
    }

    var db = getUsers();
    var key = user.toLowerCase();
    if (!db[key]) {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
      return '';
    }
    ensureUserDefaults(db[key], user);
    localStorage.setItem(LAST_ACTIVE_KEY, String(now));
    localStorage.setItem(SESSION_KEY, db[key].displayName);
    return db[key].displayName;
  }

  function startSession(username) {
    localStorage.setItem(SESSION_KEY, username);
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  }

  async function hashPassword(pw) {
    if (window.crypto && window.crypto.subtle) {
      var enc = new TextEncoder().encode(pw);
      var buf = await window.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
    var h = 0;
    for (var i = 0; i < pw.length; i++) { h = ((h << 5) - h) + pw.charCodeAt(i); h |= 0; }
    return 'h_' + h;
  }

  function loadUserStatsIntoWidget(username) {
    var db = getUsers();
    var key = (username || '').toLowerCase();
    var u = db[key] || ((window.ChessAuth && window.ChessAuth.getUser) ? window.ChessAuth.getUser() : null);
    if (!u) return;

    if (u.bannedReason) {
      localStorage.removeItem(SESSION_KEY);
      if (typeof window.showClubBanModal === 'function') window.showClubBanModal(u.bannedReason);
      return;
    }

    ensureUserDefaults(u, username);
    localStorage.setItem('clubPuzEloPersistent', String(u.elo));
    localStorage.setItem('clubPuzSolvedPersistent', String(u.solved));
    localStorage.setItem('clubPuzAttemptsPersistent', String(u.attempts));
    localStorage.setItem('clubPuzStreakPersistent', String(u.streak));
    localStorage.setItem('clubOnlineEloPersistent', String(u.onlineElo));
    localStorage.setItem('clubOnlineGamesPersistent', String(u.onlineGames));
    localStorage.setItem('clubBotEloPersistent', String(u.botElo || 1000));

    if (u.avatar) localStorage.setItem('clubUserAvatar', u.avatar);
    if (u.rush3) localStorage.setItem('clubRushBest_3min', String(Math.max(u.rush3, parseInt(localStorage.getItem('clubRushBest_3min') || '0', 10))));
    if (u.rush5) localStorage.setItem('clubRushBest_5min', String(Math.max(u.rush5, parseInt(localStorage.getItem('clubRushBest_5min') || '0', 10))));
    if (u.rushSurv) localStorage.setItem('clubRushBest_survival', String(Math.max(u.rushSurv, parseInt(localStorage.getItem('clubRushBest_survival') || '0', 10))));
    if (u.bestStreak) localStorage.setItem('clubBestStreakPersistent', String(Math.max(u.bestStreak, parseInt(localStorage.getItem('clubBestStreakPersistent') || '0', 10))));
    if (u.peakPuzElo) localStorage.setItem('clubPeakPuzElo', String(Math.max(u.peakPuzElo, parseInt(localStorage.getItem('clubPeakPuzElo') || '1100', 10))));
    if (u.peakOnlineElo) localStorage.setItem('clubPeakOnlineElo', String(Math.max(u.peakOnlineElo, parseInt(localStorage.getItem('clubPeakOnlineElo') || '1000', 10))));
    if (u.peakBotElo) localStorage.setItem('clubPeakBotElo', String(Math.max(u.peakBotElo, parseInt(localStorage.getItem('clubPeakBotElo') || '1000', 10))));

    if (u.unlockedAchievements) {
      var curAch = {};
      try { curAch = JSON.parse(localStorage.getItem('clubUnlockedAchievements') || '{}'); } catch (e) {}
      localStorage.setItem('clubUnlockedAchievements', JSON.stringify(Object.assign({}, u.unlockedAchievements, curAch)));
    }
  }

  function saveWidgetStatsToUser() {
    var current = (localStorage.getItem(SESSION_KEY) || '').trim();
    if (!current) return;
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));

    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) {
      var foundKey = Object.keys(db).filter(function(k) {
        return db[k] && (db[k].displayName || '').toLowerCase() === key;
      })[0];
      if (!foundKey) return;
      key = foundKey;
    }

    var me = db[key];
    ensureUserDefaults(me, current);

    var r3 = parseInt(localStorage.getItem('clubRushBest_3min') || '0', 10);
    var r5 = parseInt(localStorage.getItem('clubRushBest_5min') || '0', 10);
    var rS = parseInt(localStorage.getItem('clubRushBest_survival') || '0', 10);
    var nextElo = parseInt(localStorage.getItem('clubPuzEloPersistent') || String(me.elo || 1100), 10);
    var nextSolved = parseInt(localStorage.getItem('clubPuzSolvedPersistent') || String(me.solved || 0), 10);
    var nextAttempts = parseInt(localStorage.getItem('clubPuzAttemptsPersistent') || String(me.attempts || 0), 10);
    var nextStreak = parseInt(localStorage.getItem('clubPuzStreakPersistent') || String(me.streak || 0), 10);
    var nextBestStreak = Math.max(me.bestStreak || 0, nextStreak, parseInt(localStorage.getItem('clubBestStreakPersistent') || '0', 10));
    var nextOnlineElo = parseInt(localStorage.getItem('clubOnlineEloPersistent') || String(me.onlineElo || 1000), 10);
    var nextOnlineGames = parseInt(localStorage.getItem('clubOnlineGamesPersistent') || String(me.onlineGames || 0), 10);
    var nextBotElo = parseInt(localStorage.getItem('clubBotEloPersistent') || String(me.botElo || 1000), 10);

    var nextRush3 = Math.max(me.rush3 || 0, r3);
    var nextRush5 = Math.max(me.rush5 || 0, r5);
    var nextRushSurv = Math.max(me.rushSurv || 0, rS);
    var nextPeakPuz = Math.max(me.peakPuzElo || 1100, nextElo, parseInt(localStorage.getItem('clubPeakPuzElo') || '1100', 10));
    var nextPeakOn = Math.max(me.peakOnlineElo || 1000, nextOnlineElo, parseInt(localStorage.getItem('clubPeakOnlineElo') || '1000', 10));
    var nextPeakBot = Math.max(me.peakBotElo || 1000, nextBotElo, parseInt(localStorage.getItem('clubPeakBotElo') || '1000', 10));

    var savedAv = localStorage.getItem('clubUserAvatar');
    var nextAvatar = savedAv || me.avatar || '♚';

    var localAch = {};
    try { localAch = JSON.parse(localStorage.getItem('clubUnlockedAchievements') || '{}'); } catch (e) {}
    var mergedAch = Object.assign({}, me.unlockedAchievements || {}, localAch);

    localStorage.setItem('clubRushBest_3min', String(nextRush3));
    localStorage.setItem('clubRushBest_5min', String(nextRush5));
    localStorage.setItem('clubRushBest_survival', String(nextRushSurv));
    localStorage.setItem('clubBestStreakPersistent', String(nextBestStreak));
    localStorage.setItem('clubPeakPuzElo', String(nextPeakPuz));
    localStorage.setItem('clubPeakOnlineElo', String(nextPeakOn));
    localStorage.setItem('clubPeakBotElo', String(nextPeakBot));
    if (nextAvatar) localStorage.setItem('clubUserAvatar', nextAvatar);
    localStorage.setItem('clubUnlockedAchievements', JSON.stringify(mergedAch));

    var changed = (
      me.elo !== nextElo ||
      me.solved !== nextSolved ||
      me.attempts !== nextAttempts ||
      me.streak !== nextStreak ||
      me.bestStreak !== nextBestStreak ||
      me.rush3 !== nextRush3 ||
      me.rush5 !== nextRush5 ||
      me.rushSurv !== nextRushSurv ||
      me.onlineElo !== nextOnlineElo ||
      me.onlineGames !== nextOnlineGames ||
      me.botElo !== nextBotElo ||
      me.avatar !== nextAvatar ||
      Object.keys(mergedAch).length !== Object.keys(me.unlockedAchievements || {}).length
    );

    if (changed) {
      me.elo = nextElo;
      me.solved = nextSolved;
      me.attempts = nextAttempts;
      me.streak = nextStreak;
      me.bestStreak = nextBestStreak;
      me.rush3 = nextRush3;
      me.rush5 = nextRush5;
      me.rushSurv = nextRushSurv;
      me.onlineElo = nextOnlineElo;
      me.peakOnlineElo = nextPeakOn;
      me.onlineGames = nextOnlineGames;
      me.botElo = nextBotElo;
      me.peakBotElo = nextPeakBot;
      me.peakPuzElo = nextPeakPuz;
      me.avatar = nextAvatar;
      me.unlockedAchievements = mergedAch;
      safeSetLocalDB(db);
    }
  }

  setInterval(saveWidgetStatsToUser, 5000);
  setInterval(function() {
    if (!document.hidden) syncFromCloud(false);
  }, 180000);

  window.recordBotGame = function(gameData) {
    var current = localStorage.getItem(SESSION_KEY) || '';
    if (!current) return;
    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) return;
    ensureUserDefaults(db[key], current);

    db[key].botGames.push({
      botName: gameData.botName || 'Club Bot',
      result: gameData.result || 'draw',
      moves: gameData.moves || [],
      pgn: gameData.pgn || '',
      playerColor: gameData.playerColor || 'W',
      date: Date.now()
    });
    if (db[key].botGames.length > 25) {
      db[key].botGames = db[key].botGames.slice(-25);
    }
    safeSetLocalDB(db);
  };

  function downloadAccountFile(username) {
    saveWidgetStatsToUser();
    var db = getUsers();
    var acct = db[username.toLowerCase()];
    if (!acct) return;
    var blob = new Blob([JSON.stringify(acct, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = acct.displayName + '.chess';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  window.ChessAuth = {
    getUsers: getUsers,
    saveUsers: saveUsers,
    syncFromCloud: syncFromCloud,
    get cloudStatus() { return cloudStatus; },
    getCurrentUsername: function() { return localStorage.getItem(SESSION_KEY) || ''; },
    getCurrentAccount: function() {
      var u = localStorage.getItem(SESSION_KEY) || '';
      if (!u) return null;
      var db = getUsers();
      return db[u.toLowerCase()] ? ensureUserDefaults(db[u.toLowerCase()], u) : null;
    },
    encodePwDisplay: encodePwDisplay,
    decodePwDisplay: decodePwDisplay,
    hashPassword: hashPassword,
    saveWidgetStatsToUser: saveWidgetStatsToUser
  };

  function getTodayDateStr() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getYesterdayDateStr() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getStreakFireStyle(days) {
    if (days <= 0) {
      return 'background:transparent !important; border:none !important; padding:0 !important; filter: grayscale(100%) brightness(0.95) opacity(0.65); text-shadow: none;';
    }
    if (days >= 50) {
      var pinkGlow = days >= 100 ? '0 0 12px #ff4da6, 0 0 22px #ff80bf' :
                     (days >= 75 ? '0 0 10px #ff55b8, 0 0 16px #ff99cc' : '0 0 8px #ff66c4');
      var pinkSat = days >= 100 ? 2.1 : (days >= 75 ? 1.9 : 1.7);
      return 'background:transparent !important; border:none !important; padding:0 !important; filter: hue-rotate(295deg) saturate(' + pinkSat + ') brightness(1.12); text-shadow: ' + pinkGlow + ';';
    }
    var tier = Math.min(7, Math.floor((days - 1) / 7));
    var satPct = 105 + tier * 14;
    var glowAlpha = (0.25 + tier * 0.10).toFixed(2);
    var glowBlur = 3 + tier * 1.4;
    return 'background:transparent !important; border:none !important; padding:0 !important; filter: saturate(' + satPct + '%); text-shadow: 0 0 ' + glowBlur + 'px rgba(255, 145, 0, ' + glowAlpha + ');';
  }

  function showStreakToast(oldDays, newDays) {
    var oldToast = document.getElementById('chessStreakToast');
    if (oldToast) oldToast.remove();

    var toast = document.createElement('div');
    toast.id = 'chessStreakToast';
    var isPink = newDays >= 50;
    var accent = isPink ? '#ff66c4' : '#ffb74d';

    toast.style.cssText =
      'position:fixed; top:16px; left:50%; transform:translateX(-50%) translateY(-20px); opacity:0;' +
      'background:#1e1e24 !important; border:1px solid ' + accent + ' !important; border-radius:12px;' +
      'padding:10px 20px !important; display:flex; align-items:center; gap:10px;' +
      'font-family:system-ui,-apple-system,sans-serif; font-size:14px; font-weight:800; color:#fff;' +
      'box-shadow:0 8px 28px rgba(0,0,0,0.65), 0 0 14px ' + (isPink ? 'rgba(255,102,196,0.4)' : 'rgba(255,183,77,0.35)') + ';' +
      'z-index:999999; pointer-events:none; transition:transform 0.28s cubic-bezier(0.2,0.8,0.2,1), opacity 0.28s ease;';

    var fire = document.createElement('span');
    fire.textContent = '🔥';
    fire.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important; font-size:20px; line-height:1; ' + getStreakFireStyle(newDays);

    var msg = document.createElement('span');
    msg.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important; color:#fff;';
    if (oldDays > 0 && newDays > oldDays) {
      msg.innerHTML = 'Streak Updated! <span style="background:transparent !important; border:none !important; padding:0 !important; color:#aaa; text-decoration:line-through; margin:0 4px;">' + oldDays + 'd</span> ➔ <span style="background:transparent !important; border:none !important; padding:0 !important; color:' + accent + ';">' + newDays + (newDays === 1 ? ' Day' : ' Days') + '</span>';
    } else {
      msg.innerHTML = 'Daily Streak Started! <span style="background:transparent !important; border:none !important; padding:0 !important; color:' + accent + '; margin-left:4px;">' + newDays + (newDays === 1 ? ' Day' : ' Days') + '</span>';
    }

    toast.appendChild(fire);
    toast.appendChild(msg);
    document.body.appendChild(toast);

    document.body.appendChild(toast);

    requestAnimationFrame(function() {
      toast.style.transform = 'translateX(-50%) translateY(0)';
      toast.style.opacity = '1';
    });

    setTimeout(function() {
      toast.style.transform = 'translateX(-50%) translateY(-20px)';
      toast.style.opacity = '0';
      setTimeout(function() { if (toast.parentNode) toast.remove(); }, 320);
    }, 3400);
  }

  function updateStreakBadgeUI(days) {
    var fireEl = document.getElementById('chessStreakFire');
    var numEl = document.getElementById('chessStreakNum');
    if (fireEl) fireEl.style.cssText = 'font-size:15px; line-height:1; transition:0.3s; ' + getStreakFireStyle(days);
    if (numEl) {
      numEl.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important;';
      numEl.textContent = 'Daily Streak: ' + days + (days === 1 ? ' day' : ' days');
      numEl.style.color = days >= 50 ? '#ff80cc' : (days >= 8 ? '#ffb74d' : (days >= 1 ? '#ffd54f' : '#aaa'));
    }
  }

  function getDisplayStreakState() {
    var current = (localStorage.getItem(SESSION_KEY) || '').trim();
    if (!current) return { days: 0, activeToday: false };
    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) {
      var foundKey = Object.keys(db).filter(function(k) {
        return db[k] && (db[k].displayName || '').toLowerCase() === key;
      })[0];
      if (!foundKey) return { days: 0, activeToday: false };
      key = foundKey;
    }
    var me = db[key];
    var today = getTodayDateStr();
    var yesterday = getYesterdayDateStr();
    var lastDate = String(me.lastActivityDate || '');
    var curStreak = Number(me.dailyActivityStreak) || 0;

    if (lastDate === today) return { days: Math.max(1, curStreak), activeToday: true };
    if (lastDate === yesterday) return { days: curStreak, activeToday: false };
    return { days: 0, activeToday: false };
  }

  function recordDailySiteActivity() {
    var current = (localStorage.getItem(SESSION_KEY) || '').trim();
    if (!current) return 0;
    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) {
      var foundKey = Object.keys(db).filter(function(k) {
        return db[k] && (db[k].displayName || '').toLowerCase() === key;
      })[0];
      if (!foundKey) return 0;
      key = foundKey;
    }

    var me = db[key];
    var today = getTodayDateStr();
    var yesterday = getYesterdayDateStr();
    var lastDate = String(me.lastActivityDate || '');
    var prevStreak = Number(me.dailyActivityStreak) || 0;
    var curStreak = prevStreak;
    var updated = false;

    if (lastDate === today) {
      if (curStreak < 1) { curStreak = 1; updated = true; }
    } else if (lastDate === yesterday) {
      curStreak = prevStreak + 1;
      lastDate = today;
      updated = true;
    } else {
      prevStreak = 0;
      curStreak = 1;
      lastDate = today;
      updated = true;
    }

    if (updated) {
      me.dailyActivityStreak = curStreak;
      me.lastActivityDate = lastDate;
      safeSetLocalDB(db);
      updateStreakBadgeUI(curStreak);
      showStreakToast(prevStreak, curStreak);
    }
    return curStreak;
  }

  var lastActivityPing = 0;
  function onAnyUserAction() {
    var now = Date.now();
    if (now - lastActivityPing < 15000) return;
    lastActivityPing = now;
    recordDailySiteActivity();
  }
  document.addEventListener('click', onAnyUserAction, true);
  document.addEventListener('keydown', onAnyUserAction, true);

  function renderUserBadge(username) {
    var old = document.getElementById('chessUserBadge');
    if (old) old.remove();
    if (!username) return;

    var st = getDisplayStreakState();

    var badge = document.createElement('div');
    badge.id = 'chessUserBadge';
    badge.style.cssText = 'position:fixed; top:12px; right:16px; background:#1e1e24; border:1px solid #3c4043; border-radius:16px; padding:8px 14px; display:flex; flex-direction:column; align-items:stretch; gap:6px; font-family:system-ui,-apple-system,sans-serif; font-size:13px; color:#fff; z-index:9998; box-shadow:0 4px 12px rgba(0,0,0,0.45);';

    var topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex; align-items:center; justify-content:space-between; gap:8px; background:transparent !important; border:none !important; padding:0 !important; margin:0 !important;';

    var db = getUsers() || {};
    var uRec = db[String(username || '').toLowerCase()] || {};
    var av = String(uRec.avatar || '').trim();
    var avatarHtml = '';
    if (av && (av.indexOf('data:image') === 0 || av.indexOf('http') === 0 || av.indexOf('/') === 0 || av.indexOf('.') !== -1)) {
      avatarHtml = '<img src="' + av.replace(/"/g, '&quot;') + '" alt="" style="width:22px; height:22px; border-radius:50%; object-fit:cover; border:1px solid #7fffd4; vertical-align:middle;">';
    } else if (av) {
      avatarHtml = '<span style="font-size:16px; line-height:1; background:transparent !important; border:none !important; padding:0 !important;">' + av + '</span>';
    } else {
      avatarHtml = '<span style="color:#7fffd4; background:transparent !important; border:none !important; padding:0 !important;">♚</span>';
    }

    var link = document.createElement('a');
    link.href = 'Account.html';
    link.style.cssText = 'text-decoration:none; color:#fff; font-weight:700; display:inline-flex; align-items:center; gap:7px; background:transparent !important; border:none !important; padding:0 !important;';
    link.innerHTML = avatarHtml + '<span>' + username + '</span>';

    var saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.textContent = 'Save File';
    saveBtn.title = 'Download your .chess save file to use on any computer';
    saveBtn.style.cssText = 'background:transparent; border:1px solid #7fffd4; color:#7fffd4; border-radius:12px; padding:2px 8px; font-size:11px; font-weight:700; cursor:pointer;';
    saveBtn.onclick = function() { downloadAccountFile(username); };

    var outBtn = document.createElement('button');
    outBtn.type = 'button';
    outBtn.textContent = 'Log Out';
    outBtn.style.cssText = 'background:transparent; border:1px solid #ff7f7f; color:#ff7f7f; border-radius:12px; padding:2px 8px; font-size:11px; font-weight:700; cursor:pointer;';
    outBtn.onclick = function() {
      saveWidgetStatsToUser();
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
      badge.remove();
      showAuthModal();
    };

    topRow.appendChild(link);
    topRow.appendChild(saveBtn);
    topRow.appendChild(outBtn);

    var streakRow = document.createElement('div');
    streakRow.title = 'Daily Activity Streak — click or play each day to power up your flame (50+ days unlocks Pink Flame!)';
    streakRow.style.cursor = 'pointer';
    streakRow.onclick = function() {
      var cur = getDisplayStreakState().days || 1;
      showStreakToast(Math.max(0, cur - 1), cur);
    };
    streakRow.style.cssText = 'width:100%; box-sizing:border-box; display:flex; align-items:center; justify-content:center; gap:6px; font-size:12px; font-weight:800; background:#16161b; border:1px solid #2b2b36; border-radius:10px; padding:4px 10px;';

    var fireSpan = document.createElement('span');
    fireSpan.id = 'chessStreakFire';
    fireSpan.textContent = '🔥';
    fireSpan.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important;';

    var numSpan = document.createElement('span');
    numSpan.id = 'chessStreakNum';
    numSpan.style.cssText = 'background:transparent !important; border:none !important; padding:0 !important; margin:0 !important;';

    streakRow.appendChild(fireSpan);
    streakRow.appendChild(numSpan);

    badge.appendChild(topRow);
    badge.appendChild(streakRow);
    document.body.appendChild(badge);

    updateStreakBadgeUI(st.days);
  }

  function showAuthModal() {
    if (document.getElementById('chessAuthOverlay')) return;
    var mode = 'login';
    var overlay = document.createElement('div');
    overlay.id = 'chessAuthOverlay';
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100vw; height:100vh; background:radial-gradient(circle at top, #1f222b 0%, #121216 100%); display:flex; align-items:center; justify-content:center; z-index:99999; font-family:system-ui,-apple-system,sans-serif; color:#fff; padding:24px; box-sizing:border-box; overflow-y:auto;';
    var card = document.createElement('div');
    card.style.cssText = 'width:100%; max-width:520px; min-height:520px; background:#1e1e24; border:1px solid #3c4043; border-radius:16px; padding:44px 40px; box-shadow:0 24px 60px rgba(0,0,0,0.85); box-sizing:border-box; display:flex; flex-direction:column; justify-content:center;';
    var logo = document.createElement('div');
    logo.textContent = '♚';
    logo.style.cssText = 'text-align:center; font-size:52px; color:#7fffd4; margin-bottom:6px;';
    var heading = document.createElement('h2');
    heading.textContent = 'Welcome Back';
    heading.style.cssText = 'text-align:center; font-size:25px; font-weight:800; margin:0 0 18px 0; color:#fff;';
    var tabBar = document.createElement('div');
    tabBar.style.cssText = 'display:flex; background:#16161b; border-radius:8px; padding:4px; margin-bottom:18px; border:1px solid #3c4043; gap:4px;';
    var tabSignup = document.createElement('button');
    tabSignup.type = 'button';
    tabSignup.textContent = 'Sign Up';
    var tabLogin = document.createElement('button');
    tabLogin.type = 'button';
    tabLogin.textContent = 'Log In';
    tabBar.appendChild(tabLogin);
    tabBar.appendChild(tabSignup);
    var form = document.createElement('form');
    var uLabel = document.createElement('label');
    uLabel.textContent = 'Username';
    uLabel.style.cssText = 'display:block; font-size:12px; font-weight:700; color:#ccc; margin-bottom:6px;';
    var userInp = document.createElement('input');
    userInp.type = 'text';
    userInp.required = true;
    userInp.placeholder = 'Enter your username';
    userInp.style.cssText = 'width:100%; padding:12px 14px; margin-bottom:16px; border-radius:8px; border:1px solid #3c4043; background:#16161b; color:#fff; font-size:15px; box-sizing:border-box; outline:none;';
    var pLabel = document.createElement('label');
    pLabel.textContent = 'Password';
    pLabel.style.cssText = 'display:block; font-size:12px; font-weight:700; color:#ccc; margin-bottom:6px;';
    var passInp = document.createElement('input');
    passInp.type = 'password';
    passInp.required = true;
    passInp.placeholder = 'Enter password (min 4 chars)';
    passInp.style.cssText = 'width:100%; padding:12px 14px; margin-bottom:16px; border-radius:8px; border:1px solid #3c4043; background:#16161b; color:#fff; font-size:15px; box-sizing:border-box; outline:none;';
    var msgEl = document.createElement('div');
    msgEl.style.cssText = 'font-size:13px; min-height:20px; margin-bottom:14px; font-weight:600;';
    var submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.textContent = 'Log In';
    submitBtn.style.cssText = 'width:100%; padding:13px; background:#7fffd4; color:#16161b; font-weight:800; font-size:15px; border:none; border-radius:8px; cursor:pointer;';
    var fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = '.chess,.json';
    fileInp.style.display = 'none';
    fileInp.onchange = function(ev) {
      var file = ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(e) {
        try {
          var acct = JSON.parse(e.target.result);
          if (!acct || !acct.displayName) throw new Error();
          ensureUserDefaults(acct, acct.displayName);
          var db = getUsers();
          var key = acct.displayName.toLowerCase();
          db[key] = acct;
          safeSetLocalDB(db);
          startSession(acct.displayName);
          loadUserStatsIntoWidget(acct.displayName);
          overlay.remove();
          renderUserBadge(acct.displayName);
        } catch (err) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = '❌ Invalid .chess save file.';
        }
      };
      reader.readAsText(file);
    };
    var loadFileBtn = document.createElement('button');
    loadFileBtn.type = 'button';
    loadFileBtn.textContent = '📂 Load .chess Save File';
    loadFileBtn.style.cssText = 'width:100%; margin-top:10px; padding:10px; background:#262421; color:#7fffd4; border:1px solid #3c4043; font-size:13px; font-weight:700; border-radius:8px; cursor:pointer;';
    loadFileBtn.onclick = function() { fileInp.click(); };
    form.appendChild(uLabel);
    form.appendChild(userInp);
    form.appendChild(pLabel);
    form.appendChild(passInp);
    form.appendChild(msgEl);
    form.appendChild(submitBtn);
    form.appendChild(loadFileBtn);
    form.appendChild(fileInp);
    card.appendChild(logo);
    card.appendChild(heading);
    card.appendChild(tabBar);
    card.appendChild(form);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    var activeTabCss = 'flex:1; padding:10px; border:none; background:#2b2b36; color:#7fffd4; font-weight:700; font-size:14px; border-radius:6px; cursor:pointer;';
    var idleTabCss = 'flex:1; padding:10px; border:none; background:transparent; color:#aaa; font-weight:700; font-size:14px; border-radius:6px; cursor:pointer;';
    function setMode(newMode) {
      mode = newMode;
      msgEl.textContent = '';
      if (mode === 'signup') {
        tabSignup.style.cssText = activeTabCss;
        tabLogin.style.cssText = idleTabCss;
        heading.textContent = 'Create Your Chess Account';
        submitBtn.textContent = 'Create Account';
        userInp.placeholder = 'Choose a unique username';
      } else {
        tabLogin.style.cssText = activeTabCss;
        tabSignup.style.cssText = idleTabCss;
        heading.textContent = 'Welcome Back';
        submitBtn.textContent = 'Log In';
        userInp.placeholder = 'Enter your username';
      }
    }
    setMode('login');
    tabSignup.onclick = function() { setMode('signup'); };
    tabLogin.onclick = function() { setMode('login'); };
    form.onsubmit = async function(e) {
      e.preventDefault();
      var rawUser = userInp.value.trim();
      var rawPass = passInp.value;
      var key = rawUser.toLowerCase();
      if (rawUser.length < 3) { msgEl.style.color = '#ff7f7f'; msgEl.textContent = 'Username must be at least 3 characters.'; return; }
      if (rawPass.length < 4) { msgEl.style.color = '#ff7f7f'; msgEl.textContent = 'Password must be at least 4 characters.'; return; }
      msgEl.style.color = '#aaa';
      msgEl.textContent = 'Checking account...';
      await syncFromCloud(true);
      var hashed = await hashPassword(rawPass);
      var db = getUsers();
      var existing = db[key];
      if (mode === 'signup') {
        if (existing) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = '❌ Username "' + rawUser + '" is already taken.';
          return;
        }
        var newUser = ensureUserDefaults({
          displayName: rawUser,
          passwordHash: hashed,
          lastUpdated: Date.now()
        }, rawUser);
        db[key] = newUser;
        safeSetLocalDB(db);
        startSession(newUser.displayName);
        loadUserStatsIntoWidget(newUser.displayName);
        overlay.remove();
        renderUserBadge(newUser.displayName);
      } else {
        if (!existing) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = '❌ Account not found. Sign up or use "Load .chess Save File".';
          return;
        }
        var valid = (existing.passwordHash && existing.passwordHash === hashed) ||
                    (existing.password && existing.password === hashed) ||
                    (existing.pwDisplay && decodePwDisplay(existing.pwDisplay) === rawPass);
        if (!valid) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = '❌ Incorrect password.';
          return;
        }
        ensureUserDefaults(existing, rawUser);
        startSession(existing.displayName);
        loadUserStatsIntoWidget(existing.displayName);
        overlay.remove();
        renderUserBadge(existing.displayName);
      }
    };
  }

  document.addEventListener('DOMContentLoaded', function() {
    var activeUser = getValidSessionUser();
    if (activeUser) {
      loadUserStatsIntoWidget(activeUser);
      renderUserBadge(activeUser);
    } else {
      showAuthModal();
    }
  });

  if (window.ClubDB && window.ClubDB.ready) {
    setTimeout(function() {
      if (typeof syncFromCloud === 'function') syncFromCloud(false);
    }, 150);
  }
})();
(function initFairPlayModeration() {
  var ADMIN_USER = 'Chess-Master'; // <-- Change to your exact username

  function showBanModal(reason) {
      window.showClubBanModal = showBanModal;

    if (document.getElementById('club-ban-modal')) return;
    localStorage.removeItem('chessSiteCurrentUser');
    var ov = document.createElement('div');
    ov.id = 'club-ban-modal';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;';
    ov.innerHTML =
      '<div style="max-width:440px;width:100%;background:#1e1e24;border:1px solid #ff7f7f;border-radius:14px;padding:24px;color:#fff;text-align:center;">' +
        '<div style="font-size:36px;margin-bottom:8px;">🚫</div>' +
        '<h2 style="margin:0 0 10px 0;color:#ff7f7f;font-size:20px;">Account Suspended</h2>' +
        '<p style="margin:0 0 16px 0;color:#dcdcdc;font-size:14px;line-height:1.5;">' + reason + '</p>' +
        '<button onclick="document.getElementById(\'club-ban-modal\').remove()" style="background:#7fffd4;color:#16161b;border:none;border-radius:8px;padding:10px 20px;font-weight:800;cursor:pointer;">Close</button>' +
      '</div>';
    document.body.appendChild(ov);
  }

  var cur = localStorage.getItem('chessSiteCurrentUser');
  var db = (window.ChessAuth && window.ChessAuth.getUsers) ? window.ChessAuth.getUsers() : {};
  if (cur && db[cur] && db[cur].bannedReason) {
    showBanModal(db[cur].bannedReason);
    return;
  }

  if (cur && cur.toLowerCase() === ADMIN_USER.toLowerCase() && window.sbClient) {
    window.sbClient.from('fair_play_reports').select('*').eq('status', 'open').order('created_at', { ascending: false }).limit(25).then(function(res) {
      var reports = (res && res.data) || [];
      if (reports.length === 0) return;

      var badge = document.createElement('button');
      badge.textContent = '🛡️ Fair Play (' + reports.length + ')';
      badge.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:10005;background:#ff7f7f;color:#16161b;border:none;border-radius:10px;padding:10px 14px;font-weight:900;font-size:13px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,0.5);';
      badge.onclick = function() {
        var box = document.createElement('div');
        box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.82);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;';
        var rowsHtml = reports.map(function(r) {
          var count = reports.filter(function(x) { return x.username === r.username; }).length;
          return '<div style="background:#2b2b36;border:1px solid #3c4043;border-radius:8px;padding:12px;margin-bottom:10px;">' +
            '<div style="display:flex;justify-content:space-between;font-weight:800;color:#7fffd4;">' +
              '<span>@' + r.username + ' (Flags: ' + count + ')</span>' +
              '<span style="color:#ffd54f;">' + r.accuracy + '% Acc</span>' +
            '</div>' +
            '<div style="font-size:12.5px;color:#e0e0e0;margin:6px 0;">' + r.reason + '</div>' +
            '<div style="display:flex;gap:8px;margin-top:8px;">' +
              '<button data-ban="' + r.username + '" style="background:#ff7f7f;color:#16161b;border:none;border-radius:6px;padding:6px 10px;font-weight:800;cursor:pointer;">Ban & Delete Account</button>' +
              '<button data-dismiss="' + r.id + '" style="background:#1e1e24;color:#ccc;border:1px solid #3c4043;border-radius:6px;padding:6px 10px;cursor:pointer;">Dismiss</button>' +
            '</div>' +
          '</div>';
        }).join('');

        box.innerHTML = '<div style="max-width:520px;width:100%;max-height:80vh;overflow-y:auto;background:#1e1e24;border:1px solid #3c4043;border-radius:14px;padding:20px;color:#fff;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3 style="margin:0;color:#7fffd4;">🛡️ Fair Play Reports</h3><button id="closeFp" style="background:none;border:none;color:#fff;font-size:18px;cursor:pointer;">✕</button></div>' +
          rowsHtml + '</div>';
        document.body.appendChild(box);
        document.getElementById('closeFp').onclick = function() { box.remove(); };

        box.querySelectorAll('[data-ban]').forEach(function(b) {
          b.onclick = async function() {
            var target = b.getAttribute('data-ban');
            var msg = 'Account removed due to repeated Fair Play violations (external chess engine / tab-switching assistance).';
            var users = window.ChessAuth.getUsers();
            users[target] = { bannedReason: msg, lastUpdated: Date.now() };
            window.ChessAuth.saveUsers(users);
            await window.sbClient.from('fair_play_reports').update({ status: 'banned' }).eq('username', target);
            alert('Banned @' + target + '. They will see the suspension notice on their next visit.');
            box.remove();
          };
        });

        box.querySelectorAll('[data-dismiss]').forEach(function(b) {
          b.onclick = async function() {
            await window.sbClient.from('fair_play_reports').update({ status: 'dismissed' }).eq('id', b.getAttribute('data-dismiss'));
            b.parentElement.parentElement.remove();
          };
        });
      };
      document.body.appendChild(badge);
    });
  }
})();
