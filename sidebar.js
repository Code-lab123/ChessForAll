(function() {
  // 1. Apply Saved Board Theme Globally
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

  // 2. Inject Sidebar CSS
  var style = document.createElement('style');
  style.textContent = `
    .chess-sidebar {
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
      width: 60px;
      background-color: #16161b;
      border-right: 1px solid #3c4043;
      font-family: system-ui, -apple-system, sans-serif;
      overflow-x: hidden;
      overflow-y: auto;
      transition: width 0.22s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.22s ease;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      padding: 12px 0;
      box-sizing: border-box;
    }
    .chess-sidebar:hover {
      width: 220px;
      box-shadow: 6px 0 24px rgba(0, 0, 0, 0.65);
    }
    .chess-sidebar-header {
      display: flex;
      align-items: center;
      height: 44px;
      padding: 0 18px;
      margin-bottom: 10px;
      border-bottom: 1px solid #2b2b36;
      color: #7fffd4;
      font-weight: 800;
      font-size: 24px;
      white-space: nowrap;
      user-select: none;
    }
    .chess-sidebar-header .nav-icon {
      min-width: 24px;
      text-align: center;
    }
    .chess-nav-link, .chess-more-btn {
      display: flex;
      align-items: center;
      width: 100%;
      height: 44px;
      padding: 0 18px;
      color: #e0e0e0;
      background: transparent;
      border: none;
      text-decoration: none;
      font-family: inherit;
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
      border-left: 3px solid transparent;
      cursor: pointer;
      box-sizing: border-box;
      text-align: left;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .chess-nav-link:hover,
    .chess-nav-link.active,
    .chess-more-btn:hover {
      background-color: #2b2b36;
      color: #7fffd4;
      border-left-color: #7fffd4;
    }
    .chess-nav-link .nav-icon,
    .chess-more-btn .nav-icon {
      font-size: 19px;
      min-width: 24px;
      text-align: center;
      margin-right: 16px;
      display: inline-block;
    }
    .chess-nav-label {
      opacity: 0;
      transition: opacity 0.15s ease;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex: 1;
    }
    .chess-sidebar:hover .chess-nav-label {
      opacity: 1;
    }
    .chess-more-dropdown {
      display: none;
      flex-direction: column;
      background-color: #111115;
      border-left: 3px solid #2b2b36;
    }
    .chess-more-wrap:hover .chess-more-dropdown,
    .chess-more-wrap.open .chess-more-dropdown {
      display: flex;
    }
    .chess-sub-link {
      display: flex;
      align-items: center;
      height: 38px;
      padding: 0 18px 0 26px;
      color: #bbb;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      white-space: nowrap;
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .chess-sub-link:hover,
    .chess-sub-link.active {
      background-color: #252530;
      color: #7fffd4;
    }
    .chess-sub-link .nav-icon {
      font-size: 15px;
      min-width: 20px;
      text-align: center;
      margin-right: 12px;
    }
    body {
      padding-left: 68px;
    }
  `;
  document.head.appendChild(style);

  // 3. Main Navigation Links
  var links = [
    { href: 'index.html', icon: '🏠', label: 'Home' },
    { href: 'Openings.html', icon: '📖', label: 'Openings' },
    { href: 'Play-Bot.html', icon: '🤖', label: 'Play Bot' },
    { href: 'Analysis.html', icon: '🔍', label: 'Analysis' },
    { href: 'Puzzle.html', icon: '🧩', label: 'Puzzles' },
    { href: 'Helpfull-Tips.html', icon: '💡', label: 'Helpful Tips' },
    { href: 'History-of-Chess.html', icon: '🏛️', label: 'History of Chess' },
    { href: 'Account.html', icon: '👤', label: 'Account' }
  ];

  // 4. "More" (•••) Dropdown Links
  var moreLinks = [
    { href: 'Leaderboard.html', icon: '🏆', label: 'Leaderboard' },
    { href: 'Account.html#friends', icon: '👥', label: 'Friends & Chat' }
  ];

  var currentPage = window.location.pathname.split('/').pop() || 'index.html';

  function mountSidebar() {
    if (document.querySelector('.chess-sidebar')) return;
    var nav = document.createElement('nav');
    nav.className = 'chess-sidebar';
    nav.setAttribute('aria-label', 'Chess Navigation');

    var html = '<div class="chess-sidebar-header">' +
               '<span class="nav-icon">♚</span>' +
               '</div>';

    for (var i = 0; i < links.length; i++) {
      var item = links[i];
      var isActive = (currentPage.toLowerCase() === item.href.toLowerCase()) ? ' active' : '';
      html += '<a href="' + item.href + '" class="chess-nav-link' + isActive + '">' +
              '<span class="nav-icon">' + item.icon + '</span>' +
              '<span class="chess-nav-label">' + item.label + '</span>' +
              '</a>';
    }

    // Three-Dots "More" Dropdown Menu
    html += '<div class="chess-more-wrap" id="chessMoreWrap">' +
            '<button type="button" class="chess-more-btn" id="chessMoreBtn">' +
            '<span class="nav-icon" style="letter-spacing:1px; font-weight:900;">•••</span>' +
            '<span class="chess-nav-label"><span>More</span><span style="font-size:11px; color:#888;">▾</span></span>' +
            '</button>' +
            '<div class="chess-more-dropdown">';

    for (var m = 0; m < moreLinks.length; m++) {
      var sub = moreLinks[m];
      var subBase = sub.href.split('#')[0];
      var subActive = (currentPage.toLowerCase() === subBase.toLowerCase() && sub.href.indexOf('#') === -1) ? ' active' : '';
      html += '<a href="' + sub.href + '" class="chess-sub-link' + subActive + '">' +
              '<span class="nav-icon">' + sub.icon + '</span>' +
              '<span class="chess-nav-label">' + sub.label + '</span>' +
              '</a>';
    }

    html += '</div></div>';

    nav.innerHTML = html;
    document.body.insertBefore(nav, document.body.firstChild);

    var moreWrap = document.getElementById('chessMoreWrap');
    var moreBtn = document.getElementById('chessMoreBtn');
    if (moreBtn && moreWrap) {
      moreBtn.onclick = function() {
        moreWrap.classList.toggle('open');
      };
    }
  }

  if (document.body) {
    mountSidebar();
  } else {
    document.addEventListener('DOMContentLoaded', mountSidebar);
  }
})();
