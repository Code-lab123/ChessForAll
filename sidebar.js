(function injectGlobalMobileFixes() {
  const applyResponsiveOverrides = () => {
    const w = window.innerWidth;
    const isTablet = w <= 1040;
    const isMobile = w <= 680;

    // 0. Play-Online and Play-Bot bring their own phone layout: undo wide-screen sizes and leave them alone
    if (isMobile && document.getElementById('cfa-mobile-play')) {
      document.body.style.removeProperty('padding');
      document.body.style.removeProperty('overflow-x');
      document.querySelectorAll('#tbl, #onlineBoard').forEach((b) => {
        [b, b.parentElement].forEach((el) => {
          el.style.removeProperty('width');
          el.style.removeProperty('height');
        });
      });
      const bw = document.getElementById('botWidget');
      if (bw && bw.dataset.origGtc) {
        bw.style.setProperty('grid-template-columns', bw.dataset.origGtc);
        bw.style.removeProperty('padding');
        bw.style.removeProperty('min-height');
        Array.from(bw.children).forEach((child) => {
          if (child.id && child.id.toLowerCase().includes('modal')) return;
          ['width', 'max-width', 'margin'].forEach((k) => child.style.removeProperty(k));
        });
      }
      return;
    }

    // 1. Stack 2-column board + sidebar layouts on <= 1040px (beats inline !important)
    document.querySelectorAll('[style*="grid-template-columns"]').forEach((el) => {
      const gtc = el.style.gridTemplateColumns || '';
      if (el.id === 'botWidget' && !isTablet) {
        ['grid-template-columns', 'min-height', 'padding', 'gap'].forEach((k) => el.style.removeProperty(k));
        Array.from(el.children).forEach((c) => { if (c.id !== 'promoModal') ['width', 'max-width', 'margin'].forEach((k) => c.style.removeProperty(k)); });
      } else if (/^(4|5|6)\d\dpx\s+1fr/.test(gtc.trim())) {
        if (!el.dataset.origGtc) el.dataset.origGtc = gtc;
        el.style.setProperty('grid-template-columns', isTablet ? '1fr' : el.dataset.origGtc, 'important');
        el.style.setProperty('min-height', isTablet ? 'auto' : 'calc(100vh - 104px)', 'important');
        el.style.setProperty('padding', isMobile ? '12px' : isTablet ? '16px' : '24px', 'important');
        Array.from(el.children).forEach((child) => {
          if (child.id && child.id.toLowerCase().includes('modal')) return;
          child.style.setProperty('width', isTablet ? '100%' : '', isTablet ? 'important' : '');
          child.style.setProperty('max-width', isTablet ? '540px' : '', isTablet ? 'important' : '');
          child.style.setProperty('margin', isTablet ? '0 auto' : '', isTablet ? 'important' : '');
        });
      }
      // 2. Wrap 4-column stat/bot grids to 2 columns on phones
      if (isMobile && gtc.includes('repeat(4') && !el.closest('#tacticsTrainerWidget')) {
        if (!el.dataset.origGtc4) el.dataset.origGtc4 = gtc;
        el.style.setProperty('grid-template-columns', 'repeat(2, minmax(0, 1fr))', 'important');
      } else if (!isMobile && el.dataset.origGtc4) {
        el.style.setProperty('grid-template-columns', el.dataset.origGtc4, 'important');
      }
      // 3. Scale 9x9 coordinate boards (Puzzle, Daily-Puzzle, etc.) on phones
      if (isMobile && /repeat\(8,\s*6\dpx\)/.test(gtc)) {
        if (!el.dataset.origBoardGtc) {
          el.dataset.origBoardGtc = gtc;
          el.dataset.origBoardGtr = el.style.gridTemplateRows;
        }
        el.style.setProperty('width', 'min(92vw, 400px)', 'important');
        el.style.setProperty('height', 'min(92vw, 400px)', 'important');
        el.style.setProperty('grid-template-columns', '18px repeat(8, 1fr)', 'important');
        el.style.setProperty('grid-template-rows', 'repeat(8, 1fr) 18px', 'important');
      } else if (!isMobile && el.dataset.origBoardGtc) {
        el.style.setProperty('width', '534px', 'important');
        el.style.setProperty('height', '534px', 'important');
        el.style.setProperty('grid-template-columns', el.dataset.origBoardGtc, 'important');
        el.style.setProperty('grid-template-rows', el.dataset.origBoardGtr, 'important');
      }
    });

    // 4. Scale <table> boards (Play-Bot, Play-Online, Variants) on phones
    document.querySelectorAll('#tbl, #onlineBoard, .vr-board').forEach((tbl) => {
      if (tbl.id === 'onlineBoard') { // sized by Play-Online's own styles
        [tbl, tbl.parentElement].forEach((el) => { el.style.removeProperty('width'); el.style.removeProperty('height'); });
        return;
      }
      tbl.style.setProperty('width', isMobile ? 'min(90vw, 400px)' : 'var(--bd, 512px)', 'important');
      tbl.style.setProperty('height', isMobile ? 'min(90vw, 400px)' : 'var(--bd, 512px)', 'important');
      if (tbl.parentElement) {
        tbl.parentElement.style.setProperty('width', isMobile ? 'min(90vw, 400px)' : 'calc(var(--bd, 512px) + 6px)', 'important');
      }
    });

    // 5. Mobile body clearance
    if (isMobile) {
      document.body.style.setProperty('padding', '62px 10px 18px 10px', 'important');
      document.body.style.setProperty('overflow-x', 'hidden', 'important');
    } else {
      document.body.style.removeProperty('padding');
      document.body.style.removeProperty('overflow-x');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyResponsiveOverrides);
  } else {
    applyResponsiveOverrides();
  }
  window.addEventListener('resize', applyResponsiveOverrides);
})();

/* One look for every page: same width, same spacing, same title bar, same cards and buttons.
   It is added last, so it wins over the older styles inside each page. */
(function oneLook() {
  var PAGE = (location.pathname.split('/').pop() || 'index').replace(/\.html$/i, '').toLowerCase() || 'index';
  // Small nudges so the first thing on every page starts at the same height, below the log in button
  var TOPS = { index: -24, variants: -4, 'bot-maker': -4, 'blunder-dojo': -4, 'puzzle-maker': -30, train: -6, 'practice-plan': 30, openings: -30, 'opening-explorer': -8, 'repertoire-builder': -8, 'chess-rules': 30, 'history-of-chess': -30, friends: 34, classroom: -8, legal: 34, account: 34, leaderboard: -42, analysis: 58, watch: 58, puzzle: 58, 'puzzle-rush': 58, 'play-bot': 58, 'play-online': 40, arena: -14, insights: -14, 'daily-puzzle': -14, 'guess-elo': -14 };
  // Pages with a title bar: on computers the bar sits beside the account button, which saves a lot of room
  var BESIDE = 'variants,bot-maker,blunder-dojo,puzzle-maker,train,practice-plan,openings,opening-explorer,repertoire-builder,history-of-chess,classroom,arena,insights'.split(',');
  var HEADS = '.ar-hero,.bd-top,.bm-header,.rules-hero,.cl-header,.hoc-hero,.in-hero,.legal-hero,.co-hero,.oe-header,.pp-hero,.pm-header,.rb-top,.tr-hero,.vr-header,.ls-hero';
  var each = function(list, add) { return list.split(',').map(function(s) { return s + add; }).join(','); };
  var WRAPS = '.ar-wrap,.bd-wrap,.bm-wrap,.co-wrap,.cl-wrap,.dp-wrap,.ge-wrap,.hoc-wrap,.in-wrap,.oe-wrap,.online-wrap,.pp-wrap,.pm-wrap,.rb-wrap,.tr-wrap,.vr-wrap,.ls-wrap,.home-wrap,.theater-wrap,.ca-box';
  var READ = '.rules-wrap,.legal-wrap,.account-wrap,.friends-wrap,.lb-wrap,.opening-wrapper';
  var CARDS = '.ar-card,.bd-card,.bm-card,.rules-card,.rules-toc,.cl-card,.card,.hoc-card,.in-card,.lb-card,.legal-card,.oe-board-card,.oe-panel,.online-card,.pp-focus,.pp-card,.pp-metric,.pm-card,.rb-card,.vr-card,.account-card,.dp-wrap,.ge-wrap,.ca-box,.theater-wrap,.ls-tree-card,.ls-stage-card';
  var BTNS = '.ar-btn,.bd-btn,.bm-btn-mint,.bm-btn-dark,.bm-btn-danger,.cl-btn,.dp-btn,.btn,.btn-sm,.btn-danger-sm,.ge-btn,.oe-btn,.pm-btn,.rb-btn,.tr-btn,.vr-btn,.ca-btn,.th-btn,.ls-btn,.co-filter-btn,.btn-find,.btn-resign,.view-btn,.btn-primary,.btn-secondary,.btn-danger,.btn-review-game,.pp-btn,.in-btn';
  // The board's size on one page: the screen height minus everything above and below the board
  var fit = function(page, rest, most) { return 'html[data-page="' + page + '"]{--bd:max(340px,min(' + most + 'px,calc(100vh - ' + rest + 'px)));}'; };
  var css =
    WRAPS + '{max-width:1220px !important;margin-left:auto !important;margin-right:auto !important;}' +
    READ + '{max-width:960px !important;margin-left:auto !important;margin-right:auto !important;}' +
    HEADS + '{background:linear-gradient(135deg,#1b1d26 0%,#161820 100%) !important;border:1px solid rgba(127,255,212,0.24) !important;border-radius:14px !important;padding:12px 18px !important;margin:0 0 14px !important;box-shadow:none !important;box-sizing:border-box;}' +
    each(HEADS + ',.lb-header,.online-header', ' h1') + ',.bd-title,.cl-title,.pm-title,.vr-title,.lb-title,.online-title,.profile-title{font-size:22px !important;line-height:1.25 !important;font-weight:900 !important;color:#7fffd4 !important;margin:0 !important;letter-spacing:0 !important;}' +
    each(HEADS, ' p') + '{margin:3px 0 0 !important;font-size:13px !important;line-height:1.45 !important;color:#aab0bd !important;max-width:none !important;}' +
    CARDS + '{border-radius:14px !important;}' +
    BTNS + '{border-radius:9px !important;min-height:40px;font-family:inherit;}' +
    '.opening-wrapper{font-family:inherit !important;margin-top:0 !important;margin-bottom:0 !important;line-height:1.55 !important;padding-left:0 !important;padding-right:0 !important;}' +
    '.opening-wrapper .openings{font-size:22px !important;font-weight:900 !important;color:#7fffd4 !important;letter-spacing:0 !important;margin:0 0 10px !important;}' +
    '.opening-wrapper .openings::before{color:#ffd54f !important;}' +
    '.opening-wrapper .intro-box{border-left-color:#7fffd4 !important;background:#1e1e24 !important;padding:12px 16px !important;margin-bottom:14px !important;}' +
    '.opening-wrapper .SubTitle1{font-size:17px !important;font-weight:800 !important;color:#ffd54f !important;margin:16px 0 8px !important;padding-bottom:5px !important;}' +
    '.opening-wrapper ol.move-list{gap:6px !important;}' +
    '.opening-wrapper ol.move-list li{background:#1e1e24 !important;border-color:#3c4043 !important;padding:8px 14px !important;}' +
    '.opening-wrapper ol.move-list li:hover{border-color:#7fffd4 !important;}' +
    '.opening-wrapper .move-badge{background:rgba(127,255,212,0.14) !important;color:#7fffd4 !important;}' +
    '.opening-wrapper .objectives-grid{gap:12px !important;margin-top:12px !important;}' +
    '.opening-wrapper .obj-card{background:#1e1e24 !important;border-color:#3c4043 !important;border-radius:14px !important;padding:14px 16px !important;}' +
    '.friends-wrap{padding-top:0 !important;}' +
    '@media (min-width:681px){' +
      'html:is([data-page="play-bot"],[data-page="puzzle"],[data-page="puzzle-rush"],[data-page="watch"],[data-page="analysis"]) body{padding-right:18px !important;}' +
      '.online-header{margin-bottom:8px !important;padding-bottom:8px !important;} #liveLobbyStrip{margin-bottom:8px !important;}' +
      Object.keys(TOPS).map(function(p) { return 'html[data-page="' + p + '"] :is(' + WRAPS + ',' + READ + '),html[data-page="' + p + '"] :is(#tacticsTrainerWidget,#rushWidget,#botWidget){margin-top:' + TOPS[p] + 'px !important;}'; }).join('') +
      '.opening-wrapper{margin-top:50px !important;}' +
    '}' +
    '@media (min-width:961px){' +
      BESIDE.map(function(p) { var h = 'html[data-page="' + p + '"] '; return h + ':is(' + WRAPS + '){margin-top:' + (TOPS[p] - 46) + 'px !important;}' + h + ':is(' + HEADS + '){margin:0 var(--pill) 12px 0 !important;padding-top:8px !important;padding-bottom:8px !important;min-height:54px;}'; }).join('') +
      // Room for the account button (the log in button is wider), less whatever space is already free at the side
      ':root{--pill:max(0px,calc(190px - max(0px,(100vw - 1326px) / 2)));} :root:has(#chessUserBadge){--pill:max(0px,calc(112px - max(0px,(100vw - 1326px) / 2)));}' +
      'html[data-page="practice-plan"] #cfaClassAssignBanner{margin:0 var(--pill) 12px 0 !important;}' +
      'html:is([data-page="opening-explorer"],[data-page="repertoire-builder"]) :is(.oe-header,.rb-top) p{display:none;}' +
      '.tr-wrap{gap:12px !important;} html[data-page="train"] .tr-hero{margin-bottom:0 !important;}' +
      'html[data-page="variants"] .vr-header{flex-direction:row !important;align-items:center !important;gap:20px !important;} .vr-header>:first-child{flex:0 1 auto;} .vr-picker-wrap{flex:1;width:auto !important;min-width:300px;}' +
      '.watch-tabs{margin:-58px 0 26px !important;}' +
    '}' +
    /* Computers: boards are as tall as the screen allows, so you can see the whole board without scrolling */
    '@media (min-width:1041px){' +
      fit('play-bot', 190, 512) + fit('variants', 212, 512) + fit('train', 202, 480) + fit('watch', 252, 480) + fit('daily-puzzle', 192, 560) + fit('analysis', 212, 560) + fit('guess-elo', 180, 520) + fit('blunder-dojo', 160, 440) + fit('opening-explorer', 212, 520) + fit('repertoire-builder', 200, 520) + fit('play-online', 232, 600) +
      '#botWidget#botWidget{grid-template-columns:calc(var(--bd) + 10px) 1fr !important;padding:18px 20px !important;min-height:0 !important;align-items:start !important;gap:22px !important;}' +
      '#botWidget .bot-side-col{gap:9px !important;} #botWidget .bot-profile{padding-bottom:8px !important;} #botWidget #trashTalkBox{min-height:42px !important;padding:8px 12px !important;} #botWidget #botSelectorCard{gap:6px !important;padding:8px 10px !important;}' +
      'body.bot-pregame #botWidget #pgnBox{display:none;} #botWidget #reportOverlay{width:var(--bd) !important;height:var(--bd) !important;}' +
      '#botWidget #tbl td{width:calc(var(--bd) / 8) !important;height:calc((var(--bd) - 6px) / 8) !important;line-height:1 !important;font-size:calc(var(--bd) * 0.082) !important;}' +
      '#onlineBoard{width:var(--bd) !important;height:var(--bd) !important;grid-template-columns:repeat(8,1fr) !important;grid-template-rows:repeat(8,1fr) !important;} #onlineBoard .o-sq{width:auto !important;height:auto !important;min-width:0;min-height:0;font-size:calc(var(--bd) * 0.082) !important;} .board-col{flex:0 0 calc(var(--bd) + 6px) !important;}' +
      '.vr-side{max-width:none !important;} .vr-card{flex-wrap:nowrap !important;}' +
      '.tr-grid{grid-template-columns:auto 1fr !important;}' +
      '.theater-grid{grid-template-columns:calc(var(--bd) + 28px) 1fr !important;} .theater-board-box{width:calc(var(--bd) + 28px) !important;} #theaterBoard{width:var(--bd) !important;height:var(--bd) !important;}' +
      '.dp-board-col,.dp-board-wrap,.ca-board-col,.ca-board-wrap,.ge-board-col,.ge-board,.bd-board-box{width:var(--bd) !important;} .dp-board-wrap,.ca-board-wrap,.ge-board,.bd-board-box{height:var(--bd) !important;}' +
      '.oe-main{grid-template-columns:calc(var(--bd) + 66px) 1fr !important;} .oe-board{max-width:var(--bd) !important;} .rb-main{grid-template-columns:calc(var(--bd) + 34px) 1fr !important;} .rb-board{max-width:var(--bd) !important;}' +
    '}' +
    /* The same small contact line at the bottom of every page */
    'body>hr,body>br{display:none !important;}' +
    '#contact{text-align:center !important;color:#888 !important;font-size:12px !important;line-height:1.5;margin:14px auto !important;padding:0 12px !important;}' +
    '@media (min-width:961px){html[data-page=\"lessons\"] body{padding-top:12px !important;padding-bottom:0 !important;}' +
      'html[data-page=\"lessons\"] .ls-hero{margin:0 var(--pill) 10px 0 !important;padding:5px 16px !important;min-height:48px;}}' +
    /* Openings: a tidy list instead of big picture cards */
    '.co-hero{margin-bottom:12px !important;} .co-filters{margin-bottom:10px !important;}' +
    '.co-deck{grid-template-columns:repeat(auto-fill,minmax(265px,1fr)) !important;gap:10px !important;}' +
    '.co-item{flex-direction:row !important;align-items:stretch;border-radius:12px !important;}' +
    '.co-art{width:72px !important;height:auto !important;min-height:72px;flex-shrink:0;border-bottom:0 !important;border-right:1px solid #3c4043;background-size:36px 36px !important;background-position:0 0,0 18px,18px -18px,-18px 0 !important;}' +
    '.co-emblem{width:44px !important;height:44px !important;font-size:1.7rem !important;border-width:2px !important;}' +
    '.co-meta{flex:1;min-width:0;position:relative;padding:9px 12px !important;gap:2px !important;justify-content:center;}' +
    '.co-title{font-size:14.5px !important;line-height:1.25;} .co-pill{margin-top:3px !important;padding:1px 7px !important;}' +
    /* Long reading pages: tap a heading to open it */
    '.cfa-fold h2{cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;box-sizing:border-box;}' +
    '.cfa-fold h2::after{content:"+";font-size:24px;line-height:1;color:#ffd54f;flex-shrink:0;}' +
    '.cfa-fold.cfa-open h2::after{content:"\\2212";}' +
    '.cfa-fold:not(.cfa-open){padding-top:4px !important;padding-bottom:4px !important;margin-bottom:8px !important;}' +
    '.cfa-fold:not(.cfa-open) h2{margin:0 !important;padding:0 !important;border-bottom:0 !important;}' +
    '.cfa-fold:not(.cfa-open)>:not(h2){display:none !important;}' +
    '.rules-hero{margin-bottom:12px !important;} .rules-toc{margin-bottom:12px !important;}' +
    '#clFeedback:empty{display:none;} #chessUserBadge button{min-height:0 !important;} .theater-board-box,.ca-stage{min-width:0;}' +
    '@media (max-width:680px){' +
      // No button, dropdown or number left alone on its own line
      '.dp-btn-row:has(#dp-share-btn){display:grid !important;grid-template-columns:1fr 1fr;}' +
      '.ca-board-col .ca-row{flex-wrap:nowrap !important;} .ca-board-col .ca-row .ca-btn{flex:1 1 0 !important;min-width:0 !important;}' +
      '.theater-top>div:last-child{display:grid !important;grid-template-columns:1fr 1fr;gap:6px;width:100%;} .theater-top>div:last-child>.th-btn-accent{grid-column:1 / -1;}' +
      '#immortalControls{display:grid !important;grid-template-columns:1fr 1.1fr 1fr 1.35fr;} #immortalControls .th-btn{white-space:nowrap;padding:0 2px !important;font-size:12px !important;}' +
      'div:has(>#puzDiff){flex:1 1 100% !important;min-width:0 !important;width:100%;display:flex !important;flex-wrap:nowrap !important;} #puzDiff,#puzThemeFilter{min-width:0 !important;width:0 !important;padding:6px 4px !important;} #puzDiff{flex:1.08 1 0 !important;} #puzThemeFilter{flex:1 1 0 !important;} #nextPuzBtn{white-space:nowrap;font-size:12px !important;}' +
      '.stats-grid>.stat-box:last-child:nth-child(odd),.in-kpi:last-child:nth-child(odd){grid-column:1 / -1;}' +
      '.bm-wrap #bmRosterSearch,.pm-feed-bar #feed-search-inp{width:100% !important;flex:1 1 100% !important;max-width:none !important;} .pm-feed-bar>div{width:100%;} .pm-feed-bar .pm-select{flex:1 1 40%;min-width:0;}' +
      '.in-hero>div:last-child{display:grid !important;grid-template-columns:1fr 1fr;gap:6px;width:100%;} .in-hero .in-filter{width:100%;min-width:0;min-height:40px;}' +
      '.pp-hero>:last-child{display:grid !important;grid-template-columns:repeat(3,1fr);gap:6px !important;width:100%;} .pp-hero>:last-child>*{padding:0 2px !important;font-size:11.5px !important;white-space:nowrap;justify-content:center;text-align:center;}' +
      '.pm-header>div:last-child{display:flex;gap:6px;width:100%;} .pm-header>div:last-child>.pm-tab{flex:1;padding:0 4px !important;white-space:nowrap;}' +
      '.friends-wrap .heading{font-size:15px;flex-wrap:nowrap;} .friends-wrap .heading .btn-sm{white-space:nowrap;flex-shrink:0;} .cl-header{flex-wrap:nowrap !important;} .cl-header .cl-btn{flex-shrink:0;} #avatarUrlInput,#avatarUrlInput+button{min-height:36px !important;} #bd-filter{min-height:36px;}' +
      '#ls-overall-sub,.vr-header h1+div,.cl-header h1+div,.bd-top h1+div,.ar-hero>div>div+div{display:none !important;}' +
      '.lb-controls{display:grid !important;grid-template-columns:repeat(3,1fr);gap:6px !important;} .lb-controls .lb-tab{padding:0 4px !important;font-size:12px !important;justify-content:center;} .lb-header{position:relative;} .lb-controls .lb-tab:last-child{position:absolute;top:0;right:0;width:36px;min-height:36px;}' +
      ':is(' + WRAPS + ',' + READ + '){margin-top:6px !important;padding-top:0 !important;}' +
      '.online-wrap{margin-top:0 !important;} .ca-box,.dp-wrap,.ge-wrap,.theater-wrap{padding-top:10px !important;}' +
      '.rules-toc,.cfa-hide-phone,#contact{display:none !important;}' +
      '.acc-tabs{flex-wrap:nowrap !important;overflow-x:auto;scrollbar-width:none;} .acc-tabs::-webkit-scrollbar{display:none;} .acc-tabs>*{flex:none !important;white-space:nowrap;}' +
      '.bot-showcase-card .bsc-bars{display:none !important;}' +
      '.opening-wrapper .move-list>li{min-height:0 !important;padding-top:10px !important;padding-bottom:10px !important;margin-bottom:6px !important;}' +
      '.ge-wrap{padding-bottom:10px !important;margin-bottom:0 !important;} .cfa-op-clickable{position:relative;} .cfa-op-eye{position:absolute !important;top:9px;right:10px;margin:0 !important;}' +
      '.co-item .co-sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;} .why-header p{display:none;} .why-pillar{padding:12px 14px !important;} .why-pillars{gap:8px !important;}' +
      '.co-item,.co-art{min-height:46px !important;} .co-item .co-pill{display:none !important;} .co-item .co-meta{padding:6px 8px !important;}' +
      '.cl-wrap:has(.cl-table){display:flex;flex-direction:column;} .cl-wrap:has(.cl-table)>#clStage{order:-1;} .cl-wrap:has(.cl-table)>.cl-header{order:-2;} .ar-grid{gap:0 !important;}' +
      '.opening-wrapper hr{display:none;} html:not(:has(#cfa-mobile-play)) body{padding-bottom:calc(18px + env(safe-area-inset-bottom, 0px)) !important;min-height:0 !important;}' +
      '.home-hero>div>p{display:none;} .home-hero{padding-top:14px !important;padding-bottom:14px !important;}' +
      '.pp-metrics,.pp-metric-grid{grid-template-columns:repeat(6,minmax(0,1fr)) !important;gap:6px !important;} .pp-metrics>*{grid-column:span 2;} .pp-metrics>:nth-child(n+4):nth-last-child(-n+2){grid-column:span 3;}' +
      '.co-deck{grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:8px !important;}' +
      '.co-art{width:34px !important;background-size:17px 17px !important;background-position:0 0,0 8.5px,8.5px -8.5px,-8.5px 0 !important;} .co-emblem{width:28px !important;height:28px !important;font-size:1.1rem !important;}' +
      '.co-meta{padding:8px !important;} .co-title{font-size:13px !important;} .co-sub{font-size:11px !important;}' +
      HEADS + '{padding:10px 12px !important;margin-bottom:10px !important;gap:8px !important;}' +
      each(HEADS, ' h1') + ',.bd-title,.cl-title,.pm-title,.vr-title,.lb-title,.online-title,.profile-title,.opening-wrapper .openings{font-size:19px !important;}' +
      each(HEADS, ' p') + '{display:none !important;} .legal-hero p{display:block !important;}' +
    '}';
  document.documentElement.setAttribute('data-page', PAGE);

  // Fold long reading pages. The first part stays open, and links to a part open it.
  function fold() {
    var parts = document.querySelectorAll(PAGE === 'legal' && window.innerWidth > 680 ? '.none' : '.rules-card,.legal-card');
    if (parts.length < 3 || document.querySelector('.cfa-fold')) return;
    var set = function(p, open) { p.classList.toggle('cfa-open', open); p.querySelector('h2').setAttribute('aria-expanded', String(open)); };
    parts.forEach(function(p, i) {
      var h = p.querySelector(':scope > h2');
      if (!h) return;
      p.classList.add('cfa-fold');
      h.setAttribute('role', 'button');
      h.tabIndex = 0;
      set(p, i === 0 && window.innerWidth > 680);
      h.addEventListener('click', function() { set(p, !p.classList.contains('cfa-open')); });
      h.addEventListener('keydown', function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h.click(); } });
    });
    function openTarget() {
      var id = decodeURIComponent(location.hash.slice(1)), t = id && document.getElementById(id), p = t && t.closest('.cfa-fold');
      if (p) { set(p, true); p.scrollIntoView(); }
    }
    window.addEventListener('hashchange', openTarget);
    document.addEventListener('click', function(e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) setTimeout(openTarget, 0); });
    openTarget();
  }

  function add() {
    fold();
    var st = document.getElementById('cfa-one-look') || document.createElement('style');
    st.id = 'cfa-one-look';
    st.textContent = css;
    (document.body || document.documentElement).appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
  if (document.head) { var early = document.createElement('style'); early.textContent = css; document.head.appendChild(early); }
})();

