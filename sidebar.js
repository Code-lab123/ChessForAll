(function injectGlobalPolish() {
  var old = document.getElementById('club-global-polish');
  if (old) old.remove();
  var st = document.createElement('style');
  st.id = 'club-global-polish';
  st.textContent =
    '#tr-board, #rushBoard, #puzBoard, #tbl, #theaterBoard, .ca-board, #onlineBoard, #board { box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55) !important; border-radius: 8px !important; }\n' +
    '#botWidget, #rushWidget, #tacticsTrainerWidget, .tr-card, .ca-box, .theater-wrap, .home-hero, .hoc-hero { box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.05) !important; }\n' +
    'button:hover, select:hover { border-color: #7fffd4 !important; }\n' +
    'button:active { transform: scale(0.98) !important; }\n' +
    '::-webkit-scrollbar { width: 8px; height: 8px; }\n' +
    '::-webkit-scrollbar-track { background: #16161b; }\n' +
    '::-webkit-scrollbar-thumb { background: #3c4043; border-radius: 999px; }\n' +
    '::-webkit-scrollbar-thumb:hover { background: #7fffd4; }';
  (document.head || document.documentElement).appendChild(st);
})();


(function injectKingFavicon() {
  var lk = document.querySelector('link[rel*="icon"]') || document.createElement('link');
  lk.rel = 'icon';
  lk.type = 'image/svg+xml';
  lk.href = 'favicon.svg?v=2';
  (document.head || document.documentElement).appendChild(lk);
})();


