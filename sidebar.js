(function() {
  // 1. Inject Sidebar CSS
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
      overflow: hidden;
      transition: width 0.22s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.22s ease;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      padding: 12px 0;
      box-sizing: border-box;
    }
    .chess-sidebar:hover {
      width: 215px;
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
      font-size: 16px;
      white-space: nowrap;
      text-decoration: none;
    }
    .chess-sidebar-header .nav-icon {
      font-size: 22px;
      min-width: 24px;
      text-align: center;
      margin-right: 16px;
    }
    .chess-nav-link {
      display: flex;
      align-items: center;
      height: 44px;
      padding: 0 18px;
      color: #e0e0e0;
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
      border-left: 3px solid transparent;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .chess-nav-link:hover,
    .chess-nav-link.active {
      background-color: #2b2b36;
      color: #7fffd4;
      border-left-color: #7fffd4;
    }
    .chess-nav-link .nav-icon {
      font-size: 19px;
      min-width: 24px;
      text-align: center;
      margin-right: 16px;
      display: inline-block;
    }
    .chess-nav-label {
      opacity: 0;
      transition: opacity 0.15s ease;
    }
    .chess-sidebar:hover .chess-nav-label {
      opacity: 1;
    }
    body {
      padding-left: 68px;
    }
  `;
  document.head.appendChild(style);

  // 2. Define Your Navigation Links (edit here anytime to update all pages)
  var links = [
    { href: 'index.html', icon: '🏠', label: 'Home' },
    { href: 'Openings.html', icon: '📖', label: 'Openings' },
    { href: 'Play-Bot.html', icon: '🤖', label: 'Play Bot' },
    { href: 'Analysis.html', icon: '🔍', label: 'Analysis' },
    { href: 'Puzzle.html', icon: '🧩', label: 'Puzzles' },
    { href: 'Helpfull-Tips.html', icon: '💡', label: 'Helpful Tips' },
    { href: 'History-of-Chess.html', icon: '🏛️', label: 'History of Chess' }
  ];

  // 3. Detect Current Page for Auto-Highlight
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';

  // 4. Build & Inject Sidebar
  function mountSidebar() {
    if (document.querySelector('.chess-sidebar')) return;
    var nav = document.createElement('nav');
    nav.className = 'chess-sidebar';
    nav.setAttribute('aria-label', 'Chess Tools Navigation');

    var html = '<a href="index.html" class="chess-sidebar-header">' +
               '<span class="nav-icon">♟</span>' +
               '<span class="chess-nav-label">Chess Tools</span>' +
               '</a>';

    for (var i = 0; i < links.length; i++) {
      var item = links[i];
      var isActive = (currentPage.toLowerCase() === item.href.toLowerCase()) ? ' active' : '';
      html += '<a href="' + item.href + '" class="chess-nav-link' + isActive + '">' +
              '<span class="nav-icon">' + item.icon + '</span>' +
              '<span class="chess-nav-label">' + item.label + '</span>' +
              '</a>';
    }

    nav.innerHTML = html;
    document.body.insertBefore(nav, document.body.firstChild);
  }

  if (document.body) {
    mountSidebar();
  } else {
    document.addEventListener('DOMContentLoaded', mountSidebar);
  }
})();
