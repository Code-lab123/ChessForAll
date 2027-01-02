/* Dark behind every page, so no white shows at the edges of a phone */
(function () {
  var s = document.createElement('style'), h = document.head || document.documentElement;
  s.textContent = 'html{background-color:#16161b}';
  h.insertBefore(s, h.firstChild);
})();
window.SUPABASE_URL = "https://kpvvgyivxznpgkaymyea.supabase.co";
window.SUPABASE_ANON_KEY = "sb_publishable__oPBEXNpwM-uhv8hdDJTfA_CMsz9nJ6";

(function injectKingFaviconAndCore() {
  var lk = document.querySelector('link[rel*="icon"]') || document.createElement('link');
  lk.rel = 'icon';
  lk.type = 'image/svg+xml';
  lk.href = 'favicon.svg?v=2';
  (document.head || document.documentElement).appendChild(lk);

    if (!window.ChessCore && !document.querySelector('script[src*="chess-core.js"]')) {
    var sc = document.createElement('script');
    sc.src = 'chess-core.js';
    (document.head || document.documentElement).appendChild(sc);
  }

  if (!document.querySelector('link[rel="manifest"]')) {
    var mf = document.createElement('link');
    mf.rel = 'manifest';
    mf.href = 'manifest.json';
    (document.head || document.documentElement).appendChild(mf);
  }

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    // Wait until this page is done, so saving files for later never slows it down
    var startSaving = function() {
      setTimeout(function() {
        navigator.serviceWorker.register('./sw.js' + (/[?&]saved=1/.test(location.search) ? '?saved=1' : '')).catch(function() {});
      }, navigator.serviceWorker.controller ? 500 : 2500);
      var net = navigator.connection || {};
      if (!net.saveData) setTimeout(function() {
        var sw = navigator.serviceWorker.controller;
        if (sw && !document.hidden) sw.postMessage('cfa-save-big');
      }, 20000);
    };
    if (document.readyState === 'complete') startSaving(); else window.addEventListener('load', startSaving);

    // This page was changed on the website after it was saved here. If nobody touched it yet, show the new one now.
    var touched = false, again = 0, here = location.origin + location.pathname;
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function(ev) { window.addEventListener(ev, function() { touched = true; }, { passive: true, capture: true }); });
    navigator.serviceWorker.addEventListener('message', function(e) {
      var file = e.data && e.data.cfaNew, last = 0;
      if (!file || (file !== here && !/\.(js|css)$/i.test(file))) return;
      try { last = Number(sessionStorage.getItem('cfaFreshAt')) || 0; } catch (err) {}
      if (touched || location.search || Date.now() - last < 60000) return;
      clearTimeout(again);
      again = setTimeout(function() {
        if (touched || performance.now() > 8000) return;
        try { sessionStorage.setItem('cfaFreshAt', String(Date.now())); } catch (err) { return; }
        location.reload();
      }, 700);
    });
  }

  // Get a page ready as soon as someone points at its link or puts a finger on it
  var ready = {};
  function getReady(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.origin !== location.origin || !/(\/|\.html)$/i.test(a.pathname) || a.pathname === location.pathname || ready[a.pathname]) return;
    if (navigator.serviceWorker && navigator.serviceWorker.controller) return; // already saved
    ready[a.pathname] = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href;
    document.head.appendChild(l);
  }
  document.addEventListener('pointerover', getReady, { passive: true });
  document.addEventListener('touchstart', getReady, { passive: true });
})();



/* Combining one account used on several devices.
   "Base" is a small fingerprint of what the server had last time this device was in step with it.
   Comparing with it shows which side changed, so changes from both devices are kept. */
