(function() {
  var USERS_KEY = 'chessSiteUsersDB';
  var SESSION_KEY = 'chessSiteCurrentUser';
  var LAST_ACTIVE_KEY = 'chessSiteLastActive';
  var FORTY_DAYS_MS = 40 * 24 * 60 * 60 * 1000;

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveUsers(db) {
    localStorage.setItem(USERS_KEY, JSON.stringify(db));
  }

  function getValidSessionUser() {
    var user = localStorage.getItem(SESSION_KEY) || '';
    if (!user) return '';

    var lastActive = parseInt(localStorage.getItem(LAST_ACTIVE_KEY) || '0', 10);
    var now = Date.now();

    // If no timestamp exists or more than 40 days have passed, expire the session
    if (!lastActive || (now - lastActive) > FORTY_DAYS_MS) {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
      return '';
    }

    // Refresh the 40-day activity timestamp on visit
    localStorage.setItem(LAST_ACTIVE_KEY, String(now));
    return user;
  }

  function startSession(username) {
    localStorage.setItem(SESSION_KEY, username);
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  }

  // SHA-256 Password Hashing
  async function hashPassword(pw) {
    if (window.crypto && window.crypto.subtle) {
      var enc = new TextEncoder().encode(pw);
      var buf = await window.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map(function(b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    }
    var h = 0;
    for (var i = 0; i < pw.length; i++) {
      h = ((h << 5) - h) + pw.charCodeAt(i);
      h |= 0;
    }
    return 'h_' + h;
  }

  function loadUserStatsIntoWidget(username) {
    var db = getUsers();
    var user = db[username.toLowerCase()];
    if (!user) return;
    localStorage.setItem('clubPuzEloPersistent', String(user.elo || 1100));
    localStorage.setItem('clubPuzSolvedPersistent', String(user.solved || 0));
    localStorage.setItem('clubPuzAttemptsPersistent', String(user.attempts || 0));
    localStorage.setItem('clubPuzStreakPersistent', String(user.streak || 0));
  }

   function saveWidgetStatsToUser() {
    var current = localStorage.getItem(SESSION_KEY) || '';
    if (!current) return;

    // Keep the 40-day activity timer refreshed while actively on the site
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));

    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) return;
    db[key].elo = parseInt(localStorage.getItem('clubPuzEloPersistent') || '1100', 10);
    db[key].solved = parseInt(localStorage.getItem('clubPuzSolvedPersistent') || '0', 10);
    db[key].attempts = parseInt(localStorage.getItem('clubPuzAttemptsPersistent') || '0', 10);
    db[key].streak = parseInt(localStorage.getItem('clubPuzStreakPersistent') || '0', 10);
    saveUsers(db);
  }


  setInterval(saveWidgetStatsToUser, 2000);

  var style = document.createElement('style');
  style.textContent = `
    #chessAuthOverlay {
      position: fixed;
      inset: 0;
      background: rgba(14, 14, 18, 0.96);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
      font-family: system-ui, -apple-system, sans-serif;
      color: #ffffff;
    }
    .chess-auth-card {
      width: 100%;
      max-width: 370px;
      background: #1e1e24;
      border: 1px solid #3c4043;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.7);
      box-sizing: border-box;
      margin: 16px;
    }
    .chess-auth-logo {
      text-align: center;
      font-size: 36px;
      color: #7fffd4;
      margin-bottom: 4px;
    }
    .chess-auth-title {
      text-align: center;
      font-size: 20px;
      font-weight: 800;
      margin: 0 0 16px 0;
      color: #ffffff;
    }
    .chess-auth-tabs {
      display: flex;
      background: #16161b;
      border-radius: 8px;
      padding: 4px;
      margin-bottom: 16px;
      border: 1px solid #3c4043;
    }
    .chess-auth-tab {
      flex: 1;
      padding: 8px;
      border: none;
      background: transparent;
      color: #aaa;
      font-weight: 700;
      font-size: 13px;
      border-radius: 6px;
      cursor: pointer;
      transition: 0.15s;
    }
    .chess-auth-tab.active {
      background: #2b2b36;
      color: #7fffd4;
    }
    .chess-auth-label {
      display: block;
      font-size: 12px;
      font-weight: 700;
      color: #ccc;
      margin-bottom: 6px;
    }
    .chess-auth-input {
      width: 100%;
      padding: 10px 12px;
      margin-bottom: 14px;
      border-radius: 6px;
      border: 1px solid #3c4043;
      background: #16161b;
      color: #ffffff;
      font-size: 14px;
      box-sizing: border-box;
      outline: none;
    }
    .chess-auth-input:focus {
      border-color: #7fffd4;
    }
    .chess-auth-msg {
      font-size: 12px;
      min-height: 18px;
      margin-bottom: 12px;
      font-weight: 600;
    }
    .chess-auth-btn {
      width: 100%;
      padding: 11px;
      background: #7fffd4;
      color: #16161b;
      font-weight: 800;
      font-size: 14px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      transition: opacity 0.15s;
    }
    .chess-auth-btn:hover {
      opacity: 0.9;
    }
    #chessUserBadge {
      position: fixed;
      top: 12px;
      right: 16px;
      background: #1e1e24;
      border: 1px solid #3c4043;
      border-radius: 20px;
      padding: 6px 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
      color: #fff;
      z-index: 9998;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    }
    #chessLogoutBtn {
      background: transparent;
      border: 1px solid #ff7f7f;
      color: #ff7f7f;
      border-radius: 12px;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    #chessLogoutBtn:hover {
      background: #ff7f7f;
      color: #16161b;
    }
  `;
  document.head.appendChild(style);

  function renderUserBadge(username) {
    var old = document.getElementById('chessUserBadge');
    if (old) old.remove();
    if (!username) return;

    var badge = document.createElement('div');
    badge.id = 'chessUserBadge';
    badge.innerHTML = '<a href="Account.html" style="color:#fff; text-decoration:none;" title="View Account & Stats">♚ <strong style="color:#7fffd4;">' + username + '</strong></a>' +
                  '<button type="button" id="chessLogoutBtn">Log Out</button>';

    document.body.appendChild(badge);

    document.getElementById('chessLogoutBtn').onclick = function() {
      saveWidgetStatsToUser();
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LAST_ACTIVE_KEY);
      badge.remove();
      showAuthModal();
    };
  }

  function showAuthModal() {
    if (document.getElementById('chessAuthOverlay')) return;
    var hasExistingAccounts = Object.keys(getUsers()).length > 0;
    var mode = hasExistingAccounts ? 'login' : 'signup';

    var overlay = document.createElement('div');
    overlay.id = 'chessAuthOverlay';
    overlay.innerHTML = `
      <div class="chess-auth-card">
        <div class="chess-auth-logo">♚</div>
        <h2 class="chess-auth-title" id="authCardHeading">Create Your Chess Account</h2>
        <div class="chess-auth-tabs">
          <button type="button" class="chess-auth-tab" id="tabSignup">Sign Up</button>
          <button type="button" class="chess-auth-tab" id="tabLogin">Log In</button>
        </div>
        <form id="chessAuthForm">
          <label class="chess-auth-label" for="authUserInp">Username</label>
          <input type="text" id="authUserInp" class="chess-auth-input" placeholder="Choose a unique username" autocomplete="username" required />
          <label class="chess-auth-label" for="authPassInp">Password</label>
          <input type="password" id="authPassInp" class="chess-auth-input" placeholder="Enter password (min 4 chars)" autocomplete="current-password" required />
          <div class="chess-auth-msg" id="authStatusMsg"></div>
          <button type="submit" class="chess-auth-btn" id="authSubmitBtn">Create Account</button>
        </form>
      </div>
    `;
    document.body.appendChild(overlay);

    var tabSignup = document.getElementById('tabSignup');
    var tabLogin = document.getElementById('tabLogin');
    var heading = document.getElementById('authCardHeading');
    var submitBtn = document.getElementById('authSubmitBtn');
    var userInp = document.getElementById('authUserInp');
    var passInp = document.getElementById('authPassInp');
    var msgEl = document.getElementById('authStatusMsg');

    function setMode(newMode) {
      mode = newMode;
      msgEl.textContent = '';
      if (mode === 'signup') {
        tabSignup.classList.add('active');
        tabLogin.classList.remove('active');
        heading.textContent = 'Create Your Chess Account';
        submitBtn.textContent = 'Create Account';
        userInp.placeholder = 'Choose a unique username';
      } else {
        tabLogin.classList.add('active');
        tabSignup.classList.remove('active');
        heading.textContent = 'Welcome Back';
        submitBtn.textContent = 'Log In';
        userInp.placeholder = 'Enter your username';
      }
    }

    setMode(mode);

    tabSignup.onclick = function() { setMode('signup'); };
    tabLogin.onclick = function() { setMode('login'); };

    userInp.oninput = function() {
      if (mode !== 'signup') return;
      var raw = userInp.value.trim();
      if (!raw) { msgEl.textContent = ''; return; }
      var db = getUsers();
      if (db[raw.toLowerCase()]) {
        msgEl.style.color = '#ff7f7f';
        msgEl.textContent = '❌ Username "' + raw + '" is already taken.';
      } else {
        msgEl.style.color = '#7fffd4';
        msgEl.textContent = '✓ Username "' + raw + '" is available!';
      }
    };

    document.getElementById('chessAuthForm').onsubmit = async function(e) {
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
var db = getUsers();
var hashed = await hashPassword(rawPass);
if (mode === 'signup') {
if (db[key]) {
msgEl.style.color = '#ff7f7f';
msgEl.textContent = '❌ That username is already taken. Pick another!';
return;
}
      if (mode === 'signup') {
        if (db[key]) {
          msgEl.style.color = '#ff7f7f';
          msgEl.textContent = '❌ That username is already taken. Pick another!';
          return;
        }
        db[key] = {
          displayName: rawUser,
          passwordHash: hashed,
          elo: 1100,
          solved: 0,
          attempts: 0,
          streak: 0,
          createdAt: Date.now()
        };

saveUsers(db);
startSession(rawUser);
loadUserStatsIntoWidget(rawUser);
overlay.remove();
renderUserBadge(rawUser);
if (window.location.pathname.toLowerCase().indexOf('puzzle') !== -1) {
window.location.reload();
}
} else {
var account = db[key];
if (!account || account.passwordHash !== hashed) {
msgEl.style.color = '#ff7f7f';
msgEl.textContent = '❌ Invalid username or password.';
return;
}
startSession(account.displayName);
loadUserStatsIntoWidget(account.displayName);
overlay.remove();
renderUserBadge(account.displayName);
if (window.location.pathname.toLowerCase().indexOf('puzzle') !== -1) {
window.location.reload();
}
}
};
}
function initAuth() {
var activeUser = getValidSessionUser();
if (!activeUser) {
showAuthModal();
} else {
loadUserStatsIntoWidget(activeUser);
renderUserBadge(activeUser);
}
}
      window.recordBotGame = function(gameData) {
    var current = localStorage.getItem(SESSION_KEY) || '';
    if (!current) return;
    var db = getUsers();
    var key = current.toLowerCase();
    if (!db[key]) return;
    if (!db[key].botGames) db[key].botGames = [];
    db[key].botGames.push({
      botName: gameData.botName || 'Club Bot',
      result: gameData.result || 'draw',
      moves: gameData.moves || [],
      fens: gameData.fens || [],
      playerColor: gameData.playerColor || 'W',
      date: Date.now()
    });
    saveUsers(db);
  };

if (document.body) {
initAuth();
} else {
document.addEventListener('DOMContentLoaded', initAuth);
}
})();
