(function() {
  var USERS_KEY = 'chessSiteUsersDB';
  var SESSION_KEY = 'chessSiteCurrentUser';
  var LAST_ACTIVE_KEY = 'chessSiteLastActive';
  var FORTY_DAYS_MS = 40 * 24 * 60 * 60 * 1000;
  var CLUB_ROOM_ID = 'club_chess_global_users_v1';
  var gunNode = null;
  var gunReadyCallbacks = [];

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function syncUserToGun(key, userObj) {
    if (!userObj) return;
    userObj._syncTs = Date.now();
    withGun(function(node) {
      try {
        node.get(key).put({
          payload: JSON.stringify(userObj),
          updatedAt: userObj._syncTs
        });
      } catch (e) {}
    });
  }

  function saveUsers(db) {
    localStorage.setItem(USERS_KEY, JSON.stringify(db));
    var keys = Object.keys(db);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      syncUserToGun(k, db[k]);
    }
  }

  function initGun() {
    if (gunNode) return gunNode;
    if (typeof window.Gun !== 'function') return null;
    try {
      var gun = window.Gun([
        'https://gun.eco',
        'https://wallie.io',
        'https://herokuapp.com'
      ]);
      gunNode = gun.get(CLUB_ROOM_ID);

      // Background sync for friends, chats, and local updates
      gunNode.map().on(function(data, key) {
        if (!data || !data.payload || !key) return;
        try {
          var remoteUser = JSON.parse(data.payload);
          if (!remoteUser || !remoteUser.displayName) return;
          var db = getUsers();
          var localUser = db[key];
          var curActive = (localStorage.getItem(SESSION_KEY) || '').toLowerCase();

          if (key === curActive && localUser) {
            if (Array.isArray(remoteUser.friendRequests)) localUser.friendRequests = remoteUser.friendRequests;
            if (remoteUser.chats) localUser.chats = Object.assign({}, remoteUser.chats, localUser.chats || {});
            if (Array.isArray(remoteUser.groupChats) && remoteUser.groupChats.length > (localUser.groupChats || []).length) {
              localUser.groupChats = remoteUser.groupChats;
            }
            db[key] = localUser;
            localStorage.setItem(USERS_KEY, JSON.stringify(db));
            return;
          }

          if (!localUser || (data.updatedAt && (!localUser._syncTs || data.updatedAt > localUser._syncTs))) {
            remoteUser._syncTs = data.updatedAt || Date.now();
            db[key] = remoteUser;
            localStorage.setItem(USERS_KEY, JSON.stringify(db));
          }
        } catch (e) {}
      });

      while (gunReadyCallbacks.length) {
        var cb = gunReadyCallbacks.shift();
        try { cb(gunNode); } catch (e) {}
      }
      return gunNode;
    } catch (e) {
      return null;
    }
  }

  // Ensures Gun is loaded before running network queries
  function withGun(cb) {
    var node = initGun();
    if (node) {
      cb(node);
      return;
    }
    gunReadyCallbacks.push(cb);
    if (!document.getElementById('gun-cdn-script')) {
      var s = document.createElement('script');
      s.id = 'gun-cdn-script';
      s.src = 'https://jsdelivr.net';
      s.onload = initGun;
      (document.head || document.documentElement).appendChild(s);
    }
  }

  // Fetch a single user directly from Gun.eco (with a timeout fallback to local cache)
  function fetchUserFromGun(key) {
    return new Promise(function(resolve) {
      var settled = false;
      var timer = setTimeout(function() {
        if (!settled) {
          settled = true;
          var db = getUsers();
          resolve(db[key] || null);
        }
      }, 3000);

      withGun(function(node) {
        node.get(key).once(function(data) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (data && data.payload) {
            try {
              var remoteUser = JSON.parse(data.payload);
              if (remoteUser && remoteUser.displayName) {
                var db = getUsers();
                db[key] = remoteUser;
                localStorage.setItem(USERS_KEY, JSON.stringify(db));
                resolve(remoteUser);
                return;
              }
            } catch (e) {}
          }
          var localDb = getUsers();
          resolve(localDb[key] || null);
        });
      });
    });
  }

  // Start loading Gun immediately on page load
  withGun(function() {});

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
    var user = db[username.toLowerCase()];
    if (!user) return;
    ensureUserDefaults(user, username);
    localStorage.setItem('clubPuzEloPersistent', String(user.elo));
    localStorage.setItem('clubPuzSolvedPersistent', String(user.solved));
    localStorage.setItem('clubPuzAttemptsPersistent', String(user.attempts));
    localStorage.setItem('clubPuzStreakPersistent', String(user.streak));
    localStorage.setItem('clubOnlineEloPersistent', String(user.onlineElo));
    localStorage.setItem('clubOnlineGamesPersistent', String(user.onlineGames));
  }

  function saveWidgetStatsToUser() {
    var current = localStorage.getItem(SESSION_KEY) || '';
    if (!current) return;
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) return;
    ensureUserDefaults(db[key], current);

    var nextElo = parseInt(localStorage.getItem('clubPuzEloPersistent') || String(db[key].elo), 10);
    var nextSolved = parseInt(localStorage.getItem('clubPuzSolvedPersistent') || String(db[key].solved), 10);
    var nextAttempts = parseInt(localStorage.getItem('clubPuzAttemptsPersistent') || String(db[key].attempts), 10);
    var nextStreak = parseInt(localStorage.getItem('clubPuzStreakPersistent') || String(db[key].streak), 10);
    var nextOnlineElo = parseInt(localStorage.getItem('clubOnlineEloPersistent') || String(db[key].onlineElo), 10);
    var nextOnlineGames = parseInt(localStorage.getItem('clubOnlineGamesPersistent') || String(db[key].onlineGames), 10);

    if (db[key].elo !== nextElo || db[key].solved !== nextSolved || db[key].attempts !== nextAttempts ||
        db[key].onlineElo !== nextOnlineElo || db[key].onlineGames !== nextOnlineGames) {
      db[key].elo = nextElo;
      db[key].solved = nextSolved;
      db[key].attempts = nextAttempts;
      db[key].streak = nextStreak;
      db[key].bestStreak = Math.max(db[key].bestStreak || 0, nextStreak);
      db[key].onlineElo = nextOnlineElo;
      db[key].onlineGames = nextOnlineGames;
      localStorage.setItem(USERS_KEY, JSON.stringify(db));
      syncUserToGun(key, db[key]);
    }
  }
  setInterval(saveWidgetStatsToUser, 2500);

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
fens: gameData.fens || [],
pgn: gameData.pgn || '',
playerColor: gameData.playerColor || 'W',
date: Date.now()
});
localStorage.setItem(USERS_KEY, JSON.stringify(db));
syncUserToGun(key, db[key]);
};
window.ChessAuth = {
getUsers: getUsers,
saveUsers: saveUsers,
fetchUserFromGun: fetchUserFromGun,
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
function renderUserBadge(username) {
var old = document.getElementById('chessUserBadge');
if (old) old.remove();
if (!username) return;
var badge = document.createElement('div');
badge.id = 'chessUserBadge';
badge.style.cssText = 'position:fixed; top:12px; right:16px; background:#1e1e24; border:1px solid #3c4043; border-radius:20px; padding:6px 14px; display:flex; align-items:center; gap:10px; font-family:system-ui,-apple-system,sans-serif; font-size:13px; color:#fff; z-index:9998; box-shadow:0 4px 12px rgba(0,0,0,0.4);';
var link = document.createElement('a');
link.href = 'Account.html';
link.style.cssText = 'color:#fff; text-decoration:none; font-weight:700;';
link.innerHTML = '♚ ' + username + '';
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
badge.appendChild(link);
badge.appendChild(outBtn);
document.body.appendChild(badge);
}
function showAuthModal() {
if (document.getElementById('chessAuthOverlay')) return;
var mode = 'login'; // Default to Log In so returning users on new devices can sign right in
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
form.appendChild(uLabel);
form.appendChild(userInp);
form.appendChild(pLabel);
form.appendChild(passInp);
form.appendChild(msgEl);
form.appendChild(submitBtn);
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
var checkTimer = null;
userInp.oninput = function() {
if (mode !== 'signup') return;
clearTimeout(checkTimer);
var raw = userInp.value.trim();
if (!raw) { msgEl.textContent = ''; return; }
msgEl.style.color = '#aaa';
msgEl.textContent = 'Checking availability...';
checkTimer = setTimeout(async function() {
var existing = await fetchUserFromGun(raw.toLowerCase());
if (userInp.value.trim().toLowerCase() !== raw.toLowerCase()) return;
if (existing) {
msgEl.style.color = '#ff7f7f';
msgEl.textContent = '❌ Username "' + raw + '" is already taken.';
} else {
msgEl.style.color = '#7fffd4';
msgEl.textContent = '✓ Username "' + raw + '" is available!';
}
}, 350);
};
form.onsubmit = async function(e) {
e.preventDefault();
var rawUser = userInp.value.trim();
var rawPass = passInp.value;
var key = rawUser.toLowerCase();
if (rawUser.length < 3) {
msgEl.style.color = '#ff7f7f';
msgEl.textContent = 'Username must be at least 3 characters.';
return;
}
if (rawPass.length < 4) {
msgEl.style.color = '#ff7f7f';
msgEl.textContent = 'Password must be at least 4 characters.';
return;
}
submitBtn.disabled = true;
msgEl.style.color = '#7fffd4';
msgEl.textContent = mode === 'login' ? 'Checking Gun.eco network...' : 'Creating account on Gun.eco...';
var hashed = await hashPassword(rawPass);
var remoteUser = await fetchUserFromGun(key);
var db = getUsers();
if (mode === 'signup') {
if (remoteUser) {
msgEl.style.color = '#ff7f7f';
msgEl.textContent = '❌ Username "' + rawUser + '" is already taken.';
submitBtn.disabled = false;
return;
}
var newUser = ensureUserDefaults({
displayName: rawUser,
passwordHash: hashed,
pwDisplay: encodePwDisplay(rawPass)
}, rawUser);
db[key] = newUser;
localStorage.setItem(USERS_KEY, JSON.stringify(db));
syncUserToGun(key, newUser);
startSession(newUser.displayName);
loadUserStatsIntoWidget(newUser.displayName);
overlay.remove();
renderUserBadge(newUser.displayName);
} else {
if (!remoteUser) {
msgEl.style.color = '#ff7f7f';
msgEl.textContent = '❌ Account "' + rawUser + '" not found on network.';
submitBtn.disabled = false;
return;
}
// Verify password against hashed or legacy plain/encoded fields
var valid = (remoteUser.passwordHash && remoteUser.passwordHash === hashed) ||
(remoteUser.password && remoteUser.password === hashed) ||
(remoteUser.pwDisplay && decodePwDisplay(remoteUser.pwDisplay) === rawPass);
if (!valid) {
msgEl.style.color = '#ff7f7f';
msgEl.textContent = '❌ Incorrect password.';
submitBtn.disabled = false;
return;
}
ensureUserDefaults(remoteUser, rawUser);
db[key] = remoteUser;
localStorage.setItem(USERS_KEY, JSON.stringify(db));
startSession(remoteUser.displayName);
loadUserStatsIntoWidget(remoteUser.displayName);
overlay.remove();
renderUserBadge(remoteUser.displayName);
}
};
}
function bootAuth() {
var activeUser = getValidSessionUser();
if (activeUser) {
loadUserStatsIntoWidget(activeUser);
renderUserBadge(activeUser);
// Pull latest stats/games from Gun in the background on load
fetchUserFromGun(activeUser.toLowerCase()).then(function(fresh) {
if (fresh) loadUserStatsIntoWidget(fresh.displayName);
});
} else {
showAuthModal();
}
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', bootAuth);
} else {
bootAuth();
}
})();