/* Phones: long pages show one part at a time, with a row of tabs to switch. Computers are unchanged. */
(function phoneTabs() {
  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/i, '').toLowerCase() || 'index';
  var PAGES = {
    'index': { after: '.home-hero>div:first-child', tabs: [['🧩 Puzzle', '.hero-puzzle-card'], ['✨ Everything', '#everything'], ['📊 You', '.home-dash-row'], ['📖 Openings', '.op-spotlight'], ['💡 About', '.why-section']] },
    'account': { inside: '#sec-overview', tabs: [['📈 Stats', '#sec-overview>:not(:has(#accCrestsShelf)):not(:has(#impVerifyBox)):not(:has(#gameHistoryList)):not(.cfa-tabs)'], ['🕘 Games', '#sec-overview>:has(#gameHistoryList)'], ['🎓 Medals', '#sec-overview>:has(#accCrestsShelf)'], ['📥 Import', '#sec-overview>:has(#impVerifyBox)']] },
    'practice-plan': { after: '.pp-hero', tabs: [['🎯 Today', '.pp-focus,.pp-card:has(#pp-week-strip)'], ['📌 Drills', '.pp-card:has(#pp-recommendations)'], ['📈 Progress', '.pp-metrics,#pp-pillars']] },
    'insights': { after: '.in-hero', tabs: [['📊 Overview', '.in-grid-4,.in-wrap>.in-grid-2:nth-child(6 of :not(.cfa-tabs))'], ['⚔️ Results', '.in-wrap>.in-grid-2:nth-child(3 of :not(.cfa-tabs))'], ['💥 Mistakes', '.in-wrap>.in-grid-2:nth-child(4 of :not(.cfa-tabs))'], ['📖 Openings', '.in-wrap>.in-grid-2:nth-child(5 of :not(.cfa-tabs))']] },
    'lessons': { after: '#ls-sec-tabs', tabs: [['🎓 Lesson', '.ls-stage-card'], ['🗺️ All lessons', '.ls-tree-card']], go: { 0: '.ls-path li,.ls-path button,.ls-exam-banner button', 1: '#ls-sec-tabs button' } },
    'variants': { after: '.vr-header', tabs: [['♟️ Play', '.vr-card'], ['📖 Rules', '.vr-guide-card']] },
    'opening-explorer': { before: '.oe-panel', tabs: [['📊 Moves', '.oe-crumbs,.oe-sf-box,.oe-views,.oe-table-wrap'], ['🏛️ Games', '.oe-sample-games']] },
    'repertoire-builder': { before: '.rb-panel', tabs: [['🌿 Build', '#rb-status,#rb-crumbs,#rb-branches-box,#rb-build-box'], ['📚 Saved lines', '.rb-panel>.rb-card:last-of-type:not(#rb-build-box)']] },
    'daily-puzzle': { before: '.dp-turn-banner', tabs: [['🧩 Puzzle', '.dp-turn-banner,.dp-side>.dp-btn-row:has(#dp-share-btn)'], ['📅 Calendar', '.dp-cal,.dp-side>.dp-btn-row:not(:has(#dp-share-btn))']] },
    'friends': { first: '.friends-wrap', tabs: [['👥 Friends', '.friends-wrap>.card:not(:has(#chatMessagesBox))'], ['💬 Chat', '.friends-wrap>.card:has(#chatMessagesBox)']] },
    'blunder-dojo': { after: '.bd-top', tabs: [['🥋 Drill', '.bd-studio'], ['🗃️ My mistakes', '.bd-vault']] },
    'arena': { after: '.ar-hero', tabs: [['📡 Live now', '.ar-grid>:first-child>.ar-card:not(:has(#ar-title-inp))'], ['🛠️ Create', '.ar-card:has(#ar-title-inp)'], ['🏆 My event', '.ar-grid>:last-child']] },
    'guide': { after: '.opening-wrapper .openings', tabs: [['♟️ Moves', '.opening-wrapper .move-list,.opening-wrapper h1:has(+.move-list)'], ['🎯 Plans', '.opening-wrapper .intro-box,.objectives-grid,.opening-wrapper h1:has(+.objectives-grid)'], ['🌿 Lines', '.opening-wrapper>.card-list:not(.trap-list),.opening-wrapper h1:has(+.card-list:not(.trap-list))'], ['🪤 Traps', '.trap-list,.opening-wrapper h1:has(+.trap-list)']] }
  };
  var root = document.documentElement, cur = 0, bar = null, list = [];
  function pick(i) {
    cur = i; root.setAttribute('data-cfa-tab', i);
    if (!bar) return;
    Array.prototype.forEach.call(bar.children, function(b, n) { b.setAttribute('aria-selected', String(n === i)); });
    var b = bar.children[i]; if (b) bar.scrollLeft = b.offsetLeft - bar.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2;
    window.dispatchEvent(new Event('resize'));
  }
  // Other code can open a part by its name, like cfaTab('Chat')
  window.cfaTab = function(name) { for (var i = 0; i < list.length; i++) if (list[i][0].indexOf(name) !== -1) pick(i); };
  function build() {
    var conf = PAGES[page] || (document.querySelector('.opening-wrapper .move-list') && PAGES.guide);
    if (!conf || bar) return;
    var spot = document.querySelector(conf.after || conf.before || conf.inside || conf.first);
    list = conf.tabs.filter(function(t) { return document.querySelector(t[1]); });
    if (!spot || list.length < 2) return;
    var st = document.createElement('style');
    st.textContent = '.cfa-tabs{display:none;}@media (max-width:680px){' +
      '.cfa-tabs{display:flex;gap:6px;margin:0 0 8px;min-width:0;max-width:100%;overflow-x:auto;scrollbar-width:none;} .home-hero .cfa-tabs{margin:0;} .cfa-tabs::-webkit-scrollbar{display:none;}' +
      '.cfa-tabs button{flex:1 0 auto;min-height:40px;padding:0 12px;border:1px solid #3c4043;border-radius:999px;background:#1e1e24;color:#ccc;font-family:inherit;font-size:13px;font-weight:800;white-space:nowrap;cursor:pointer;touch-action:manipulation;}' +
      '.cfa-tabs button[aria-selected="true"]{background:#7fffd4;border-color:#7fffd4;color:#16161b;}' +
      list.map(function(t, i) { return 'html:root[data-cfa-tab]:not([data-cfa-tab="' + i + '"]) :is(' + t[1] + '){display:none !important;}'; }).join('') + '}';
    document.head.appendChild(st);
    bar = document.createElement('div'); bar.className = 'cfa-tabs'; bar.setAttribute('role', 'tablist');
    list.forEach(function(t, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = t[0]; b.setAttribute('role', 'tab');
      b.onclick = function() { pick(i); }; bar.appendChild(b);
    });
    if (conf.after) spot.after(bar); else if (conf.before) spot.before(bar); else spot.prepend(bar);
    pick(0);
    // Links to a part, and buttons that change a part, open it
    function toHash() {
      var t = null; try { t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
      if (t) list.forEach(function(x, i) { if (t.closest(x[1]) || t.querySelector(x[1])) { if (!list[cur] || !t.closest(list[cur][1])) pick(i); } });
      if (t && window.innerWidth <= 680) t.scrollIntoView();
    }
    window.addEventListener('hashchange', toHash); toHash();
    document.addEventListener('click', function(e) {
      var a = e.target.closest && e.target.closest('a[href*="#"]');
      if (a && a.hash && a.pathname === location.pathname) setTimeout(toHash, 0);
      for (var k in conf.go || {}) if (e.target.closest && e.target.closest(conf.go[k])) { pick(Number(k)); if (window.innerWidth <= 680) window.scrollTo(0, 0); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

(function injectKingFavicon() {
  document.querySelectorAll('link[rel*="icon"]').forEach(function(el) { el.remove(); });
  var lk = document.createElement('link');
  lk.rel = 'icon';
  lk.type = 'image/svg+xml';
  lk.href = 'favicon.svg?v=5';
  (document.head || document.documentElement).appendChild(lk);
  // iPhones and iPads want a picture file for the Home Screen
  var ap = document.createElement('link');
  ap.rel = 'apple-touch-icon';
  ap.href = 'apple-touch-icon.png';
  (document.head || document.documentElement).appendChild(ap);
})();
(function injectPWAManifest() {
  var head = document.head || document.documentElement;
  if (!document.querySelector('link[rel="manifest"]')) {
    var mf = document.createElement('link');
    mf.rel = 'manifest';
    mf.href = 'manifest.json';
    head.appendChild(mf);
  }
  var metas = [
    ['theme-color', '#16161b'],
    ['apple-mobile-web-app-capable', 'yes'],
    ['apple-mobile-web-app-status-bar-style', 'black'],
    ['apple-mobile-web-app-title', 'Chess For All']
  ];
  metas.forEach(function(pair) {
    if (!document.querySelector('meta[name="' + pair[0] + '"]')) {
      var m = document.createElement('meta');
      m.name = pair[0];
      m.content = pair[1];
      head.appendChild(m);
    }
  });
})();
(function enforceTextChessPieces() {
  const s = document.createElement('style');
  s.textContent = `
    .square, .piece, .chess-piece, [data-piece], .captured-pieces, .avatar-piece, .promo-piece {
      font-variant-emoji: text !important;
      font-family: "Segoe UI Symbol", "Noto Sans Symbols", "DejaVu Sans", "Apple Symbols", sans-serif !important;
    }
  `;
  document.head.appendChild(s);
})();
(function lockChessTextPresentation() {
  const rx = /([♔♕♖♗♘♙♚♛♜♝♞♟])(?!\uFE0E)/g;
  const scrub = (n) => {
    if (n.nodeType === 3 && rx.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(rx, '$1\uFE0E');
    else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.tagName)) n.childNodes.forEach(scrub);
  };
  const run = () => { if (document.body) { scrub(document.body); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scrub))).observe(document.body, { childList: true, subtree: true, characterData: true }); } };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run();
})();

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

           /* Mobile Phones (<= 680px): keep side layout clean for slide-out drawer */
      '@media (max-width: 680px) {\n' +
      '  .pm-wrap, .vr-wrap { padding-top: 56px !important; }\n' +
      '  .pm-side, .vr-side {\n' +
      '    min-width: 100% !important;\n' +
      '    max-width: 100% !important;\n' +
      '  }\n' +
      '  .pm-header h1, .vr-header h1 { font-size: 20px !important; }\n' +
      '}\n';


    (document.head || document.documentElement).appendChild(respStyle);
  }
  var THEMES = {
    green:        { light: '#eeeed2', dark: '#769656' },
    classic:      { light: '#f0d9b5', dark: '#b58863' },
    blue:         { light: '#dee3e6', dark: '#8ca2ad' },
    purple:       { light: '#e8e0f5', dark: '#7b61a8' },
    midnight:     { light: '#9aa0a6', dark: '#3c4043' },
    walnut:       { light: '#d7ba89', dark: '#6f4e37' },
    emerald:      { light: '#e3f5ee', dark: '#2e8b6e' },
    crimson:      { light: '#f5dede', dark: '#a63a3a' },
    ocean:        { light: '#d6eaf8', dark: '#2874a6' },
    coral:        { light: '#fdebd0', dark: '#d35400' },
    cyber:        { light: '#2b2b36', dark: '#14141a' },
    sand:         { light: '#faf0ca', dark: '#c29b61' },
    goldobsidian: { light: '#d4af37', dark: '#1c1c24' },
    sakura:       { light: '#fce4ec', dark: '#ad1457' },
    arctic:       { light: '#edf6f9', dark: '#457b9d' },
    matcha:       { light: '#e9edc9', dark: '#606c38' },
    volcanic:     { light: '#4a4e69', dark: '#22223b' },
    blueprint:    { light: '#1d3557', dark: '#0d1b2a' },
    // Won by beating the seasonal bots on Play-Bot.html
    snowfall:     { light: '#e3f2fd', dark: '#3a6ea5' },
    blossom:      { light: '#fff6da', dark: '#7fb069' },
    beachday:     { light: '#ffe8a3', dark: '#1f9bb3' },
    spooky:       { light: '#ffb45c', dark: '#5a3570' },
    midnightgold: { light: '#f4e3b2', dark: '#474b8f' },
    sweetheart:   { light: '#ffe3ec', dark: '#d1577c' },
    shamrock:     { light: '#eaf7dc', dark: '#2e8b57' },
    easteregg:    { light: '#fdf3c7', dark: '#a98bd0' },
    jester:       { light: '#ffe98a', dark: '#8a5fd6' },
    firework:     { light: '#f3f6ff', dark: '#4468b0' },
    witchnight:   { light: '#cfe8a6', dark: '#6b4a9c' },
    harvest:      { light: '#fbe3b5', dark: '#b0653a' },
    gingerbread:  { light: '#fff3e0', dark: '#b8484c' }
  };
  window.CFA_BOARD_THEMES = THEMES;

  window.CFA_SEASONS = {
    winter: { board: 'snowfall', icon: '❄️', title: 'Winter Bots', prize: 'Snowfall', when: 'December to February' },
    spring: { board: 'blossom', icon: '🌸', title: 'Spring Bots', prize: 'Blossom', when: 'March to May' },
    summer: { board: 'beachday', icon: '☀️', title: 'Summer Bots', prize: 'Beach Day', when: 'June to August' },
    autumn: { board: 'spooky', icon: '🎃', title: 'Spooky Bots', prize: 'Spooky Night', when: 'September to November' },
    // Holidays: two bots each, only around that day
    newyear:      { holiday: true, bots: 2, board: 'midnightgold', icon: '🎆', title: 'New Year Bots', prize: 'Midnight Gold', when: 'around New Year' },
    valentine:    { holiday: true, bots: 2, board: 'sweetheart', icon: '💘', title: 'Valentine Bots', prize: 'Sweetheart', when: 'around Valentine’s Day' },
    stpatrick:    { holiday: true, bots: 2, board: 'shamrock', icon: '☘️', title: 'St. Patrick’s Bots', prize: 'Shamrock', when: 'around St. Patrick’s Day' },
    easter:       { holiday: true, bots: 2, board: 'easteregg', icon: '🥚', title: 'Easter Bots', prize: 'Easter Egg', when: 'around Easter' },
    aprilfools:   { holiday: true, bots: 2, board: 'jester', icon: '🤡', title: 'April Fools Bots', prize: 'Jester', when: 'around April 1' },
    july4:        { holiday: true, bots: 2, board: 'firework', icon: '🎇', title: '4th of July Bots', prize: 'Firework', when: 'around July 4' },
    halloween:    { holiday: true, bots: 2, board: 'witchnight', icon: '🦇', title: 'Halloween Bots', prize: 'Witch Night', when: 'around Halloween' },
    thanksgiving: { holiday: true, bots: 2, board: 'harvest', icon: '🦃', title: 'Thanksgiving Bots', prize: 'Harvest', when: 'around Thanksgiving' },
    christmas:    { holiday: true, bots: 2, board: 'gingerbread', icon: '🎄', title: 'Christmas Bots', prize: 'Gingerbread', when: 'around Christmas' }
  };
  // The holiday going on today, or ''
  window.cfaHolidayNow = function(day) {
    var d = day || new Date(), y = d.getFullYear(), t = new Date(y, d.getMonth(), d.getDate()).getTime();
    function within(m, a, m2, b) { return t >= new Date(y, m - 1, a).getTime() && t <= new Date(y, m2 - 1, b).getTime(); }
    // Easter Sunday (the usual calendar rule)
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    var l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114, em = Math.floor(n / 31), ed = n % 31 + 1;
    var turkey = 22 + (11 - new Date(y, 10, 1).getDay()) % 7; // fourth Thursday of November
    if (within(12, 30, 12, 31) || within(1, 1, 1, 7)) return 'newyear';
    if (within(2, 7, 2, 16)) return 'valentine';
    if (within(3, 10, 3, 18)) return 'stpatrick';
    if (within(4, 1, 4, 2)) return 'aprilfools';
    if (within(em, ed - 9, em, ed + 2)) return 'easter';
    if (within(6, 27, 7, 7)) return 'july4';
    if (within(10, 18, 11, 1)) return 'halloween';
    if (within(11, turkey - 9, 11, turkey + 3)) return 'thanksgiving';
    if (within(12, 12, 12, 29)) return 'christmas';
    return '';
  };
  window.cfaSeasonNow = function() {
    return ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][new Date().getMonth()];
  };
  // Some browsers refuse the modern way of copying. Then copy the old way, so "Copied" is true.
  if (navigator.clipboard && navigator.clipboard.writeText) {
    var copyNew = navigator.clipboard.writeText.bind(navigator.clipboard);
    navigator.clipboard.writeText = function(text) {
      return copyNew(text).catch(function(err) {
        var box = document.createElement('textarea'), had = document.activeElement;
        box.value = text; box.readOnly = true; box.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
        document.body.appendChild(box); box.select(); box.setSelectionRange(0, box.value.length);
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        box.remove(); if (had && had.focus) had.focus();
        if (!ok) window.prompt('Copy this:', text);
      });
    };
  }
  function readAchievements() {
    try { return JSON.parse(localStorage.getItem('clubUnlockedAchievements') || '{}') || {}; } catch (e) { return {}; }
  }
  window.cfaSeasonWins = function(id) {
    var a = readAchievements();
    return [0, 1, 2].slice(0, (window.CFA_SEASONS[id] || {}).bots || 3).map(function(i) { return !!a['season_' + id + '_' + i]; });
  };
  window.cfaSeasonMarkWin = function(id, i) {
    var a = readAchievements();
    a['season_' + id + '_' + i] = true;
    localStorage.setItem('clubUnlockedAchievements', JSON.stringify(a));
  };

  // Small pictures: faint on the squares, and a badge on each piece.
  function seasonArt(id, faint) {
    var c = faint ? '#fff' : null, g = {
      snowfall: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500" fill="none" stroke="' + (c || '#5bb8f5') + '" stroke-width="2.200" stroke-linecap="round"/>',
      blossom: '<g fill="' + (c || '#ff8fb3') + '"><circle cx="12" cy="6.500" r="4"/><circle cx="17.200" cy="10.300" r="4"/><circle cx="15.200" cy="16.400" r="4"/><circle cx="8.800" cy="16.400" r="4"/><circle cx="6.800" cy="10.300" r="4"/></g>' + (c ? '' : '<circle cx="12" cy="12" r="3" fill="#ffd54f"/>'),
      beachday: '<path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="' + (c || '#ff9f1c') + '" stroke-width="2.400" stroke-linecap="round"/><circle cx="12" cy="12" r="5" fill="' + (c || '#ffc62e') + '"/>',
      midnightgold: '<path d="M12 2l2.200 7.300L21.500 12l-7.300 2.700L12 22l-2.200-7.300L2.500 12l7.300-2.700z" fill="' + (c || '#ffcf3f') + '"/>',
      sweetheart: '<path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3-2 7-10 13z" fill="' + (c || '#f0325e') + '"/>',
      shamrock: '<g fill="' + (c || '#35b866') + '"><circle cx="12" cy="6.500" r="4.500"/><circle cx="6.800" cy="13" r="4.500"/><circle cx="17.200" cy="13" r="4.500"/><path d="M11 11h2l2 11h-4z"/></g>',
      easteregg: '<path d="M12 2c5 5 7.500 9 7.500 13a7.500 7.500 0 0 1-15 0C4.500 11 7 7 12 2z" fill="' + (c || '#ff9ebb') + '"/>' + (c ? '' : '<path d="M5 13l2.300-2 2.400 2 2.300-2 2.300 2 2.400-2L19 13" fill="none" stroke="#fff" stroke-width="1.800"/>'),
      jester: '<path d="M4 19h16v2H4zM4 17L1.500 6 8 11l4-8 4 8 6.500-5L20 17z" fill="' + (c || '#f2545b') + '"/>' + (c ? '' : '<circle cx="12" cy="3.500" r="2" fill="#ffd54f"/><circle cx="2.300" cy="6" r="2" fill="#ffd54f"/><circle cx="21.700" cy="6" r="2" fill="#ffd54f"/>'),
      firework: '<path d="M12 2l3 6.600 7.200.8-5.400 4.800 1.500 7.100L12 17.700l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z" fill="' + (c || '#e63946') + '"/>',
      witchnight: '<path d="M12 9l1.500-2 .5 2.500C16 7 19 6 23 7c-2 1.500-2 4-2 6-2-1-4-.5-5 1-1.500-1-3 0-4 3-1-3-2.500-4-4-3-1-1.500-3-2-5-1 0-2 0-4.500-2-6 4-1 7 0 9 2.500L10.500 7z" fill="' + (c || '#9be564') + '"/>',
      harvest: '<path d="M12 22v-5C7 18 5 16 6 13 3 13 2 10 4 8c0 0 2 0 3 1 0-3 2-6 5-7 3 1 5 4 5 7 1-1 3-1 3-1 2 2 1 5-2 5 1 3-1 5-6 4" fill="' + (c || '#f4872b') + '"/>',
      gingerbread: '<path d="M12 2l5 6h-2.500l4 5H16l4.500 6h-17L8 13H5.500l4-5H7z" fill="' + (c || '#2f9e57') + '"/><path d="M10.500 19h3v3h-3z" fill="' + (c || '#8a5230') + '"/>',
      spooky: '<path d="M12 7l1.500-3 2 .8L14 7.200C19 6.500 22 9.500 22 13.500S18 21 12 21 2 17.500 2 13.500 6 6.500 12 7z" fill="' + (c || '#ff8f2e') + '"/>' + (c ? '' : '<path d="M7 13l1.800-3 1.700 3zM13.500 13l1.700-3 1.800 3zM6.500 15.500q5.500 3 11 0-1.500 3.500-5.500 3.500t-5.500-3.500z" fill="#2a1038"/>')
    }[id];
    return g ? 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"' + (faint ? ' opacity=".17"' : '') + '>' + g + '</svg>') + '")' : '';
  }
  window.cfaSeasonArt = seasonArt;
  var seasonStyle = document.createElement('style');
  seasonStyle.textContent =
    'html[data-cfa-board] :is(.hm-sq,.ls-sq,:is(#ca-board,#dp-board,#dailyBoard,#theaterBoard,#cfaOpBoard,#bmBoard,.pm-board,.vr-board)>div,#tbl td,#onlineBoard .o-sq,#tr-board .tr-sq,#puzBoard>.cfa-sq,#rushBoard>.cfa-sq){background-image:var(--cfa-board-art) !important;background-position:center !important;background-repeat:no-repeat !important;background-size:64% !important;}' +
    'html[data-cfa-pieces] :is(td,.o-sq,.tr-sq,.hm-sq,.ls-sq,.square,.sq,.vr-sq,.pm-sq,.r-sq,[data-square],#puzBoard>div,#rushBoard>div)>.cfa-svg-wrap{position:relative;}' +
    'html[data-cfa-pieces] :is(td,.o-sq,.tr-sq,.hm-sq,.ls-sq,.square,.sq,.vr-sq,.pm-sq,.r-sq,[data-square],#puzBoard>div,#rushBoard>div)>.cfa-svg-wrap::after{content:"";position:absolute;right:2%;bottom:4%;width:34%;height:34%;background:var(--cfa-piece-art) center/contain no-repeat;pointer-events:none;}';
  (document.head || document.documentElement).appendChild(seasonStyle);
  window.cfaSetSeasonArt = function(attr, cssVar, id, faint) {
    var el = document.documentElement, art = seasonArt(id, faint);
    if (art) { el.setAttribute(attr, id); el.style.setProperty(cssVar, art); }
    else { el.removeAttribute(attr); el.style.removeProperty(cssVar); }
  };

  function applySavedTheme() {
    var saved = localStorage.getItem('chessSiteBoardTheme') || 'green';
    var t = THEMES[saved] || THEMES.green;
    document.documentElement.style.setProperty('--board-light', t.light);
    document.documentElement.style.setProperty('--board-dark', t.dark);
    window.cfaSetSeasonArt('data-cfa-board', '--cfa-board-art', saved, true);
  }
  window.applyCfaBoardTheme = applySavedTheme;
  applySavedTheme();
  window.addEventListener('storage', function(e) { if (e.key === 'chessSiteBoardTheme') applySavedTheme(); });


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
    '.chess-more-wrap { position: relative !important; margin: 0 !important; padding: 0 !important; }' +
    '.chess-more-wrap:hover .chess-caret, .chess-more-wrap.open .chess-caret { transform: rotate(-90deg); color: #7fffd4; }' +
       '.chess-sidebar .chess-more-dropdown {' +
      'display: none; flex-direction: column; position: fixed !important; left: 60px; top: 0;' +
      'min-width: 204px; background: #1c1e26 !important; background-color: #1c1e26 !important;' +
      'border: 1.5px solid #3c4043 !important; border-left: 3px solid #7fffd4 !important;' +
      'border-radius: 0 12px 12px 0 !important; padding: 6px 0 !important;' +
      'box-shadow: 12px 14px 34px rgba(0, 0, 0, 0.92) !important; z-index: 10020 !important;' +
    '}' +

    '.chess-sidebar:hover .chess-more-dropdown { left: 220px; }' +
    '.chess-more-wrap:hover .chess-more-dropdown, .chess-more-wrap.open .chess-more-dropdown { display: flex; }' +
    '.chess-flyout-head {' +
      'padding: 6px 16px 6px 16px !important; font-size: 10.5px !important; font-weight: 900 !important;' +
      'letter-spacing: 0.7px; text-transform: uppercase; color: #7fffd4 !important;' +
      'border-bottom: 1px solid #2b2b36 !important; margin-bottom: 4px !important; pointer-events: none;' +
    '}' +
    '.chess-sub-link {' +
      'display: flex !important; align-items: center !important; height: 40px !important; padding: 0 16px !important; color: #e2e6f0 !important;' +
      'background: transparent !important; border: none !important; text-decoration: none !important; font-size: 13.5px !important; font-weight: 700 !important; white-space: nowrap !important;' +
      'transition: background-color 0.14s ease, color 0.14s ease !important;' +
    '}' +
    '.chess-sub-link:hover, .chess-sub-link.active { background-color: #2b2b36 !important; color: #7fffd4 !important; }' +
    '@media (max-width: 680px) {' +
      '.chess-sidebar .chess-more-wrap:hover:not(.open) .chess-more-dropdown { display: none !important; }' +
      '.chess-flyout-head { display: none !important; }' +
      '.chess-sub-link { padding-left: 26px !important; }' +
    '}' +

    '.chess-sub-link span { padding: 0 !important; margin: 0 !important; }' +
    '.chess-sub-link .nav-icon { font-size: 15px; min-width: 20px; text-align: center; margin-right: 12px !important; padding: 0 !important; }' +
    '.chess-alert-dot {' +
      'display: none; align-items: center; justify-content: center; background: #ff5252 !important; color: #ffffff !important;' +
      'font-size: 11px; font-weight: 900; min-width: 17px; height: 17px; border-radius: 50%;' +
      'padding: 0 4px !important; box-sizing: border-box; box-shadow: 0 0 8px rgba(255, 82, 82, 0.75) !important;' +
    '}' +
    'body { padding-left: 68px; }';
  (document.head || document.documentElement).appendChild(style);
 
       var links = new Array(
    { href: 'index.html', icon: '🏠', label: 'Home' },
    {
      icon: HAND_PIECE_SVG,
      label: 'Play',
      items: new Array(
        { href: 'Play-Online.html', icon: HAND_PIECE_SVG, label: 'Play Online' },
        { href: 'Play-Bot.html', icon: '🤖', label: 'Play Bot' },
        { href: 'Variants.html', icon: '🎲', label: 'Variants' }
      )
    },
    {
      icon: '🧩',
      label: 'Puzzles',
      items: new Array(
        { href: 'Puzzle.html', icon: '🧩', label: 'Puzzles' },
        { href: 'Puzzle-Rush.html', icon: '⚡', label: 'Puzzle Rush' },
        { href: 'Daily-Puzzle.html', icon: '📅', label: 'Daily Puzzle' }
      )
    },
    {
      icon: '🛠️',
      label: 'Create',
      items: new Array(
        { href: 'Puzzle-Maker.html', icon: '🛠️', label: 'Puzzle Studio' },
        { href: 'Bot-Maker.html', icon: '🧬', label: 'Bot Studio' }
      )
    },

    {
      icon: '🎓',
      label: 'Learn',
      items: new Array(
        { label: 'Repertoire Builder', href: 'Repertoire-Builder.html', icon: '📚' },

        { href: 'Lessons.html', icon: '🎓', label: 'Lessons' },
        { href: 'Train.html', icon: '🎯', label: 'Training Center' },
        { href: 'Openings.html', icon: '📖', label: 'Openings' },
        { href: 'Opening-Explorer.html', icon: '🗺️', label: 'Opening Explorer' },
        { href: 'Blunder-Dojo.html', icon: '🥋', label: 'Blunder Dojo' },
        { href: 'Analysis.html', icon: '🔍', label: 'Analysis' }
      )
    },
            {
      icon: '🌐',
      label: 'Community',
      items: new Array(
        { href: 'Classroom.html', icon: '🏫', label: 'Classrooms' },
        { href: 'Friends.html', icon: '👥', label: 'Friends & Chat' },
        { href: 'Leaderboard.html', icon: '🏆', label: 'Leaderboard' },
        { href: 'Watch.html', icon: '🎬', label: 'Watch Games' }
      )
    },

    { href: 'Arena.html', icon: '🏟️', label: 'Tournaments' },
    { href: 'Account.html', icon: '👤', label: 'Account' },

              {
        label: 'More',
        icon: '☰',
        items: new Array(
          { href: 'Guess-Elo.html', icon: '🎭', label: 'Guess the Elo' },
          { href: 'Insights.html', icon: '📊', label: 'Chess Insights' },
          { href: 'History-of-Chess.html', icon: '📜', label: 'History of Chess' },
          { href: 'Chess-Rules.html', icon: '♟️', label: 'Chess Rules' },
                    { href: 'Legal.html', icon: '⚖️', label: 'Privacy & Terms' },
          { href: '#club-install', icon: '📲', label: 'Install App' },
          { href: '#club-contact', icon: '💬', label: 'Feedback & Help' }
        )
      }




  );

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
                    '<span class="chess-nav-label"><span>' + item.label + '</span><span class="chess-caret">▶</span></span>' +
                  '</button>' +
                  '<div class="chess-more-dropdown">' +
                    '<div class="chess-flyout-head">' + item.label + '</div>';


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

          var deferredInstallPrompt = null;
    var isStandaloneApp = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    var isIosDevice = /iphone|ipad|ipod/i.test(navigator.userAgent || '');

    window.addEventListener('beforeinstallprompt', function(e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      nav.querySelectorAll('a[href="#club-install"]').forEach(function(el) {
        el.style.display = 'flex';
        el.style.color = '#7fffd4';
      });
    });

    window.addEventListener('appinstalled', function() {
      deferredInstallPrompt = null;
      nav.querySelectorAll('a[href="#club-install"]').forEach(function(el) { el.style.display = 'none'; });
    });

    nav.querySelectorAll('a[href="#club-install"]').forEach(function(lk) {
      if (isStandaloneApp) lk.style.display = 'none';
      lk.addEventListener('click', async function(e) {
        e.preventDefault();
        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          try { await deferredInstallPrompt.userChoice; } catch (err) {}
          deferredInstallPrompt = null;
          return;
        }
        var old = document.getElementById('cfaInstallModal');
        if (old) old.remove();
        var ov = document.createElement('div');
        ov.id = 'cfaInstallModal';
        ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.82);z-index:100060;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,sans-serif;color:#fff;';
        ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
        var stepsHtml = isIosDevice
          ? '1. Tap the <strong>Share (⍗)</strong> button at the bottom of Safari.<br>2. Scroll down and tap <strong>"Add to Home Screen"</strong>.<br>3. Tap <strong>Add</strong> — Chess For All is now installed &amp; works 100% offline!'
          : '1. Look at the right side of your browser address bar for the <strong>Install (⊕ / 💻)</strong> icon, or open the browser <strong>⋮ Menu</strong>.<br>2. Click <strong>"Install Chess For All"</strong> (or <em>Save &amp; Share ➔ Install</em>).<br>3. Launch anytime from your desktop, dock, or Chromebook shelf — even offline!';
        ov.innerHTML =
          '<div style="max-width:420px;width:100%;background:#1e1e24;border:1.5px solid #7fffd4;border-radius:16px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,0.85);">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
              '<h3 style="margin:0;color:#7fffd4;font-size:18px;font-weight:900;">📲 Install Chess For All (Free)</h3>' +
              '<button type="button" id="cfaInstClose" style="background:none;border:none;color:#aaa;font-size:18px;font-weight:900;cursor:pointer;">✕</button>' +
            '</div>' +
            '<p style="margin:0 0 12px 0;font-size:13px;color:#cfd4e0;line-height:1.55;">Install Chess For All as a standalone app with <strong>100% offline play, Stockfish 19 analysis, and zero app store fees</strong>:</p>' +
            '<div style="background:#14151c;border:1px solid #2e3039;border-radius:10px;padding:12px;font-size:12.5px;color:#e8eaed;line-height:1.6;">' + stepsHtml + '</div>' +
          '</div>';
        document.body.appendChild(ov);
        document.getElementById('cfaInstClose').onclick = function() { ov.remove(); };
      });
    });

    nav.querySelectorAll('a[href="#club-contact"]').forEach(function(lk) {
      lk.addEventListener('click', function(e) {
        e.preventDefault();
        if (typeof window.openClubContactModal === 'function') window.openClubContactModal();
      });
    });


    window.openClubContactModal = function() {
      var old = document.getElementById('cfaContactModal');
      if (old) old.remove();
      var ov = document.createElement('div');
      ov.id = 'cfaContactModal';
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.82);z-index:100060;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,sans-serif;color:#fff;';
      ov.onclick = function(ev) { if (ev.target === ov) ov.remove(); };
      ov.innerHTML =
        '<div style="max-width:440px;width:100%;background:#1e1e24;border:1.5px solid #7fffd4;border-radius:16px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,0.85);">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
            '<h3 style="margin:0;color:#7fffd4;font-size:18px;font-weight:900;">💬 Feedback, Bugs &amp; School Clubs</h3>' +
            '<button type="button" id="cfaCtClose" style="background:none;border:none;color:#aaa;font-size:18px;font-weight:900;cursor:pointer;">✕</button>' +
          '</div>' +
          '<p style="margin:0 0 12px 0;font-size:12.5px;color:#cfd4e0;line-height:1.45;">Spot a bug, want a new chess variant, or setting up a school club? Send a message straight to the developer:</p>' +
          '<select id="cfaCtType" style="width:100%;min-height:40px;padding:8px 10px;border-radius:8px;border:1px solid #3c4043;background:#14151c;color:#fff;font-size:15px;font-weight:700;margin-bottom:8px;">' +
            '<option value="bug">🐞 Report a Bug</option>' +
            '<option value="idea">💡 Feature or Variant Idea</option>' +
            '<option value="school">🏫 School Club / Tournament Help</option>' +
          '</select>' +
          '<textarea id="cfaCtMsg" rows="3" maxlength="400" placeholder="Write your message here..." style="width:100%;padding:10px;border-radius:8px;border:1px solid #3c4043;background:#14151c;color:#fff;font-size:15px;font-family:inherit;resize:vertical;margin-bottom:8px;"></textarea>' +
          '<div id="cfaCtStatus" style="font-size:12px;font-weight:700;min-height:16px;margin-bottom:8px;"></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" id="cfaCtSend" style="flex:1;min-height:40px;background:#7fffd4;color:#16161b;border:none;border-radius:8px;font-weight:900;font-size:13px;cursor:pointer;">Send Message</button>' +
            '<button type="button" id="cfaCtCopy" style="min-height:40px;background:#2b2b36;color:#ffd54f;border:1px solid #3c4043;border-radius:8px;padding:0 12px;font-weight:800;font-size:12px;cursor:pointer;">📋 Copy Email</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(ov);
      document.getElementById('cfaCtClose').onclick = function() { ov.remove(); };
      document.getElementById('cfaCtCopy').onclick = function() {
        var em = ['psmith', 'sageridge.org'].join('@');
        if (navigator.clipboard) navigator.clipboard.writeText(em);
        var st = document.getElementById('cfaCtStatus');
        st.style.color = '#ffd54f'; st.textContent = '✓ Copied ' + em + ' to clipboard!';
      };
            document.getElementById('cfaCtSend').onclick = async function() {
        var txt = (document.getElementById('cfaCtMsg').value || '').trim();
        var kind = document.getElementById('cfaCtType').value;
        var st = document.getElementById('cfaCtStatus');
        if (txt.length < 3) { st.style.color = '#ff7f7f'; st.textContent = 'Please type a short message first.'; return; }
        if (typeof window.isCleanClubText === 'function' && !window.isCleanClubText(txt)) {
          st.style.color = '#ff7f7f'; st.textContent = 'Please keep messages school-appropriate.'; return;
        }
        var btn = document.getElementById('cfaCtSend');
        btn.disabled = true; btn.textContent = 'Sending...';
                var sender = (localStorage.getItem('chessSiteCurrentUser') || 'Anonymous').trim();
        var sentOk = false;
        try {
          if (window.ClubDB && window.ClubDB.ready) {
            await window.ClubDB.ensureSession();
            var res = await fetch(window.ClubDB.url + '/rest/v1/rpc/rpc_submit_feedback', {
              method: 'POST',
              headers: window.ClubDB.getHeaders(''),
              body: JSON.stringify({ p_sender: sender, p_kind: kind, p_page: location.pathname, p_message: txt })
            });
            var out = res.ok ? await res.json() : null;
            sentOk = Boolean(out && out.ok);
          }
        } catch (err) {}
        var em = ['psmith', 'sageridge.org'].join('@');
        var subj = encodeURIComponent('ChessForAll [' + kind.toUpperCase() + '] from ' + sender);
        var body = encodeURIComponent(txt + '\n\n(Sent from ' + location.pathname + ')');
        st.style.color = '#7fffd4';
        st.textContent = sentOk ? '✅ Sent to developer inbox & opening email!' : '✅ Opening email draft...';
        window.location.href = 'mailto:' + em + '?subject=' + subj + '&body=' + body;
        setTimeout(function() { if (ov.parentNode) ov.remove(); }, 1500);

      };

    };

    nav.querySelectorAll('a[href="Puzzle-Maker.html"], a[href="Bot-Maker.html"]').forEach(function(lk) {
      lk.addEventListener('click', function(e) {
        var curUser = (localStorage.getItem('chessSiteCurrentUser') || '').trim();
        if (!curUser) {
          e.preventDefault();
          if (typeof window.showAuthModal === 'function') window.showAuthModal();
        }
      });
    });



    var mobileFlyout = null;
    var mobileFlyoutParent = null;
    var mobileFlyoutNextSibling = null;

    function restoreMobileFlyout() {
      if (!mobileFlyout) return;
      mobileFlyout.classList.remove('chess-mobile-flyout');
      mobileFlyout.style.removeProperty('left');
      mobileFlyout.style.removeProperty('top');
      mobileFlyout.style.removeProperty('width');
      mobileFlyout.style.removeProperty('max-height');
      mobileFlyout.style.removeProperty('overflow-y');
      if (mobileFlyoutParent) {
        mobileFlyoutParent.insertBefore(mobileFlyout, mobileFlyoutNextSibling);
      }
      mobileFlyout = null;
      mobileFlyoutParent = null;
      mobileFlyoutNextSibling = null;
    }

    function positionFlyout(wrapEl) {
      var drop = wrapEl.querySelector('.chess-more-dropdown');
      if (!drop) return;
      if (window.innerWidth <= 680) {
        if (!wrapEl.classList.contains('open')) return;
        if (mobileFlyout && mobileFlyout !== drop) restoreMobileFlyout();
        if (!drop.classList.contains('chess-mobile-flyout')) {
          mobileFlyout = drop;
          mobileFlyoutParent = drop.parentNode;
          mobileFlyoutNextSibling = drop.nextSibling;
          document.body.appendChild(drop);
          drop.classList.add('chess-mobile-flyout');
        }
        var mobileButton = wrapEl.querySelector('.chess-more-btn');
        var mobileRect = mobileButton ? mobileButton.getBoundingClientRect() : wrapEl.getBoundingClientRect();
        var mobileLeft = nav.getBoundingClientRect().width || 225;
        var mobileMaxHeight = Math.max(0, window.innerHeight - 16);
        drop.style.left = mobileLeft + 'px';
        drop.style.width = Math.max(0, window.innerWidth - mobileLeft) + 'px';
        drop.style.maxHeight = mobileMaxHeight + 'px';
        drop.style.overflowY = 'auto';
        var mobileTop = Math.max(8, Math.min(mobileRect.top, window.innerHeight - Math.min(drop.scrollHeight, mobileMaxHeight) - 8));
        drop.style.top = mobileTop + 'px';
        return;
      }
      var r = wrapEl.getBoundingClientRect();
      var isExpanded = nav.matches(':hover') || nav.classList.contains('mob-open');
      drop.style.left = (isExpanded ? 220 : 60) + 'px';
      var maxTop = window.innerHeight - (drop.offsetHeight || 220) - 10;
      drop.style.top = Math.max(8, Math.min(Math.round(r.top), maxTop)) + 'px';
    }

    var moreWraps = nav.querySelectorAll('.chess-more-wrap');
    for (var w = 0; w < moreWraps.length; w++) {
      (function(wrapEl) {
        wrapEl.addEventListener('mouseenter', function() {
          for (var x = 0; x < moreWraps.length; x++) {
            if (moreWraps[x] !== wrapEl) moreWraps[x].classList.remove('open');
          }
          positionFlyout(wrapEl);
        });
        var btn = wrapEl.querySelector('.chess-more-btn');
        if (btn) {
          btn.addEventListener('click', function(e) {
            e.stopPropagation();
            var willOpen = !wrapEl.classList.contains('open');
            restoreMobileFlyout();
            for (var x = 0; x < moreWraps.length; x++) moreWraps[x].classList.remove('open');
            if (willOpen) {
              wrapEl.classList.add('open');
              positionFlyout(wrapEl);
            }
          });
        }
      })(moreWraps[w]);
    }
    document.addEventListener('click', function() {
      for (var x = 0; x < moreWraps.length; x++) moreWraps[x].classList.remove('open');
      restoreMobileFlyout();
    });

       nav.addEventListener('mouseleave', function() {
      if (window.innerWidth <= 680) return;
      var openDrops = nav.querySelectorAll('.chess-more-wrap.open');
      for (var k = 0; k < openDrops.length; k++) {
        openDrops[k].classList.remove('open');
      }
      restoreMobileFlyout();
    });
    window.addEventListener('resize', function() {
      if (!mobileFlyout) return;
      if (window.innerWidth <= 680) {
        var openWrap = nav.querySelector('.chess-more-wrap.open');
        restoreMobileFlyout();
        if (openWrap) positionFlyout(openWrap);
      }
      else {
        restoreMobileFlyout();
        for (var x = 0; x < moreWraps.length; x++) moreWraps[x].classList.remove('open');
      }
    });
  }

  if (document.body) { mountSidebar(); }
  else { document.addEventListener('DOMContentLoaded', mountSidebar); }
})();

