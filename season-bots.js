/* season-bots.js: the seasonal bots shown above the normal bots on Play-Bot.html.
   Season names, boards and pieces live in sidebar.js (CFA_SEASONS). Wins are kept with the player's achievements. */
(function installSeasonBots() {
  var root = document.getElementById('seasonBots');
  if (!root || !window.CFA_SEASONS) return;

  function pic(bg, art) {
    return '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" style="display:block;border-radius:50%;"><rect width="64" height="64" fill="' + bg + '"/>' + art + '</svg>';
  }
  var EYES = '<circle cx="26" cy="30" r="2.6" fill="#16161b"/><circle cx="38" cy="30" r="2.6" fill="#16161b"/>';

  // level = value in the #diff list; each season goes easy, medium, hard.
  var BOTS = {
    winter: [
      { name: 'Frosty Pete', level: '500', quip: 'I melt under pressure.', pic: pic('#2f6690',
        '<circle cx="32" cy="60" r="18" fill="#e8f4fc"/><circle cx="32" cy="33" r="14" fill="#fff"/><rect x="20" y="17" width="24" height="4" rx="1.5" fill="#16161b"/><rect x="24" y="5" width="16" height="13" rx="1.5" fill="#16161b"/><rect x="24" y="13" width="16" height="3" fill="#e63946"/>' + EYES + '<path d="M32 34l11 3-11 2z" fill="#f4872b"/><path d="M26 41q6 4 12 0" fill="none" stroke="#16161b" stroke-width="1.8" stroke-linecap="round"/><path d="M20 45q12 7 24 0v5q-12 6-24 0z" fill="#e63946"/>') },
      { name: 'Rook the Reindeer', level: '800', quip: 'My forks come with antlers.', pic: pic('#1b4332',
        '<path d="M23 20C16 17 14 11 15 5M17 13l-7-3M41 20c7-3 9-9 8-15M47 13l7-3" fill="none" stroke="#e0b57d" stroke-width="3.2" stroke-linecap="round"/><path d="M18 27l-9-4q1 9 10 9zM46 27l9-4q-1 9-10 9z" fill="#8a5a34"/><path d="M18 28q0-11 14-11t14 11l-3 20q-3 9-11 9t-11-9z" fill="#a9713f"/><ellipse cx="32" cy="47" rx="9.5" ry="8" fill="#d9a873"/>' + EYES + '<circle cx="32" cy="43" r="4.6" fill="#ff4d4d"/><circle cx="30.5" cy="41.500" r="1.3" fill="#fff"/><path d="M28 51q4 3 8 0" fill="none" stroke="#5b3818" stroke-width="1.6" stroke-linecap="round"/>') },
      { name: 'Queen Blizzara', level: '1200', quip: 'Your king looks chilly.', pic: pic('#3a2f7d',
        '<path d="M14 58V32q0-18 18-18t18 18v26z" fill="#dff3ff"/><path d="M12 64q3-14 20-14t20 14z" fill="#7cc4f5"/><ellipse cx="32" cy="34" rx="12" ry="14" fill="#fbe3d6"/><path d="M20 32q2-12 12-12t12 12q-6-6-12-6t-12 6z" fill="#dff3ff"/><path d="M18 20l2-13 7 7 5-11 5 11 7-7 2 13z" fill="#8fd3ff" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><circle cx="32" cy="14" r="2" fill="#fff"/><circle cx="27" cy="34" r="2.300" fill="#1d3557"/><circle cx="37" cy="34" r="2.300" fill="#1d3557"/><path d="M24 30l5 1.500M40 30l-5 1.500" stroke="#4a6fa5" stroke-width="1.6" stroke-linecap="round"/><path d="M28.500 42q4 2 7-1" fill="none" stroke="#b23a6b" stroke-width="2" stroke-linecap="round"/>') }
    ],
    spring: [
      { name: 'Bun Bun', level: '500', quip: 'I hop to conclusions.', pic: pic('#7fb069',
        '<ellipse cx="24" cy="15" rx="5" ry="14" fill="#fff"/><ellipse cx="40" cy="15" rx="5" ry="14" fill="#fff"/><ellipse cx="24" cy="16" rx="2.300" ry="9" fill="#ffc2d4"/><ellipse cx="40" cy="16" rx="2.300" ry="9" fill="#ffc2d4"/><circle cx="32" cy="39" r="17" fill="#fff"/><circle cx="25" cy="36" r="2.600" fill="#16161b"/><circle cx="39" cy="36" r="2.600" fill="#16161b"/><path d="M29.500 41h5l-2.500 3z" fill="#ff7fa5"/><path d="M32 44v2M27 46q2.500 3 5 0 2.500 3 5 0" fill="none" stroke="#16161b" stroke-width="1.500" stroke-linecap="round"/><rect x="29.500" y="48.500" width="5" height="5" rx="1" fill="#fff" stroke="#bbb"/>') },
      { name: 'Buzz Beelow', level: '800', quip: 'Careful, my pins sting.', pic: pic('#8ecae6',
        '<ellipse cx="13" cy="33" rx="11" ry="8" fill="#fff" opacity=".85"/><ellipse cx="51" cy="33" rx="11" ry="8" fill="#fff" opacity=".85"/><path d="M26 16q-2-9-8-9M38 16q2-9 8-9" fill="none" stroke="#16161b" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="7" r="2.500" fill="#16161b"/><circle cx="46" cy="7" r="2.500" fill="#16161b"/><ellipse cx="32" cy="37" rx="16" ry="21" fill="#ffca3a"/><path d="M17.500 43h29l-1.500 6H19zM22 53h20l-5 4H27z" fill="#16161b"/>' + EYES + '<path d="M27 36q5 5 10 0" fill="none" stroke="#16161b" stroke-width="1.800" stroke-linecap="round"/>') },
      { name: 'April Showers', level: '1200', quip: 'I rain on every parade.', pic: pic('#4a5f8f',
        '<path d="M14 42a10 10 0 0 1 1-20 14 14 0 0 1 26-5 11 11 0 0 1 9 25z" fill="#eef3fa"/>' + EYES + '<path d="M22 26l6 1.500M42 26l-6 1.500" stroke="#16161b" stroke-width="1.800" stroke-linecap="round"/><path d="M28 37q4-3 8 0" fill="none" stroke="#16161b" stroke-width="1.800" stroke-linecap="round"/><path d="M20 47l-3 8M44 47l-3 8" stroke="#7cc4f5" stroke-width="3" stroke-linecap="round"/><path d="M34 43l-7 9h5l-3 9 9-11h-5l4-7z" fill="#ffd54f"/>') }
    ],
    summer: [
      { name: 'Sandy Claws', level: '500', quip: 'I only move sideways.', pic: pic('#f3cf7a',
        '<path d="M16 38Q6 34 9 23M48 38q10-4 7-15" fill="none" stroke="#d1432b" stroke-width="4" stroke-linecap="round"/><path d="M10 25q-8-6-3-15l4 6 5-5q3 11-6 14zM54 25q8-6 3-15l-4 6-5-5q-3 11 6 14z" fill="#ef5a3c"/><path d="M26 29v-9M38 29v-9" stroke="#ef5a3c" stroke-width="3"/><circle cx="26" cy="18" r="4.500" fill="#fff"/><circle cx="38" cy="18" r="4.500" fill="#fff"/><circle cx="27" cy="18" r="2" fill="#16161b"/><circle cx="37" cy="18" r="2" fill="#16161b"/><ellipse cx="32" cy="41" rx="19" ry="13" fill="#ef5a3c"/><path d="M25 42q7 6 14 0" fill="none" stroke="#16161b" stroke-width="2" stroke-linecap="round"/><path d="M18 52l-4 6M25 54l-2 6M39 54l2 6M46 52l4 6" stroke="#d1432b" stroke-width="3" stroke-linecap="round"/>') },
      { name: 'Sunny Blaze', level: '800', quip: 'Things are heating up.', pic: pic('#2a9dcc',
        '<path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M52 12l-6 6M18 46l-6 6" stroke="#ffb703" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="17" fill="#ffd54f"/><path d="M17 27h30v2q-1 8-7 8-6 0-7-7h-2q-1 7-7 7-6 0-7-8z" fill="#16161b"/><path d="M21 30l4 0M37 30l4 0" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/><path d="M26 41q6 5 12 0" fill="none" stroke="#a35400" stroke-width="2.200" stroke-linecap="round"/>') },
      { name: 'Captain Finn', level: '1200', quip: 'I smell a loose piece.', pic: pic('#0b5c7d',
        '<path d="M12 64q-2-34 20-52 22 18 20 52z" fill="#7d97a8"/><path d="M20 64q0-20 12-24 12 4 12 24z" fill="#e8eff3"/><path d="M15 22q17-13 34 0l-3 5q-14-8-28 0z" fill="#16161b"/><circle cx="32" cy="18" r="2.800" fill="#ffd54f"/><circle cx="24" cy="33" r="2.800" fill="#16161b"/><path d="M35 28h9v6q-4.500 5-9 0z" fill="#16161b"/><path d="M22 44q10 8 20 0-2 11-10 11T22 44z" fill="#7a1022"/><path d="M23 45l3 5 2.500-3.500L32 52l3.500-5.500L38 50l3-5q-9 5.500-18 0z" fill="#fff"/>') }
    ],
    autumn: [
      { name: "Jack O'Pawntern", level: '500', quip: "I'm hollow in the middle.", pic: pic('#3c2150',
        '<path d="M31 18q-1-8 5-11l3 3q-4 2-3 8z" fill="#4f7a3a"/><ellipse cx="18" cy="38" rx="12" ry="17" fill="#e8751a"/><ellipse cx="46" cy="38" rx="12" ry="17" fill="#e8751a"/><ellipse cx="32" cy="38" rx="14" ry="19" fill="#ff8f2e"/><path d="M19 34l5-8 5 8zM35 34l5-8 5 8zM30 40l2-4 2 4z" fill="#ffe27a"/><path d="M15 42q17 7 34 0-4 12-17 12T15 42z" fill="#ffe27a"/><path d="M25 44.500h5v4h-5zM35 49h5v4h-5z" fill="#ff8f2e"/>') },
      { name: 'Boo Bishop', level: '800', quip: "You won't see me coming.", pic: pic('#26355d',
        '<circle cx="50" cy="14" r="7" fill="#ffe27a"/><path d="M14 60V30q0-20 18-20t18 20v30l-6-5-6 5-6-5-6 5-6-5z" fill="#f6f7ff"/><ellipse cx="26" cy="29" rx="3.200" ry="4.500" fill="#16161b"/><ellipse cx="38" cy="29" rx="3.200" ry="4.500" fill="#16161b"/><ellipse cx="32" cy="41" rx="4" ry="5" fill="#16161b"/><ellipse cx="20" cy="37" rx="3" ry="1.800" fill="#ffb3c7"/><ellipse cx="44" cy="37" rx="3" ry="1.800" fill="#ffb3c7"/>') },
      { name: 'Count Checkula', level: '1200', quip: 'I vant to take your queen.', pic: pic('#5a1026',
        '<path d="M4 64q2-28 14-26l14 14 14-14q12-2 14 26z" fill="#16161b"/><path d="M16 40l16 20 16-20 3 24H13z" fill="#a4133c"/><path d="M17 28l-6-6 1 12zM47 28l6-6-1 12z" fill="#d9e2d0"/><path d="M17 26q0-16 15-16t15 16q0 24-15 26-15-2-15-26z" fill="#e6eedd"/><path d="M16 27q0-20 16-20t16 20q-6-10-10-10l-6 8-6-8q-4 0-10 10z" fill="#16161b"/><circle cx="26" cy="31" r="2.500" fill="#a4133c"/><circle cx="38" cy="31" r="2.500" fill="#a4133c"/><path d="M22 26l7 2M42 26l-7 2" stroke="#16161b" stroke-width="2" stroke-linecap="round"/><path d="M25 41q7 4 14 0" fill="none" stroke="#7a1022" stroke-width="2" stroke-linecap="round"/><path d="M27 42l1.500 4 1.500-3.500zM34 42.500l1.500 3.500 1.500-4z" fill="#fff"/>') }
    ]
  };

  Object.assign(BOTS, window.CFA_HOLIDAY_BOTS || {});
  var holiday = window.cfaHolidayNow ? window.cfaHolidayNow() : '', season = window.cfaSeasonNow(), picked = -1;
  if (!BOTS[holiday]) holiday = '';
  var seasonId = holiday || season;

  var st = document.createElement('style');
  st.textContent =
    '#seasonBots{background:linear-gradient(180deg,rgba(127,255,212,.1),rgba(127,255,212,.04));border:1px solid rgba(127,255,212,.32);border-radius:9px;padding:7px 8px;}' +
    '#seasonBots .sb-top{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:11.5px;font-weight:900;color:#fff;white-space:nowrap;}' +
    '#seasonBots .sb-top b{color:#7fffd4;font-size:10.5px;}' +
    '#seasonBots .sb-sets{display:flex;gap:4px;}#seasonBots .sb-sets button{border:1px solid #3c4043;background:#16161b;color:#b8b8c2;border-radius:99px;padding:5px 9px;font:800 11px system-ui;cursor:pointer;touch-action:manipulation;white-space:nowrap;}#seasonBots .sb-sets button.on{border-color:#7fffd4;color:#7fffd4;}' +
    '#seasonBots .sb-row.two{grid-template-columns:repeat(2,minmax(0,1fr));}' +
    '#seasonBots .sb-bar{flex:1;height:5px;border-radius:99px;background:#16161b;overflow:hidden;}' +
    '#seasonBots .sb-fill{height:100%;border-radius:99px;background:#7fffd4;transition:width .5s ease;}' +
    '#seasonBots .sb-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;}' +
    '#seasonBots .sb-bot{position:relative;display:grid;grid-template-columns:28px minmax(0,1fr);align-items:center;column-gap:7px;min-width:0;padding:5px 7px;border-radius:7px;border:1px solid #3c4043;background:#16161b;color:#fff;font-family:inherit;cursor:pointer;text-align:left;}' +
    '#seasonBots .sb-bot:hover{border-color:#7fffd4;}' +
    '#seasonBots .sb-bot.on{border-color:#7fffd4;box-shadow:0 0 0 1px #7fffd4;background:#1d2b2b;}' +
    '#seasonBots .sb-pic{width:28px;height:28px;grid-row:1 / 3;}' +
    '#seasonBots .sb-name{font-size:11px;font-weight:800;line-height:1.15;}' +
    '#seasonBots .sb-lvl{font-size:9.5px;font-weight:700;color:#ffd54f;line-height:1.2;}' +
    '#seasonBots .sb-quip{grid-column:1 / -1;margin-top:3px;font-size:9.5px;line-height:1.2;color:#b8b8c2;font-style:italic;}' +
    '#seasonBots .sb-tick{position:absolute;top:3px;right:3px;width:14px;height:14px;border-radius:50%;background:#7fffd4;color:#16161b;font-size:9px;font-weight:900;line-height:14px;text-align:center;}' +
    '#seasonBots .sb-foot{margin-top:5px;font-size:10px;color:#b8b8c2;text-align:center;}' +
    '@media (max-width:680px){#seasonBots .sb-bot{grid-template-columns:24px minmax(0,1fr);column-gap:5px;padding:5px;}#seasonBots .sb-pic{width:24px;height:24px;}#seasonBots .sb-name{font-size:10px;}#seasonBots .sb-quip{font-size:9px;}}' +
    '.sb-prize{padding:8px 14px;border-radius:8px;border:0;background:#7fffd4;color:#16161b;font-weight:900;font-size:12.5px;font-family:inherit;cursor:pointer;}' +
    '.sb-prize.off{background:#2b2b36;color:#7fffd4;border:1px solid #3c4043;}';
  document.head.appendChild(st);

  function theme() { return window.CFA_SEASONS[seasonId]; }
  function done(i) { return window.cfaSeasonWins(seasonId)[i]; }
  function count() { return window.cfaSeasonWins(seasonId).filter(Boolean).length; }
  function wearing() { return localStorage.getItem('chessSiteBoardTheme') === theme().board && localStorage.getItem('chessSitePieceStyle') === theme().board; }

  function prizeButton() {
    return wearing()
      ? '<button type="button" class="sb-prize off" onclick="cfaSeasonBots.wear(false)">Go back to my old board</button>'
      : '<button type="button" class="sb-prize" onclick="cfaSeasonBots.wear(true)">Use my ' + theme().prize + ' board and pieces</button>';
  }

  function render() {
    var t = theme(), n = count(), total = BOTS[seasonId].length;
    root.innerHTML =
      '<div class="sb-top">' + (holiday ? '<span class="sb-sets">' + [holiday, season].map(function(id) { var s = window.CFA_SEASONS[id]; return '<button type="button" class="' + (id === seasonId ? 'on' : '') + '" aria-pressed="' + (id === seasonId) + '" onclick="cfaSeasonBots.show(\'' + id + '\')">' + s.icon + ' ' + s.title.replace(' Bots', '') + '</button>'; }).join('') + '</span>' : '<span>' + t.icon + ' ' + t.title + '</span>') +
      '<div class="sb-bar" role="progressbar" aria-label="Seasonal bots beaten" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + n + '"><div class="sb-fill" style="width:' + (n / total * 100) + '%"></div></div><b>' + n + ' / ' + total + ' beaten</b></div>' +
      '<div class="sb-row' + (total === 2 ? ' two' : '') + '">' + BOTS[seasonId].map(function(b, i) {
        return '<button type="button" class="sb-bot' + (i === picked ? ' on' : '') + '" aria-pressed="' + (i === picked) + '" onclick="cfaSeasonBots.pick(' + i + ')">' +
          (done(i) ? '<span class="sb-tick" title="Beaten">✓</span>' : '') +
          '<span class="sb-pic">' + b.pic + '</span><span class="sb-name">' + b.name + '</span><span class="sb-lvl">' + b.level + '</span><span class="sb-quip">' + b.quip + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sb-foot">' + (n === total ? prizeButton() : 'Beat ' + (total === 2 ? 'both' : 'all ' + total) + ' to win the ' + t.prize + ' board and pieces ' + t.icon) + '</div>';
  }

  function refreshLabel() { if (typeof updateBotCapturedUI === 'function') updateBotCapturedUI(); }

  // Keeps the bot's own picture in the profile, whatever mood the normal bot code just set.
  function paint() {
    if (picked < 0) return;
    var av = document.getElementById('botAvatar');
    if (av) av.innerHTML = BOTS[seasonId][picked].pic;
  }

  window.cfaSeasonBots = {
    render: render,
    // Switch between the holiday bots and the bots of the season
    show: function(id) {
      if (id === seasonId || !BOTS[id]) return;
      var playing = document.getElementById('diff').disabled && (typeof gameResult === 'undefined' || gameResult === '' || gameResult === '*');
      if (picked >= 0) { if (playing) return; var sel = document.getElementById('diff'); this.clear(); window.pickBotTier(sel.selectedIndex); }
      seasonId = id; render();
    },
    paint: paint,
    label: function() { return picked < 0 ? '' : BOTS[seasonId][picked].name + ' (' + BOTS[seasonId][picked].level + ')'; },
    level: function() { return picked < 0 ? '' : BOTS[seasonId][picked].level; },
    // Says something in the bot's own style for what just happened in the game
    say: function(what, score, swing) {
      var box = document.getElementById('trashTalkBox');
      if (picked < 0 || !box || !window.cfaSeasonBrain || what === 'repeatDraw' || what === 'undo') return;
      var over = typeof gameResult !== 'undefined' && gameResult !== '' && gameResult !== '*', kind = 'move';
      if (what === 'mateWin' || (over && score > 90000)) kind = 'win';
      else if (what === 'mateLose') kind = 'lose';
      else if (over) return;
      else if (swing >= 180 && score > -100) kind = 'slip';
      else if (what === 'check') kind = 'check';
      else if (what === 'capture') kind = 'take';
      else if (score >= 250) kind = 'up';
      else if (score <= -200) kind = 'down';
      var words = window.cfaSeasonBrain.line(BOTS[seasonId][picked].name, kind);
      if (words) box.textContent = words;
    },
    clear: function() {
      if (picked < 0) return;
      picked = -1;
      var av = document.getElementById('botAvatar');
      if (av) av.textContent = '🤖';
      render(); refreshLabel();
    },
    pick: function(i) {
      var sel = document.getElementById('diff'), b = BOTS[seasonId][i], grid = document.getElementById('botTierGrid');
      if (!b) return;
      if (sel.disabled) {
        if (typeof gameResult !== 'undefined' && gameResult !== '' && gameResult !== '*') rst();
        else return;
      }
      window.pickBotTier(Array.prototype.findIndex.call(sel.options, function(o) { return o.value === b.level; }));
      Array.prototype.forEach.call(grid.children, function(x) { x.style.background = '#16161b'; x.style.color = '#ffffff'; x.style.borderColor = '#3c4043'; });
      picked = i;
      var title = document.querySelector('#botAvatar + div > div:first-child'), talk = document.getElementById('trashTalkBox');
      if (title) title.textContent = this.label();
      if (talk) talk.textContent = '"' + b.quip + '"';
      paint(); render(); refreshLabel();
    },
    // Called once when a finished game is recorded. Returns the text for the result screen.
    finished: function(outcome) {
      if (picked < 0) return '';
      if (outcome === 'win') { window.cfaSeasonMarkWin(seasonId, picked); render(); }
      var n = count(), total = BOTS[seasonId].length, name = BOTS[seasonId][picked].name;
      if (n === total) return '<div style="font-weight:900;color:#ffd54f;margin-bottom:8px;">' + theme().icon + (total === 2 ? ' Both' : ' All ' + total) + ' beaten! You won the ' + theme().prize + ' board and pieces.</div>' + prizeButton();
      if (outcome === 'win') return '<div style="font-weight:800;color:#7fffd4;">' + theme().icon + ' ' + name + ' beaten! ' + n + ' / ' + total + ' done.</div>';
      return '';
    },
    wear: function(on) {
      var B = 'chessSiteBoardTheme', P = 'chessSitePieceStyle', id = theme().board;
      if (on) {
        if (count() < BOTS[seasonId].length) return;
        if (localStorage.getItem(B) !== id) localStorage.setItem('cfaOldLook', JSON.stringify([localStorage.getItem(B), localStorage.getItem(P)]));
        localStorage.setItem(B, id); localStorage.setItem(P, id);
      } else {
        var old = null;
        try { old = JSON.parse(localStorage.getItem('cfaOldLook')); } catch (e) {}
        localStorage.setItem(B, (old && old[0]) || 'classic'); localStorage.setItem(P, (old && old[1]) || 'classic');
      }
      window.applyCfaBoardTheme(); window.applyCfaSvgPieceTheme();
      if (typeof draw === 'function') draw();
      if (window.ChessAuth && window.ChessAuth.getCurrentAccount()) window.ChessAuth.saveWidgetStatsToUser();
      render();
      var rep = document.getElementById('repSeason');
      if (rep && rep.innerHTML) rep.innerHTML = prizeButton();
    }
  };
  render();
  // Wins from another device arrive with the account a moment after the page opens.
  window.addEventListener('storage', function(e) { if (e.key === 'clubUnlockedAchievements') render(); });
  window.addEventListener('cfa-account-updated', render);
})();