(function installAccountMerge() {
  var SKIP = { passwordHash: 1, password: 1, passwordEnc: 1, passwordDisplay: 1, _syncVersion: 1, lastUpdated: 1, friendRequestCount: 1 };
  var ADD_UP = /(elo|solved|attempts|games|wins|losses|draws|rounds|points|bullseyes|hits|clicks)$/i, HIGHEST = /^(peak|best|rush)/i;
  var KEEP_ALL = { botGames: 1, blunderVault: 1, repertoireLines: 1, customBots: 1, dms: 1, chatGroups: 1, messages: 1 };

  // The database puts fields in a different order, so sort them before comparing
  function canon(v) {
    if (v === undefined) return 'null';
    if (!v || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    return '{' + Object.keys(v).filter(function(k) { return v[k] !== undefined; }).sort().map(function(k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
  }
  function hash(v) {
    var s = canon(v), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + '.' + s.length.toString(36);
  }
  function itemKey(x) {
    if (!x || typeof x !== 'object') return 'v' + canon(x);
    var id = x.id !== undefined ? x.id : (x.date !== undefined ? x.date : x.name);
    return id === undefined ? 'h' + hash(x) : 'k' + id;
  }
  function shrink(v, top) {
    if (typeof v === 'string') return v.length > 40 ? '#' + hash(v) : v;
    if (!v || typeof v !== 'object') return v === undefined ? null : v;
    var o = {};
    if (Array.isArray(v)) { v.forEach(function(x) { o[itemKey(x)] = hash(x); }); return { $a: o }; }
    Object.keys(v).forEach(function(k) { if (v[k] !== undefined && !(top && SKIP[k])) o[k] = shrink(v[k]); });
    return { $o: o };
  }
  function same(v, b) { return canon(shrink(v)) === canon(b); }

  function mergeLists(b, l, s, k, localNewer, all) {
    var had = (b && b.$a) || null;
    if (!had && !all) return localNewer ? l : s;
    had = had || {};
    var sk = {}, lk = {}, added = [];
    s.forEach(function(x) { sk[itemKey(x)] = x; });
    l.forEach(function(x) { lk[itemKey(x)] = x; });
    var out = s.filter(function(x) {
      var id = itemKey(x);
      return id in lk || k === 'botGames' || had[id] !== hash(x); // otherwise it was removed on this device
    }).map(function(x) {
      var id = itemKey(x), mine = lk[id];
      if (mine === undefined || hash(mine) === hash(x) || had[id] === hash(mine)) return x;
      if (had[id] === hash(x) || !mine || typeof mine !== 'object') return mine;
      return merge(undefined, mine, x, k, localNewer, all);
    });
    l.forEach(function(x) {
      var id = itemKey(x);
      if (!(id in sk) && (k === 'botGames' || had[id] !== hash(x))) added.push(x); // otherwise it was removed on the other device
    });
    var stamp = function(x) { return x && typeof x === 'object' ? (x.ts || x.date) : 0; };
    if (added.length && out.concat(added).every(stamp)) return out.concat(added).sort(function(p, q) { return stamp(p) - stamp(q); });
    return added.concat(out);
  }

  function merge(b, l, s, k, localNewer, all) {
    if (l === undefined || l === null) return s;
    if (s === undefined || s === null) return l;
    // Both devices solved a puzzle: count both, even when the two totals look the same
    if (typeof l === 'number' && typeof s === 'number' && typeof b === 'number' && ADD_UP.test(k) && !HIGHEST.test(k)) return Math.max(0, s + (l - b));
    if (canon(l) === canon(s)) return s;
    if (b !== undefined) {
      if (same(l, b)) return s;
      if (same(s, b)) return l;
    }
    all = all || !!KEEP_ALL[k];
    if (typeof l === 'number' && typeof s === 'number') {
      if (HIGHEST.test(k)) return Math.max(l, s);
      return localNewer ? l : s;
    }
    if (Array.isArray(l) && Array.isArray(s)) return mergeLists(b, l, s, k, localNewer, all);
    if (typeof l === 'object' && typeof s === 'object' && !Array.isArray(l) && !Array.isArray(s)) {
      var o = {};
      Object.keys(s).concat(Object.keys(l)).forEach(function(f) {
        if (!(f in o)) o[f] = merge(b && b.$o ? b.$o[f] : undefined, l[f], s[f], f, localNewer, all);
      });
      return o;
    }
    return localNewer ? l : s;
  }

  function read(key) { try { return JSON.parse(localStorage.getItem('cfaSyncBase_' + key) || 'null'); } catch (e) { return null; } }
  window.cfaSync = {
    canon: canon,
    base: read,
    setBase: function(key, serverRec) {
      try { localStorage.setItem('cfaSyncBase_' + key, JSON.stringify({ at: serverRec.lastUpdated || 0, v: shrink(serverRec, true) })); }
      catch (e) { localStorage.removeItem('cfaSyncBase_' + key); }
    },
    dirty: function(key, rec) {
      var b = read(key);
      return !b || canon(shrink(rec, true)) !== canon(b.v);
    },
    merge: function(key, localRec, serverRec) {
      var b = read(key), out = merge(b ? b.v : undefined, localRec, serverRec, '', (localRec.lastUpdated || 0) > (serverRec.lastUpdated || 0));
      out.lastUpdated = Math.max(localRec.lastUpdated || 0, serverRec.lastUpdated || 0);
      out._syncVersion = serverRec._syncVersion || localRec._syncVersion;
      if (localRec.passwordHash) out.passwordHash = localRec.passwordHash;
      return out;
    }
  };
})();

(function() {
  var SUPABASE_URL = 'https://kpvvgyivxznpgkaymyea.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable__oPBEXNpwM-uhv8hdDJTfA_CMsz9nJ6';

    var ANON_JWT_KEY = 'clubSupaAnonSessionV1';

  function getAuthHeaders(preferVal) {
    var token = null;
    try {
      var sess = JSON.parse(localStorage.getItem(ANON_JWT_KEY) || 'null');
      if (sess && sess.access_token && sess.expires_at && (Date.now() / 1000) < (sess.expires_at - 60)) {
        token = sess.access_token;
      }
    } catch (e) {}
    var h = {
      'apikey': SUPABASE_ANON_KEY,
      'Content-Type': 'application/json'
    };
    if (token && token.split('.').length === 3) {
      h['Authorization'] = 'Bearer ' + token;
    } else if (SUPABASE_ANON_KEY.split('.').length === 3) {
      h['Authorization'] = 'Bearer ' + SUPABASE_ANON_KEY;
    }
    if (preferVal) h['Prefer'] = preferVal;
    return h;
  }

    var _anonPromise = null;
  var ANON_BACKOFF_KEY = 'cfaAnonBackoffUntil';

  function anonHeaders() {
    return { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };
  }

  function storeAnonSession(data) {
    if (!data || !data.access_token) return null;
    localStorage.setItem(ANON_JWT_KEY, JSON.stringify({
      access_token: data.access_token,
      refresh_token: data.refresh_token || '',
      expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + 3600),
      user_id: data.user && data.user.id
    }));
    return data.access_token;
  }

  async function ensureAnonSession() {
    try {
      var sess = JSON.parse(localStorage.getItem(ANON_JWT_KEY) || 'null');
      if (sess && sess.access_token && sess.expires_at && (Date.now() / 1000) < (sess.expires_at - 120)) {
        return sess.access_token;
      }
      var backoffLeft = (parseInt(localStorage.getItem(ANON_BACKOFF_KEY) || '0', 10) || 0) - Date.now();
      if (backoffLeft > 0 && backoffLeft <= 300000) return null;
      if (_anonPromise) return await _anonPromise;

      _anonPromise = (async function() {
        // Renew this browser's existing guest pass instead of creating a new one every hour
        if (sess && sess.refresh_token) {
          var ren = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=refresh_token', {
            method: 'POST', headers: anonHeaders(), body: JSON.stringify({ refresh_token: sess.refresh_token })
          });
          if (ren.ok) {
            var renTok = storeAnonSession(await ren.json());
            if (renTok) return renTok;
          }
        }
        var res = await fetch(SUPABASE_URL + '/auth/v1/signup', {
          method: 'POST', headers: anonHeaders(), body: JSON.stringify({ data: {} })
        });
        if (res.ok) return storeAnonSession(await res.json());
        if (res.status === 429) localStorage.setItem(ANON_BACKOFF_KEY, String(Date.now() + 5 * 60 * 1000));
        return null;
      })();

      var tok = await _anonPromise;
      _anonPromise = null;
      return tok;
    } catch (e) {
      _anonPromise = null;
      return null;
    }
  }
  // Only pages that talk to the database straight away need a pass up front; the rest get one when needed
  if (localStorage.getItem('chessSiteCurrentUser') ||
      /play-online|variants|arena|watch|friends|puzzle-maker|bot-maker|classroom|leaderboard|account/i.test(location.pathname)) {
    ensureAnonSession();
  }

  // The player list only needs these small fields. Saved games, pictures, chats and blunders are left out.
  var LIST_FIELDS = ['displayName', 'elo', 'solved', 'attempts', 'streak', 'bestStreak', 'rush3', 'rush5', 'rushSurv',
    'onlineElo', 'peakOnlineElo', 'onlineGames', 'onlineWins', 'botElo', 'botWins', 'botLosses', 'botDraws', 'peakPuzElo',
    'peakBotElo', 'wins', 'privacy', 'bannedReason', 'is_banned', 'isBanned', 'isBot', 'equippedTitle', 'variantStats',
    'tournamentMedals', 'examsDone', 'lessonsDone', 'guessEloStats', 'dailySolved', 'dailyCount', 'dailyActivityStreak', 'lastUpdated'];
  var _roomSeen = {};

  async function fetchView(fields, filter) {
    await ensureAnonSession();
    var sel = 'username,' + fields.map(function(f) { return f.indexOf(':') === -1 ? (f + ':data->' + f) : f; }).join(',');
    var res = await fetch(SUPABASE_URL + '/rest/v1/club_leaderboard_view?select=' + sel + (filter ? '&' + filter : ''), { headers: getAuthHeaders('') });
    if (!res.ok) {
      window._lastSupaErr = 'GET ' + res.status;
      throw new Error('Supabase users fetch failed: ' + res.status);
    }
    var map = {};
    (await res.json()).forEach(function(r) {
      if (!r || !r.username) return;
      var o = {};
      Object.keys(r).forEach(function(k) { if (k !== 'username' && r[k] !== null) o[k] = r[k]; });
      map[r.username.toLowerCase()] = o;
    });
    return map;
  }

  function nameFilter(names) {
    return 'username=in.' + encodeURIComponent('(' + names.map(function(n) { return '"' + String(n).toLowerCase().replace(/["\\]/g, '') + '"'; }).join(',') + ')');
  }

  var _saveChain = Promise.resolve(), _savedVersion = {};
  window.ClubDB = {
    ready: SUPABASE_URL.indexOf('http') === 0 && SUPABASE_ANON_KEY.length > 15,
    url: SUPABASE_URL,
    key: SUPABASE_ANON_KEY,
    getHeaders: getAuthHeaders,
    ensureSession: ensureAnonSession,
    getAllUsers: async function() {
      return this.ready ? fetchView(LIST_FIELDS) : null;
    },

    getPlayers: async function(names) {
      return (this.ready && names && names.length) ? fetchView(LIST_FIELDS.concat('avatar'), nameFilter(names)) : {};
    },

    getAvatars: async function() {
      return this.ready ? fetchView(['avatar'], 'data->>avatar=not.is.null') : {};
    },

    getBotGames: async function(names) {
      return (this.ready && names && names.length) ? fetchView(['botGames', 'lastUpdated'], nameFilter(names)) : {};
    },

    // Friends, requests, groups, and only the chat threads that are with me
    getSocial: async function(myKey) {
      if (!this.ready || !myKey) return {};
      await ensureAnonSession();
      var mineRec = JSON.parse(localStorage.getItem('chessSiteUsersDB') || '{}')[myKey] || {};
      var own = await fetch(SUPABASE_URL + '/rest/v1/rpc/rpc_get_my_social', {
        method: 'POST',
        headers: getAuthHeaders(''),
        body: JSON.stringify({ p_username: myKey, p_pass_hash: mineRec.passwordHash || localStorage.getItem('cfaSessionPassHash_' + myKey) || '' })
      });
      if (own.ok) {
        var mineOnly = await own.json();
        if (!mineOnly || !mineOnly.ok) throw new Error('Chats could not be loaded: sign in again');
        return mineOnly.people || {};
      }
      if (own.status !== 404) throw new Error('Chats could not be loaded: ' + own.status);
      // Until hide-private-chats.sql has been run in Supabase, use the older way
      var simple = /^[a-z][a-z0-9_]*$/.test(myKey);
      var map = await fetchView(['lastUpdated', 'displayName', 'friends', 'friendRequests', 'sentRequests', 'chatGroups',
        simple ? ('thread:data->dms->' + myKey) : 'dms']);
      Object.keys(map).forEach(function(k) {
        var thread = simple ? map[k].thread : (map[k].dms && map[k].dms[myKey]);
        delete map[k].thread; delete map[k].dms;
        if (Array.isArray(thread)) map[k].threadWithMe = thread;
      });
      return map;
    },

    // A few bytes: tells us whether our own account changed on another device
    // 'yes', 'no' or 'unknown'. Sends an empty save, which the server only accepts with the right password.
    checkPassword: async function(key, passHash, version) {
      if (!this.ready || !key) return 'unknown';
      try {
        await ensureAnonSession();
        var res = await fetch(SUPABASE_URL + '/rest/v1/rpc/rpc_sync_club_user', {
          method: 'POST',
          headers: getAuthHeaders(''),
          body: JSON.stringify({ p_username: key, p_pass_hash: passHash, p_expected_version: Number(version) || 0, p_patch: {}, p_elo_delta: 0 })
        });
        if (!res.ok) return 'unknown';
        var out = await res.json();
        if (out && out.ok) { _savedVersion[key] = Number(out.version) || 0; return 'yes'; }
        return /PASS|AUTH|HASH|CRED|DENIED|FORBID/i.test(String((out && out.error) || '')) ? 'no' : 'unknown';
      } catch (e) { return 'unknown'; }
    },

    changePassword: async function(key, oldHash, newHash) {
      if (!this.ready || !key) return false;
      try {
        await ensureAnonSession();
        var res = await fetch(SUPABASE_URL + '/rest/v1/rpc/rpc_change_club_password', {
          method: 'POST',
          headers: getAuthHeaders(''),
          body: JSON.stringify({ p_username: key, p_old_hash: oldHash, p_new_hash: newHash })
        });
        if (!res.ok) return false;
        var out = await res.json();
        return Boolean(out && out.ok);
      } catch (e) { return false; }
    },

    // Recovery codes need add-forgot-password.sql in Supabase. Each returns 'yes', 'no', or 'off' (not reachable or not set up).
    recoveryCall: async function(fn, body) {
      if (!this.ready) return 'off';
      try {
        await ensureAnonSession();
        var res = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: getAuthHeaders(''), body: JSON.stringify(body) });
        if (!res.ok) return 'off';
        var out = await res.json();
        return out && out.ok ? 'yes' : 'no';
      } catch (e) { return 'off'; }
    },
    setRecoveryCode: function(key, passHash, code) { return this.recoveryCall('rpc_set_recovery_code', { p_username: key, p_pass_hash: passHash, p_code: code }); },
    resetWithCode: function(key, code, newHash) { return this.recoveryCall('rpc_reset_password_with_code', { p_username: key, p_code: code, p_new_hash: newHash }); },

    getUserHead: async function(key) {
      if (!this.ready || !key) return null;
      var map = await fetchView(['lastUpdated', 'bannedReason', 'is_banned', 'friendRequests', 'friendRequestCount'], 'username=eq.' + encodeURIComponent(key));
      return map[key] || null;
    },

               getSingleUser: async function(usernameKey, passHashOverride) {
      if (!this.ready || !usernameKey) return null;
      await ensureAnonSession();
      var key = String(usernameKey).trim().toLowerCase();
      var pHash = passHashOverride || localStorage.getItem('cfaSessionPassHash_' + key) || '';
      var res = await fetch(SUPABASE_URL + '/rest/v1/rpc/rpc_get_club_user', {
        method: 'POST',
        headers: getAuthHeaders(''),
        body: JSON.stringify({ p_username: key, p_pass_hash: pHash })
      });

      if (!res.ok) {
        window._lastSupaErr = 'GET1 ' + res.status;
        throw new Error('Supabase single user fetch failed: ' + res.status);
      }
      var payload = await res.json();
      if (!payload || !payload.data) return null;
      var out = Object.assign({}, payload.data);
      out._syncVersion = payload.version || 1;
      if (payload.is_banned && !out.bannedReason) out.bannedReason = 'Account suspended for Fair Play policy violations.';
      return out;
    },

    // Saves go one at a time. Two at once (rating, then game) made the server refuse the second one,
    // and the finished game was lost.
    upsertUsers: function(usersObj, eloDelta) {
      if (!this.ready || !usersObj) return Promise.resolve(false);
      var self = this, curKey = (localStorage.getItem('chessSiteCurrentUser') || '').trim().toLowerCase(), copy = {};
      if (!curKey || !usersObj[curKey]) return Promise.resolve(true);
      copy[curKey] = JSON.parse(JSON.stringify(usersObj[curKey]));
      var run = _saveChain.then(function() { return self._saveOne(curKey, copy, eloDelta); });
      _saveChain = run.catch(function() {});
      return run;
    },

    _saveOne: async function(curKey, usersObj, eloDelta, tries) {
      await ensureAnonSession();
      tries = tries || 0;
      var stored = JSON.parse(localStorage.getItem('chessSiteUsersDB') || '{}')[curKey];
      // Logging out right after a change still saves it. A deleted account is no longer stored, so it is never sent again.
      if ((localStorage.getItem('chessSiteCurrentUser') || '').trim().toLowerCase() !== curKey && !stored) return false;
      // Always send the newest copy: this save may have waited behind others
      if (stored && (stored.lastUpdated || 0) >= (usersObj[curKey].lastUpdated || 0)) usersObj[curKey] = stored;
      var cleanPatch = JSON.parse(JSON.stringify(usersObj[curKey]));
      var passHash = cleanPatch.passwordHash || localStorage.getItem('cfaSessionPassHash_' + curKey) || '';
      if (!eloDelta && !tries && cleanPatch._syncVersion && !window.cfaSync.dirty(curKey, cleanPatch)) return true;
      var expectedVer = Math.max(Number(cleanPatch._syncVersion) || 0, _savedVersion[curKey] || 0);
      delete cleanPatch.passwordEnc; delete cleanPatch.passwordDisplay;
      delete cleanPatch.passwordHash; delete cleanPatch.password; delete cleanPatch._syncVersion;

      var res = await fetch(SUPABASE_URL + '/rest/v1/rpc/rpc_sync_club_user', {
        method: 'POST',
        headers: getAuthHeaders(''),
        body: JSON.stringify({
          p_username: curKey, p_pass_hash: passHash, p_expected_version: expectedVer,
          p_patch: cleanPatch, p_elo_delta: Number(eloDelta) || 0
        })
      });
      if (!res.ok) { window._lastSupaErr = 'RPC ' + res.status; return false; }
      var result = await res.json();
      if (result && result.ok) {
        window._lastSupaErr = '';
        _savedVersion[curKey] = Number(result.version) || 0;
        var got = result.data || {}, onServer = Object.assign({}, cleanPatch), before = window.cfaSync.base(curKey);
        ['elo', 'botElo', 'onlineElo'].forEach(function(f) { if (typeof got[f] === 'number') onServer[f] = got[f]; });
        window.cfaSync.setBase(curKey, onServer);
        var db = JSON.parse(localStorage.getItem('chessSiteUsersDB') || '{}');
        if (db[curKey]) {
          db[curKey]._syncVersion = result.version;
          if (result.data && typeof result.data.onlineElo === 'number') db[curKey].onlineElo = result.data.onlineElo;
          localStorage.setItem('chessSiteUsersDB', JSON.stringify(db));
        }
        // The server lets a rating move a little per save. Ratings earned as a guest get there in a few steps.
        var was = (before && before.v && before.v.$o) || {};
        var climbing = ['elo', 'botElo'].some(function(f) {
          return typeof got[f] === 'number' && typeof cleanPatch[f] === 'number' && got[f] !== cleanPatch[f] && got[f] !== was[f];
        });
        if (climbing && tries < 14) return this._saveOne(curKey, usersObj, 0, tries + 1);
        return true;
      }
            if (result && result.error === 'USER_NOT_FOUND') {
        var reg = await fetch(SUPABASE_URL + '/rest/v1/rpc/rpc_register_club_user', {
          method: 'POST',
          headers: getAuthHeaders(''),
          body: JSON.stringify({ p_username: curKey, p_pass_hash: passHash, p_data: cleanPatch })
        });
        if (!reg.ok) return false;
        var regData = await reg.json();
        if (!regData || !regData.ok) return false;
        // New accounts always start at these ratings on the server
        window.cfaSync.setBase(curKey, Object.assign({}, cleanPatch, { elo: 1100, onlineElo: 1000, botElo: 1000 }));
        if (tries < 14 && ((cleanPatch.elo || 1100) !== 1100 || (cleanPatch.botElo || 1000) !== 1000)) {
          await this._saveOne(curKey, usersObj, 0, tries + 1);
        }
        return true;
      }

      if (result && result.error === 'VERSION_CONFLICT' && result.server_data) {
        // Another device saved first: combine both, then save again
        var db2 = JSON.parse(localStorage.getItem('chessSiteUsersDB') || '{}');
        var server = Object.assign({}, result.server_data, { _syncVersion: result.server_version });
        db2[curKey] = window.cfaSync.merge(curKey, Object.assign({}, db2[curKey] || usersObj[curKey], { passwordHash: passHash }), server);
        localStorage.setItem('chessSiteUsersDB', JSON.stringify(db2));
        window.cfaSync.setBase(curKey, server);
        _savedVersion[curKey] = Number(result.server_version) || 0;
        if (window.cfaApplyAccount) window.cfaApplyAccount(curKey);
        usersObj[curKey] = db2[curKey];
        if (tries < 14) return this._saveOne(curKey, usersObj, eloDelta, tries + 1);
      }
      window._lastSupaErr = (result && result.error) || 'SYNC_ERR';
      return false;
    },

        deleteUser: async function(usernameKey) {
      if (!this.ready || !usernameKey) return false;
      await ensureAnonSession();
      var key = String(usernameKey).trim().toLowerCase();
      var pHash = localStorage.getItem('cfaSessionPassHash_' + key) || '';
      var res = await fetch(SUPABASE_URL + '/rest/v1/rpc/rpc_delete_club_user', {
        method: 'POST',
        headers: getAuthHeaders(''),
        body: JSON.stringify({ p_username: key, p_pass_hash: pHash })
      });
      if (!res.ok) return false;
      var out = await res.json();
      return Boolean(out && out.ok);
    },

        getAllPuzzles: async function() {
      if (!this.ready) return null;
      await ensureAnonSession();
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_puzzles?select=id,data&order=created_at.desc&limit=100', { headers: getAuthHeaders('') });
      if (!res.ok) throw new Error('Supabase puzzles fetch failed: ' + res.status);
      var rows = await res.json();
      return rows.map(function(r) { return r.data; }).filter(Boolean);
    },

    upsertPuzzles: async function(list) {
      if (!this.ready || !Array.isArray(list) || !list.length) return false;
      await ensureAnonSession();
      var rows = list.map(function(p) {
        return { id: String(p.id), data: p };
      });
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_puzzles', {
        method: 'POST',
        headers: getAuthHeaders('resolution=merge-duplicates,return=minimal'),
        body: JSON.stringify(rows)
      });
      return res.ok;
    },
        getOpenRooms: async function(prefix) {
      if (!this.ready) return [];
      await ensureAnonSession();
      var p = encodeURIComponent(String(prefix || 'VAR-') + '*');
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms?code=like.' + p + '&select=code,data&order=updated_at.desc&limit=12', { headers: getAuthHeaders('') });
      if (!res.ok) return [];
      var rows = await res.json();
      return rows.map(function(r) { return r && r.data; }).filter(Boolean);
    },

    getRoom: async function(code) {
      if (!this.ready || !code) return null;
      await ensureAnonSession();
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms?code=eq.' + encodeURIComponent(code) + '&select=data', { headers: getAuthHeaders('') });
      if (!res.ok) return null;
      var rows = await res.json();
      return (rows && rows[0] && rows[0].data) ? rows[0].data : null;
    },

    // Returns the room only if it changed since the last time we asked, otherwise null
    getRoomIfChanged: async function(code) {
      if (!this.ready || !code) return null;
      await ensureAnonSession();
      var seen = _roomSeen[code];
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms?code=eq.' + encodeURIComponent(code) +
        (seen ? '&updated_at=neq.' + encodeURIComponent(seen) : '') + '&select=data,updated_at', { headers: getAuthHeaders('') });
      if (!res.ok) return null;
      var rows = await res.json();
      if (!rows || !rows[0] || !rows[0].data) return null;
      _roomSeen[code] = rows[0].updated_at;
      return rows[0].data;
    },

    // Refreshes a waiting room, but never overwrites it once somebody has joined
    touchWaitingRoom: async function(code, roomData) {
      if (!this.ready || !code) return false;
      await ensureAnonSession();
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms?code=eq.' + encodeURIComponent(code) + '&data->>status=eq.waiting', {
        method: 'PATCH',
        headers: getAuthHeaders('return=minimal'),
        body: JSON.stringify({ data: roomData, updated_at: new Date().toISOString() })
      });
      return res.ok;
    },
        saveRoom: async function(code, roomData) {
      if (!this.ready || !code) return false;
      await ensureAnonSession();
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms?on_conflict=code', {
        method: 'POST',
        headers: getAuthHeaders('resolution=merge-duplicates,return=minimal'),
        body: JSON.stringify([{ code: code, data: roomData, updated_at: new Date().toISOString() }])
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
  var USER_SCOPED_STORAGE_KEYS = [
    'clubPuzEloPersistent', 'clubOnlineEloPersistent', 'clubBotEloPersistent',
    'clubPuzSolvedPersistent', 'clubPuzAttemptsPersistent', 'clubPuzStreakPersistent',
    'clubBestStreakPersistent', 'clubPeakPuzElo', 'clubPeakOnlineElo', 'clubPeakBotElo',
    'clubRushBest_3min', 'clubRushBest_5min', 'clubRushBest_survival',
        'clubBlunderVault', 'clubRemovedBlunders', 'clubUnlockedAchievements',
    'clubUserAvatar', 'clubVisionBest', 'clubDailyStreakCount', 'clubDailyStreakLastDate'
  ];

  function clearUserDeviceCache() {
    USER_SCOPED_STORAGE_KEYS.forEach(function(k) {
      try { localStorage.removeItem(k); } catch (e) {}
    });
    try { localStorage.removeItem('cfaLessonCoach'); } catch (e) {}
  }


  // Things pages keep on the device that belong to the account: [field in the account, name on the device]
  var DEVICE_FIELDS = [
    ['repertoireLines', 'cfaOpeningRepertoireV1'], ['customBots', 'clubCustomBotsV1'], ['guessEloStats', 'cfaGuessEloStats'],
    ['trainProgress', 'clubTrainProgress'], ['visionStats', 'clubVisionStats'], ['practiceMins', 'cfaPracticeDur']
  ];
  var STUDIO_FIELDS = { board: 'chessSiteBoardTheme', piece: 'chessSitePieceStyle', anim: 'clubMoveAnim', sndMove: 'clubSoundMove', sndCap: 'clubSoundCapture', sndMate: 'clubSoundMate' };
  var GUEST_ONLY_KEYS = ['cfaLessonsDone_guest', 'cfaExamsDone_guest', 'chessDailySolved_guest', 'cfaGuestGames'];
  var GUEST_STASH = 'cfaGuestStash', PRACTICE = 'cfaPracticePlan_';
  DEVICE_FIELDS.forEach(function(f) { USER_SCOPED_STORAGE_KEYS.push(f[1]); });

  function readKey(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function practiceDaysOf(who) {
    var out = {}, pre = PRACTICE + who + '_';
    Object.keys(localStorage).filter(function(k) { return k.indexOf(pre) === 0; }).sort().slice(-60).forEach(function(k) { out[k.slice(pre.length)] = readKey(k) || {}; });
    return out;
  }

  // Copies what pages saved on this device into the account. Returns true when something was new.
  function captureDevice(me, key) {
    var changed = false;
    DEVICE_FIELDS.forEach(function(f) {
      var v = readKey(f[1]);
      if (v === null) return;
      if (Array.isArray(v)) v = v.slice(0, 80);
      if (window.cfaSync.canon(v) !== window.cfaSync.canon(me[f[0]])) { me[f[0]] = v; changed = true; }
    });
    var days = practiceDaysOf(key);
    if (Object.keys(days).length && window.cfaSync.canon(days) !== window.cfaSync.canon(me.practiceDays)) {
      me.practiceDays = Object.assign({}, me.practiceDays, days);
      changed = true;
    }
    return changed;
  }
  // And the other way round: puts the account's newest copy on this device
  function applyDevice(u, key) {
    DEVICE_FIELDS.forEach(function(f) {
      if (u[f[0]] !== undefined && u[f[0]] !== null) localStorage.setItem(f[1], JSON.stringify(u[f[0]]));
    });
    Object.keys(u.practiceDays || {}).forEach(function(d) { localStorage.setItem(PRACTICE + key + '_' + d, JSON.stringify(u.practiceDays[d])); });
    var p = u.studioPrefs || {}, looks = false;
    Object.keys(STUDIO_FIELDS).forEach(function(f) {
      if (p[f] && localStorage.getItem(STUDIO_FIELDS[f]) !== p[f]) {
        localStorage.setItem(STUDIO_FIELDS[f], p[f]);
        if (f === 'board' || f === 'piece') looks = true;
      }
    });
    if (looks) {
      if (window.applyCfaBoardTheme) window.applyCfaBoardTheme();
      if (window.applyCfaSvgPieceTheme) window.applyCfaSvgPieceTheme();
      window.dispatchEvent(new StorageEvent('storage', { key: 'chessSiteBoardTheme' }));
    }
  }

  function guestKeys() {
    return USER_SCOPED_STORAGE_KEYS.concat(GUEST_ONLY_KEYS, 'cfaLessonCoach',
      Object.keys(localStorage).filter(function(k) { return k.indexOf(PRACTICE + 'guest_') === 0; }));
  }
  // Everything a guest did on this device, in the shape of an account
  function guestProgress() {
    var num = function(k) { var n = parseInt(localStorage.getItem(k), 10); return isNaN(n) ? undefined : n; };
    var out = {
      elo: num('clubPuzEloPersistent'), solved: num('clubPuzSolvedPersistent'), attempts: num('clubPuzAttemptsPersistent'),
      streak: num('clubPuzStreakPersistent'), bestStreak: num('clubBestStreakPersistent'), botElo: num('clubBotEloPersistent'),
      peakPuzElo: num('clubPeakPuzElo'), peakBotElo: num('clubPeakBotElo'),
      rush3: num('clubRushBest_3min'), rush5: num('clubRushBest_5min'), rushSurv: num('clubRushBest_survival'),
      avatar: localStorage.getItem('clubUserAvatar') || undefined, lessonCoach: localStorage.getItem('cfaLessonCoach') || undefined,
      blunderVault: readKey('clubBlunderVault'), removedBlunders: readKey('clubRemovedBlunders'), unlockedAchievements: readKey('clubUnlockedAchievements'),
      lessonsDone: readKey('cfaLessonsDone_guest'), examsDone: readKey('cfaExamsDone_guest'),
      dailySolved: readKey('chessDailySolved_guest'), botGames: readKey('cfaGuestGames'), practiceDays: practiceDaysOf('guest')
    };
    DEVICE_FIELDS.forEach(function(f) { out[f[0]] = readKey(f[1]); });
    Object.keys(out).forEach(function(k) { if (out[k] === undefined || out[k] === null) delete out[k]; });
    return out;
  }

  var _origSetItem = Storage.prototype.setItem, _origRemoveItem = Storage.prototype.removeItem;
  ['setItem', 'removeItem'].forEach(function(k) { try { _origRemoveItem.call(localStorage, k); } catch (e) {} });

  // Keeps players on a shared computer apart: runs whenever someone signs in, signs out or switches
  function beforeSessionChange(next) {
    var prev = (localStorage.getItem(SESSION_KEY) || '').trim().toLowerCase();
    next = String(next || '').trim().toLowerCase();
    if (prev === next) return;
    if (prev) {
      saveWidgetStatsToUser();
      // The board, pieces and sounds belong to the account and come back at the next sign-in
      Object.keys(STUDIO_FIELDS).forEach(function(f) { _origRemoveItem.call(localStorage, STUDIO_FIELDS[f]); });
    } else {
      // Signing in to an older account: the guest's own progress waits here until they sign out again
      var stash = {};
      guestKeys().forEach(function(k) { var v = localStorage.getItem(k); if (v !== null) stash[k] = v; });
      if (Object.keys(stash).length) _origSetItem.call(localStorage, GUEST_STASH, JSON.stringify(stash));
      Object.keys(stash).forEach(function(k) { _origRemoveItem.call(localStorage, k); });
    }
    clearUserDeviceCache();
    if (!next) {
      var back = readKey(GUEST_STASH) || {};
      Object.keys(back).forEach(function(k) { _origSetItem.call(localStorage, k, back[k]); });
      _origRemoveItem.call(localStorage, GUEST_STASH);
    }
  }
  Storage.prototype.removeItem = function(k) {
    if (this === localStorage && k === SESSION_KEY) beforeSessionChange('');
    return _origRemoveItem.call(this, k);
  };
  Storage.prototype.setItem = function(k, v) {
    if (this === localStorage && k === SESSION_KEY) beforeSessionChange(v);
    return _origSetItem.call(this, k, v);
  };
  var cloudStatus = (window.ClubDB && window.ClubDB.ready) ? 'online' : 'local';

  function isOnLegalPage() {
    var path = (window.location.pathname || '').toLowerCase();
    return path.indexOf('legal.html') !== -1;
  }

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
      } catch (e) { cloudStatus = 'blocked'; }
    }
    return fallbackVal;
  };

  window.safeGistWriteFile = async function(gistId, filename, payloadObj, onStatus) {
    if (window.ClubDB && window.ClubDB.ready) {
      try {
        var ok = (filename === 'users.json' && payloadObj && typeof payloadObj === 'object')
          ? await window.ClubDB.upsertUsers(payloadObj)
          : await window.ClubDB.saveRoom('file_' + filename, payloadObj);
        if (ok) { cloudStatus = 'online'; if (onStatus) onStatus('☁️ Supabase Live', true); return true; }
      } catch (e) { cloudStatus = 'blocked'; }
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

  var PLAYERS_AT_KEY = 'cfaPlayersSyncedAt', AVATARS_AT_KEY = 'cfaAvatarsSyncedAt', ME_FULL_AT_KEY = 'cfaMeFullAt_';
  var PLAYERS_MAX_AGE_MS = 600000, AVATARS_MAX_AGE_MS = 86400000, ME_FULL_MAX_AGE_MS = 1800000;
  var _playersPromise = null, _mePromise = null, _meKey = '', _meDoneAt = 0;

  function readRawDb() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function isFresh(key, maxAgeMs) {
    var age = Date.now() - (parseInt(localStorage.getItem(key) || '0', 10) || 0);
    return age >= 0 && age < maxAgeMs;
  }

  // One shared copy of the player list for Home, Leaderboard and Friends. Reused for 10 minutes.
  function refreshPlayers(maxAgeMs) {
    if (!window.ClubDB || !window.ClubDB.ready) return Promise.resolve(false);
    if (_playersPromise) return _playersPromise;
    if (maxAgeMs && isFresh(PLAYERS_AT_KEY, maxAgeMs) && Object.keys(getUsers()).length > 1) return Promise.resolve(true);

    _playersPromise = (async function() {
      try {
        var wantAvatars = !isFresh(AVATARS_AT_KEY, AVATARS_MAX_AGE_MS);
        var got = await Promise.all([
          window.ClubDB.getAllUsers(),
          wantAvatars ? window.ClubDB.getAvatars().catch(function() { return null; }) : null
        ]);
        var cloudUsers = got[0], avatars = got[1];
        if (!cloudUsers) return false;
        cloudStatus = 'online';

        var curKey = (localStorage.getItem(SESSION_KEY) || '').trim().toLowerCase();
        var db = readRawDb();
        Object.keys(cloudUsers).forEach(function(k) {
          if (k === curKey && db[curKey]) return;
          var localTs = (db[k] && db[k].lastUpdated) || 0;
          if ((cloudUsers[k].lastUpdated || 0) >= localTs || !db[k]) db[k] = Object.assign({}, db[k] || {}, cloudUsers[k]);
        });
        if (avatars) {
          Object.keys(avatars).forEach(function(k) {
            if (k !== curKey && db[k] && avatars[k].avatar) db[k].avatar = avatars[k].avatar;
          });
        }
        var iAmMissing = Boolean(curKey && !cloudUsers[curKey] && db[curKey] && isValidUserRecord(curKey, db[curKey]));
        if (iAmMissing) db[curKey].lastUpdated = Date.now();
        localStorage.setItem(USERS_KEY, JSON.stringify(db));
        localStorage.setItem(PLAYERS_AT_KEY, String(Date.now()));
        if (avatars) localStorage.setItem(AVATARS_AT_KEY, String(Date.now()));
        if (iAmMissing) await window.ClubDB.upsertUsers(db);
        return true;
      } catch (e) {
        cloudStatus = 'blocked';
        window._lastSupaErr = (e && e.message) ? e.message : 'SyncErr';
        return false;
      } finally { _playersPromise = null; }
    })();
    return _playersPromise;
  }

  // Bring in changes made to my own account on another device
  function syncMyRecord(curKey, needsFull) {
    if (_mePromise && _meKey === curKey) return _mePromise;
    if (_meKey === curKey && (Date.now() - _meDoneAt) < 5000) return Promise.resolve(true);
    _meKey = curKey;

    _mePromise = (async function() {
      try {
        saveWidgetStatsToUser(true);
        var mine = readRawDb()[curKey], base = window.cfaSync.base(curKey);
        if (!needsFull && mine && mine._syncVersion && base && isFresh(ME_FULL_AT_KEY + curKey, ME_FULL_MAX_AGE_MS)) {
          var head = await window.ClubDB.getUserHead(curKey);
          if (head && !head.bannedReason && !head.is_banned && head.lastUpdated && head.lastUpdated === base.at &&
              (head.friendRequests ? head.friendRequests.length : (Number(head.friendRequestCount) || 0)) === (mine.friendRequests || []).length) {
            cloudStatus = 'online';
            _meDoneAt = Date.now();
            if (window.cfaSync.dirty(curKey, mine)) pushAllToCloud();
            return true;
          }
        }

        var single = await window.ClubDB.getSingleUser(curKey);
        cloudStatus = 'online';
        var db = readRawDb();
        if (single) {
          saveWidgetStatsToUser(true);
          db = readRawDb();
          var localRec = db[curKey] || {};
          // An answer from before our own last save is out of date
          if (localRec._syncVersion && single._syncVersion < localRec._syncVersion) { _meDoneAt = Date.now(); return true; }
          var savedPass = localRec.passwordHash || localStorage.getItem('cfaSessionPassHash_' + curKey) || '';
          var todayStr = getTodayDateStr();
          var keepToday = (localRec.lastActivityDate === todayStr && single.lastActivityDate !== todayStr);
          // A streak that already ran out on this device must not come back
          var localAlive = String(localRec.lastActivityDate || '') >= getYesterdayDateStr();
          var keepStreak = Math.max(Number(single.dailyActivityStreak) || 0, localAlive ? (Number(localRec.dailyActivityStreak) || 0) : 0);
          var rec = db[curKey] ? window.cfaSync.merge(curKey, localRec, single) : single;
          if (savedPass) rec.passwordHash = savedPass;
          if (keepStreak > 0) rec.dailyActivityStreak = keepStreak;
          rec.lastActivityDate = keepToday ? todayStr : (single.lastActivityDate || rec.lastActivityDate);
          db[curKey] = rec;
          localStorage.setItem(USERS_KEY, JSON.stringify(db));
          window.cfaSync.setBase(curKey, single);
          localStorage.setItem(ME_FULL_AT_KEY + curKey, String(Date.now()));
          window.cfaApplyAccount(curKey);
          if (window.cfaSync.dirty(curKey, rec)) safeSetLocalDB(db);
        } else if (db[curKey] && isValidUserRecord(curKey, db[curKey])) {
          db[curKey].lastUpdated = Date.now();
          await window.ClubDB.upsertUsers(db);
        }
        _meDoneAt = Date.now();
        return true;
      } catch (e) {
        cloudStatus = 'blocked';
        window._lastSupaErr = (e && e.message) ? e.message : 'SyncErr';
        return false;
      } finally { _mePromise = null; }
    })();
    return _mePromise;
  }

  async function syncFromCloud(forceFull) {
    if (!window.ClubDB || !window.ClubDB.ready) {
      cloudStatus = 'local';
      return false;
    }
    var page = (window.location.pathname || '').toLowerCase();
    var onFriends = page.indexOf('friends') !== -1;
    var needsAllUsers = Boolean(forceFull) || onFriends || page.indexOf('leaderboard') !== -1;
    var curKey = (localStorage.getItem(SESSION_KEY) || '').trim().toLowerCase();

    // Guests have no account to sync, so an ordinary page view costs them nothing
    if (!curKey && !forceFull) { cloudStatus = 'online'; return true; }

    var done = await Promise.all([
      curKey ? syncMyRecord(curKey, onFriends || page.indexOf('account') !== -1) : true,
      needsAllUsers ? refreshPlayers(forceFull ? 0 : PLAYERS_MAX_AGE_MS) : true
    ]);
    return done[0] && done[1];
  }

  // Requests I declined and groups I left, so they do not come back
  function hiddenSocial(me, curKey) {
    var ls = {};
    try { ls = JSON.parse(localStorage.getItem('cfaHiddenSocial_' + curKey) || '{}') || {}; } catch (e) {}
    var rec = me.hiddenSocial || {};
    var join = function(k) { return (rec[k] || []).concat(ls[k] || []).filter(function(v, i, a) { return a.indexOf(v) === i; }); };
    return { req: join('req'), grp: join('grp') };
  }
  window.cfaHideSocial = function(me, curKey, kind, id, undo) {
    var h = hiddenSocial(me, curKey);
    h[kind] = h[kind].filter(function(x) { return x !== id; });
    if (!undo) h[kind].push(id);
    h[kind] = h[kind].slice(-100);
    me.hiddenSocial = h;
    try { localStorage.setItem('cfaHiddenSocial_' + curKey, JSON.stringify(h)); } catch (e) {}
  };

  // Every player can only save their own account. So a request, an accepted request or a group message
  // is picked up here from the account of the person who made it.
  function mergeSocialIntoMe(db, curKey, social) {
    var me = db[curKey];
    if (!me) return false;
    var before = JSON.stringify([me.friends, me.friendRequests, me.sentRequests, me.chatGroups, me.hiddenSocial]);
    var low = function(x) { return String(x || '').toLowerCase(); };
    var mine = [curKey, low(me.displayName)];
    var hasMe = function(list) { return (Array.isArray(list) ? list : []).some(function(x) { return mine.indexOf(low(x)) !== -1; }); };
    me.friends = me.friends || []; me.friendRequests = me.friendRequests || [];
    me.sentRequests = me.sentRequests || []; me.chatGroups = me.chatGroups || [];

    // Someone who took a request back is no longer in the answer, so look at those people too
    var people = Object.keys(social);
    hiddenSocial(me, curKey).req.concat(Object.keys(db).filter(function(k) {
      return db[k] && me.friendRequests.some(function(x) { return low(x) === k || low(x) === low(db[k].displayName); });
    })).forEach(function(k) { if (people.indexOf(k) === -1) people.push(k); });

    people.forEach(function(k) {
      if (k === curKey || !db[k] || db[k].bannedReason) return;
      var s = social[k] || {}, name = s.displayName || db[k].displayName || k, them = [k, low(name)];
      var isThem = function(x) { return them.indexOf(low(x)) !== -1; };
      var notThem = function(x) { return !isThem(x); };
      var asked = hasMe(s.sentRequests), hid = hiddenSocial(me, curKey);

      if (hasMe(s.friends) && me.sentRequests.some(isThem)) {
        me.sentRequests = me.sentRequests.filter(notThem);
        if (!me.friends.some(isThem)) me.friends.push(name);
      }
      if (asked && me.sentRequests.some(isThem)) {
        me.sentRequests = me.sentRequests.filter(notThem);
        if (!me.friends.some(isThem)) me.friends.push(name);
      }
      if (me.friends.some(isThem)) me.friendRequests = me.friendRequests.filter(notThem);
      else if (asked && hid.req.indexOf(k) === -1) { if (!me.friendRequests.some(isThem)) me.friendRequests.push(name); }
      else if (!asked) {
        me.friendRequests = me.friendRequests.filter(notThem);
        if (hid.req.indexOf(k) !== -1) window.cfaHideSocial(me, curKey, 'req', k, true);
      }

      (Array.isArray(s.chatGroups) ? s.chatGroups : []).forEach(function(g) {
        if (!g || !/^[\w-]{1,60}$/.test(String(g.id)) || !hasMe(g.members) || hid.grp.indexOf(g.id) !== -1) return;
        var own = me.chatGroups.filter(function(x) { return x && x.id === g.id; })[0];
        if (!own) { own = { id: g.id, name: g.name, members: (g.members || []).slice(), messages: [] }; me.chatGroups.push(own); }
        if (!Array.isArray(own.messages)) own.messages = [];
        (Array.isArray(g.messages) ? g.messages : []).forEach(function(m) {
          if (!m || !/^[\w-]{1,60}$/.test(String(m.id))) return;
          var have = own.messages.filter(function(x) { return x.id === m.id; })[0];
          if (!have) {
            // Only take what this person wrote themself
            if (low(m.fromKey) === k || (!m.fromKey && isThem(m.from))) own.messages.push(JSON.parse(JSON.stringify(m)));
            return;
          }
          Object.keys(m.reactions || {}).forEach(function(em) {
            (Array.isArray(m.reactions[em]) ? m.reactions[em] : []).filter(isThem).forEach(function(who) {
              have.reactions = have.reactions || {};
              have.reactions[em] = have.reactions[em] || [];
              if (have.reactions[em].indexOf(who) === -1) have.reactions[em].push(who);
            });
          });
        });
        own.messages.sort(function(a, b) { return (a.ts || 0) - (b.ts || 0); });
        own.messages = own.messages.slice(-60);
      });
    });
    return JSON.stringify([me.friends, me.friendRequests, me.sentRequests, me.chatGroups, me.hiddenSocial]) !== before;
  }

  // Friends page: friend lists, requests, groups and my own chat threads
  var _socialPromise = null;
  function refreshSocial() {
    var curKey = (localStorage.getItem(SESSION_KEY) || '').trim().toLowerCase();
    if (!curKey || !window.ClubDB || !window.ClubDB.ready) return Promise.resolve(false);
    if (_socialPromise) return _socialPromise;
    _socialPromise = (async function() {
      try {
        var social = await window.ClubDB.getSocial(curKey);
        var db = readRawDb();
        Object.keys(social).forEach(function(k) {
          if (k === curKey) return;
          var s = social[k], thread = s.threadWithMe;
          delete s.threadWithMe;
          var ts = s.lastUpdated || 0;
          delete s.lastUpdated;
          if (!db[k]) db[k] = {};
          if (ts >= (db[k].lastUpdated || 0)) Object.assign(db[k], s);
          if (thread) {
            db[k].dms = db[k].dms || {};
            db[k].dms[curKey] = thread;
          }
        });
        var meChanged = mergeSocialIntoMe(db, curKey, social);
        if (meChanged) safeSetLocalDB(db);
        else localStorage.setItem(USERS_KEY, JSON.stringify(db));
        return true;
      } catch (e) { return false; }
      finally { _socialPromise = null; }
    })();
    return _socialPromise;
  }

    async function pushAllToCloud(dbOverride, eloDelta) {
    var localUsers = dbOverride || getUsers() || {};
    var cleanUsers = {};
    Object.keys(localUsers).forEach(function(k) {
      if (k !== 'onlineGames' && k !== 'onlineLobby' && isValidUserRecord(k, localUsers[k])) {
        cleanUsers[k] = localUsers[k];
      }
    });
    if (window.ClubDB && window.ClubDB.ready) {
      try {
        var ok = await window.ClubDB.upsertUsers(cleanUsers, eloDelta || 0);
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


    function safeSetLocalDB(db, eloDelta) {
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
            return { botName: g.botName, gameType: g.gameType, isImported: g.isImported, result: g.result, moves: g.moves, pgn: g.pgn, playerColor: g.playerColor, playerElo: g.playerElo, opponentElo: g.opponentElo, date: g.date, noTime: g.noTime };
          });
        }
      });
      try { localStorage.setItem(USERS_KEY, JSON.stringify(db)); } catch (e2) {}
    }
    return pushAllToCloud(db, eloDelta || 0);
  }

  function saveUsers(db, eloDelta) {
    return safeSetLocalDB(db, eloDelta || 0);
  }


  (function autoScrubAllStorageOnLoad() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var lsKey = localStorage.key(i);
        if (!lsKey) continue;
        // Only the player list holds accounts. Checking other saved items here used to erase them on every
        // page load (guest pass, solved daily puzzles, achievements).
        if (lsKey === USERS_KEY) {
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
  function encodePwDisplay(pw) {
    try { return btoa(unescape(encodeURIComponent(pw))); } catch (e) { return pw; }
  }

  function decodePwDisplay(enc) {
    try { return decodeURIComponent(escape(atob(enc))); } catch (e) { return enc || '••••••'; }
  }

  function ensureUserDefaults(user, fallbackName) {
    if (!user.displayName) user.displayName = fallbackName || 'Member';
    if (!user.username) user.username = String(fallbackName || user.displayName).trim().toLowerCase();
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

    function startSession(username, passHash) {
    localStorage.setItem(SESSION_KEY, username);
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
    if (passHash) {
      localStorage.setItem('cfaSessionPassHash_' + String(username).trim().toLowerCase(), passHash);
    }
  }


  // 16 random letters and numbers, without look-alikes (no 0, O, 1, I, L, U)
  function newRecoveryCode() {
    var set = '23456789ABCDEFGHJKMNPQRSTVWXYZ', out = '', box = new Uint8Array(1);
    while (out.length < 16) { crypto.getRandomValues(box); if (box[0] < 240) out += set.charAt(box[0] % 30); }
    return out.match(/.{4}/g).join('-');
  }

  // Makes a new code for the player who is logged in and shows it once. Returns 'yes', 'no' or 'off'.
  async function makeRecoveryCode() {
    var name = (localStorage.getItem(SESSION_KEY) || '').trim(), key = name.toLowerCase(), acct = getUsers()[key];
    if (!acct || !window.ClubDB || !window.ClubDB.setRecoveryCode) return 'off';
    var code = newRecoveryCode();
    var ok = await window.ClubDB.setRecoveryCode(key, acct.passwordHash || localStorage.getItem('cfaSessionPassHash_' + key) || '', code);
    if (ok === 'yes') showRecoveryCode(acct.displayName || name, code);
    return ok;
  }

  function showRecoveryCode(name, code) {
    var old = document.getElementById('cfaRecoveryBox'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'cfaRecoveryBox';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';
    ov.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Recovery code" style="width:100%;max-width:380px;box-sizing:border-box;background:#1e1e24;border:1px solid #7fffd4;border-radius:14px;padding:20px;color:#fff;font-family:system-ui,sans-serif;text-align:center;">' +
      '<h2 style="margin:0 0 6px;font-size:20px;color:#7fffd4;">🔑 Save your recovery code</h2>' +
      '<p style="margin:0 0 12px;font-size:13.5px;line-height:1.45;color:#ccc;">If you forget your password, this code is the only way back in. We can’t show it again, and it works once.</p>' +
      '<div data-code style="background:#16161b;border:1px dashed #7fffd4;border-radius:10px;padding:13px 6px;font:800 18px ui-monospace,Consolas,monospace;letter-spacing:.5px;white-space:nowrap;user-select:all;"></div>' +
      '<div style="display:flex;gap:8px;margin-top:12px;"><button type="button" data-copy style="flex:1;min-height:42px;border-radius:8px;border:1px solid #3c4043;background:#2b2b36;color:#fff;font:800 13.5px system-ui;cursor:pointer;">📋 Copy</button>' +
      '<button type="button" data-save style="flex:1;min-height:42px;border-radius:8px;border:1px solid #3c4043;background:#2b2b36;color:#fff;font:800 13.5px system-ui;cursor:pointer;">💾 Save file</button></div>' +
      '<button type="button" data-done style="width:100%;min-height:44px;margin-top:8px;border:0;border-radius:8px;background:#7fffd4;color:#16161b;font:900 14.5px system-ui;cursor:pointer;">I saved it</button>' +
      '<p style="margin:10px 0 0;font-size:12px;color:#9aa0ad;">Don’t share it. Anyone with this code can get into your account.</p></div>';
    ov.querySelector('[data-code]').textContent = code;
    ov.querySelector('[data-copy]').onclick = function() {
      var b = this;
      navigator.clipboard.writeText(code).then(function() { b.textContent = '✓ Copied'; }, function() {
        var s = window.getSelection(), g = document.createRange(); g.selectNodeContents(ov.querySelector('[data-code]')); s.removeAllRanges(); s.addRange(g); b.textContent = 'Press and hold to copy';
      });
    };
    ov.querySelector('[data-save]').onclick = function() {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['Chess For All recovery code\r\n\r\nUsername: ' + name + '\r\nCode: ' + code + '\r\n\r\nTo use it: chessf0rall.com > Log In > Forgot password?\r\nKeep this private.\r\n'], { type: 'text/plain' }));
      a.download = 'chess-for-all-recovery-code.txt'; a.click(); this.textContent = '✓ Saved';
    };
    ov.querySelector('[data-done]').onclick = function() { ov.remove(); };
    document.body.appendChild(ov);
    ov.querySelector('[data-copy]').focus();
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

    if (Array.isArray(u.blunderVault)) {
      var localVault = [];
      try { localVault = JSON.parse(localStorage.getItem('clubBlunderVault') || '[]'); } catch (e) {}
      if (!Array.isArray(localVault)) localVault = [];
      var mergedVault = u.blunderVault.slice();
      localVault.forEach(function(item) {
        if (item && item.fen && !mergedVault.some(function(x) { return x && x.fen === item.fen && x.playedSan === item.playedSan; })) {
          mergedVault.push(item);
        }
      });
      localStorage.setItem('clubBlunderVault', JSON.stringify(mergedVault.slice(0, 30)));
    }

    if (Array.isArray(u.removedBlunders)) {
      localStorage.setItem('clubRemovedBlunders', JSON.stringify(u.removedBlunders));
    }

       if (u.unlockedAchievements) {
      var curAch = {};
      try { curAch = JSON.parse(localStorage.getItem('clubUnlockedAchievements') || '{}'); } catch (e) {}
      localStorage.setItem('clubUnlockedAchievements', JSON.stringify(joinBadges(u.unlockedAchievements, curAch)));
    }

    if (u.lessonsDone && typeof u.lessonsDone === 'object') {
      var curLs = {};
      try { curLs = JSON.parse(localStorage.getItem('cfaLessonsDone_' + key) || '{}'); } catch (e) {}
      localStorage.setItem('cfaLessonsDone_' + key, JSON.stringify(Object.assign({}, u.lessonsDone, curLs)));
    }

    if (u.examsDone && typeof u.examsDone === 'object') {
      var curEx = {};
      try { curEx = JSON.parse(localStorage.getItem('cfaExamsDone_' + key) || '{}'); } catch (e) {}
      localStorage.setItem('cfaExamsDone_' + key, JSON.stringify(Object.assign({}, u.examsDone, curEx)));
    }

    if (u.lessonCoach) {
      localStorage.setItem('cfaLessonCoach', String(u.lessonCoach));
    }
    applyDevice(u, key);
  }

  // The account changed on another device: refresh what this page shows
  window.cfaApplyAccount = function(key) {
    if ((localStorage.getItem(SESSION_KEY) || '').trim().toLowerCase() !== key) return;
    loadUserStatsIntoWidget(key);
    window.dispatchEvent(new Event('cfa-account-updated'));
  };



    // deviceOnly: just note it down here, the next sync sends it
    function saveWidgetStatsToUser(deviceOnly) {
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

    var curStudio = {
      board: localStorage.getItem('chessSiteBoardTheme') || (me.studioPrefs && me.studioPrefs.board) || 'green',
      piece: localStorage.getItem('chessSitePieceStyle') || (me.studioPrefs && me.studioPrefs.piece) || 'classic',
      anim: localStorage.getItem('clubMoveAnim') || (me.studioPrefs && me.studioPrefs.anim) || 'slide',
      sndMove: localStorage.getItem('clubSoundMove') || (me.studioPrefs && me.studioPrefs.sndMove) || 'wood',
      sndCap: localStorage.getItem('clubSoundCapture') || (me.studioPrefs && me.studioPrefs.sndCap) || 'wood',
      sndMate: localStorage.getItem('clubSoundMate') || (me.studioPrefs && me.studioPrefs.sndMate) || 'wood'
    };
    var prevStudioStr = JSON.stringify(me.studioPrefs || {});
    var nextStudioStr = JSON.stringify(curStudio);

    var localAch = {};

    try { localAch = JSON.parse(localStorage.getItem('clubUnlockedAchievements') || '{}'); } catch (e) {}
    var mergedAch = joinBadges(me.unlockedAchievements, localAch);

    var localVault = [];
    try { localVault = JSON.parse(localStorage.getItem('clubBlunderVault') || '[]'); } catch (e) {}
    if (!Array.isArray(localVault)) localVault = [];
    var prevVaultLen = Array.isArray(me.blunderVault) ? me.blunderVault.length : 0;

    localStorage.setItem('clubRushBest_3min', String(nextRush3));
    localStorage.setItem('clubRushBest_5min', String(nextRush5));
    localStorage.setItem('clubRushBest_survival', String(nextRushSurv));
    localStorage.setItem('clubBestStreakPersistent', String(nextBestStreak));
    localStorage.setItem('clubPeakPuzElo', String(nextPeakPuz));
    localStorage.setItem('clubPeakOnlineElo', String(nextPeakOn));
    localStorage.setItem('clubPeakBotElo', String(nextPeakBot));
    if (nextAvatar) localStorage.setItem('clubUserAvatar', nextAvatar);
    localStorage.setItem('clubUnlockedAchievements', JSON.stringify(mergedAch));

    var deviceChanged = captureDevice(me, key);
    var changed = (deviceChanged ||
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
      prevStudioStr !== nextStudioStr ||
      localVault.length !== prevVaultLen ||
      Object.keys(mergedAch).length !== Object.keys(me.unlockedAchievements || {}).length
    );

       if (changed) {
      var eloDelta = nextOnlineElo - (Number(me.onlineElo) || 1000);
      me.studioPrefs = curStudio;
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
      if (localVault.length > 0) me.blunderVault = localVault.slice(0, 30);
      if (deviceOnly === true) {
        me.lastUpdated = Date.now();
        try { localStorage.setItem(USERS_KEY, JSON.stringify(db)); } catch (e) {}
      } else safeSetLocalDB(db, eloDelta);
    }

  }

  function clearLocalPlayerSession() {
    var keysToClear = [
      SESSION_KEY,
      LAST_ACTIVE_KEY,
      'clubPuzEloPersistent',
      'clubPuzSolvedPersistent',
      'clubPuzAttemptsPersistent',
      'clubPuzStreakPersistent',
      'clubOnlineEloPersistent',
      'clubOnlineGamesPersistent',
      'clubBotEloPersistent',
      'clubUserAvatar',
      'clubRushBest_3min',
      'clubRushBest_5min',
      'clubRushBest_survival',
      'clubBestStreakPersistent',
      'clubPeakPuzElo',
      'clubPeakOnlineElo',
      'clubPeakBotElo',
      'clubUnlockedAchievements',
      'clubBlunderVault',
      'clubRemovedBlunders'
    ];
    keysToClear.forEach(function(k) { localStorage.removeItem(k); });
  }

  async function deleteAccount(username) {
    var target = (username || localStorage.getItem(SESSION_KEY) || '').trim().toLowerCase();
    if (!target) return false;

    if (window.ClubDB && window.ClubDB.ready && typeof window.ClubDB.deleteUser === 'function') {
      var ok = await window.ClubDB.deleteUser(target);
      if (!ok) throw new Error('Cloud deletion failed. Check your connection and try again.');
    }

    var db = getUsers();
    delete db[target];
    localStorage.setItem(USERS_KEY, JSON.stringify(db));
    clearLocalPlayerSession();
    return true;
  }

  function enforceLegalAcceptance(username) {
    if (!username || isOnLegalPage()) return;
    if (document.getElementById('chessLegalGateOverlay')) return;

    var db = getUsers();
    var key = username.toLowerCase();
    var acct = db[key];
    if (!acct || acct.agreedTermsAt) return;

    var ov = document.createElement('div');
    ov.id = 'chessLegalGateOverlay';
    ov.style.cssText = 'position:fixed; inset:0; background:rgba(12,12,16,0.92); z-index:99998; display:flex; align-items:center; justify-content:center; padding:20px; font-family:system-ui,-apple-system,sans-serif; color:#fff;';

    var card = document.createElement('div');
    card.style.cssText = 'max-width:480px; width:100%; background:#1e1e24; border:1px solid #7fffd4; border-radius:16px; padding:28px; box-shadow:0 20px 50px rgba(0,0,0,0.85); box-sizing:border-box;';
    card.innerHTML =
      '<div style="font-size:34px; text-align:center; margin-bottom:6px;">⚖️</div>' +
      '<h2 style="margin:0 0 10px 0; text-align:center; color:#7fffd4; font-size:21px; font-weight:900;">Terms of Use &amp; Privacy Policy</h2>' +
      '<p style="margin:0 0 14px 0; font-size:13.5px; color:#dcdcdc; line-height:1.55;">' +
        'Before continuing on <strong>Chess For All</strong>, please review and accept our community Fair Play rules and Privacy Policy.' +
      '</p>';

    var chkLabel = document.createElement('label');
    chkLabel.style.cssText = 'display:flex; align-items:flex-start; gap:10px; background:#16161b; border:1px solid #3c4043; border-radius:10px; padding:12px; font-size:12.5px; color:#e0e0e0; line-height:1.45; cursor:pointer; margin-bottom:14px;';
    var chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.style.cssText = 'margin-top:2px; width:17px; height:17px; accent-color:#7fffd4; flex-shrink:0;';
    var txt = document.createElement('span');
    txt.innerHTML = 'I agree to the <a href="Legal.html" target="_blank" style="color:#7fffd4; font-weight:800;">Terms of Use &amp; Privacy Policy</a>, Fair Play rules (no external engines), and understand I can delete my account anytime in Account Settings.';

    chkLabel.appendChild(chk);
    chkLabel.appendChild(txt);

    var errEl = document.createElement('div');
    errEl.style.cssText = 'font-size:12px; color:#ff7f7f; font-weight:700; min-height:18px; margin-bottom:10px;';

    var btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:flex; gap:10px;';

    var acceptBtn = document.createElement('button');
    acceptBtn.type = 'button';
    acceptBtn.textContent = 'Accept & Continue';
    acceptBtn.style.cssText = 'flex:1; padding:12px; background:#7fffd4; color:#16161b; border:none; border-radius:8px; font-weight:900; font-size:14px; cursor:pointer;';
    acceptBtn.onclick = async function() {
      if (!chk.checked) {
        errEl.textContent = 'Please check the box to accept the Terms & Privacy Policy.';
        return;
      }
      acceptBtn.disabled = true;
      acceptBtn.textContent = 'Saving...';
      var latestDb = getUsers();
      if (latestDb[key]) {
        latestDb[key].agreedTermsAt = Date.now();
        await safeSetLocalDB(latestDb);
      }
      ov.remove();
    };

    var outBtn = document.createElement('button');
    outBtn.type = 'button';
    outBtn.textContent = 'Log Out';
    outBtn.style.cssText = 'padding:12px 14px; background:#2b2b36; color:#ff7f7f; border:1px solid #3c4043; border-radius:8px; font-weight:700; font-size:13px; cursor:pointer;';
          outBtn.onclick = function() {
      saveWidgetStatsToUser();
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
      renderUserBadge('');
    };



    btnRow.appendChild(acceptBtn);
    btnRow.appendChild(outBtn);
    card.appendChild(chkLabel);
    card.appendChild(errEl);
    card.appendChild(btnRow);
    ov.appendChild(card);
    document.body.appendChild(ov);
  }

   setInterval(function() { saveWidgetStatsToUser(); }, 5000);
  // Leaving the page or the app: keep the last few seconds. Coming back: look for changes from other devices.
  window.addEventListener('pagehide', function() { saveWidgetStatsToUser(true); });
  var _hiddenAt = 0;
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) { _hiddenAt = Date.now(); saveWidgetStatsToUser(); return; }
    var away = _hiddenAt ? Date.now() - _hiddenAt : 0;
    // An app left open for a long time still runs the old version. These pages can safely start again.
    if (away > 1800000 && /(^|\/)(index\.html|leaderboard\.html|insights\.html|openings\.html)?$/i.test(location.pathname)) { location.reload(); return; }
    if (away > 20000) syncFromCloud();
  });
  syncFromCloud();
  setInterval(function() {
    var lastAct = parseInt(localStorage.getItem(LAST_ACTIVE_KEY) || '0', 10);
    if (!document.hidden && (!lastAct || (Date.now() - lastAct) < 900000)) {
      syncFromCloud();
    }
  }, 300000);


  // Badges only ever get added, and the win counters keep the higher number
  function joinBadges(a, b) {
    var o = Object.assign({}, a || {});
    Object.keys(b || {}).forEach(function(k) { o[k] = typeof b[k] === 'number' ? Math.max(b[k], Number(o[k]) || 0) : b[k]; });
    return o;
  }
  // Running totals for the badges, because old games drop off the list
  function countGame(game, earlier) {
    var a = readKey('clubUnlockedAchievements') || {}, win = game.result === 'win', on = game.gameType === 'online';
    var won = function(g) { return g && g.result === 'win'; }, isOn = function(g) { return g.gameType === 'online'; };
    a.n_games = Math.max(Number(a.n_games) || 0, earlier.length) + 1;
    a.n_wins = Math.max(Number(a.n_wins) || 0, earlier.filter(won).length) + (win ? 1 : 0);
    a.n_online_wins = Math.max(Number(a.n_online_wins) || 0, earlier.filter(won).filter(isOn).length) + (win && on ? 1 : 0);
    var bot = /^Club Bot.*\((\d+)\)$/.exec(game.botName);
    if (win && bot) a['beat_' + bot[1]] = true;
    if (win && game.playerColor === 'B') a.black_win = true;
    if (win && on && game.opponentElo >= game.playerElo + 200 && game.playerElo) a.giant = true;
    localStorage.setItem('clubUnlockedAchievements', JSON.stringify(a));
    return a;
  }

  // The Opening Explorer counts every normal game played here. Only the first moves and the result are saved, never a name.
  function sharedRow(g) {
    if (!g || g.isImported || !Array.isArray(g.moves) || g.moves.length < 8) return null;
    var black = String(g.playerColor || 'W').toUpperCase().charAt(0) === 'B', res = String(g.result || '').toLowerCase();
    var r = res === 'win' ? (black ? '0-1' : '1-0') : (res === 'loss' ? (black ? '1-0' : '0-1') : (res === 'draw' ? '1/2-1/2' : ''));
    if (!r || g.moves.some(function(m) { return typeof m !== 'string' || !/^[a-hKQRBNO]/.test(m); })) return null;
    // Both players save the same online game under the same name, so it only counts once
    var text = g.moves.join(' ').replace(/[+#?!]/g, '') + r + new Date(Number(g.date) || Date.now()).toISOString().slice(0, 10), a = 5381, b = 52711;
    for (var i = 0; i < text.length; i++) { a = (a * 33) ^ text.charCodeAt(i); b = (b * 31) ^ text.charCodeAt(i); }
    return { code: 'GAME-' + (a >>> 0).toString(36) + (b >>> 0).toString(36), data: { m: g.moves.slice(0, 24).join(' ').replace(/[+#?!]/g, ''), r: r, t: g.gameType === 'online' ? 'online' : 'bot' }, updated_at: new Date().toISOString() };
  }
  function shareGames(list) {
    var byCode = {}, rows;
    list.forEach(function(g) { var row = sharedRow(g); if (row) byCode[row.code] = row; });
    rows = Object.keys(byCode).map(function(k) { return byCode[k]; }).slice(-200);
    if (!rows.length || !window.ClubDB || !window.ClubDB.ready) return Promise.resolve(!rows.length);
    return window.ClubDB.ensureSession().then(function() {
      return fetch(window.ClubDB.url + '/rest/v1/live_rooms?on_conflict=code', { method: 'POST', headers: window.ClubDB.getHeaders('resolution=ignore-duplicates,return=minimal'), body: JSON.stringify(rows), keepalive: rows.length < 5 });
    }).then(function(res) { return res.ok; }).catch(function() { return false; });
  }
  // Games from before this existed are added once
  setTimeout(function() {
    var who = (localStorage.getItem(SESSION_KEY) || '').toLowerCase(), flag = 'cfaGamesShared_' + who, acct = who && getUsers()[who];
    if (!acct || localStorage.getItem(flag) || !Array.isArray(acct.botGames)) return;
    shareGames(acct.botGames).then(function(ok) { if (ok) localStorage.setItem(flag, '1'); });
  }, 15000);

  window.recordBotGame = function(gameData) {    var current = localStorage.getItem(SESSION_KEY) || '';
    var game = {
      botName: gameData.botName || 'Club Bot',
      gameType: gameData.gameType === 'online' ? 'online' : 'bot',
      result: gameData.result || 'draw',
      moves: gameData.moves || [],
      pgn: gameData.pgn || '',
      playerColor: gameData.playerColor || 'W',
      playerElo: Number(gameData.playerElo) || parseInt(localStorage.getItem('clubBotEloPersistent') || '0', 10) || 0,
      opponentElo: Math.max(0, Number(gameData.opponentElo) || 0),
      date: Date.now()
    };
    if (!gameData.customStart) shareGames([game]);
    if (!current) {
      countGame(game, readKey('cfaGuestGames') || []);
      // Guests keep their last games here, so a new account starts with them
      if (game.gameType === 'bot') localStorage.setItem('cfaGuestGames', JSON.stringify((readKey('cfaGuestGames') || []).concat(game).slice(-20)));
      return;
    }
    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) return;
    ensureUserDefaults(db[key], current);
    db[key].unlockedAchievements = joinBadges(db[key].unlockedAchievements, countGame(game, db[key].botGames));
    db[key].botGames.push(game);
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
    refreshPlayers: refreshPlayers,
    refreshSocial: refreshSocial,
    deleteAccount: deleteAccount,
    clearLocalPlayerSession: clearLocalPlayerSession,
    get cloudStatus() { return cloudStatus; },

    getCurrentUsername: function() { return localStorage.getItem(SESSION_KEY) || ''; },
    getCurrentAccount: function() {
      var u = localStorage.getItem(SESSION_KEY) || '';
      if (!u) return null;
      var db = getUsers();
      return db[u.toLowerCase()] ? ensureUserDefaults(db[u.toLowerCase()], u) : null;
    },
    getUser: function() {
      return this.getCurrentAccount();
    },
    encodePwDisplay: encodePwDisplay,
    decodePwDisplay: decodePwDisplay,
    hashPassword: hashPassword,
    makeRecoveryCode: makeRecoveryCode,
    saveWidgetStatsToUser: saveWidgetStatsToUser
  };

  // One guest name per tab, so a guest is still the same person after a refresh or on the next page
  window.cfaGuestName = function() {
    var g = '';
    try { g = sessionStorage.getItem('cfaGuestName') || ''; } catch (e) {}
    if (!g) {
      g = window._cfaGuestName || ('Guest_' + Math.floor(1000 + Math.random() * 9000));
      window._cfaGuestName = g;
      try { sessionStorage.setItem('cfaGuestName', g); } catch (e) {}
    }
    return g;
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
  window.renderUserBadge = renderUserBadge;
    function renderUserBadge(username) {
        var old = document.getElementById('chessUserBadge');
    if (old) old.remove();
    if (!username) {
      var guestBadge = document.createElement('div');
      guestBadge.id = 'chessUserBadge';
      guestBadge.style.cssText = 'position:fixed; top:12px; right:14px; background:#1e1e24; border:1px solid #3c4043; border-radius:999px; padding:6px 12px; display:flex; align-items:center; gap:8px; font-family:system-ui,-apple-system,sans-serif; font-size:12.5px; color:#fff; z-index:9998; box-shadow:0 4px 12px rgba(0,0,0,0.45);';
      guestBadge.innerHTML = '<span style="color:#aaa; font-weight:700;">👤 Guest</span>';
      var loginPill = document.createElement('button');
      loginPill.type = 'button';
      loginPill.textContent = 'Log In / Sign Up';
      loginPill.style.cssText = 'background:#7fffd4; color:#16161b; border:none; border-radius:999px; padding:4px 11px; font-size:12px; font-weight:800; cursor:pointer;';
      loginPill.onclick = function() { showAuthModal(); };
      guestBadge.appendChild(loginPill);
      document.body.appendChild(guestBadge);
      return;
    }

    var st = getDisplayStreakState();
    // Always starts small, so the open box never covers the page
    var collapsed = !window._cfaBadgeOpen;


    var badge = document.createElement('div');
    badge.id = 'chessUserBadge';
    badge.style.cssText = 'position:fixed; top:12px; right:14px; background:#1e1e24; border:1px solid #3c4043; border-radius:' + (collapsed ? '999px' : '16px') + '; padding:' + (collapsed ? '5px 10px' : '8px 14px') + '; display:flex; flex-direction:column; align-items:stretch; gap:6px; font-family:system-ui,-apple-system,sans-serif; font-size:13px; color:#fff; z-index:9998; box-shadow:0 4px 12px rgba(0,0,0,0.45); transition:all 0.15s ease;';

    var db = getUsers() || {};
    var uRec = db[String(username || '').toLowerCase()] || {};
    var av = String(uRec.avatar || '').trim();
    var isImg = av && (av.indexOf('data:image') === 0 || av.indexOf('http') === 0 || av.indexOf('/') === 0 || av.indexOf('.') !== -1);
    var avatarHtml = isImg
      ? '<img src="' + av.replace(/"/g, '&quot;') + '" alt="" style="width:22px; height:22px; border-radius:50%; object-fit:cover; border:1px solid #7fffd4; vertical-align:middle;">'
      : '<span style="font-size:16px; line-height:1; color:#7fffd4;">' + (av || '♚') + '</span>';

    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.textContent = collapsed ? '▾' : '▴';
    toggleBtn.title = collapsed ? 'Expand account pill' : 'Minimize account pill';
    toggleBtn.style.cssText = 'background:#2b2b36; border:1px solid #3c4043; color:#7fffd4; border-radius:999px; width:22px; height:22px; padding:0; font-size:11px; font-weight:900; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;';
    toggleBtn.onclick = function(e) {
      e.stopPropagation();
      window._cfaBadgeOpen = collapsed;
      renderUserBadge(username);
    };

    if (collapsed) {
      var miniRow = document.createElement('div');
      miniRow.style.cssText = 'display:flex; align-items:center; gap:7px;';
      var miniLink = document.createElement('a');
      miniLink.href = 'Account.html';
      miniLink.title = username + ' — Open Account';
      miniLink.style.cssText = 'text-decoration:none; color:#ffd54f; font-weight:800; font-size:12px; display:inline-flex; align-items:center; gap:5px;';
      miniLink.innerHTML = avatarHtml + '<span>🔥' + st.days + '</span>';
      miniRow.appendChild(miniLink);
      miniRow.appendChild(toggleBtn);
      badge.appendChild(miniRow);
      document.body.appendChild(badge);
      return;
    }

    var topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex; align-items:center; justify-content:space-between; gap:8px;';

    var link = document.createElement('a');
    link.href = 'Account.html';
    link.style.cssText = 'text-decoration:none; color:#fff; font-weight:700; display:inline-flex; align-items:center; gap:7px;';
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
    topRow.appendChild(toggleBtn);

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

    var numSpan = document.createElement('span');
    numSpan.id = 'chessStreakNum';

    streakRow.appendChild(fireSpan);
    streakRow.appendChild(numSpan);

    badge.appendChild(topRow);
    badge.appendChild(streakRow);
    var syncRow = document.createElement('div');
    syncRow.style.cssText = 'font-size:10px; color:#aaa; text-align:center; background:#16161b; border-radius:6px; padding:2px 6px;';
    var uCnt = Object.keys(db).filter(function(k) { return isValidUserRecord(k, db[k]); }).length;
    syncRow.textContent = (window._lastSupaErr ? ('⚠️ ' + window._lastSupaErr) : ('☁️ ' + uCnt + ' club users'));
    badge.appendChild(syncRow);

    document.body.appendChild(badge);
    updateStreakBadgeUI(st.days);
  }

  window.isCleanClubText = function(str) {
    var s = String(str || '').trim().toLowerCase();
    if (!s) return false;
    if (/@/.test(s) || /\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/.test(s)) return false;
    var blocked = ['fuck', 'shit', 'bitch', 'nigger', 'nigga', 'faggot', 'retard', 'cunt', 'whore', 'slut', 'kys'];
    for (var i = 0; i < blocked.length; i++) {
      if (s.indexOf(blocked[i]) !== -1) return false;
    }
    return true;
  };

   window.showAuthModal = showAuthModal;
  function showAuthModal() {
    if (isOnLegalPage()) return;
    if (document.getElementById('chessAuthOverlay')) return;

    var mode = 'login';
    var overlay = document.createElement('div');
    overlay.id = 'chessAuthOverlay';
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100vw; height:100vh; background:radial-gradient(circle at top, #1f222b 0%, #121216 100%); display:flex; align-items:center; justify-content:center; z-index:99999; font-family:system-ui,-apple-system,sans-serif; color:#fff; padding:24px; box-sizing:border-box; overflow-y:auto;';
    var card = document.createElement('div');
    card.style.cssText = 'width:100%; max-width:520px; min-height:auto; background:#1e1e24; border:1px solid #3c4043; border-radius:16px; padding:24px 18px; box-shadow:0 24px 60px rgba(0,0,0,0.85); box-sizing:border-box; display:flex; flex-direction:column; justify-content:center;';
        var closeModalBtn = document.createElement('button');
    closeModalBtn.type = 'button';
    closeModalBtn.textContent = /(account|friends|puzzle-maker|bot-maker)\.html/i.test(window.location.pathname) ? '🏠 Back to Home' : 'Play as Guest ✕';
    closeModalBtn.style.cssText = 'align-self:flex-end; background:#2b2b36; color:#aaa; border:1px solid #3c4043; border-radius:999px; padding:5px 12px; font-size:12px; font-weight:700; cursor:pointer; margin-bottom:6px;';
       closeModalBtn.onclick = function() {
      var p = (window.location.pathname || '').toLowerCase();
      var lockedPage = (
        p.indexOf('account.html') !== -1 ||
        p.indexOf('friends.html') !== -1 ||
        p.indexOf('puzzle-maker.html') !== -1 ||
        p.indexOf('bot-maker.html') !== -1
      );
      if (lockedPage && !(localStorage.getItem(SESSION_KEY) || '').trim()) {
        window.location.href = 'index.html';
        return;
      }
      overlay.remove();
    };

    card.appendChild(closeModalBtn);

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
    uLabel.textContent = 'Username (Use a fun nickname, not your full real name)';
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
    passInp.style.cssText = 'width:100%; padding:12px 14px; margin-bottom:14px; border-radius:8px; border:1px solid #3c4043; background:#16161b; color:#fff; font-size:15px; box-sizing:border-box; outline:none;';

    var cLabel = document.createElement('label');
    cLabel.textContent = 'Recovery code';
    cLabel.style.cssText = pLabel.style.cssText;
    var codeInp = document.createElement('input');
    codeInp.type = 'text';
    codeInp.autocomplete = 'off';
    codeInp.spellcheck = false;
    codeInp.placeholder = 'XXXX-XXXX-XXXX-XXXX';
    codeInp.style.cssText = passInp.style.cssText + 'text-transform:uppercase;';
    var forgotBtn = document.createElement('button');
    forgotBtn.type = 'button';
    forgotBtn.style.cssText = 'display:block; margin:-6px 0 8px auto; padding:6px 0; background:none; border:0; color:#7fffd4; font:700 13px system-ui; cursor:pointer;';
    forgotBtn.onclick = function() { setMode(mode === 'forgot' ? 'login' : 'forgot'); };
    var forgotTip = document.createElement('p');
    forgotTip.textContent = 'No code? If you’re still logged in on another phone or computer, open Account there and make one.';
    forgotTip.style.cssText = 'margin:10px 0 0; font-size:12.5px; line-height:1.45; color:#9aa0ad; text-align:center;';

    var termsRow = document.createElement('label');
    termsRow.style.cssText = 'display:none; align-items:flex-start; gap:9px; font-size:12px; color:#ccc; margin-bottom:14px; line-height:1.4; cursor:pointer;';
    var termsChk = document.createElement('input');
    termsChk.type = 'checkbox';
    termsChk.style.cssText = 'margin-top:2px; width:16px; height:16px; accent-color:#7fffd4; flex-shrink:0;';
    var termsTxt = document.createElement('span');
    termsTxt.innerHTML = 'I agree to the <a href="Legal.html" target="_blank" style="color:#7fffd4; font-weight:700;">Terms of Use &amp; Privacy Policy</a>, Fair Play rules, and used a nickname instead of my full name.';

    termsRow.appendChild(termsChk);
    termsRow.appendChild(termsTxt);

    var msgEl = document.createElement('div');
    msgEl.style.cssText = 'font-size:13px; min-height:20px; margin-bottom:12px; font-weight:600;';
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
          enforceLegalAcceptance(acct.displayName);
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
    form.appendChild(cLabel);
    form.appendChild(codeInp);
    form.appendChild(pLabel);
    form.appendChild(passInp);
    form.appendChild(forgotBtn);
    form.appendChild(termsRow);
    form.appendChild(msgEl);
    form.appendChild(submitBtn);
    form.appendChild(forgotTip);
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
      var lost = mode === 'forgot';
      cLabel.style.display = codeInp.style.display = forgotTip.style.display = lost ? 'block' : 'none';
      codeInp.required = lost;
      uLabel.textContent = mode === 'signup' ? 'Username (Use a fun nickname, not your full real name)' : 'Username';
      pLabel.textContent = lost ? 'New password' : 'Password';
      passInp.autocomplete = mode === 'login' ? 'current-password' : 'new-password';
      forgotBtn.style.display = mode === 'signup' ? 'none' : 'block';
      forgotBtn.textContent = lost ? '← Back to Log In' : 'Forgot password?';
      loadFileBtn.style.display = lost ? 'none' : 'block';
      if (lost) {
        tabLogin.style.cssText = tabSignup.style.cssText = idleTabCss;
        heading.textContent = 'Reset Your Password';
        submitBtn.textContent = 'Set New Password';
        userInp.placeholder = 'Enter your username';
        termsRow.style.display = 'none';
      } else if (mode === 'signup') {
        tabSignup.style.cssText = activeTabCss;
        tabLogin.style.cssText = idleTabCss;
        heading.textContent = 'Create Your Chess Account';
        submitBtn.textContent = 'Create Account';
        userInp.placeholder = 'Choose a unique chess nickname';
        termsRow.style.display = 'flex';
      } else {
        tabLogin.style.cssText = activeTabCss;
        tabSignup.style.cssText = idleTabCss;
        heading.textContent = 'Welcome Back';
        submitBtn.textContent = 'Log In';
        userInp.placeholder = 'Enter your username';
        termsRow.style.display = 'none';
      }
    }

    var usedCode = false;
    tabLogin.onclick = function() { setMode('login'); };
    tabSignup.onclick = function() { setMode('signup'); };
    setMode('login');

    form.onsubmit = async function(ev) {
      ev.preventDefault();
      var rawU = userInp.value.trim();
      var pw = passInp.value;
      if (!rawU || pw.length < 4) {
        msgEl.style.color = '#ff7f7f';
        msgEl.textContent = 'Username required and password must be at least 4 characters.';
        return;
      }
      if (mode === 'signup') {
        if (!window.isCleanClubText(rawU)) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = 'Please choose an appropriate nickname without emails or phone numbers.';
          return;
        }
        if (!termsChk.checked) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = 'Please check the Terms of Use & Privacy Policy box to create an account.';
          return;
        }
      }

      submitBtn.disabled = true;
      msgEl.style.color = '#7fffd4';
      msgEl.textContent = 'Connecting...';

      if (mode === 'forgot') {
        var fresh = await hashPassword(pw);
        var back = window.ClubDB && window.ClubDB.resetWithCode ? await window.ClubDB.resetWithCode(rawU.toLowerCase(), codeInp.value, fresh) : 'off';
        if (back !== 'yes') {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = back === 'no' ? 'That username and code don’t match. Check both and try again.' : 'Couldn’t reach the server, so nothing changed. Please try again later.';
          submitBtn.disabled = false;
          return;
        }
        // An old copy on this device still has the old password
        var stale = getUsers();
        if (stale[rawU.toLowerCase()]) { stale[rawU.toLowerCase()].passwordHash = fresh; localStorage.setItem(USERS_KEY, JSON.stringify(stale)); }
        codeInp.value = '';
        setMode('login');
        usedCode = true;
      }

      // Sign-up needs the current list to see whether the name is taken. Logging in only needs one account.
      if (mode === 'signup') await syncFromCloud(true);
      var db = getUsers();

      var key = rawU.toLowerCase();
      var hashed = await hashPassword(pw);

      if (mode === 'signup') {
        if (db[key]) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = 'That username is already taken.';
          submitBtn.disabled = false;
          return;
        }
        // A guest who signs up keeps everything they did
        var fromGuest = (localStorage.getItem(SESSION_KEY) || '').trim() ? {} : guestProgress();
        guestKeys().forEach(function(k) { localStorage.removeItem(k); });
        localStorage.removeItem(GUEST_STASH);
        var newAcct = ensureUserDefaults(Object.assign(fromGuest, {
          username: key,
          displayName: rawU,
          passwordHash: hashed,
          agreedTermsAt: Date.now(),
          createdAt: Date.now()
        }), rawU);
               db[key] = newAcct;
        localStorage.setItem(USERS_KEY, JSON.stringify(db));
        startSession(rawU, hashed);
        loadUserStatsIntoWidget(rawU);
        await safeSetLocalDB(db, 0);
        if (typeof window.broadcastClubPulse === 'function') {
          window.broadcastClubPulse({
            type: 'new_user',
            key: key,
            user: { displayName: rawU, elo: newAcct.elo, onlineElo: 1000, botElo: newAcct.botElo || 1000, avatar: '♚', solved: newAcct.solved, attempts: newAcct.attempts }
          });
        }

        loadUserStatsIntoWidget(rawU);
        overlay.remove();
        renderUserBadge(rawU);
        makeRecoveryCode();
           } else {
        var acct = db[key];
        if (window.ClubDB && window.ClubDB.ready) {
          try {
            var verifiedCloud = await window.ClubDB.getSingleUser(key, hashed);
            if (!verifiedCloud) {
              msgEl.style.color = '#ff7f7f';
              msgEl.textContent = 'Account not found. Switch to Sign Up to create it.';
              submitBtn.disabled = false;
              return;
            }
            if (verifiedCloud.bannedReason) {
              overlay.remove();
              if (typeof window.showClubBanModal === 'function') window.showClubBanModal(verifiedCloud.bannedReason);
              return;
            }
            if (!verifiedCloud.dms && !verifiedCloud.friendRequests && !verifiedCloud.blunderVault && acct && acct.passwordHash && acct.passwordHash !== hashed) {
              msgEl.style.color = '#ff7f7f';
              msgEl.textContent = 'Incorrect password.';
              submitBtn.disabled = false;
              return;
            }
            // The server answers a wrong password with public details only, so check before letting anyone in.
            if (!verifiedCloud.dms && !verifiedCloud.friendRequests && !verifiedCloud.blunderVault &&
                (await window.ClubDB.checkPassword(key, hashed, verifiedCloud._syncVersion)) === 'no') {
              msgEl.style.color = '#ff7f7f';
              msgEl.textContent = 'Incorrect password.';
              submitBtn.disabled = false;
              return;
            }
            acct = Object.assign({}, acct ? window.cfaSync.merge(key, acct, verifiedCloud) : verifiedCloud, { passwordHash: hashed });
            window.cfaSync.setBase(key, verifiedCloud);
            db[key] = acct;
          } catch (e) {}
        }
        if (!acct) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = 'Account not found. Switch to Sign Up to create it.';
          submitBtn.disabled = false;
          return;
        }

        if (acct.bannedReason) {
          overlay.remove();
          if (typeof window.showClubBanModal === 'function') window.showClubBanModal(acct.bannedReason);
          return;
        }
        if (acct.passwordHash && acct.passwordHash !== hashed && acct.password !== pw) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = 'Incorrect password.';
          submitBtn.disabled = false;
          return;
        }
        ensureUserDefaults(acct, rawU);
        db[key] = acct;
        localStorage.setItem(USERS_KEY, JSON.stringify(db));
        startSession(acct.displayName || rawU, hashed);
        loadUserStatsIntoWidget(acct.displayName || rawU);
        overlay.remove();
        renderUserBadge(acct.displayName || rawU);
        enforceLegalAcceptance(acct.displayName || rawU);
        if (usedCode) makeRecoveryCode(); // the old code is used up
      }

    };
  }

    function bootAuth() {
    var activeUser = getValidSessionUser();
    var path = (window.location.pathname || '').toLowerCase();
       var requiresAccount = (
      path.indexOf('account.html') !== -1 ||
      path.indexOf('friends.html') !== -1 ||
      path.indexOf('puzzle-maker.html') !== -1 ||
      path.indexOf('bot-maker.html') !== -1
    );

    if (activeUser) {
      saveWidgetStatsToUser(true);
      loadUserStatsIntoWidget(activeUser);
      renderUserBadge(activeUser);
      enforceLegalAcceptance(activeUser);
    } else {
      renderUserBadge('');
      if (requiresAccount) showAuthModal();
    }

    if (window.ClubDB && window.ClubDB.ready) {
      syncFromCloud().then(function() {
        var cur = getValidSessionUser();
        if (cur) {
          loadUserStatsIntoWidget(cur);
          renderUserBadge(cur);
          enforceLegalAcceptance(cur);
        }
      });
    }
  }

  if (document.body) bootAuth();
  else document.addEventListener('DOMContentLoaded', bootAuth);
})();