(function initMobileDrawerAndBoards() {
  if (document.getElementById('club-mob-drawer-style')) return;

  var st = document.createElement('style');
  st.id = 'club-mob-drawer-style';
  st.textContent =
    '#club-mob-nav-btn { display: none; position: fixed; top: 12px; left: 12px; z-index: 10002; width: 42px; height: 42px; border-radius: 10px; background: #1e1e24; color: #7fffd4; border: 1px solid #3c4043; font-size: 20px; font-weight: 900; cursor: pointer; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(0,0,0,0.5); }\n' +
    '#club-mob-backdrop { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 9998; }\n' +
    '@media (max-width: 680px) {\n' +
    '  body { padding: 66px 10px 24px 10px !important; }\n' +
    '  #club-mob-nav-btn { display: flex !important; }\n' +
    '  #authBar, #clubAuthBar, [id*="auth"] { max-width: calc(100vw - 68px) !important; font-size: 11.5px !important; top: 12px !important; right: 10px !important; }\n' +
    '  .chess-sidebar {\n' +
    '    top: 0 !important; bottom: auto !important; left: 0 !important; right: auto !important;\n' +
    '    width: 225px !important; height: 100vh !important; flex-direction: column !important;\n' +
    '    padding-top: 64px !important; border-right: 1px solid #3c4043 !important; border-top: none !important;\n' +
    '    transform: translateX(-105%) !important; transition: transform 0.22s ease !important;\n' +
    '    box-shadow: 10px 0 32px rgba(0,0,0,0.7) !important; z-index: 10001 !important;\n' +
    '  }\n' +
    '  .chess-sidebar.mob-open { transform: translateX(0) !important; }\n' +
    '  .chess-sidebar .chess-nav-label { opacity: 1 !important; }\n' +
    '  .chess-mobile-flyout { display: flex !important; position: fixed !important; z-index: 10020 !important; min-width: 0 !important; flex-direction: column !important; box-sizing: border-box !important; border: 1.5px solid #3c4043 !important; border-left: 3px solid #7fffd4 !important; border-radius: 0 12px 12px 0 !important; padding: 6px 0 !important; background: #1c1e26 !important; box-shadow: 12px 14px 34px rgba(0,0,0,0.92) !important; }\n' +
    '  .chess-mobile-flyout .chess-sub-link { height: auto !important; min-height: 40px !important; white-space: normal !important; padding-right: 8px !important; }\n' +
    '  .pm-board, .vr-board, #theaterBoard, .ca-board, #board { width: min(90vw, 380px) !important; height: min(90vw, 380px) !important; grid-template-columns: repeat(8, 1fr) !important; grid-template-rows: repeat(8, 1fr) !important; }\n' +
    '  .pm-sq, .vr-sq, #theaterBoard > div, .ca-sq, .sq { width: 100% !important; height: 100% !important; font-size: clamp(20px, 6.4vw, 32px) !important; }\n' +
    '  #tbl, #reportOverlay { width: min(90vw, 380px) !important; height: min(90vw, 380px) !important; }\n' +
    '  #tbl td { width: calc(min(90vw, 380px) / 8) !important; height: calc(min(90vw, 380px) / 8) !important; font-size: clamp(20px, 6.4vw, 32px) !important; line-height: 1 !important; }\n' +
        '  .ca-eval { width: 16px !important; max-width: 16px !important; flex-shrink: 0 !important; }\n' +

    '  .ca-row, .theater-controls, .co-filters, .hoc-filters { flex-wrap: wrap !important; gap: 6px !important; }\n' +
    '  .ca-btn, .th-btn, .co-filter-btn, .hoc-tab { min-height: 38px !important; font-size: 13px !important; flex: 1 1 auto !important; }\n' +
    '}\n';
  (document.head || document.documentElement).appendChild(st);

  function mountMobBtn() {
    if (!document.body || document.getElementById('club-mob-nav-btn')) return;
    var btn = document.createElement('button');
    btn.id = 'club-mob-nav-btn'; btn.type = 'button'; btn.textContent = '☰';
    var bg = document.createElement('div');
    bg.id = 'club-mob-backdrop';
    function setDrawer(open) {
      var sb = document.querySelector('.chess-sidebar');
      if (!sb) return;
      sb.classList.toggle('mob-open', open);
      bg.style.display = open ? 'block' : 'none';
      btn.textContent = open ? '✕' : '☰';
    }
    btn.onclick = function() { var sb = document.querySelector('.chess-sidebar'); setDrawer(sb && !sb.classList.contains('mob-open')); };
    bg.onclick = function() { setDrawer(false); };
    document.body.appendChild(bg);
    document.body.appendChild(btn);
  }
  if (document.body) mountMobBtn(); else document.addEventListener('DOMContentLoaded', mountMobBtn);

  function applyMobileBoardFix() {
    var mob = window.innerWidth <= 680;
    var stacked = window.innerWidth <= 1040;
    // Phones: as wide as the screen. Computers: as tall as the screen allows, so nothing needs scrolling
    var sqPx = mob ? Math.floor((Math.min(window.innerWidth - 48, 400) - 15) / 8)
      : Math.max(44, Math.min(74, Math.floor((window.innerHeight - 178) / 8), stacked ? Math.floor((window.innerWidth - 160) / 8) : Math.floor((window.innerWidth - 560) / 8)));
    var edgePx = Math.round(sqPx * 22 / 64), finalBoardPx = sqPx * 8 + edgePx;

    ['tacticsTrainerWidget', 'rushWidget', 'botWidget'].forEach(function(wid) {
      var w = document.getElementById(wid);
      if (!w) return;
      if (mob && document.getElementById('cfa-mobile-play')) {
        ['display', 'flex-direction', 'padding', 'gap', 'min-height'].forEach(function(k) { w.style.removeProperty(k); });
        return;
      }
      if (mob) {
        w.style.setProperty('display', 'flex', 'important');
        w.style.setProperty('flex-direction', 'column', 'important');
        w.style.setProperty('padding', '12px', 'important');
        w.style.setProperty('gap', '14px', 'important');
        w.style.setProperty('min-height', 'auto', 'important');
      } else {
        w.style.setProperty('display', 'grid', 'important');
        if (wid !== 'botWidget') {
          w.style.setProperty('padding', '18px 24px', 'important');
          w.style.setProperty('gap', '28px', 'important');
          w.style.setProperty('margin', '58px auto 0', 'important');
          w.style.setProperty('min-height', '0', 'important');
          w.style.setProperty('grid-template-columns', stacked ? '1fr' : (finalBoardPx + 8) + 'px 1fr', 'important');
        }
      }
    });

    // 9x9 coordinate boards (Puzzle.html & Puzzle-Rush.html)
    ['puzBoard', 'rushBoard'].forEach(function(bid) {
      var b = document.getElementById(bid);
      if (!b) return;
      b.style.setProperty('width', finalBoardPx + 'px', 'important');
      b.style.setProperty('height', finalBoardPx + 'px', 'important');
      b.style.setProperty('grid-template-columns', edgePx + 'px repeat(8, ' + sqPx + 'px)', 'important');
      b.style.setProperty('grid-template-rows', 'repeat(8, ' + sqPx + 'px) ' + edgePx + 'px', 'important');
      // Each row is one number and eight squares, then a last row of letters
      for (var i = 0; i < Math.min(72, b.children.length); i++) {
        if (i % 9 === 0) continue;
        var cell = b.children[i];
        cell.classList.add('cfa-sq');
        cell.style.setProperty('width', sqPx + 'px', 'important');
        cell.style.setProperty('height', sqPx + 'px', 'important');
        cell.style.setProperty('line-height', sqPx + 'px', 'important');
        cell.style.setProperty('font-size', Math.max(20, Math.round(sqPx * 0.66)) + 'px', 'important');
      }
    });

    // 8x8 Training Center board (Train.html)
       // 8x8 Training Center board (Train.html)
    var trb = document.getElementById('tr-board');
    if (trb) {
      var trSize = mob ? Math.min(window.innerWidth - 48, 400) + 'px' : 'var(--bd, 480px)';
      trb.style.setProperty('width', trSize, 'important');
      trb.style.setProperty('height', trSize, 'important');
      trb.style.setProperty('grid-template-columns', 'repeat(8, 1fr)', 'important');
      trb.style.setProperty('grid-template-rows', 'repeat(8, 1fr)', 'important');
      trb.style.setProperty('gap', '0px', 'important');
      for (var t = 0; t < trb.children.length; t++) {
        trb.children[t].style.setProperty('width', '100%', 'important');
        trb.children[t].style.setProperty('height', '100%', 'important');
        trb.children[t].style.setProperty('margin', '0', 'important');
      }
    }
  }

    window.addEventListener('resize', applyMobileBoardFix);
  var puzObs = new MutationObserver(function() { applyMobileBoardFix(); });
  // Watch from the start, so a board that is drawn very quickly is sized too
  function watchBoards() {
    ['puzBoard', 'rushBoard'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) puzObs.observe(el, { childList: true });
    });
    applyMobileBoardFix();
  }
  watchBoards();
  setTimeout(watchBoards, 300);
  applyMobileBoardFix();

})();