(function() {
    if (!document.getElementById('club-responsive-viewport')) {
    var vp = document.querySelector('meta[name="viewport"]');
    if (!vp) {
      vp = document.createElement('meta');
      vp.name = 'viewport';
      vp.content = 'width=device-width, initial-scale=1.0, maximum-scale=5.0';
      (document.head || document.documentElement).appendChild(vp);
    }

    var respStyle = document.createElement('style');
    respStyle.id = 'club-responsive-viewport';
    respStyle.textContent =
      /* Prevent horizontal overflow on any screen */
      'html, body { max-width: 100vw; overflow-x: hidden; }\n' +

      /* Tablet / iPad (768px - 1024px): keep sidebar open & scale boards smoothly */
      '@media (max-width: 1024px) {\n' +
      '  body { padding-left: 76px !important; padding-right: 14px !important; }\n' +
      '  .pm-card, .vr-card { padding: 14px !important; gap: 14px !important; }\n' +
      '}\n' +

      /* Mobile Phones (<= 767px): dock open navigation bar cleanly at bottom, full-width scaled boards */
      '@media (max-width: 767px) {\n' +
      '  body {\n' +
      '    padding-left: 12px !important;\n' +
      '    padding-right: 12px !important;\n' +
      '    padding-bottom: 86px !important;\n' +
      '  }\n' +
      '  .pm-wrap, .vr-wrap { padding-top: 56px !important; }\n' +

      /* Keep the navigation bar open and horizontally scrollable at the bottom on phones */
      '  #clubSidebar, .club-sidebar, nav.sidebar, aside.sidebar {\n' +
      '    position: fixed !important;\n' +
      '    top: auto !important;\n' +
      '    bottom: 0 !important;\n' +
      '    left: 0 !important;\n' +
      '    right: 0 !important;\n' +
      '    width: 100vw !important;\n' +
      '    height: 62px !important;\n' +
      '    flex-direction: row !important;\n' +
      '    align-items: center !important;\n' +
      '    justify-content: flex-start !important;\n' +
      '    overflow-x: auto !important;\n' +
      '    overflow-y: hidden !important;\n' +
      '    padding: 0 8px !important;\n' +
      '    border-right: none !important;\n' +
      '    border-top: 1px solid #3c4043 !important;\n' +
      '    z-index: 9998 !important;\n' +
      '  }\n' +
      '  #clubSidebar a, .club-sidebar a, nav.sidebar a, aside.sidebar a {\n' +
      '    flex: 0 0 auto !important;\n' +
      '    min-width: 64px !important;\n' +
      '    height: 52px !important;\n' +
      '    flex-direction: column !important;\n' +
      '    justify-content: center !important;\n' +
      '    align-items: center !important;\n' +
      '    font-size: 10px !important;\n' +
      '    padding: 4px 6px !important;\n' +
      '  }\n' +

      /* Auto-scale all chess boards to fit 100% of phone screen width with 8 equal squares */
      '  .pm-board, .vr-board, #board, .chess-board {\n' +
      '    width: min(92vw, 400px) !important;\n' +
      '    height: min(92vw, 400px) !important;\n' +
      '    grid-template-columns: repeat(8, 1fr) !important;\n' +
      '    grid-template-rows: repeat(8, 1fr) !important;\n' +
      '  }\n' +
      '  .pm-sq, .vr-sq, .square, .sq {\n' +
      '    width: 100% !important;\n' +
      '    height: 100% !important;\n' +
      '    font-size: clamp(24px, 7.5vw, 36px) !important;\n' +
      '  }\n' +
      '  .pm-side, .vr-side {\n' +
      '    min-width: 100% !important;\n' +
      '    max-width: 100% !important;\n' +
      '  }\n' +
      '  .pm-header h1, .vr-header h1 { font-size: 20px !important; }\n' +
      '}\n';
    (document.head || document.documentElement).appendChild(respStyle);
  }

  var THEMES = {
    classic: { light: '#f0d9b5', dark: '#b58863' },
    green:   { light: '#eeeed2', dark: '#769656' },
    blue:    { light: '#dee3e6', dark: '#8ca2ad' },
    purple:  { light: '#e8e0f5', dark: '#7b61a8' },
    midnight:{ light: '#9aa0a6', dark: '#3c4043' }
  };

  function applySavedTheme() {
    var saved = localStorage.getItem('chessSiteBoardTheme') || 'classic';
    var t = THEMES[saved] || THEMES.classic;
    document.documentElement.style.setProperty('--board-light', t.light);
    document.documentElement.style.setProperty('--board-dark', t.dark);
  }
  applySavedTheme();

  var HAND_PIECE_SVG =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle; background:transparent !important; border:none !important; box-shadow:none !important; padding:0 !important;">' +
      '<circle cx="12" cy="4.2" r="2.1" fill="currentColor"/>' +
      '<path d="M9.6 10.5h4.8l-.9-3.8h-3l-.9 3.8z" fill="currentColor"/>' +
      '<path d="M8.5 11.5h7" />' +
      '<path d="M4.5 16.5c1.8-1.4 3.6-2 5.7-2h4.1c1.1 0 1.9.7 1.9 1.6 0 .9-.8 1.5-1.9 1.5h-2.8"/>' +
      '<path d="M4 18.8l4.2 1.7c1.6.6 3.4.6 5-.1l5.3-2.3c.9-.4 1.3-1.4.9-2.2-.4-.8-1.4-1.1-2.2-.7l-2.3 1"/>' +
    '</svg>';

  var style = document.createElement('style');
  style.textContent =
    '.chess-sidebar {' +
      'position: fixed; top: 0; left: 0; height: 100vh; width: 60px;' +
      'background-color: #16161b !important; border-right: 1px solid #3c4043;' +
      'font-family: system-ui, -apple-system, sans-serif;' +
      'overflow-x: hidden; overflow-y: auto;' +
      'transition: width 0.22s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.22s ease;' +
      'z-index: 9999; display: flex; flex-direction: column; padding: 12px 0; box-sizing: border-box;' +
    '}' +
    '.chess-sidebar:hover { width: 220px; box-shadow: 6px 0 24px rgba(0, 0, 0, 0.65); }' +
    '.chess-sidebar span, .chess-sidebar svg, .chess-sidebar div {' +
      'background: transparent !important; border: none !important; box-shadow: none !important;' +
    '}' +
    '.chess-sidebar-header {' +
      'display: flex; align-items: center; height: 44px; padding: 0 18px; margin-bottom: 10px;' +
      'border-bottom: 1px solid #2b2b36 !important; color: #7fffd4; font-weight: 800; font-size: 24px;' +
      'white-space: nowrap; user-select: none;' +
    '}' +
    '.chess-sidebar-header .nav-icon { min-width: 24px; text-align: center; padding: 0 !important; margin: 0 !important; }' +
    '.chess-nav-link, .chess-more-btn {' +
      'display: flex !important; align-items: center !important; width: 100% !important; height: 40px !important;' +

      'padding: 0 18px !important; margin: 0 !important;' +
      'color: #e0e0e0 !important; background: transparent !important; background-color: transparent !important;' +
      'border: none !important; border-left: 3px solid transparent !important; border-radius: 0 !important;' +
      'box-shadow: none !important; outline: none !important;' +
      'text-decoration: none !important; font-family: inherit !important; font-size: 14px !important; font-weight: 600 !important;' +
      'white-space: nowrap !important; cursor: pointer !important; box-sizing: border-box !important; text-align: left !important;' +
      'transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease !important;' +
    '}' +
    '.chess-nav-link:hover, .chess-nav-link.active, .chess-more-btn:hover, .chess-more-btn.active {' +
      'background-color: #2b2b36 !important; color: #7fffd4 !important; border-left-color: #7fffd4 !important;' +
    '}' +
    '.chess-nav-link .nav-icon, .chess-more-btn .nav-icon {' +
      'font-size: 19px; min-width: 24px; text-align: center; margin-right: 16px !important;' +
      'display: inline-flex; align-items: center; justify-content: center;' +
      'padding: 0 !important;' +
    '}' +
    '.chess-nav-label {' +
      'opacity: 0; transition: opacity 0.15s ease; display: flex; align-items: center; justify-content: space-between; flex: 1;' +
      'padding: 0 !important; margin: 0 !important;' +
    '}' +
    '.chess-nav-label span { padding: 0 !important; margin: 0 !important; }' +
    '.chess-sidebar:hover .chess-nav-label { opacity: 1; }' +
    '.chess-caret { font-size: 10px; opacity: 0.75; transition: transform 0.18s ease; padding: 0 !important; margin: 0 !important; }' +
    '.chess-more-wrap { margin: 0 !important; padding: 0 !important; }' +
    '.chess-more-wrap:hover .chess-caret, .chess-more-wrap.open .chess-caret { transform: rotate(180deg); }' +
    '.chess-more-dropdown { display: none; flex-direction: column; background-color: #111115 !important; border-left: 3px solid #2b2b36 !important; }' +
    '.chess-sidebar:hover .chess-more-wrap:hover .chess-more-dropdown, .chess-sidebar:hover .chess-more-wrap.open .chess-more-dropdown { display: flex; }' +
    '.chess-sub-link {' +
      'display: flex !important; align-items: center !important; height: 38px !important; padding: 0 18px 0 26px !important; color: #bbb !important;' +
      'background: transparent !important; border: none !important; text-decoration: none !important; font-size: 13px !important; font-weight: 600 !important; white-space: nowrap !important;' +
      'transition: background-color 0.15s ease, color 0.15s ease !important;' +
    '}' +
    '.chess-sub-link:hover, .chess-sub-link.active { background-color: #252530 !important; color: #7fffd4 !important; }' +
    '.chess-sub-link span { padding: 0 !important; margin: 0 !important; }' +
    '.chess-sub-link .nav-icon { font-size: 15px; min-width: 20px; text-align: center; margin-right: 12px !important; padding: 0 !important; }' +
    '.chess-alert-dot {' +
      'display: none; align-items: center; justify-content: center; background: #ff5252 !important; color: #ffffff !important;' +
      'font-size: 11px; font-weight: 900; min-width: 17px; height: 17px; border-radius: 50%;' +
      'padding: 0 4px !important; box-sizing: border-box; box-shadow: 0 0 8px rgba(255, 82, 82, 0.75) !important;' +
    '}' +
    'body { padding-left: 68px; }';
  (document.head || document.documentElement).appendChild(style);
  var links = [
    { href: 'index.html', icon: '🏠', label: 'Home' },
    { href: 'Play-Online.html', icon: HAND_PIECE_SVG, label: 'Play Online' },
    { href: 'Play-Bot.html', icon: '🤖', label: 'Play Bot' },
    { href: 'Variants.html', icon: '🎲', label: 'Variants' },
    {
      icon: '🧩',
      label: 'Puzzles',
      items: [
        { href: 'Puzzle.html', icon: '🧩', label: 'Puzzles' },
        { href: 'Puzzle-Rush.html', icon: '⚡', label: 'Puzzle Rush' },
        { href: 'Daily-Puzzle.html', icon: '📅', label: 'Daily Puzzle' }
      ]
    },
    { href: 'Puzzle-Maker.html', icon: '🛠️', label: 'Puzzle Studio' },
        { href: 'Blunder-Dojo.html', icon: '🎓', label: 'Blunder Dojo' },

   { href: 'Train.html', icon: '🎯', label: 'Training Center' },
      { href: 'Watch.html', icon: '🎬' , label: 'Watch Games' },
    { href: 'Leaderboard.html', icon: '🏆', label: 'Leaderboard' },
    { href: 'Friends.html', icon: '👥', label: 'Friends & Chat' },
    { href: 'Openings.html', icon: '📖', label: 'Openings' },
    { href: 'Analysis.html', icon: '🔍', label: 'Analysis' },
    { href: 'History-of-Chess.html', icon: '🏛️', label: 'History of Chess' },
    { href: 'Account.html', icon: '👤', label: 'Account' }
  ];

  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
var html = '';
  function mountSidebar() {
    if (document.querySelector('.chess-sidebar')) return;
    var nav = document.createElement('nav');
    nav.className = 'chess-sidebar';
    nav.setAttribute('aria-label', 'Chess Navigation');

   

    for (var i = 0; i < links.length; i++) {
      var item = links[i];

      if (item.items) {
        var groupActive = item.items.some(function(sub) {
          return currentPage.toLowerCase() === sub.href.toLowerCase();
        }) ? ' active' : '';

        html += '<div class="chess-more-wrap">' +
                  '<button type="button" class="chess-more-btn' + groupActive + '">' +
                    '<span class="nav-icon">' + item.icon + '</span>' +
                    '<span class="chess-nav-label"><span>' + item.label + '</span><span class="chess-caret">▼</span></span>' +
                  '</button>' +
                  '<div class="chess-more-dropdown">';

        for (var j = 0; j < item.items.length; j++) {
          var sub = item.items[j];
          var subActive = (currentPage.toLowerCase() === sub.href.toLowerCase()) ? ' active' : '';
          html += '<a href="' + sub.href + '" class="chess-sub-link' + subActive + '">' +
                    '<span class="nav-icon">' + sub.icon + '</span>' +
                    '<span>' + sub.label + '</span>' +
                  '</a>';
        }
        html += '</div></div>';
        continue;
      }

      var isActive = (currentPage.toLowerCase() === item.href.toLowerCase()) ? ' active' : '';
      var isFriends = item.href === 'Friends.html';
      var iconDot = isFriends ? '<span class="chess-alert-dot" id="friendsIconDot" style="position:absolute; top:-4px; right:-6px; font-size:9px; min-width:14px; height:14px;">!</span>' : '';
      var labelBadge = isFriends ? '<span class="chess-alert-dot" id="friendsAlertBadge">!</span>' : '';
      html += '<a href="' + item.href + '" class="chess-nav-link' + isActive + '">' +
                '<span class="nav-icon" style="position:relative;">' + item.icon + iconDot + '</span>' +
                '<span class="chess-nav-label"><span>' + item.label + '</span>' + labelBadge + '</span>' +
              '</a>';
    }

    nav.innerHTML = html;
    document.body.insertBefore(nav, document.body.firstChild);

    var moreBtns = nav.querySelectorAll('.chess-more-btn');
    for (var b = 0; b < moreBtns.length; b++) {
      moreBtns[b].addEventListener('click', function(e) {
        e.stopPropagation();
        this.parentElement.classList.toggle('open');
      });
    }

    nav.addEventListener('mouseleave', function() {
      var openDrops = nav.querySelectorAll('.chess-more-wrap.open');
      for (var k = 0; k < openDrops.length; k++) {
        openDrops[k].classList.remove('open');
      }
    });

    function updateSidebarAlerts() {
      var count = 0;
      try {
        if (window.ChessAuth && window.ChessAuth.getUser) {
          var u = window.ChessAuth.getUser();
          if (u && Array.isArray(u.friendRequests)) count = u.friendRequests.length;
        }
        if (!count) {
          var cur = (localStorage.getItem('chessSiteCurrentUser') || '').toLowerCase();
          var db = JSON.parse(localStorage.getItem('chessSiteUsersDB') || '{}');
          if (cur && db[cur] && Array.isArray(db[cur].friendRequests)) {
            count = db[cur].friendRequests.length;
          }
        }
      } catch (e) {}

      var iconDot = document.getElementById('friendsIconDot');
      var badge = document.getElementById('friendsAlertBadge');
      if (iconDot) iconDot.style.display = count > 0 ? 'inline-flex' : 'none';
      if (badge) {
        badge.style.display = count > 0 ? 'inline-flex' : 'none';
        badge.textContent = count > 0 ? String(count) : '!';
      }
    }
    updateSidebarAlerts();
    setInterval(updateSidebarAlerts, 2000);
  }

  if (document.body) {
    mountSidebar();
  } else {
    document.addEventListener('DOMContentLoaded', mountSidebar);
  }
})();