(function initFairPlayModeration() {
  var ADMIN_USER = 'Chess-Master';

  window.ClubAntiCheat = (function() {
    var s = { active: false, opp: '', tabs: 0, blurs: 0, times: [], lastAt: 0, sent: false };
    document.addEventListener('visibilitychange', function() { if (s.active && document.hidden) s.tabs++; });
    window.addEventListener('blur', function() { if (s.active) s.blurs++; });
    return {
      startMatch: function(oppName) {
        s = { active: true, opp: String(oppName || 'Opponent'), tabs: 0, blurs: 0, times: [], lastAt: Date.now(), sent: false };
      },
      recordPlayerMove: function() {
        if (!s.active) return;
        var now = Date.now();
        if (s.lastAt > 0) s.times.push(now - s.lastAt);
        s.lastAt = now;
      },
      markOpponentMoved: function() { if (s.active) s.lastAt = Date.now(); },
      evaluateAndReport: async function(accuracyPct) {
        if (!s.active || s.sent || s.times.length < 10) return;
        s.active = false;
        var acc = Number(accuracyPct) || 0;
        var mean = s.times.reduce(function(a, b) { return a + b; }, 0) / s.times.length;
        var sd = Math.sqrt(s.times.reduce(function(a, b) { return a + Math.pow(b - mean, 2); }, 0) / s.times.length);
        var flags = [];
        if (acc >= 94 && s.tabs >= 3) flags.push(acc.toFixed(1) + '% acc + ' + s.tabs + ' tab switches');
        if (acc >= 96 && sd < 900 && mean > 2500) flags.push('Robotic move cadence (SD ' + Math.round(sd) + 'ms)');
        if (flags.length && window.ClubDB && window.ClubDB.ready) {
          s.sent = true;
          var me = (localStorage.getItem('chessSiteCurrentUser') || '').trim();
          if (!me) return;
          await window.ClubDB.ensureSession();
          await fetch(window.ClubDB.url + '/rest/v1/fair_play_reports', {
            method: 'POST',
            headers: window.ClubDB.getHeaders('return=minimal'),
            body: JSON.stringify([{ username: me, accuracy: Number(acc.toFixed(2)), reason: 'Telemetry vs ' + s.opp + ': ' + flags.join('; ') }])
          });
        }
      }
    };
  })();


  function showBanModal(reason) {
    if (document.getElementById('club-ban-modal')) return;
    localStorage.removeItem('chessSiteCurrentUser');
    var ov = document.createElement('div');
    ov.id = 'club-ban-modal';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;';
    var card = document.createElement('div');
    card.style.cssText = 'max-width:440px;width:100%;background:#1e1e24;border:1px solid #ff7f7f;border-radius:14px;padding:24px;color:#fff;text-align:center;';
    card.innerHTML = '<div style="font-size:36px;margin-bottom:8px;">🚫</div><h2 style="margin:0 0 10px 0;color:#ff7f7f;font-size:20px;">Account Suspended</h2><p style="margin:0 0 16px 0;color:#dcdcdc;font-size:14px;line-height:1.5;">' + reason + '</p>';
    var closeBtn = document.createElement('button');
    closeBtn.textContent = 'Close';
    closeBtn.style.cssText = 'background:#7fffd4;color:#16161b;border:none;border-radius:8px;padding:10px 20px;font-weight:800;cursor:pointer;';
    closeBtn.onclick = function() { ov.remove(); };
    card.appendChild(closeBtn);
    ov.appendChild(card);
    document.body.appendChild(ov);
  }
  window.showClubBanModal = showBanModal;

  var cur = localStorage.getItem('chessSiteCurrentUser');
  var db = (window.ChessAuth && window.ChessAuth.getUsers) ? window.ChessAuth.getUsers() : {};
  if (cur && db[cur.toLowerCase()] && db[cur.toLowerCase()].bannedReason) {
    showBanModal(db[cur.toLowerCase()].bannedReason);
    return;
  }

    if (cur && cur.toLowerCase() === ADMIN_USER.toLowerCase() && window.ClubDB && window.ClubDB.ready) {
    window.ClubDB.ensureSession().then(function() {
      return fetch(window.ClubDB.url + '/rest/v1/fair_play_reports?status=eq.open&order=created_at.desc&limit=25', {
        headers: window.ClubDB.getHeaders('')
      });
    }).then(function(res) {
      return (res && res.ok) ? res.json() : [];
    }).then(function(reports) {
      if (!Array.isArray(reports) || reports.length === 0) return;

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
            users[target.toLowerCase()] = { bannedReason: msg, lastUpdated: Date.now() };
            window.ChessAuth.saveUsers(users);
            await fetch(window.ClubDB.url + '/rest/v1/fair_play_reports?username=eq.' + encodeURIComponent(target), {
              method: 'PATCH',
              headers: window.ClubDB.getHeaders('return=minimal'),
              body: JSON.stringify({ status: 'banned' })
            });
            alert('Banned @' + target + '. They will see the suspension notice on their next visit.');
            box.remove();
          };
        });

        box.querySelectorAll('[data-dismiss]').forEach(function(b) {
          b.onclick = async function() {
            var repId = b.getAttribute('data-dismiss');
            await fetch(window.ClubDB.url + '/rest/v1/fair_play_reports?id=eq.' + encodeURIComponent(repId), {
              method: 'PATCH',
              headers: window.ClubDB.getHeaders('return=minimal'),
              body: JSON.stringify({ status: 'dismissed' })
            });
            b.parentElement.parentElement.remove();
          };
        });
      };
      document.body.appendChild(badge);
    }).catch(function() {});
  }

    var _pulseWs = null, _pulseQueue = [];
  window.broadcastClubPulse = function(payloadObj) {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
    var msg = JSON.stringify({
      topic: 'realtime:club_social_pulse',
      event: 'broadcast',
      payload: { type: 'broadcast', event: 'social_ping', payload: Object.assign({ ts: Date.now() }, payloadObj) },
      ref: String(Date.now())
    });
    if (_pulseWs && _pulseWs.readyState === 1) { _pulseWs.send(msg); return; }
    _pulseQueue.push(msg);
    if (_pulseWs) return;
    _pulseWs = new WebSocket(SUPABASE_URL.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SUPABASE_ANON_KEY) + '&vsn=1.0.0');
    _pulseWs.onopen = function() {
      _pulseWs.send(JSON.stringify({ topic: 'realtime:club_social_pulse', event: 'phx_join', payload: { config: { broadcast: { self: false } } }, ref: '1' }));
      while (_pulseQueue.length) _pulseWs.send(_pulseQueue.shift());
            setInterval(function() {
        if (!document.hidden && _pulseWs && _pulseWs.readyState === 1) {
          _pulseWs.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(Date.now()) }));
        }
      }, 25000);
    };
  };

  if (cur && (cur.toLowerCase() === 'chess-master' || cur.toLowerCase() === 'chessmaster') && window.ClubDB && window.ClubDB.ready) {
    var admKey = cur.toLowerCase();
    var admHash = (db[admKey] && db[admKey].passwordHash) || localStorage.getItem('cfaSessionPassHash_' + admKey) || '';
    window.ClubDB.ensureSession().then(function() {
      return fetch(window.ClubDB.url + '/rest/v1/rpc/rpc_admin_feedback', {
        method: 'POST',
        headers: window.ClubDB.getHeaders(''),
        body: JSON.stringify({ p_admin: admKey, p_pass_hash: admHash, p_action: 'list' })
      });
    }).then(function(r) { return r && r.ok ? r.json() : null; }).then(function(out) {
      var items = (out && out.ok && Array.isArray(out.items)) ? out.items : [];
      if (!items.length) return;
      var fbBtn = document.createElement('button');
      fbBtn.textContent = '📬 ' + items.length; fbBtn.title = 'Feedback inbox';
      fbBtn.style.cssText = 'position:fixed;bottom:12px;left:6px;z-index:10005;background:#ffd54f;color:#16161b;border:none;border-radius:10px;padding:0;width:52px;height:38px;font-weight:900;font-size:13px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,0.5);';
      fbBtn.onclick = function() {
        var box = document.createElement('div');
        box.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.82);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;';
        var rows = items.map(function(it) {
          return '<div style="background:#2b2b36;border:1px solid #3c4043;border-radius:8px;padding:12px;margin-bottom:9px;">' +
            '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#7fffd4;">' +
              '<span>[' + it.kind + '] from ' + it.sender + '</span><span style="color:#aaa;">' + it.page + '</span>' +
            '</div>' +
            '<div style="font-size:13px;color:#fff;margin:6px 0;">' + it.message + '</div>' +
            '<button data-res-id="' + it.id + '" style="background:#7fffd4;color:#16161b;border:none;border-radius:6px;padding:5px 11px;font-weight:900;font-size:12px;cursor:pointer;">✓ Resolve &amp; Delete</button>' +
          '</div>';
        }).join('');
        box.innerHTML = '<div style="max-width:500px;width:100%;max-height:80vh;overflow-y:auto;background:#1e1e24;border:1.5px solid #ffd54f;border-radius:14px;padding:18px;color:#fff;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3 style="margin:0;color:#ffd54f;">📬 Anonymous Feedback Inbox</h3><button id="closeFbBox" style="background:none;border:none;color:#fff;font-size:18px;cursor:pointer;">✕</button></div>' +
          rows + '</div>';
        document.body.appendChild(box);
        document.getElementById('closeFbBox').onclick = function() { box.remove(); };
        box.querySelectorAll('[data-res-id]').forEach(function(b) {
          b.onclick = async function() {
            var id = b.getAttribute('data-res-id');
            await fetch(window.ClubDB.url + '/rest/v1/rpc/rpc_admin_feedback', {
              method: 'POST',
              headers: window.ClubDB.getHeaders(''),
              body: JSON.stringify({ p_admin: admKey, p_pass_hash: admHash, p_action: 'resolve', p_id: id })
            });
            b.parentElement.remove();
            items = items.filter(function(x) { return x.id !== id; });
            if (items.length) fbBtn.textContent = '📬 ' + items.length;
            else { fbBtn.remove(); box.remove(); }
          };
        });
      };
      document.body.appendChild(fbBtn);
    }).catch(function() {});
  }
})();