(function initGlobalMoveFXAndSounds() {
  var old = document.getElementById('club-move-fx-styles');
  if (old) old.remove();

  var fxStyle = document.createElement('style');
  fxStyle.id = 'club-move-fx-styles';
  fxStyle.textContent =
    '@keyframes cfxClassicPop { 0% { transform: scale(1.32); } 100% { transform: scale(1); } }\n' +
    '@keyframes cfxSmoothGlide { 0% { transform: translate(var(--cfx-dx, 0px), var(--cfx-dy, -10px)) scale(1.12); opacity: 0.85; } 100% { transform: translate(0, 0) scale(1); opacity: 1; } }\n' +
    '@keyframes cfxNeonArc { 0% { transform: translate(var(--cfx-dx, 0px), var(--cfx-dy, 0px)) scale(0.65) rotate(-14deg); filter: drop-shadow(0 0 14px #7fffd4); } 65% { transform: scale(1.26) rotate(4deg); filter: drop-shadow(0 0 18px #7fffd4); } 100% { transform: translate(0, 0) scale(1) rotate(0); filter: none; } }\n' +
    '@keyframes cfxBattleStrike { 0% { transform: translate(var(--cfx-dx, 0px), var(--cfx-dy, -14px)) scale(1.65); filter: drop-shadow(0 0 18px #ff5252) brightness(1.45); } 55% { transform: scale(0.86) rotate(-9deg); } 100% { transform: translate(0, 0) scale(1) rotate(0); filter: none; } }\n' +
    '@keyframes cfxBoardShake { 0%, 100% { transform: translate(0,0); } 20% { transform: translate(-5px, 3px); } 45% { transform: translate(5px, -3px); } 70% { transform: translate(-3px, -2px); } }\n' +
    '@keyframes cfxSparkBurst { 0% { transform: scale(0.25); opacity: 1; } 100% { transform: scale(2.3); opacity: 0; } }\n' +
    '.cfx-piece { display: inline-block !important; pointer-events: none !important; will-change: transform; }\n' +
    '.cfx-anim-classic { animation: cfxClassicPop 0.18s cubic-bezier(0.2, 0.8, 0.2, 1) !important; }\n' +
    '.cfx-anim-slide { animation: cfxSmoothGlide 0.24s cubic-bezier(0.2, 0.85, 0.3, 1) !important; }\n' +
    '.cfx-anim-arc { animation: cfxNeonArc 0.30s cubic-bezier(0.2, 0.9, 0.3, 1.1) !important; }\n' +
    '.cfx-anim-battle { animation: cfxBattleStrike 0.36s cubic-bezier(0.2, 0.9, 0.3, 1) !important; }\n' +
    '.cfx-board-shake { animation: cfxBoardShake 0.26s ease-in-out !important; }\n' +
    '.cfx-spark { position: absolute !important; inset: 8% !important; border-radius: 50% !important; pointer-events: none !important; z-index: 25 !important; animation: cfxSparkBurst 0.42s ease-out forwards !important; }\n';
  (document.head || document.documentElement).appendChild(fxStyle);

  var audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(function() {});
    return audioCtx;
  }
  document.addEventListener('pointerdown', getCtx, { passive: true });
  document.addEventListener('keydown', getCtx, { passive: true });

    function playNoiseBurst(ctx, now, dur, filterFreq, filterType, gainVal, delay) {
    var bufSize = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.22));
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var flt = ctx.createBiquadFilter();
    flt.type = filterType || 'bandpass';
    flt.frequency.setValueAtTime(filterFreq, now + delay);
    flt.Q.setValueAtTime(1.8, now + delay);
    var g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, now + delay);
    g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
    src.connect(flt); flt.connect(g); g.connect(ctx.destination);
    src.start(now + delay);
  }

  function playSynthTone(pack, eventType) {
    if (!pack || pack === 'muted') return;
    var ctx = getCtx();
    if (!ctx) return;
    var now = ctx.currentTime;

    function tone(f1, f2, dur, type, gainVal, delay) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now + delay);
      if (f2) osc.frequency.exponentialRampToValueAtTime(f2, now + delay + dur);
      g.gain.setValueAtTime(gainVal, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now + delay); osc.stop(now + delay + dur + 0.02);
    }

    if (eventType === 'move') {
      if (pack === 'wood') {
        // Real wooden Staunton piece thock (sub-bass body + wood knock transient)
        playNoiseBurst(ctx, now, 0.045, 950, 'bandpass', 0.55, 0);
        tone(185, 62, 0.085, 'sine', 0.48, 0);
        tone(340, 140, 0.045, 'triangle', 0.25, 0.005);
      } else if (pack === 'marble') {
        // Heavy stone clack
        playNoiseBurst(ctx, now, 0.035, 2800, 'bandpass', 0.45, 0);
        tone(1180, 420, 0.065, 'sine', 0.34, 0);
        tone(260, 110, 0.07, 'triangle', 0.28, 0);
      } else if (pack === 'pop') {
        // Crisp modern UI bubble pop
        tone(280, 760, 0.075, 'sine', 0.35, 0);
        tone(560, 1120, 0.055, 'triangle', 0.16, 0.01);
      } else if (pack === 'cyber') {
        // Sci-fi pulse step
        tone(520, 1040, 0.09, 'sine', 0.24, 0);
        tone(260, 520, 0.09, 'triangle', 0.2, 0);
      } else if (pack === 'sword') {
        // Quick unsheathe metallic ring
        playNoiseBurst(ctx, now, 0.09, 4600, 'highpass', 0.35, 0);
        tone(1420, 980, 0.11, 'sine', 0.18, 0);
        tone(2130, 1480, 0.09, 'triangle', 0.12, 0.01);
      }
    } else if (eventType === 'capture') {
      if (pack === 'wood') {
        // Double-impact heavy piece slam
        playNoiseBurst(ctx, now, 0.09, 750, 'lowpass', 0.65, 0);
        tone(150, 38, 0.15, 'sine', 0.55, 0);
        playNoiseBurst(ctx, now, 0.07, 1400, 'bandpass', 0.45, 0.035);
        tone(240, 68, 0.11, 'triangle', 0.38, 0.035);
      } else if (pack === 'marble') {
        // Sharp stone shatter impact
        playNoiseBurst(ctx, now, 0.08, 3200, 'bandpass', 0.55, 0);
        tone(1450, 290, 0.12, 'triangle', 0.4, 0);
        tone(190, 52, 0.14, 'sine', 0.45, 0.02);
      } else if (pack === 'pop') {
        // Punchy double-pop takedown
        tone(680, 150, 0.11, 'sine', 0.38, 0);
        tone(420, 95, 0.13, 'triangle', 0.32, 0.04);
      } else if (pack === 'cyber') {
        // Heavy plasma cannon blast
        playNoiseBurst(ctx, now, 0.14, 1600, 'bandpass', 0.4, 0);
        tone(1100, 85, 0.22, 'sawtooth', 0.28, 0);
        tone(220, 45, 0.24, 'sine', 0.42, 0);
      } else if (pack === 'sword') {
        // Real steel-on-steel blade clash + sub impact
        playNoiseBurst(ctx, now, 0.18, 5200, 'highpass', 0.5, 0);
        tone(1860, 1240, 0.22, 'sine', 0.26, 0);
        tone(2480, 1690, 0.19, 'triangle', 0.2, 0.015);
        tone(130, 42, 0.16, 'sine', 0.45, 0);
      }
    } else if (eventType === 'mate') {
      if (pack === 'wood' || pack === 'marble' || pack === 'pop') {
        // Warm grand piano / bell major chord arpeggio (C5 - E5 - G5 - C6)
        tone(523.25, 523.25, 0.25, 'sine', 0.28, 0);
        tone(659.25, 659.25, 0.25, 'sine', 0.28, 0.1);
        tone(783.99, 783.99, 0.28, 'sine', 0.3, 0.2);
        tone(1046.5, 1046.5, 0.65, 'sine', 0.36, 0.3);
        tone(523.25, 523.25, 0.65, 'triangle', 0.18, 0.3);
      } else if (pack === 'cyber') {
        // Victory synth fanfare + bass drop
        tone(440, 880, 0.15, 'triangle', 0.26, 0);
        tone(554.37, 1108.73, 0.15, 'triangle', 0.26, 0.1);
        tone(659.25, 1318.5, 0.18, 'triangle', 0.28, 0.2);
        tone(880, 1760, 0.6, 'sine', 0.34, 0.3);
        tone(110, 55, 0.55, 'sine', 0.4, 0.3);
      } else if (pack === 'sword') {
        // Epic brass war horn + blade ring
        playNoiseBurst(ctx, now, 0.16, 4800, 'highpass', 0.35, 0);
        tone(146.83, 146.83, 0.35, 'sawtooth', 0.22, 0);
        tone(220.0, 220.0, 0.35, 'sawtooth', 0.22, 0.16);
        tone(293.66, 293.66, 0.75, 'sawtooth', 0.28, 0.32);
        tone(440.0, 440.0, 0.75, 'triangle', 0.24, 0.32);
      }
    }
  }


 (function installProClubFX() {
  var ctx = null;
  function tone(f1, f2, dur, type, gain, delay) {
    if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    var t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f1, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(gain || 0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur);
  }

  var PACKS = {
    wood:   { m: [[185,95,.07,'triangle',.16]], c: [[150,55,.12,'sawtooth',.2],[420,110,.08,'triangle',.12]], w: [[523,0,.12,'triangle',.15,0],[659,0,.12,'triangle',.15,.09],[784,0,.22,'triangle',.18,.18]] },
    marble: { m: [[130,65,.09,'sine',.22]], c: [[110,42,.15,'triangle',.24],[260,80,.1,'sine',.14]], w: [[392,0,.14,'sine',.18,0],[494,0,.14,'sine',.18,.1],[587,0,.26,'sine',.2,.2]] },
    pop:    { m: [[340,620,.05,'sine',.13]], c: [[520,180,.09,'sine',.18]], w: [[587,0,.09,'sine',.15,0],[880,0,.18,'sine',.17,.08]] },
    cyber:  { m: [[680,320,.07,'sawtooth',.1]], c: [[920,140,.14,'sawtooth',.16]], w: [[440,880,.12,'square',.1,0],[660,1320,.18,'square',.11,.1]] },
    sword:  { m: [[980,640,.08,'sine',.09]], c: [[1480,420,.16,'sawtooth',.15],[760,210,.14,'triangle',.14]], w: [[587,0,.12,'sawtooth',.11,0],[880,0,.24,'triangle',.14,.1]] },
    piano:  { m: [[440,438,.11,'sine',.14]], c: [[330,328,.15,'triangle',.17],[659,656,.13,'sine',.1]], w: [[523,0,.16,'sine',.14,0],[659,0,.16,'sine',.14,.1],[784,0,.16,'sine',.14,.2],[1046,0,.3,'sine',.16,.3]] },
    retro:  { m: [[260,390,.06,'square',.09]], c: [[480,120,.12,'square',.13]], w: [[523,0,.08,'square',.1,0],[659,0,.08,'square',.1,.08],[784,0,.08,'square',.1,.16],[1046,0,.2,'square',.11,.24]] },
    taiko:  { m: [[115,48,.12,'sine',.26]], c: [[95,36,.18,'triangle',.3],[190,60,.12,'sine',.16]], w: [[146,72,.16,'sine',.25,0],[146,72,.16,'sine',.25,.14],[220,90,.28,'triangle',.28,.28]] }
  };

  function hydrateStudioFromAccount() {
    if (!window.ChessAuth || typeof window.ChessAuth.getCurrentAccount !== 'function') return;
    var acct = window.ChessAuth.getCurrentAccount();
    var p = acct && acct.studioPrefs;
    if (!p) return;
    if (p.board && localStorage.getItem('chessSiteBoardTheme') !== p.board) localStorage.setItem('chessSiteBoardTheme', p.board);
    if (p.piece && localStorage.getItem('chessSitePieceStyle') !== p.piece) {
      localStorage.setItem('chessSitePieceStyle', p.piece);
      if (window.applyCfaSvgPieceTheme) window.applyCfaSvgPieceTheme(p.piece);
    }
    if (p.anim) localStorage.setItem('clubMoveAnim', p.anim);
    if (p.sndMove) localStorage.setItem('clubSoundMove', p.sndMove);
    if (p.sndCap) localStorage.setItem('clubSoundCapture', p.sndCap);
    if (p.sndMate) localStorage.setItem('clubSoundMate', p.sndMate);
  }
  hydrateStudioFromAccount();
  setTimeout(hydrateStudioFromAccount, 900);

  window.ClubFX = {
    playSound: function(kind) {
      var key = kind === 'mate' ? 'clubSoundMate' : (kind === 'capture' ? 'clubSoundCapture' : 'clubSoundMove');
      var packId = localStorage.getItem(key) || 'wood';
      if (packId === 'muted' || !PACKS[packId]) return;
      var slot = kind === 'mate' ? 'w' : (kind === 'capture' ? 'c' : 'm');
      PACKS[packId][slot].forEach(function(n) { tone(n[0], n[1], n[2], n[3], n[4], n[5]); });
    },
        animateSquare: function(toSq, isCap, isMate, fromSq) {
      var mode = localStorage.getItem('clubMoveAnim') || 'slide';
      if (!toSq || mode === 'none') return;
      var pieceEl = toSq.querySelector('.cfa-svg-wrap') || toSq.firstElementChild || toSq;
      var dx = 0, dy = 0;
      if (fromSq && fromSq.getBoundingClientRect && toSq.getBoundingClientRect) {
        var r1 = fromSq.getBoundingClientRect(), r2 = toSq.getBoundingClientRect();
        dx = r1.left - r2.left; dy = r1.top - r2.top;
      }
      toSq.style.overflow = 'visible';
      pieceEl.style.position = 'relative';
      pieceEl.style.zIndex = '30';

      function spawnFxRing(host, color, scaleEnd, ms) {
        var ring = document.createElement('div');
        ring.style.cssText = 'position:absolute;inset:12%;border-radius:50%;border:2.5px solid ' + color + ';pointer-events:none;z-index:25;';
        host.appendChild(ring);
        if (ring.animate) {
          ring.animate([{ transform: 'scale(0.3)', opacity: 1 }, { transform: 'scale(' + scaleEnd + ')', opacity: 0 }], { duration: ms, easing: 'ease-out' }).onfinish = function() { ring.remove(); };
        } else { ring.remove(); }
      }

      var frames = null, dur = 210, easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
      if (mode === 'classic') {
        dur = 170;
        frames = [{ transform: 'scale(0.65)' }, { transform: 'scale(1.22)', offset: 0.6 }, { transform: 'scale(1)' }];
      } else if (mode === 'slide') {
        dur = 230;
        easing = 'cubic-bezier(0.16, 1, 0.3, 1)';
        frames = [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(0,0)' }];
      } else if (mode === 'arc') {
        dur = 300;
        frames = [
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1) rotate(0deg)' },
          { transform: 'translate(' + (dx * 0.5) + 'px,' + (dy * 0.5 - 22) + 'px) scale(1.34) rotate(-12deg)', offset: 0.5 },
          { transform: 'translate(0,0) scale(1.08, 0.92) rotate(0deg)', offset: 0.85 },
          { transform: 'translate(0,0) scale(1) rotate(0deg)' }
        ];
      } else if (mode === 'battle') {
        dur = isCap ? 310 : 220;
        if (fromSq) spawnFxRing(fromSq, 'rgba(127,255,212,0.7)', 1.2, 260);
        spawnFxRing(toSq, isCap ? '#ff5252' : '#7fffd4', isCap ? 1.85 : 1.35, 320);
        frames = isCap
          ? [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.1)' }, { transform: 'translate(0,0) scale(1.36)', offset: 0.6 }, { transform: 'translate(-3px,2px) scale(0.95)', offset: 0.78 }, { transform: 'translate(3px,-2px) scale(1.03)', offset: 0.9 }, { transform: 'translate(0,0) scale(1)' }]
          : [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(0,0) scale(1.12)', offset: 0.75 }, { transform: 'translate(0,0) scale(1)' }];
      } else if (mode === 'warp') {
        dur = 280;
        if (fromSq) spawnFxRing(fromSq, '#7fffd4', 0.2, 220);
        spawnFxRing(toSq, '#7fffd4', 1.6, 280);
        frames = [
          { opacity: 0, transform: 'scale(0.2) rotate(-180deg)', filter: 'drop-shadow(0 0 12px #7fffd4)' },
          { opacity: 1, transform: 'scale(1.18) rotate(12deg)', filter: 'drop-shadow(0 0 8px #7fffd4)', offset: 0.7 },
          { opacity: 1, transform: 'scale(1) rotate(0deg)', filter: 'none' }
        ];
      } else if (mode === 'crosshair') {
        dur = 250;
        spawnFxRing(toSq, '#ffd54f', 1.45, 300);
        frames = [
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.9)' },
          { transform: 'translate(0,0) scale(1.16)', filter: 'drop-shadow(0 0 6px #ffd54f)', offset: 0.75 },
          { transform: 'translate(0,0) scale(1)', filter: 'none' }
        ];
      } else if (mode === 'drop') {
        dur = 270;
        spawnFxRing(toSq, 'rgba(255,213,79,0.75)', 1.55, 290);
        frames = [
          { transform: 'translate(0,-34px) scale(1.25)', opacity: 0.2 },
          { transform: 'translate(0,3px) scale(1.12, 0.88)', opacity: 1, offset: 0.72 },
          { transform: 'translate(0,-4px) scale(0.97, 1.03)', offset: 0.88 },
          { transform: 'translate(0,0) scale(1)' }
        ];
      }
      if (pieceEl.animate && frames) {
        var anim = pieceEl.animate(frames, { duration: dur, easing: easing });
        anim.onfinish = function() { toSq.style.overflow = ''; pieceEl.style.zIndex = ''; };
      }
    }

  };
})();


  var boardSnapshots = new WeakMap();
  var lastMateAlertAt = 0;

  setInterval(function() {
    var boards = document.querySelectorAll('#tbl, #puzBoard, #rushBoard, #tr-board, .ca-board, #theaterBoard, .pm-board, .vr-board, #onlineBoard, #heroMiniBoard, #ls-board');
    for (var b = 0; b < boards.length; b++) {
           var brd = boards[b];
      var cells = brd.querySelectorAll('td, :scope > div');
      if (!cells.length) continue;


      var curMap = [];
for (var i = 0; i < cells.length; i++) curMap.push((cells[i].textContent || '').trim());
var prevMap = boardSnapshots.get(brd);
if (prevMap && prevMap.length === curMap.length) {
var landedIdx = -1, originIdx = -1, wasCapture = false, changedCount = 0;
for (var j = 0; j < curMap.length; j++) {
if (prevMap[j] !== curMap[j]) {
changedCount++;
if (/[♔♕♖♗♘♙♚♛♜♝♞♟]/.test(curMap[j])) {
landedIdx = j;
wasCapture = /[♔♕♖♗♘♙♚♛♜♝♞♟]/.test(prevMap[j]);
} else if (/[♔♕♖♗♘♙♚♛♜♝♞♟]/.test(prevMap[j]) && !curMap[j]) {
originIdx = j;
}
}
}
if (landedIdx !== -1 && changedCount >= 2 && changedCount <= 4) {
var pageText = document.body ? document.body.innerText : '';
var isMate = /Checkmate!/i.test(pageText) && (Date.now() - lastMateAlertAt > 3000);
if (isMate) lastMateAlertAt = Date.now();
window.ClubFX.animateSquare(cells[landedIdx], wasCapture, isMate, originIdx !== -1 ? cells[originIdx] : null);
curMap[landedIdx] = (cells[landedIdx].textContent || '').trim();
}
}
boardSnapshots.set(brd, curMap);
}
}, 75);
})();
(function installProSvgChessPieces() {
  if (window.__proSvgPiecesInstalled) return;
  window.__proSvgPiecesInstalled = true;

  var SVG_THEMES = {
    classic:   ['#ffffff','#141418','#1e1e26','#09090c','#e6e6f0','none'],
    outline:   ['#ffffff','#111111','#2b2b34','#111111','#ffffff','none'],
    minimal:   ['#f1f3f5','#212529','#212529','#000000','#adb5bd','none'],
    blueprint: ['#e0fbfc','#00b4d8','#0b132b','#ffd54f','#ffd54f','none'],
    royal:     ['#ffe066','#3e2723','#161626','#ffd54f','#ffd54f','drop-shadow(0 1px 2px rgba(0,0,0,0.5))'],
    emerald:   ['#ffffff','#1b4332','#143628','#081c15','#74c69d','none'],
    crimson:   ['#fff0f3','#590d22','#4a0818','#1a0208','#ff758f','none'],
    sapphire:  ['#f8f9fa','#1d3557','#14243b','#070d17','#90e0ef','none'],
    rosegold:  ['#ffe5ec','#590d22','#3b151e','#140508','#ffb3c1','none'],
    amethyst:  ['#faf5ff','#3c096c','#2e0854','#10002b','#d8b4fe','none'],
    neon:      ['#7fffd4','#08261e','#2b1216','#ff6b6b','#ff6b6b','drop-shadow(0 0 3px rgba(127,255,212,0.4))'],
    shadow:    ['#e9ecef','#00f5d4','#121217','#ff5d8f','#ff5d8f','none'],
    solar:     ['#ffd166','#370617','#240046','#ff9e00','#ff9e00','none'],
    toxic:     ['#d8f3dc','#1b4332','#14171f','#70e000','#70e000','none'],
    frost:     ['#ffffff','#1d3557','#1e3a5f','#0a1626','#ade8f4','none'],
    mono:      ['#ffffff','#000000','#0d0d10','#000000','#ffffff','none'],
    snowfall:  ['#ffffff','#1d4e7e','#10243e','#8fd3ff','#8fd3ff','none'],
    blossom:   ['#fffafc','#b8436a','#2d5a3a','#0f2b18','#ffd1e0','none'],
    beachday:  ['#fffdf5','#c95f10','#0b3c5d','#062233','#ffd166','none'],
    spooky:    ['#fff1dc','#7a3b00','#1d1026','#ff8c1a','#ff8c1a','none'],
    midnightgold: ['#fffbea','#7a5a10','#171a3f','#ffcf3f','#ffcf3f','none'],
    sweetheart:   ['#fff8fa','#a3244f','#4a0f26','#200510','#ff9ebb','none'],
    shamrock:     ['#fbfff6','#1f6b3a','#0f3a20','#051a0d','#8ee6a8','none'],
    easteregg:    ['#fffdf2','#7d5cae','#3b2a5c','#1b1030','#ffc2d4','none'],
    jester:       ['#fffaf0','#b3261e','#2d1457','#10042a','#ffd54f','none'],
    firework:     ['#ffffff','#b3262f','#14234a','#060d20','#ff8a92','none'],
    witchnight:   ['#f8ffe9','#4c3470','#1c1030','#9be564','#9be564','none'],
    harvest:      ['#fff8ea','#8a3f14','#3d1f0e','#1a0b04','#ffb15c','none'],
    gingerbread:  ['#fffaf3','#a3282f','#123d26','#05190e','#ffd9b0','none']
  };
  window.CFA_SVG_THEMES = SVG_THEMES;
  window.applyCfaSvgPieceTheme = function(id) {
    id = id || localStorage.getItem('chessSitePieceStyle') || 'classic';
    var t = SVG_THEMES[id] || SVG_THEMES.classic;
    window.cfaSetSeasonArt('data-cfa-pieces', '--cfa-piece-art', id, false);
    var r = document.documentElement.style;
    r.setProperty('--cfa-wf', t[0]); r.setProperty('--cfa-ws', t[1]);
    r.setProperty('--cfa-bf', t[2]); r.setProperty('--cfa-bs', t[3]);
    r.setProperty('--cfa-bl', t[4]); r.setProperty('--cfa-fx', t[5]);
  };
  window.applyCfaSvgPieceTheme();
  window.addEventListener('storage', function(e) { if (e.key === 'chessSitePieceStyle') window.applyCfaSvgPieceTheme(e.newValue); });

  var st = document.createElement('style');
  st.textContent =
    '.cfa-svg-wrap{display:inline-flex;align-items:center;justify-content:center;width:1.15em;height:1.15em;max-width:100%;max-height:100%;vertical-align:-0.18em;pointer-events:none;flex-shrink:0;}' +
    '.cfa-svg-piece{width:100%;height:100%;display:block;pointer-events:none;user-select:none;filter:var(--cfa-fx,none);}' +
        'td .cfa-svg-wrap,.hm-sq .cfa-svg-wrap,.ls-sq .cfa-svg-wrap,.square .cfa-svg-wrap,.sq .cfa-svg-wrap,.vr-sq .cfa-svg-wrap,.pm-sq .cfa-svg-wrap,.r-sq .cfa-svg-wrap,#puzBoard>div .cfa-svg-wrap,#rushBoard>div .cfa-svg-wrap,[data-square] .cfa-svg-wrap,#studioMiniBoard>div .cfa-svg-wrap{width:82%;height:82%;max-width:52px;max-height:52px;vertical-align:middle;}' +
    '#puzBoard,#rushBoard{box-sizing:border-box !important;} #puzBoard>div,#rushBoard>div{box-sizing:border-box !important;overflow:hidden !important;min-width:0 !important;min-height:0 !important;}' +

    '#piecesGrid .cfa-svg-wrap{width:26px;height:26px;}' +
    '.cfa-svg-w .cfa-f{fill:var(--cfa-wf,#ffffff);stroke:var(--cfa-ws,#141418);stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;} .cfa-svg-w .cfa-l,.cfa-svg-w .cfa-x{fill:none;stroke:var(--cfa-ws,#141418);stroke-width:1.75;stroke-linecap:round;}' +
    '.cfa-svg-b .cfa-f{fill:var(--cfa-bf,#1e1e26);stroke:var(--cfa-bs,#09090c);stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;} .cfa-svg-b .cfa-l{fill:none;stroke:var(--cfa-bl,#e6e6f0);stroke-width:1.5;stroke-linecap:round;} .cfa-svg-b .cfa-x{fill:none;stroke:var(--cfa-bs,#09090c);stroke-width:2.2;stroke-linecap:round;}';
  (document.head || document.documentElement).appendChild(st);


  var SHAPES = {
    p: '<path class="cfa-f" d="M22.5 9c-2.2 0-4 1.8-4 4 0 1.4.7 2.6 1.8 3.3-1.5.7-2.6 2-2.6 3.5 0 1.3.8 2.4 2 3-3.4 1.5-5.7 5-6.2 9.7h18c-.5-4.7-2.8-8.2-6.2-9.7 1.2-.6 2-1.7 2-3 0-1.5-1.1-2.8-2.6-3.5 1.1-.7 1.8-1.9 1.8-3.3 0-2.2-1.8-4-4-4z"/><path class="cfa-f" d="M11.5 32.5h22v3l1.5 3h-25l1.5-3v-3z"/><path class="cfa-l" d="M16.5 22.8h12M13 35.5h19"/>',
    r: '<path class="cfa-f" d="M9 39h27v-3H9v3zm3-3v-4h21v4H12zm-1-22V9h4v2h5V9h5v2h5V9h4v5l-3 2.5v13l2.5 2.5h-22L14 29.5v-13L11 14z"/><path class="cfa-l" d="M14 16.5h17M14 29.5h17M12.5 36h20"/>',
    n: '<path class="cfa-f" d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path class="cfa-f" d="M24 18c.4 2.9-5.5 7.4-8 9-3 2-2.8 4.3-5 4-1-.9 1.4-3 0-3-1 0 .2 1.2-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.9-1.9 2-3.5c-.7-1-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.8-2 2.5-3c1 0 1 3 1 3"/><circle cx="15" cy="14.5" r="1.1" class="cfa-l"/><path class="cfa-l" d="M15.5 35.5h22M24.5 14c3.5 3.5 5 9 4.5 17"/>',
    b: '<g class="cfa-f"><path d="M9 36c3.4-1 10.1.4 13.5-2 3.4 2.4 10.1 1 13.5 2 0 0 1.6.5 3 2-.7 1-1.6 1-3 .5-3.4-1-10.1.5-13.5-1-3.4 1.5-10.1 0-13.5 1-1.4.5-2.3.5-3-.5 1.4-1.9 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path class="cfa-l" d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5"/>',
    q: '<g class="cfa-f"><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/></g><path class="cfa-l" d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0"/>',
    k: '<path class="cfa-x" d="M22.5 11.6V6M20 8h5"/><path class="cfa-f" d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path class="cfa-f" d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path class="cfa-l" d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0"/><path class="cfa-l" d="M22.5 12v13"/>'
  };



  var MAP = { '♔':['k','w'],'♕':['q','w'],'♖':['r','w'],'♗':['b','w'],'♘':['n','w'],'♙':['p','w'],'♚':['k','b'],'♛':['q','b'],'♜':['r','b'],'♝':['b','b'],'♞':['n','b'],'♟':['p','b'] };
  var RX = /([♔♕♖♗♘♙♚♛♜♝♞♟])\uFE0E?/g;

  function makeSvg(ch) {
    var info = MAP[ch];
    if (!info) return null;
    var wrap = document.createElement('span');
    wrap.className = 'cfa-svg-wrap';
    wrap.setAttribute('aria-label', ch);
    wrap.innerHTML = '<svg viewBox="0 0 45 45" class="cfa-svg-piece cfa-svg-' + info[1] + '">' + SHAPES[info[0]] + '</svg>';
    return wrap;
  }

  function upgradeNode(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      var val = node.nodeValue;
      if (!val || !RX.test(val)) return;
      if (node.parentElement && node.parentElement.closest('script,style,textarea,input,title,option,.cfa-svg-wrap')) return;
      RX.lastIndex = 0;
      var frag = document.createDocumentFragment(), last = 0, m;
      while ((m = RX.exec(val)) !== null) {
        if (m.index > last) frag.appendChild(document.createTextNode(val.slice(last, m.index)));
        frag.appendChild(makeSvg(m[1]));
        last = m.index + m[0].length;
      }
      if (last < val.length) frag.appendChild(document.createTextNode(val.slice(last)));
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    } else if (node.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|SVG)$/.test(node.tagName)) {
      Array.prototype.slice.call(node.childNodes).forEach(upgradeNode);
    }
  }

  function boot() {
    if (!document.body) return;
    upgradeNode(document.body);
    new MutationObserver(function(ms) {
      ms.forEach(function(m) {
        if (m.type === 'characterData') upgradeNode(m.target);
        else m.addedNodes.forEach(upgradeNode);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})();
(function installUniversalAlertsAndLiveSync() {
  if (window.__cfaUniversalAlertsInstalled) return;
  window.__cfaUniversalAlertsInstalled = true;

  var st = document.createElement('style');
  st.textContent =
    '.chess-nav-link, .chess-sub-link { position: relative !important; }' +
    '.chess-sidebar span.cfa-nav-badge { position: absolute !important; top: 5px; right: 7px; background: #ff5252 !important; background-color: #ff5252 !important; color: #fff !important; font-size: 10px !important; font-weight: 900 !important; min-width: 16px; height: 16px; padding: 0 4px !important; border-radius: 999px !important; display: inline-flex !important; align-items: center; justify-content: center; line-height: 1; box-shadow: 0 0 6px rgba(255,82,82,0.75) !important; z-index: 5; pointer-events: none; }' +
    '.chess-sidebar span.cfa-nav-badge.mint { background: #7fffd4 !important; background-color: #7fffd4 !important; color: #16161b !important; box-shadow: 0 0 6px rgba(127,255,212,0.65) !important; }';
  (document.head || document.documentElement).appendChild(st);

    function setNavBadge(hrefPart, label, isMint) {
    var targetLow = hrefPart.toLowerCase();
    document.querySelectorAll('.chess-sidebar a').forEach(function(a) {
      var h = (a.getAttribute('href') || '').toLowerCase();
      if (h.indexOf(targetLow) === -1) return;
      var b = a.querySelector('.cfa-nav-badge');
      if (!label) { if (b) b.remove(); }
      else {
        if (!b) { b = document.createElement('span'); a.appendChild(b); }
        b.className = 'cfa-nav-badge' + (isMint ? ' mint' : '');
        b.textContent = label;
      }
      var wrap = a.closest('.chess-more-wrap');
      var parentBtn = wrap ? wrap.querySelector('.chess-more-btn') : null;
      if (parentBtn) {
        var anySubAlert = wrap.querySelector('.chess-sub-link .cfa-nav-badge');
        var pb = parentBtn.querySelector('.cfa-nav-badge');
        if (!anySubAlert) { if (pb) pb.remove(); }
        else {
          if (!pb) { pb = document.createElement('span'); parentBtn.appendChild(pb); }
          pb.className = 'cfa-nav-badge' + (anySubAlert.classList.contains('mint') ? ' mint' : '');
          pb.textContent = '!';
        }
      }
    });
  }


  window.refreshCfaSidebarAlerts = function() {
    var me = (localStorage.getItem('chessSiteCurrentUser') || '').trim().toLowerCase();
    var db = {};
    try { db = JSON.parse(localStorage.getItem('chessSiteUsersDB') || '{}'); } catch (e) {}
    var u = me ? (db[me] || {}) : {};
    var path = location.pathname.toLowerCase();

    var reqCnt = Array.isArray(u.friendRequests) ? u.friendRequests.length : 0;
    var unreadDms = me ? (parseInt(localStorage.getItem('cfaUnreadSocial_' + me) || '0', 10) || 0) : 0;
    if (path.indexOf('friends.html') !== -1 && unreadDms > 0) { localStorage.setItem('cfaUnreadSocial_' + me, '0'); unreadDms = 0; }
    var totSoc = reqCnt + unreadDms;
    setNavBadge('friends.html', totSoc > 0 ? (totSoc > 9 ? '9+' : String(totSoc)) : '', false);

       var localVault = [];
    var removedIds = [];
    try { localVault = JSON.parse(localStorage.getItem('clubBlunderVault') || '[]'); } catch (e) {}
    try { removedIds = JSON.parse(localStorage.getItem('clubRemovedBlunders') || '[]'); } catch (e) {}
    var rawVault = (Array.isArray(u.blunderVault) && u.blunderVault.length) ? u.blunderVault : (Array.isArray(localVault) ? localVault : []);
    var nowTs = Date.now();
    var dueBd = rawVault.filter(function(x) {
      if (!x || x.mastered) return false;
      if (x.id && (String(x.id).indexOf('drill_') === 0 || removedIds.indexOf(x.id) !== -1)) return false;
      if (x.nextReviewAt && nowTs < Number(x.nextReviewAt)) return false;
      return true;
    }).length;
    setNavBadge('blunder-dojo.html', dueBd > 0 ? (dueBd > 9 ? '9+' : String(dueBd)) : '', true);


        var nowD = new Date();
    var todayKey = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
    var gDaily = {}, uDaily = {};
    try { gDaily = JSON.parse(localStorage.getItem('chessDailySolved_global') || '{}'); } catch (e) {}
    try { if (me) uDaily = JSON.parse(localStorage.getItem('chessDailySolved_' + me) || '{}'); } catch (e) {}
    var dailyDone = !!((u.dailySolved && u.dailySolved[todayKey]) || gDaily[todayKey] || uDaily[todayKey]);
    setNavBadge('daily-puzzle.html', dailyDone ? '' : 'NEW', true);


   var liveCnt = parseInt(sessionStorage.getItem('cfaLiveRoomsPulse') || '0', 10) || 0;
    setNavBadge('watch.html', liveCnt > 0 ? 'LIVE' : '', false);

    var arenaCnt = parseInt(sessionStorage.getItem('cfaLiveArenasPulse') || '0', 10) || 0;
    setNavBadge('arena.html', arenaCnt > 0 ? 'LIVE' : '', true);


    var newBadge = me && localStorage.getItem('cfaNewAch_' + me) === '1';
    if (path.indexOf('account.html') !== -1 && newBadge) { localStorage.removeItem('cfaNewAch_' + me); newBadge = false; }
    setNavBadge('account.html', newBadge ? '!' : '', true);
  };

  function connectPulseSocket() {
    var url = window.SUPABASE_URL || (window.ClubDB && window.ClubDB.url) || '';
    var key = window.SUPABASE_ANON_KEY || (window.ClubDB && window.ClubDB.key) || '';
    if (!url || !key) return;
    var ws = new WebSocket(url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(key) + '&vsn=1.0.0');
    var hb = null;
    ws.onopen = function() {
      ws.send(JSON.stringify({ topic: 'realtime:club_social_pulse', event: 'phx_join', payload: { config: { broadcast: { self: false } } }, ref: '1' }));
      hb = setInterval(function() { if (!document.hidden && ws.readyState === 1) ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(Date.now()) })); }, 25000);
    };
    ws.onmessage = function(ev) {
      try {
        var pkt = JSON.parse(ev.data || '{}');
        if (pkt.event === 'broadcast' && pkt.payload && pkt.payload.event === 'social_ping') {
          var d = pkt.payload.payload || {};
          var me = (localStorage.getItem('chessSiteCurrentUser') || '').trim().toLowerCase();
          if (d.type === 'new_user' && d.key && d.user) {
            var db = JSON.parse(localStorage.getItem('chessSiteUsersDB') || '{}');
            if (!db[d.key]) {
              db[d.key] = Object.assign({ username: d.key }, d.user);
              localStorage.setItem('chessSiteUsersDB', JSON.stringify(db));
              var cur = localStorage.getItem('chessSiteCurrentUser');
              if (cur && typeof window.renderUserBadge === 'function') window.renderUserBadge(cur);
              window.dispatchEvent(new StorageEvent('storage', { key: 'chessSiteUsersDB' }));
            }
                    } else if (d.type === 'arena_live' && d.code) {
            sessionStorage.setItem('cfaLiveArenasPulse', '1');
            window.refreshCfaSidebarAlerts();
            if (!document.getElementById('cfaArenaToast') && location.pathname.toLowerCase().indexOf('arena.html') === -1) {
              var t = document.createElement('div');
              t.id = 'cfaArenaToast';
              t.style.cssText = 'position:fixed;bottom:18px;right:18px;z-index:99999;background:#1a1c24;border:1.5px solid #7fffd4;border-radius:12px;padding:11px 14px;color:#fff;font-family:system-ui,sans-serif;font-size:12.5px;box-shadow:0 10px 28px rgba(0,0,0,0.7);display:flex;align-items:center;gap:10px;';
              t.innerHTML = '<span>🏟️ <strong>' + (d.host || 'Club') + '</strong> started <strong>' + (d.title || 'Tournament') + '</strong>!</span>' +
                '<a href="Arena.html?code=' + encodeURIComponent(d.code) + '" style="background:#7fffd4;color:#121318;padding:5px 10px;border-radius:7px;font-weight:900;text-decoration:none;">Join</a>' +
                '<button type="button" onclick="this.parentElement.remove()" style="background:none;border:none;color:#aaa;font-weight:900;cursor:pointer;">✕</button>';
              document.body.appendChild(t);
              setTimeout(function() { if (t.parentNode) t.remove(); }, 15000);
            }
          } else if (me && Array.isArray(d.targets) && d.targets.map(function(x) { return String(x).toLowerCase(); }).indexOf(me) !== -1) {

            if (location.pathname.toLowerCase().indexOf('friends.html') === -1) {
              var curCnt = parseInt(localStorage.getItem('cfaUnreadSocial_' + me) || '0', 10) || 0;
              localStorage.setItem('cfaUnreadSocial_' + me, String(curCnt + 1));
            } else if (typeof window.cfaOnSocialPing === 'function') {
              window.cfaOnSocialPing();
            }
            window.refreshCfaSidebarAlerts();
          }
        }
      } catch (e) {}
    };
    ws.onclose = function() { if (hb) clearInterval(hb); };
  }

    function renderStudentClassBanner() {
    var path = location.pathname.toLowerCase();
    if (path !== '/' && path.indexOf('index.html') === -1 && path.indexOf('practice-plan.html') === -1) return;
    if (document.getElementById('cfaClassAssignBanner')) return;
    var me = (localStorage.getItem('chessSiteCurrentUser') || '').trim().toLowerCase();
    if (!me) return;
    var classes = [];
    try { classes = JSON.parse(localStorage.getItem('cfaMyClassrooms_' + me) || '[]'); } catch (e) {}
    if (!Array.isArray(classes) || !classes.length) return;

    var activeItems = [];
    classes.forEach(function(c) {
      (c.assignments || []).forEach(function(a) {
        activeItems.push({ classTitle: c.title, classCode: c.code, assign: a });
      });
    });
    if (!activeItems.length) return;

    var host = document.querySelector('.home-wrap') || document.querySelector('.pp-wrap') || document.body;
    var box = document.createElement('div');
    box.id = 'cfaClassAssignBanner';
    box.style.cssText = 'background:linear-gradient(135deg,#1e2533,#1a1c24);border:1.5px solid #ffd54f;border-left:5px solid #ffd54f;border-radius:12px;padding:12px 16px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;color:#fff;font-family:system-ui,sans-serif;';
    var first = activeItems[0];
    box.innerHTML =
      '<div>' +
        '<div style="font-size:10.5px;font-weight:900;color:#ffd54f;text-transform:uppercase;">📌 Assigned by ' + String(first.classTitle || 'Classroom').replace(/[<>&]/g, '') + (activeItems.length > 1 ? (' (+' + (activeItems.length - 1) + ' more)') : '') + '</div>' +
        '<div style="font-size:14px;font-weight:800;margin-top:2px;">' + String(first.assign.title || '').replace(/[<>&]/g, '') + '</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;">' +
        '<a href="' + first.assign.href + '" style="background:#7fffd4;color:#16161b;padding:8px 14px;border-radius:8px;font-size:12.5px;font-weight:900;text-decoration:none;">' + first.assign.btn + ' ➔</a>' +
        '<a href="Classroom.html" style="background:#2b2b36;color:#fff;border:1px solid #3c4043;padding:8px 12px;border-radius:8px;font-size:12.5px;font-weight:800;text-decoration:none;">Class Hub</a>' +
      '</div>';
    host.insertBefore(box, host.firstChild);
  }

  setTimeout(function() { window.refreshCfaSidebarAlerts(); connectPulseSocket(); renderStudentClassBanner(); }, 400);
  setTimeout(window.refreshCfaSidebarAlerts, 1800);
  window.addEventListener('storage', window.refreshCfaSidebarAlerts);
})();