(function initMobileDrawerAndScaling() {
  var old = document.getElementById('club-mob-drawer-style');
  if (old) old.remove();

  var st = document.createElement('style');
  st.id = 'club-mob-drawer-style';
  st.textContent =
    '*, *::before, *::after { box-sizing: border-box !important; }\n' +
    'html, body { max-width: 100vw !important; overflow-x: hidden !important; }\n' +
    '#club-mob-nav-btn { display: none; position: fixed; top: 12px; left: 12px; z-index: 10002; width: 42px; height: 42px; border-radius: 10px; background: #1e1e24; color: #7fffd4; border: 1px solid #3c4043; font-size: 20px; font-weight: 900; cursor: pointer; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(0,0,0,0.5); }\n' +
    '#club-mob-backdrop { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 9998; }\n' +
    '@media (max-width: 900px) {\n' +
    '  body { padding: 66px 8px 24px 8px !important; margin: 0 !important; width: 100vw !important; }\n' +
    '  #club-mob-nav-btn { display: flex !important; }\n' +
    '  #authBar, #clubAuthBar, [id*="auth"] { max-width: calc(100vw - 68px) !important; font-size: 11.5px !important; top: 12px !important; right: 8px !important; }\n' +
    '  .chess-sidebar {\n' +
    '    top: 0 !important; bottom: auto !important; left: 0 !important; right: auto !important;\n' +
    '    width: 225px !important; height: 100vh !important; flex-direction: column !important;\n' +
    '    padding-top: 64px !important; border-right: 1px solid #3c4043 !important; border-top: none !important;\n' +
    '    transform: translateX(-105%) !important; transition: transform 0.22s ease !important;\n' +
    '    box-shadow: 10px 0 32px rgba(0,0,0,0.7) !important; z-index: 10001 !important;\n' +
    '  }\n' +
    '  .chess-sidebar.mob-open { transform: translateX(0) !important; }\n' +

    /* Force all main page wrappers & 2-column grids into a 100% single-column mobile stack */
    '  #botWidget, #rushWidget, #tacticsTrainerWidget, .tr-grid, .theater-grid, .home-hero, .ca-box, .hoc-wrap, .co-wrap, .home-wrap {\n' +
    '    display: flex !important; flex-direction: column !important; align-items: center !important;\n' +
    '    width: 100% !important; max-width: 100% !important; min-height: auto !important;\n' +
    '    padding: 12px 10px !important; margin: 0 auto 14px auto !important; gap: 12px !important;\n' +
    '  }\n' +
    '  #botWidget > div, #rushWidget > div, #tacticsTrainerWidget > div, .tr-grid > div, .theater-grid > div, .ca-panel, .pm-side, .vr-side {\n' +
    '    width: 100% !important; max-width: 100% !important; min-width: 0 !important;\n' +
    '  }\n' +

    /* 9x9 Coordinate Boards (Puzzle.html, Puzzle-Rush.html, Train.html): 18px rank gutter + 8 equal squares */
    '  #puzBoard, #rushBoard, #tr-board {\n' +
    '    width: min(92vw, 380px) !important; height: min(92vw, 380px) !important;\n' +
    '    grid-template-columns: 18px repeat(8, 1fr) !important;\n' +
    '    grid-template-rows: repeat(8, 1fr) 18px !important;\n' +
    '    margin: 0 auto !important;\n' +
    '  }\n' +
    '  #puzBoard > div, #rushBoard > div, #tr-board > div {\n' +
    '    width: 100% !important; height: 100% !important; min-width: 0 !important; min-height: 0 !important;\n' +
    '    font-size: clamp(20px, 6.4vw, 32px) !important; line-height: 1 !important;\n' +
    '  }\n' +

    /* 8x8 CSS Grid Boards (Analysis.html, Watch.html, index.html Theater, Blunder-Dojo.html) */
    '  .pm-board, .vr-board, #theaterBoard, .ca-board, #board {\n' +
    '    width: min(92vw, 380px) !important; height: min(92vw, 380px) !important;\n' +
    '    grid-template-columns: repeat(8, 1fr) !important; grid-template-rows: repeat(8, 1fr) !important;\n' +
    '    margin: 0 auto !important;\n' +
    '  }\n' +
    '  .pm-sq, .vr-sq, #theaterBoard > div, .ca-sq, .sq {\n' +
    '    width: 100% !important; height: 100% !important; font-size: clamp(20px, 6.4vw, 32px) !important;\n' +
    '  }\n' +

    /* 8x8 HTML Table Boards (Play-Bot.html, Play-Online.html) */
    '  #tbl, #reportOverlay { width: min(92vw, 380px) !important; height: min(92vw, 380px) !important; margin: 0 auto !important; }\n' +
    '  #tbl td {\n' +
    '    width: calc(min(92vw, 380px) / 8) !important; height: calc(min(92vw, 380px) / 8) !important;\n' +
    '    font-size: clamp(20px, 6.4vw, 32px) !important; line-height: 1 !important;\n' +
    '  }\n' +
    '  .ca-eval { width: min(92vw, 380px) !important; height: 18px !important; flex-direction: row !important; }\n' +
    '  .ca-eval-w { top: 0 !important; bottom: 0 !important; left: 0 !important; right: auto !important; height: 100% !important; }\n' +

    /* Clean wrapping buttons & compact scrollable move lists */
    '  .ca-row, .theater-controls, .co-filters, .hoc-filters { flex-wrap: wrap !important; gap: 6px !important; width: 100% !important; }\n' +
    '  button, .ca-btn, .th-btn, .co-filter-btn, .hoc-tab { min-height: 38px !important; font-size: 13px !important; }\n' +
    '  .home-hero-btns, .theater-cta-row, .hoc-grid, .co-deck { grid-template-columns: 1fr !important; width: 100% !important; }\n' +
    '  .theater-moves, .ca-moves, #pgnBox { max-height: 110px !important; }\n' +
    '  #co-search { max-width: 100% !important; }\n' +
    '}\n';
  (document.head || document.documentElement).appendChild(st);

  if (!document.getElementById('club-mob-nav-btn')) {
    var btn = document.createElement('button');
    btn.id = 'club-mob-nav-btn';
    btn.type = 'button';
    btn.textContent = '☰';

    var bg = document.createElement('div');
    bg.id = 'club-mob-backdrop';

    function setDrawer(open) {
      var sb = document.querySelector('.chess-sidebar');
      if (!sb) return;
      sb.classList.toggle('mob-open', open);
      bg.style.display = open ? 'block' : 'none';
      btn.textContent = open ? '✕' : '☰';
    }

    btn.onclick = function() {
      var sb = document.querySelector('.chess-sidebar');
      setDrawer(sb && !sb.classList.contains('mob-open'));
    };
    bg.onclick = function() { setDrawer(false); };

    document.body.appendChild(bg);
    document.body.appendChild(btn);
  }
})();

(function autoFitWideBoards() {
  function fit() {
    var mob = window.innerWidth <= 900;
    var maxW = window.innerWidth - 32;
    document.querySelectorAll('div, table').forEach(function(el) {
      if (el.id === 'botWidget' || el.id === 'rushWidget' || el.id === 'tacticsTrainerWidget') return;
      var style = el.getAttribute('style') || '';
      if (style.indexOf('534px') !== -1 || style.indexOf('512px') !== -1 || el.id === 'tbl') {
        el.style.zoom = (mob && 534 > maxW) ? (maxW / 534).toFixed(3) : '';
        el.style.margin = '0 auto';
      }
    });
  }
  window.addEventListener('resize', fit);
  setInterval(fit, 400);
  fit();
})();