(function initOpeningVisualPopups() {
  if (window.__cfaOpeningPopupsInstalled) return;
  window.__cfaOpeningPopupsInstalled = true;

  function bootOpeningPopups() {
    var wrap = document.querySelector('.opening-wrapper');
    if (!wrap) return;

    var st = document.createElement('style');
    st.textContent =
      '.cfa-op-clickable { cursor: pointer !important; position: relative; transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease !important; }' +
      '.cfa-op-clickable:hover { border-color: #7fffd4 !important; background: rgba(127,255,212,0.08) !important; }' +
      '.cfa-op-eye { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 800; color: #7fffd4; background: rgba(127,255,212,0.12); border: 1px solid rgba(127,255,212,0.35); border-radius: 999px; padding: 2px 8px; margin-left: auto; flex-shrink: 0; }' +
      '#cfaOpModal { position: fixed; inset: 0; background: rgba(0,0,0,0.78); z-index: 100010; display: none; align-items: center; justify-content: center; padding: 14px; font-family: system-ui, -apple-system, sans-serif; }' +
      '#cfaOpCard { background: #1a1c24; border: 1.5px solid #7fffd4; border-radius: 16px; padding: 14px; width: min(92vw, 350px); color: #fff; box-shadow: 0 20px 50px rgba(0,0,0,0.85); box-sizing: border-box; }' +
      '#cfaOpBoardWrap { position: relative; width: min(82vw, 300px); height: min(82vw, 300px); margin: 10px auto; }' +
      '#cfaOpBoard { width: 100%; height: 100%; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); border: 2px solid #3c4043; border-radius: 8px; overflow: hidden; user-select: none; }' +
      '#cfaOpArrow { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 5; }' +
      '.cfa-op-sq { display: flex; align-items: center; justify-content: center; font-size: clamp(20px, 5.8vw, 28px); line-height: 1; position: relative; }' +
      '.cfa-op-btn { flex: 1; background: #252836; color: #fff; border: 1px solid #3c4043; border-radius: 9px; padding: 9px 12px; font-size: 13px; font-weight: 800; cursor: pointer; font-family: inherit; }' +
      '.cfa-op-btn:hover:not(:disabled) { border-color: #7fffd4; background: #303446; }' +
      '.cfa-op-btn:disabled { opacity: 0.4; cursor: default; }';
    (document.head || document.documentElement).appendChild(st);

    var GLYPHS = { K:'♔', Q:'♕', R:'♖', B:'♗', N:'♘', P:'♙', k:'♚', q:'♛', r:'♜', b:'♝', n:'♞', p:'♟' };

    function startBd() {
      return new Array(
        new Array('r','n','b','q','k','b','n','r'),
        new Array('p','p','p','p','p','p','p','p'),
        new Array('','','','','','','',''),
        new Array('','','','','','','',''),
        new Array('','','','','','','',''),
        new Array('','','','','','','',''),
        new Array('P','P','P','P','P','P','P','P'),
        new Array('R','N','B','Q','K','B','N','R')
      );
    }

    function cloneBd(b) { return b.map(function(r) { return r.slice(); }); }
    function isW(p) { return p && p === p.toUpperCase(); }

    function canReach(b, fr, fc, tr, tc) {
      var p = b[fr][fc];
      if (!p) return false;
      var t = p.toUpperCase(), dr = tr - fr, dc = tc - fc, adr = Math.abs(dr), adc = Math.abs(dc);
      if (t === 'P') {
        var dir = isW(p) ? -1 : 1;
        if (dc === 0 && !b[tr][tc]) {
          if (dr === dir) return true;
          if (dr === 2 * dir && ((isW(p) && fr === 6) || (!isW(p) && fr === 1)) && !b[fr + dir][fc]) return true;
        }
        return adc === 1 && dr === dir && !!b[tr][tc];
      }
      if (t === 'N') return (adr === 2 && adc === 1) || (adr === 1 && adc === 2);
      if (t === 'K') return adr <= 1 && adc <= 1;
      if (t === 'B' || t === 'R' || t === 'Q') {
        if (t === 'B' && adr !== adc) return false;
        if (t === 'R' && dr !== 0 && dc !== 0) return false;
        if (t === 'Q' && adr !== adc && dr !== 0 && dc !== 0) return false;
        var sr = dr === 0 ? 0 : (dr > 0 ? 1 : -1), sc = dc === 0 ? 0 : (dc > 0 ? 1 : -1);
        var r = fr + sr, c = fc + sc;
        while (r !== tr || c !== tc) {
          if (b[r][c]) return false;
          r += sr; c += sc;
        }
        return true;
      }
      return false;
    }

    function applySan(b, rawSan, whiteTurn) {
      var clean = String(rawSan || '').replace(/[+#?!]/g, '').trim();
      var nb = cloneBd(b);
      if (clean === 'O-O' || clean === '0-0') {
        var row = whiteTurn ? 7 : 0;
        nb[row][6] = whiteTurn ? 'K' : 'k'; nb[row][5] = whiteTurn ? 'R' : 'r';
        nb[row][4] = ''; nb[row][7] = '';
        return { bd: nb, from: { r: row, c: 4 }, to: { r: row, c: 6 } };
      }
      if (clean === 'O-O-O' || clean === '0-0-0') {
        var row2 = whiteTurn ? 7 : 0;
        nb[row2][2] = whiteTurn ? 'K' : 'k'; nb[row2][3] = whiteTurn ? 'R' : 'r';
        nb[row2][4] = ''; nb[row2][0] = '';
        return { bd: nb, from: { r: row2, c: 4 }, to: { r: row2, c: 2 } };
      }
      var promo = '';
      if (clean.indexOf('=') !== -1) {
        var pts = clean.split('=');
        promo = pts[1].charAt(0);
        clean = pts[0];
      }
      var isCap = clean.indexOf('x') !== -1;
      var sq = clean.slice(-2);
      var tc = 'abcdefgh'.indexOf(sq.charAt(0)), tr = 8 - parseInt(sq.charAt(1), 10);
      if (tc < 0 || isNaN(tr) || tr < 0 || tr > 7) return null;
      var pref = clean.slice(0, -2).replace('x', '');
      var pt = 'P', hint = pref;
      if (pref.length > 0 && 'KQRBN'.indexOf(pref.charAt(0)) !== -1) { pt = pref.charAt(0); hint = pref.slice(1); }
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          var p = b[r][c];
          if (!p || isW(p) !== whiteTurn || p.toUpperCase() !== pt) continue;
          if (pt === 'P' && !isCap && c !== tc) continue;
          if (pt === 'P' && isCap && c === tc) continue;
          if (hint.length === 1) {
            if ('abcdefgh'.indexOf(hint) !== -1 && c !== 'abcdefgh'.indexOf(hint)) continue;
            if ('12345678'.indexOf(hint) !== -1 && r !== (8 - parseInt(hint, 10))) continue;
          } else if (hint.length === 2) {
            if (c !== 'abcdefgh'.indexOf(hint.charAt(0)) || r !== (8 - parseInt(hint.charAt(1), 10))) continue;
          }
          var isEp = (pt === 'P' && isCap && Math.abs(tc - c) === 1 && ((whiteTurn && tr - r === -1) || (!whiteTurn && tr - r === 1)) && !b[tr][tc]);
          if (canReach(b, r, c, tr, tc) || isEp) {
            if (isEp) nb[r][tc] = '';
            nb[tr][tc] = promo ? (whiteTurn ? promo.toUpperCase() : promo.toLowerCase()) : p;
            nb[r][c] = '';
            return { bd: nb, from: { r: r, c: c }, to: { r: tr, c: tc } };
          }
        }
      }
      return null;
    }
              function isSanToken(t) {
      var s = String(t || '').replace(/[+#?!]+$/g, '');
      if (s === 'O-O' || s === 'O-O-O' || s === '0-0' || s === '0-0-0') return true;
      var eqIdx = s.indexOf('=');
      if (eqIdx !== -1) {
        var promoCh = s.slice(eqIdx + 1);
        if (promoCh.length !== 1 || 'KQRBN'.indexOf(promoCh) === -1) return false;
        s = s.slice(0, eqIdx);
      }
      if (s.length < 2 || s.length > 6) return false;
      var sq = s.slice(-2);
      if ('abcdefgh'.indexOf(sq.charAt(0)) === -1 || '12345678'.indexOf(sq.charAt(1)) === -1) return false;
      var pref = s.slice(0, -2).replace('x', '');
      if (pref.length === 0) return true;
      if ('KQRBNabcdefgh'.indexOf(pref.charAt(0)) === -1) return false;
      for (var i = 1; i < pref.length; i++) {
        if ('abcdefgh12345678'.indexOf(pref.charAt(i)) === -1) return false;
      }
      return true;
    }

    function extractSanTokens(str) {
      var clean = String(str || '')
        .replace(/[()[\]{},;:"“”]/g, ' ')
        .replace(/(\d+)\s*\.\.\./g, ' $1... ')
        .replace(/\.\.\.\s*([KQRBNOa-h0])/g, ' ... $1')
        .replace(/(\d+)\.(?!\.)/g, ' $1. ')
        .replace(/([a-h][1-8][+#?!]*)\.(?=\s|$)/g, '$1');
      var raw = clean.split(/\s+/);
      var out = new Array();
      raw.forEach(function(t) {
        if (!t) return;
        if (t === '...') {
          out.push({ type: 'dots' });
          return;
        }
        if (t.slice(-3) === '...' && !isNaN(parseInt(t.slice(0, -3), 10))) {
          out.push({ type: 'num', num: parseInt(t.slice(0, -3), 10), isBlack: true });
          return;
        }
        if (t.slice(-1) === '.' && !isNaN(parseInt(t.slice(0, -1), 10))) {
          out.push({ type: 'num', num: parseInt(t.slice(0, -1), 10), isBlack: false });
          return;
        }
        if (isSanToken(t)) out.push({ type: 'san', san: t });
      });
      return out;
    }

    var coreMoves = new Array();
    wrap.querySelectorAll('ol.move-list .move-badge').forEach(function(b) {
      extractSanTokens(b.textContent).forEach(function(tk) {
        if (tk.type === 'san') coreMoves.push(tk.san);
      });
    });

    function testPlaySequence(movesArr) {
      var cur = startBd();
      var valid = new Array();
      for (var i = 0; i < movesArr.length; i++) {
        var step = applySan(cur, movesArr.at(i), i % 2 === 0);
        if (!step) break;
        cur = step.bd;
        valid.push(movesArr.at(i));
      }
      return valid;
    }

    function buildSequenceForCard(headingStr, bodyStr) {
      var headTokens = extractSanTokens(headingStr);
      var tokens = headTokens.some(function(x) { return x.type === 'san'; }) ? headTokens : extractSanTokens(bodyStr);
      var sanOnly = tokens.filter(function(x) { return x.type === 'san'; }).map(function(x) { return x.san; });
      if (!sanOnly.length) return { moves: coreMoves.slice(), startPly: Math.min(2, coreMoves.length) };

      var firstNum = tokens.find(function(x) { return x.type === 'num'; });
      var hasLeadingDots = tokens.length > 0 && tokens.at(0).type === 'dots';
      var firstSanClean = sanOnly.at(0).replace(/[+#?!]/g, '');

      var candidatePlies = new Array();
      if (firstNum) {
        candidatePlies.push((firstNum.num - 1) * 2 + (firstNum.isBlack ? 1 : 0));
      }
      var exactIdx = coreMoves.findIndex(function(m) { return m.replace(/[+#?!]/g, '') === firstSanClean; });
      if (exactIdx >= 0) candidatePlies.push(exactIdx);

      for (var p = coreMoves.length; p >= 0; p--) {
        if (hasLeadingDots && p % 2 === 0) continue;
        if (candidatePlies.indexOf(p) === -1) candidatePlies.push(p);
      }

      var bestMerged = null;
      var bestStartPly = 1;
      for (var c = 0; c < candidatePlies.length; c++) {
        var cut = Math.max(0, Math.min(candidatePlies.at(c), coreMoves.length));
        var prefix = coreMoves.slice(0, cut);
        var attempt = prefix.concat(sanOnly);
        var valid = testPlaySequence(attempt);
        if (valid.length >= prefix.length + 1) {
          if (!bestMerged || valid.length > bestMerged.length) {
            bestMerged = valid;
            bestStartPly = Math.min(prefix.length + 1, valid.length);
            if (valid.length === attempt.length) break;
          }
        }
      }

      if (bestMerged && bestMerged.length > 0) {
        return { moves: bestMerged, startPly: bestStartPly };
      }
      return { moves: coreMoves.slice(), startPly: Math.min(2, coreMoves.length) };
    }

    function buildFrames(movesArr) {
      var frames = new Array({ bd: startBd(), san: 'Start', from: null, to: null });
      var cur = startBd();
      for (var i = 0; i < movesArr.length; i++) {
        var step = applySan(cur, movesArr.at(i), i % 2 === 0);
        if (!step) break;
        cur = step.bd;
        frames.push({ bd: cur, san: movesArr.at(i), from: step.from, to: step.to });
      }
      return frames;
    }

    var pageTitleLow = (document.title + ' ' + (wrap.querySelector('.openings') ? wrap.querySelector('.openings').textContent : '')).toLowerCase();
    var isBlackOpening = pageTitleLow.indexOf('defense') !== -1 || pageTitleLow.indexOf('defence') !== -1 ||
      pageTitleLow.indexOf('sicilian') !== -1 || pageTitleLow.indexOf('caro-kann') !== -1 ||
      pageTitleLow.indexOf('indian') !== -1 || pageTitleLow.indexOf('benoni') !== -1 ||
      pageTitleLow.indexOf('benko') !== -1 || pageTitleLow.indexOf('budapest') !== -1 ||
      pageTitleLow.indexOf('scandinavian') !== -1 || pageTitleLow.indexOf('petrov') !== -1 ||
      pageTitleLow.indexOf('philidor') !== -1 || pageTitleLow.indexOf('alekhine') !== -1 ||
      pageTitleLow.indexOf('pirc') !== -1 || pageTitleLow.indexOf('slav') !== -1 ||
      pageTitleLow.indexOf('grünfeld') !== -1 || pageTitleLow.indexOf('grunfeld') !== -1 ||
      pageTitleLow.indexOf('schliemann') !== -1 || pageTitleLow.indexOf('2 knights') !== -1;

    var modal = document.createElement('div');
    modal.id = 'cfaOpModal';
    var card = document.createElement('div');
    card.id = 'cfaOpCard';

    var hdr = document.createElement('div');
    hdr.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px;';
    var titleBox = document.createElement('div');
    var titleEl = document.createElement('div');
    titleEl.style.cssText = 'font-size:14.5px;font-weight:900;color:#7fffd4;line-height:1.25;';
    var subEl = document.createElement('div');
    subEl.style.cssText = 'font-size:11.5px;color:#ffd54f;font-weight:800;margin-top:2px;';
    titleBox.appendChild(titleEl);
    titleBox.appendChild(subEl);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = 'background:#252836;color:#fff;border:1px solid #3c4043;border-radius:8px;padding:4px 9px;font-size:13px;font-weight:900;cursor:pointer;flex-shrink:0;';
    hdr.appendChild(titleBox);
    hdr.appendChild(closeBtn);

    var boardWrap = document.createElement('div');
    boardWrap.id = 'cfaOpBoardWrap';
    var boardEl = document.createElement('div');
    boardEl.id = 'cfaOpBoard';
       var svgNs = new Array('http:', '', 'www.w3.org', '2000', 'svg').join('/');

    var arrowSvg = document.createElementNS(svgNs, 'svg');
    arrowSvg.id = 'cfaOpArrow';
    arrowSvg.setAttribute('viewBox', '0 0 800 800');
    boardWrap.appendChild(boardEl);
    boardWrap.appendChild(arrowSvg);

    var noteEl = document.createElement('div');
    noteEl.style.cssText = 'font-size:12px;color:#d4d8e2;line-height:1.4;background:#14151c;border:1px solid #2e3240;border-radius:9px;padding:8px 10px;margin-bottom:10px;max-height:76px;overflow-y:auto;';

    var btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:flex;gap:8px;';
    var prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'cfa-op-btn';
    prevBtn.textContent = '◀ Prev';
    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'cfa-op-btn';
    nextBtn.textContent = 'Next ▶';
    btnRow.appendChild(prevBtn);
    btnRow.appendChild(nextBtn);

    card.appendChild(hdr);
    card.appendChild(boardWrap);
    card.appendChild(noteEl);
    card.appendChild(btnRow);
    modal.appendChild(card);
    document.body.appendChild(modal);

    var curFrames = new Array();
    var curIdx = 0;

    function drawOpArrow(fromSq, toSq) {
      arrowSvg.innerHTML = '';
      if (!fromSq || !toSq) return;
      var fc = isBlackOpening ? (7 - fromSq.c) : fromSq.c;
      var fr = isBlackOpening ? (7 - fromSq.r) : fromSq.r;
      var tc = isBlackOpening ? (7 - toSq.c) : toSq.c;
      var tr = isBlackOpening ? (7 - toSq.r) : toSq.r;
      var x1 = fc * 100 + 50, y1 = fr * 100 + 50;
      var x2 = tc * 100 + 50, y2 = tr * 100 + 50;
      var ang = Math.atan2(y2 - y1, x2 - x1);
      var tx = x2 - Math.cos(ang) * 26, ty = y2 - Math.sin(ang) * 26;
      var h1x = x2 - Math.cos(ang - 0.5) * 40, h1y = y2 - Math.sin(ang - 0.5) * 40;
      var h2x = x2 - Math.cos(ang + 0.5) * 40, h2y = y2 - Math.sin(ang + 0.5) * 40;

      var line = document.createElementNS(svgNs, 'line');
      line.setAttribute('x1', x1); line.setAttribute('y1', y1);
      line.setAttribute('x2', tx); line.setAttribute('y2', ty);
      line.setAttribute('stroke', 'rgba(127,255,212,0.88)');
      line.setAttribute('stroke-width', '16');
      line.setAttribute('stroke-linecap', 'round');

      var head = document.createElementNS(svgNs, 'polygon');
      head.setAttribute('points', x2 + ',' + y2 + ' ' + h1x + ',' + h1y + ' ' + h2x + ',' + h2y);
      head.setAttribute('fill', 'rgba(127,255,212,0.95)');

      arrowSvg.appendChild(line);
      arrowSvg.appendChild(head);
    }

    function renderOpPopup() {
      var f = curFrames.at(curIdx);
      if (!f) return;
      var lCol = getComputedStyle(document.documentElement).getPropertyValue('--board-light').trim() || '#eeeed2';
      var dCol = getComputedStyle(document.documentElement).getPropertyValue('--board-dark').trim() || '#769656';
      boardEl.innerHTML = '';
      for (var vr = 0; vr < 8; vr++) {
        for (var vc = 0; vc < 8; vc++) {
          var r = isBlackOpening ? (7 - vr) : vr;
          var c = isBlackOpening ? (7 - vc) : vc;
          var sq = document.createElement('div');
          sq.className = 'cfa-op-sq';
          sq.style.backgroundColor = ((r + c) % 2 === 0) ? lCol : dCol;
          if (f.from && ((f.from.r === r && f.from.c === c) || (f.to && f.to.r === r && f.to.c === c))) {
            sq.style.boxShadow = 'inset 0 0 0 3px rgba(255,213,79,0.85)';
          }
          var p = f.bd[r][c];
          if (p) sq.appendChild(document.createTextNode(GLYPHS[p] || ''));
          boardEl.appendChild(sq);
        }
      }
      drawOpArrow(f.from, f.to);
      var mvNum = curIdx === 0 ? 'Start Position' : ('Move ' + Math.ceil(curIdx / 2) + (curIdx % 2 === 1 ? '. ' : '... ') + f.san);
      subEl.textContent = mvNum + '  (Step ' + curIdx + ' / ' + (curFrames.length - 1) + ')';
      prevBtn.disabled = curIdx <= 0;
      nextBtn.disabled = curIdx >= curFrames.length - 1;
    }

    function openOpPopup(title, desc, movesArr, startPly) {
      curFrames = buildFrames(movesArr);
      curIdx = Math.max(0, Math.min(curFrames.length - 1, startPly || 0));
      titleEl.textContent = title;
      noteEl.textContent = desc;
      modal.style.display = 'flex';
      renderOpPopup();
    }

    prevBtn.onclick = function() { if (curIdx > 0) { curIdx--; renderOpPopup(); } };
    nextBtn.onclick = function() { if (curIdx < curFrames.length - 1) { curIdx++; renderOpPopup(); } };
    closeBtn.onclick = function() { modal.style.display = 'none'; };
    modal.onclick = function(e) { if (e.target === modal) modal.style.display = 'none'; };
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && modal.style.display === 'flex') modal.style.display = 'none'; });

    wrap.querySelectorAll('ol.move-list li').forEach(function(li, idx) {
      li.classList.add('cfa-op-clickable');
      var badge = li.querySelector('.move-badge');
      var eye = document.createElement('span');
      eye.className = 'cfa-op-eye';
      eye.textContent = '👁️ View';
      li.appendChild(eye);
      li.onclick = function() {
        var mvTxt = badge ? badge.textContent.trim() : ('Move ' + (idx + 1));
        var descTxt = li.textContent.replace(mvTxt, '').replace('👁️ View', '').trim();
        openOpPopup('Main Line · ' + mvTxt, descTxt, coreMoves, (idx + 1) * 2);
      };
    });

    wrap.querySelectorAll('ul.card-list li, ul.trap-list li').forEach(function(li) {
      if (li.closest('.obj-card')) return;
      var strong = li.querySelector('strong');
      var heading = strong ? strong.textContent.trim() : 'Variation';
      var bodyOnly = li.textContent.replace(heading, '').trim();
      var seq = buildSequenceForCard(heading, bodyOnly);
      if (!seq.moves.length) return;
      li.classList.add('cfa-op-clickable');
      if (strong) {
        var eye = document.createElement('span');
        eye.className = 'cfa-op-eye';
        eye.style.float = 'right';
        eye.textContent = '👁️ View Moves';
        strong.appendChild(eye);
      }
      li.onclick = function() {
        var descTxt = li.textContent.replace(heading, '').replace('👁️ View Moves', '').trim();
        openOpPopup(heading, descTxt, seq.moves, seq.startPly);
      };
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootOpeningPopups);
  else bootOpeningPopups();
})();
(function installProBoardErgonomics() {
  if (window.__cfaProBoardErgoInstalled) return;
  window.__cfaProBoardErgoInstalled = true;

    var BOARD_SEL = '#onlineBoard, #tbl, #puzBoard, #rushBoard, #dailyBoard, #dp-board, #tr-board, #ca-board, #ls-board, #theaterBoard, #cfaOpBoard, #bmBoard, #heroMiniBoard, .pm-board, .vr-board, #board';

  var SVG_NS = new Array('http:', '', 'www.w3.org', '2000', 'svg').join('/');

  var st = document.createElement('style');
  st.textContent =
        '.cfa-ergo-ghost { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 100050; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.65)); will-change: transform; }' +

    '.cfa-ergo-hl { position: absolute; inset: 0; pointer-events: none; z-index: 18; }' +
    '.cfa-pm { position: absolute; inset: 0; pointer-events: none; z-index: 17; display: flex; align-items: center; justify-content: center; }' +
    '.cfa-pm.sel { background: rgba(235, 97, 80, 0.5); }' +
    '.cfa-pm.dot::after { content: ""; width: 28%; height: 28%; border-radius: 50%; background: rgba(0, 0, 0, 0.28); }' +
    '.cfa-ergo-svg { position: fixed; pointer-events: none; z-index: 100040; }' +
    BOARD_SEL + ' { touch-action: none; user-select: none; -webkit-user-select: none; }';
  (document.head || document.documentElement).appendChild(st);

  var boardOverlays = new WeakMap();
  var isSyntheticEvent = false;

  function triggerCell(cell) {
    if (!cell) return;
    isSyntheticEvent = true;
    try {
      cell.click();
    } finally {
      isSyntheticEvent = false;
    }
  }

  function getBoardCells(brd) {
    if (!brd) return new Array();
    if (brd.tagName === 'TABLE') return Array.prototype.slice.call(brd.querySelectorAll('td'));
    var all = Array.prototype.slice.call(brd.children).filter(function(el) {
      return el.tagName === 'DIV' && !el.classList.contains('cfa-ergo-svg') && el.id !== 'promoModal';
    });
    if (all.length === 81) {
      return all.filter(function(_, idx) {
        var r = Math.floor(idx / 9), c = idx % 9;
        return r < 8 && c > 0;
      });
    }
    return all.slice(0, 64);
  }

  function getCellPieceText(cell) {
    if (!cell) return '';
    var wrap = cell.querySelector('.cfa-svg-wrap');
    return wrap ? (wrap.getAttribute('aria-label') || '') : (cell.textContent || '').trim();
  }

  function getOverlay(brd) {
    var ov = boardOverlays.get(brd);
    if (ov && ov.svg && ov.svg.parentNode) return ov;
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'cfa-ergo-svg');
    svg.setAttribute('viewBox', '0 0 800 800');
    document.body.appendChild(svg);
    ov = { svg: svg, arrows: new Array(), marks: new Map(), pendingFrom: null };
    boardOverlays.set(brd, ov);
    return ov;
  }

  function syncOverlayRect(brd, ov) {
    var r = brd.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) {
      ov.svg.style.display = 'none';
      return;
    }
    ov.svg.style.display = 'block';
    ov.svg.style.left = r.left + 'px';
    ov.svg.style.top = r.top + 'px';
    ov.svg.style.width = r.width + 'px';
    ov.svg.style.height = r.height + 'px';
  }

  function getErgoColor(ev) {
    if (ev.altKey) return { fill: 'rgba(33, 150, 243, 0.88)', sq: 'rgba(33, 150, 243, 0.5)' };
    if (ev.ctrlKey || ev.metaKey) return { fill: 'rgba(255, 213, 79, 0.9)', sq: 'rgba(255, 213, 79, 0.52)' };
    if (ev.shiftKey && ev.button === 2) return { fill: 'rgba(76, 175, 80, 0.88)', sq: 'rgba(76, 175, 80, 0.5)' };
    return { fill: 'rgba(235, 97, 80, 0.9)', sq: 'rgba(235, 97, 80, 0.5)' };
  }

  function toggleArrowOrMark(brd, fromIdx, toIdx, colorObj) {
    var ov = getOverlay(brd);
    if (fromIdx === toIdx) {
      if (ov.marks.get(toIdx) === colorObj.sq) ov.marks.delete(toIdx);
      else ov.marks.set(toIdx, colorObj.sq);
    } else {
      var existIdx = ov.arrows.findIndex(function(a) { return a.from === fromIdx && a.to === toIdx; });
      if (existIdx !== -1) ov.arrows.splice(existIdx, 1);
      else ov.arrows.push({ from: fromIdx, to: toIdx, color: colorObj.fill });
    }
    renderErgoOverlay(brd);
  }

  function renderErgoOverlay(brd) {
    var ov = getOverlay(brd);
    syncOverlayRect(brd, ov);
    var cells = getBoardCells(brd);
    cells.forEach(function(cell, idx) {
      var old = cell.querySelector('.cfa-ergo-hl');
      var col = ov.marks.get(idx);
      if (!col) { if (old) old.remove(); return; }
      if (!old) {
        old = document.createElement('div');
        old.className = 'cfa-ergo-hl';
        if (getComputedStyle(cell).position === 'static') cell.style.position = 'relative';
        cell.appendChild(old);
      }
      old.style.backgroundColor = col;
    });

       while (ov.svg.firstChild) ov.svg.removeChild(ov.svg.firstChild);
    var allArrows = ov.arrows.slice();
    if (ov.previewArrow) allArrows.push(ov.previewArrow);

    allArrows.forEach(function(a) {
      if (a.from === a.to) return;
      var c1 = a.from % 8, r1 = Math.floor(a.from / 8);
      var c2 = a.to % 8, r2 = Math.floor(a.to / 8);
      var x1 = c1 * 100 + 50, y1 = r1 * 100 + 50;
      var x2 = c2 * 100 + 50, y2 = r2 * 100 + 50;
      var dc = Math.abs(c2 - c1), dr = Math.abs(r2 - r1);
      var isKnight = (dc === 1 && dr === 2) || (dc === 2 && dr === 1);

      var bx = x1, by = y1;
      if (isKnight) {
        if (dr === 2) { bx = x1; by = y2; }
        else { bx = x2; by = y1; }
      }

      var ang = Math.atan2(y2 - by, x2 - bx);
      var sx = x1 + (isKnight ? 0 : Math.cos(ang) * 18);
      var sy = y1 + (isKnight ? 0 : Math.sin(ang) * 18);
      var tx = x2 - Math.cos(ang) * 28, ty = y2 - Math.sin(ang) * 28;
      var h1x = x2 - Math.cos(ang - 0.52) * 44, h1y = y2 - Math.sin(ang - 0.52) * 44;
      var h2x = x2 - Math.cos(ang + 0.52) * 44, h2y = y2 - Math.sin(ang + 0.52) * 44;

      var path = document.createElementNS(SVG_NS, 'polyline');
      path.setAttribute('points', isKnight ? (sx + ',' + sy + ' ' + bx + ',' + by + ' ' + tx + ',' + ty) : (sx + ',' + sy + ' ' + tx + ',' + ty));
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', a.color);
      path.setAttribute('stroke-width', '18');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      if (a.preview) path.setAttribute('opacity', '0.65');

      var head = document.createElementNS(SVG_NS, 'polygon');
      head.setAttribute('points', x2 + ',' + y2 + ' ' + h1x + ',' + h1y + ' ' + h2x + ',' + h2y);
      head.setAttribute('fill', a.color);
      if (a.preview) head.setAttribute('opacity', '0.65');

      ov.svg.appendChild(path);
      ov.svg.appendChild(head);
    });
  }

  function clearErgo(brd) {
    var ov = boardOverlays.get(brd);
    if (!ov) return;
    ov.pendingFrom = null;
    if (ov.arrows.length || ov.marks.size) {
      ov.arrows = new Array();
      ov.marks.clear();
      renderErgoOverlay(brd);
    }
  }

  function isOwnPieceOnBoard(brd, cellEl) {
    var label = getCellPieceText(cellEl);
    var hasWhite = /[♔♕♖♗♘♙]/.test(label);
    var hasBlack = /[♚♛♜♝♞♟]/.test(label);
    if (!hasWhite && !hasBlack) return false;
    var cells = getBoardCells(brd);
    var bottomWhiteScore = 0;
    for (var i = 48; i < Math.min(64, cells.length); i++) {
      var lbl2 = getCellPieceText(cells[i]);
      if (/[♔♕♖♗♘♙]/.test(lbl2)) bottomWhiteScore++;
      if (/[♚♛♜♝♞♟]/.test(lbl2)) bottomWhiteScore--;
    }
    return (bottomWhiteScore >= 0) ? hasWhite : hasBlack;
  }

  // ---------- Premoves ----------
  // A page with a game says so with window.cfaBoard = { el(), info() -> { on, mine, me, flip, any }, play(from, to) }.
  // Squares count from a8 (0) to h1 (63). Several premoves can wait in line, like on chess.com.
  var pmQueue = [], pmSel = null, pmObs = null, pmBoard = null;
  var GLYPH = /[♔♕♖♗♘♙♚♛♜♝♞♟]/;

  function pmInfo(brd) {
    var a = window.cfaBoard, i = a && a.el() === brd ? a.info() : null;
    return i && i.on && !i.mine ? i : null;
  }
  function pmClean(brd) { brd.querySelectorAll('.cfa-pm').forEach(function(x) { x.remove(); }); }
  function pmCell(cells, info, sq) { return cells[info.flip ? 63 - sq : sq]; }

  // The board the way it will look after the premoves that are waiting
  function pmPieces(brd, info) {
    var cells = getBoardCells(brd), out = [];
    for (var sq = 0; sq < 64; sq++) {
      var cell = pmCell(cells, info, sq), g = null, vis = null;
      if (cell) {
        var ov = cell.querySelector('.cfa-pm'); if (ov) ov.remove();
        g = GLYPH.exec(getCellPieceText(cell));
        if (g) {
          vis = cell.querySelector('.cfa-svg-wrap');
          if (!vis) Array.prototype.forEach.call(cell.querySelectorAll('span'), function(s) { if (!vis && GLYPH.test(s.textContent)) vis = s; });
          if (!vis) { vis = document.createElement('span'); vis.textContent = g[0]; }
        }
        if (ov) cell.appendChild(ov);
      }
      var n = g ? '♔♕♖♗♘♙♚♛♜♝♞♟'.indexOf(g[0]) : -1;
      out.push(g ? { t: 'KQRBNP'.charAt(n % 6), own: (n < 6) === (info.me === 'w'), vis: vis } : null);
    }
    pmQueue.forEach(function(m) {
      var p = out[m.from], d = m.to - m.from;
      out[m.to] = p; out[m.from] = null;
      if (p && p.t === 'K' && !info.any && Math.abs(d) === 2) { var rk = d > 0 ? m.from + 3 : m.from - 4; out[m.from + d / 2] = out[rk]; out[rk] = null; }
    });
    return out;
  }

  // Every square the piece could ever go to, since the board may change first
  function pmTargets(info, pcs, from) {
    var p = pcs[from], out = [];
    if (!p) return out;
    var r = from >> 3, c = from & 7, up = info.me === 'w' ? -1 : 1, home = info.me === 'w' ? 6 : 1;
    for (var to = 0; to < 64; to++) {
      if (to === from) continue;
      var dr = (to >> 3) - r, dc = (to & 7) - c, ar = Math.abs(dr), ac = Math.abs(dc), line = dr === 0 || dc === 0, diag = ar === ac;
      if (info.any || (p.t === 'N' && ar * ac === 2) || (p.t === 'K' && ((ar < 2 && ac < 2) || (ar === 0 && ac === 2 && c === 4 && r === (info.me === 'w' ? 7 : 0)))) ||
          (p.t === 'R' && line) || (p.t === 'B' && diag) || (p.t === 'Q' && (line || diag)) ||
          (p.t === 'P' && ((dr === up && ac < 2) || (dr === 2 * up && ac === 0 && r === home)))) out.push(to);
    }
    return out;
  }

  function pmRender(brd) {
    if (!brd) return;
    pmClean(brd);
    var info = (pmQueue.length || pmSel !== null) && pmInfo(brd);
    if (info) {
      var cells = getBoardCells(brd), pcs = pmPieces(brd, info), red = {};
      pmQueue.forEach(function(m) { red[m.from] = red[m.to] = 1; if (pcs[m.to] && pcs[m.to].t === 'K' && !info.any && Math.abs(m.to - m.from) === 2) { red[m.to > m.from ? m.from + 3 : m.from - 4] = red[(m.from + m.to) / 2] = 1; } });
      var add = function(sq, cls) {
        var cell = pmCell(cells, info, sq); if (!cell) return null;
        var d = document.createElement('div'); d.className = 'cfa-pm ' + cls;
        if (getComputedStyle(cell).position === 'static') cell.style.position = 'relative';
        cell.appendChild(d); return d;
      };
      Object.keys(red).forEach(function(k) {
        var d = add(Number(k), 'set'); if (!d) return;
        d.style.background = ((k >> 3) + (k & 7)) % 2 ? '#d36c50' : '#eb7d6a';
        if (pcs[k]) { var v = pcs[k].vis.cloneNode(true); v.style.opacity = ''; d.appendChild(v); }
      });
      if (pmSel !== null && pcs[pmSel]) { add(pmSel, 'sel'); pmTargets(info, pcs, pmSel).forEach(function(sq) { add(sq, 'dot'); }); }
    }
    if (pmObs) pmObs.takeRecords();
  }

  function clearPremove(brd) {
    if (!pmQueue.length && pmSel === null) return false;
    pmQueue = []; pmSel = null; pmRender(brd || pmBoard);
    return true;
  }

  function pmAdd(brd, from, to) { pmQueue.push({ from: from, to: to }); pmSel = null; pmRender(brd); }

  setInterval(function() {
    var a = window.cfaBoard, brd = a && a.el();
    if (!brd) return;
    if (brd !== pmBoard) {
      pmBoard = brd;
      if (pmObs) pmObs.disconnect();
      // The page draws its board again and again, so put the premoves back each time
      pmObs = new MutationObserver(function() { if (pmQueue.length || pmSel !== null) pmRender(brd); });
      pmObs.observe(brd, { childList: true, subtree: true });
    }
    if (!pmQueue.length && pmSel === null) return;
    var i = a.info();
    if (!i.on) { clearPremove(brd); return; }
    if (!i.mine) return;
    if (pmQueue.length) {
      var m = pmQueue.shift();
      pmClean(brd);
      if (!a.play(m.from, m.to)) { pmQueue = []; pmSel = null; }
      pmRender(brd);
    } else {
      // A piece was picked up while waiting: now it is a normal move
      var sq = pmSel; pmSel = null; pmClean(brd);
      if (!dragState) triggerCell(pmCell(getBoardCells(brd), i, sq));
    }
  }, 50);
  function findCellAtPoint(brd, x, y) {
    var cells = getBoardCells(brd);
    for (var i = 0; i < cells.length; i++) {
      var r = cells[i].getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        return { el: cells[i], idx: i };
      }
    }
    return null;
  }

  var dragState = null;
  var arrowDrag = null;
  var suppressNextClick = false, pmCancelAt = 0;

  document.addEventListener('contextmenu', function(e) {
    var brd = e.target && e.target.closest ? e.target.closest(BOARD_SEL) : null;
    if (!brd) return;
    e.preventDefault();
    var hit = findCellAtPoint(brd, e.clientX, e.clientY);
    if (!hit) return;
    if (clearPremove(brd) || Date.now() - pmCancelAt < 700) return; // like chess.com, a right click takes premoves back
    var ov = getOverlay(brd);
    var col = getErgoColor(e);
    if (ov.pendingFrom === null) {
      ov.pendingFrom = hit.idx;
      toggleArrowOrMark(brd, hit.idx, hit.idx, col);
    } else if (ov.pendingFrom === hit.idx) {
      ov.pendingFrom = null;
      toggleArrowOrMark(brd, hit.idx, hit.idx, col);
    } else {
      var fromI = ov.pendingFrom;
      ov.pendingFrom = null;
      ov.marks.delete(fromI);
      toggleArrowOrMark(brd, fromI, hit.idx, col);
    }
  }, true);

  document.addEventListener('click', function(e) {
    if (isSyntheticEvent) return;
    if (suppressNextClick) {
      suppressNextClick = false;
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true);

  document.addEventListener('pointerdown', function(e) {
    if (isSyntheticEvent) return;
    var brd = e.target && e.target.closest ? e.target.closest(BOARD_SEL) : null;
    if (!brd) return;
    var hit = findCellAtPoint(brd, e.clientX, e.clientY);
    if (!hit) return;

    if (e.button === 2 || (e.button === 0 && e.shiftKey)) {
      if (clearPremove(brd)) { pmCancelAt = Date.now(); return; }
      arrowDrag = { brd: brd, fromIdx: hit.idx, colorObj: getErgoColor(e), moved: false };
      return;
    }

    if (e.button !== 0) return;
    clearErgo(brd);

    var info = pmInfo(brd), pmPc = null;
    if (info) {
      var sq = info.flip ? 63 - hit.idx : hit.idx, pcs = pmPieces(brd, info), again = pmSel === sq;
      suppressNextClick = true;
      setTimeout(function() { suppressNextClick = false; }, 400);
      if (pmSel !== null && !again && pmTargets(info, pcs, pmSel).indexOf(sq) !== -1) { pmAdd(brd, pmSel, sq); return; }
      pmPc = pcs[sq] && pcs[sq].own ? pcs[sq] : null;
      if (!pmPc) { clearPremove(brd); return; } // a tap somewhere else takes premoves back
      pmSel = sq; pmRender(brd);
      var box = hit.el.getBoundingClientRect();
      dragState = { brd: brd, fromEl: hit.el, fromIdx: hit.idx, startX: e.clientX, startY: e.clientY, moved: false, ghost: null, clonedVisual: pmPc.vis.cloneNode(true), pieceTxt: '', rect: box, pmFrom: sq, again: again, isPremoveDrag: true };
      return;
    }
    var pieceTxt = getCellPieceText(hit.el);
    if (!/[♔♕♖♗♘♙♚♛♜♝♞♟]/.test(pieceTxt)) return;

    var visualNode = hit.el.querySelector('.cfa-svg-wrap') || hit.el.querySelector('span');
    var clonedVisual = visualNode ? visualNode.cloneNode(true) : null;
    var rect = hit.el.getBoundingClientRect();

    dragState = {
      brd: brd,
      fromEl: hit.el,
      fromIdx: hit.idx,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      ghost: null,
      clonedVisual: clonedVisual,
      pieceTxt: pieceTxt,
      rect: rect,
      isPremoveDrag: false
    };
  }, true);

   document.addEventListener('pointermove', function(e) {
    if (arrowDrag) {
      var curHit = findCellAtPoint(arrowDrag.brd, e.clientX, e.clientY);
      if (curHit && curHit.idx !== arrowDrag.fromIdx) {
        arrowDrag.moved = true;
        var ovP = getOverlay(arrowDrag.brd);
        ovP.previewArrow = { from: arrowDrag.fromIdx, to: curHit.idx, color: arrowDrag.colorObj.fill, preview: true };
        renderErgoOverlay(arrowDrag.brd);
      }
      return;
    }

    if (!dragState) return;
    var dx = e.clientX - dragState.startX;
    var dy = e.clientY - dragState.startY;
    if (!dragState.moved) {
      if (Math.hypot(dx, dy) < 7) return;
      dragState.moved = true;
      e.preventDefault();

      var ghost = document.createElement('div');
      ghost.className = 'cfa-ergo-ghost';
      ghost.style.width = Math.round(dragState.rect.width * 0.92) + 'px';
      ghost.style.height = Math.round(dragState.rect.height * 0.92) + 'px';
      ghost.style.display = 'flex';
      ghost.style.alignItems = 'center';
      ghost.style.justifyContent = 'center';
      ghost.style.fontSize = Math.round(dragState.rect.width * 0.74) + 'px';
      if (dragState.clonedVisual) {
        dragState.clonedVisual.style.width = '100%';
        dragState.clonedVisual.style.height = '100%';
        ghost.appendChild(dragState.clonedVisual);
      } else {
        ghost.textContent = dragState.pieceTxt;
      }
      document.body.appendChild(ghost);
      dragState.ghost = ghost;

      if (!dragState.isPremoveDrag) {
        triggerCell(dragState.fromEl);
      }
      var freshCells = getBoardCells(dragState.brd);
      if (freshCells[dragState.fromIdx]) {
        freshCells[dragState.fromIdx].style.opacity = '0.35';
      }
    }
        if (dragState.ghost) {
      dragState.ghost.style.transform = 'translate3d(' + e.clientX + 'px, ' + e.clientY + 'px, 0) translate(-50%, -50%) scale(1.22)';
    }

  }, true);

    document.addEventListener('dragstart', function(e) {
    if (e.target && e.target.closest && e.target.closest(BOARD_SEL)) {
      e.preventDefault();
    }
  }, true);

  document.addEventListener('pointerup', function(e) {
    if (isSyntheticEvent) return;
    if (arrowDrag) {
      var a = arrowDrag;
      arrowDrag = null;
      getOverlay(a.brd).previewArrow = null;
      if (a.moved) {
        var rHit = findCellAtPoint(a.brd, e.clientX, e.clientY);
        if (rHit) {
          getOverlay(a.brd).pendingFrom = null;
          toggleArrowOrMark(a.brd, a.fromIdx, rHit.idx, a.colorObj);
        }
        suppressNextClick = true;
        setTimeout(function() { suppressNextClick = false; }, 100);
      }
      return;
    }

    if (!dragState) return;
    var st = dragState;
    dragState = null;

    if (st.ghost) st.ghost.remove();
    var freshCells = getBoardCells(st.brd);
    if (freshCells[st.fromIdx]) freshCells[st.fromIdx].style.opacity = '';

    if (st.isPremoveDrag) {
      var end = st.moved ? findCellAtPoint(st.brd, e.clientX, e.clientY) : null, still = pmInfo(st.brd), live = window.cfaBoard && window.cfaBoard.info();
      suppressNextClick = true;
      setTimeout(function() { suppressNextClick = false; }, 100);
      if (!st.moved) { if (st.again && still) { pmSel = null; pmRender(st.brd); } return; }
      var to = end ? (live && live.flip ? 63 - end.idx : end.idx) : st.pmFrom;
      if (to === st.pmFrom) return;
      if (still) {
        if (pmTargets(still, pmPieces(st.brd, still), st.pmFrom).indexOf(to) !== -1) pmAdd(st.brd, st.pmFrom, to);
        else { pmSel = null; pmRender(st.brd); }
      } else if (live && live.on && !pmQueue.length) { pmSel = null; pmClean(st.brd); window.cfaBoard.play(st.pmFrom, to); } // the other player moved during the drag
      return;
    }
    if (st.moved) {
      suppressNextClick = true;
      setTimeout(function() { suppressNextClick = false; }, 100);
      var dropHit = findCellAtPoint(st.brd, e.clientX, e.clientY);
      if (dropHit && dropHit.idx !== st.fromIdx) {
          var liveTarget = freshCells[dropHit.idx] || dropHit.el;
          triggerCell(liveTarget);
      }
    }
  }, true);


  setInterval(function() {
    document.querySelectorAll(BOARD_SEL).forEach(function(brd) {
      var ov = boardOverlays.get(brd);
      if (ov && (ov.arrows.length || ov.marks.size)) {
        renderErgoOverlay(brd);
      }
    });
  }, 110);

  // ---------- Promotion menus: one look everywhere, and an X that takes the move back ----------
  var PROMOS = '#promoModal,#bmPromoModal,#bd-promo-modal,#dp-promo,#pm-promo-modal,#rushPromoModal,#puzPromoModal,#vr-promo-modal';
  function promoOpen() { return Array.prototype.find.call(document.querySelectorAll(PROMOS), function(m) { return getComputedStyle(m).display !== 'none'; }); }
  function promoCancel(m) {
    if (m.id === 'dp-promo') m.classList.remove('show'); else m.style.display = 'none';
    if (window.cfaUndoPromo) window.cfaUndoPromo();
  }
  function dressPromos() {
    var found = document.querySelectorAll(PROMOS);
    if (!found.length) return;
    var css = document.createElement('style');
    css.textContent = ':is(' + PROMOS + '){align-items:center !important;justify-content:center !important;} .cfa-promo{position:relative;box-sizing:border-box;max-width:94%;background:#1e1e24 !important;border:2px solid #7fffd4 !important;border-radius:12px !important;padding:14px 16px 16px !important;text-align:center;box-shadow:0 14px 36px rgba(0,0,0,0.6);}' +
      '.cfa-promo>div:first-of-type{font-size:15px !important;font-weight:800 !important;color:#7fffd4 !important;text-transform:none !important;margin:0 40px 14px !important;line-height:28px;} .cfa-promo>div:last-of-type{display:flex;gap:8px;justify-content:center;}' +
      '.cfa-promo button:not(.cfa-promo-x){width:54px !important;height:54px !important;min-height:0;padding:0;margin:0 !important;font-size:32px !important;line-height:1;background:#2b2b36;color:#fff;border:1px solid #3c4043 !important;border-radius:10px !important;cursor:pointer;} .cfa-promo button:hover{border-color:#7fffd4 !important;}' +
      '.cfa-promo-x{position:absolute;top:8px;right:8px;width:36px;height:36px;padding:0;border:0;border-radius:8px;background:#2b2b36;color:#ccc;font:800 16px system-ui;cursor:pointer;touch-action:manipulation;}';
    document.head.appendChild(css);
    found.forEach(function(m) {
      var box = m.children.length === 1 ? m.firstElementChild : document.createElement('div');
      if (!box.parentNode) { while (m.firstChild) box.appendChild(m.firstChild); m.appendChild(box); }
      box.classList.add('cfa-promo');
      if (box.firstElementChild) box.firstElementChild.textContent = 'Promote to';
      var x = document.createElement('button');
      x.type = 'button'; x.className = 'cfa-promo-x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Take the move back');
      x.onclick = function() { promoCancel(m); };
      box.appendChild(x);
      m.addEventListener('click', function(e) { if (e.target === m) promoCancel(m); });
      m.addEventListener('contextmenu', function(e) { e.preventDefault(); promoCancel(m); });
    });
    document.addEventListener('keydown', function(e) { var m = e.key === 'Escape' && promoOpen(); if (m) promoCancel(m); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dressPromos); else dressPromos();

  // Universal Pro Keyboard Shortcuts across all pages
  document.addEventListener('keydown', function(e) {
    var tag = (e.target && e.target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    function clickFirstVisible(selectors) {
      for (var i = 0; i < selectors.length; i++) {
        var el = document.querySelector(selectors[i]);
        if (el && !el.disabled && el.offsetParent !== null) { el.click(); return true; }
      }
      return false;
    }

    if (e.key === 'ArrowLeft') {
      if (clickFirstVisible(['#prevMoveBtn', '#caPrev', '#thPrev', '#btnPrev', '[data-action="prev"]'])) e.preventDefault();
    } else if (e.key === 'ArrowRight') {
      if (clickFirstVisible(['#nextMoveBtn', '#caNext', '#thNext', '#btnNext', '[data-action="next"]'])) e.preventDefault();
    } else if (e.key === 'f' || e.key === 'F') {
      if (clickFirstVisible(['#flipBoardBtn', '#btnFlip', '#flipBtn', '#caFlip', '[data-action="flip"]'])) e.preventDefault();
    } else if (e.key === ' ') {
      if (clickFirstVisible(['#nextPuzBtn', '#nextPuzzleBtn', '#btnNextPuzzle', '#bdNextBtn'])) e.preventDefault();
    }
  });
})();



