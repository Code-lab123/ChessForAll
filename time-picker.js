/* time-picker.js: one good-looking time picker and challenge box for Play Online, Arena and Friends */
(function () {
  if (window.cfaTc) return;
  var GROUPS = [
    ['⚡ Bullet', ['30|0', '60|0', '60|1', '120|1']],
    ['🔥 Blitz', ['180|0', '180|2', '300|0', '300|3', '300|5']],
    ['⏱️ Rapid', ['600|0', '600|5', '900|10', '1200|0', '1500|10', '1800|0']],
    ['🏛️ Classical', ['2700|15', '3600|0', '3600|30', '5400|30']]
  ];
  var VARIANTS = [
    ['chess960', "📖 Chess960 (Fischer Random)"],
    ['koth', "👑 King of the Hill (KOTH)"],
    ['threecheck', "⚡ Three-Check Chess"],
    ['atomic', "💥 Atomic Chess"],
    ['horde', "🛡️ Horde Chess"],
    ['racing', "🏁 Racing Kings"],
    ['fog', "👻 Fog of War (Dark Chess)"],
    ['antichess', "🔄 Anti-Chess (Giveaway)"],
    ['knightmate', "⚔️ Knightmate"],
    ['maharajah', "👑 Maharajah and the Sepoys"],
    ['peasants', "🌾 Peasants' Revolt"],
    ['extinction', "☄️ Extinction Chess"],
    ['upsidedown', "🔄 Upside-Down Chess"],
    ['lightbrigade', "🐎 Charge of the Light Brigade"],
    ['dunsany', "🏰 Dunsany's Chess"],
    ['weak', "⚡ Weak! (16 Knights)"],
    ['pawnless', "🛡️ Pawnless Chess"],
    ['queenhunt', "👸 Queen Hunt (Regicide)"],
    ['corners', "🧱 Four Corners King Race"],
    ['cavalry', "⚔️ Cavalry Charge"],
    ['royalrooks', "🔥 Royal Rooks"],
    ['transcendental', "🌌 Transcendental960"],
    ['legion', "🦅 Roman Legion"],
    ['endgameduel', "🎯 Endgame Duel"],
    ['monster', "👹 Monster Chess (Double Move)"],
    ['nuclear', "☢️ Nuclear Atomic"],
    ['berolina', "🌀 Berolina Pawns"],
    ['torpedo', "🚀 Torpedo Pawns"],
    ['doubleroyal', "👑 Double-Royal (King & Queen)"],
    ['blindfold', "🙈 Blindfold Chess"],
    ['peacetreaty', "🕊️ 10-Ply Peace Treaty"],
    ['spartan', "🛡️ Spartans vs. Persians"],
    ['siege', "🏰 Citadel Siege"],
    ['dragonswarm', "🐉 Dragon Swarm"],
    ['pawnstorm', "🌊 Double Pawn Storm"],
    ['sniper', "🎯 Sniper Chess (No Knights)"],
    ['knightroyale', "🦄 Knight Royale"],
    ['chaos960', "🌪️ Chaos960"],
    ['suddendeath', "💀 Sudden Death (First Blood)"],
    ['kingchase', "🏃 King of the Back Rank"],
    ['circe', "♻️ Circe Rebirth"],
    ['kamikaze', "💣 Kamikaze Captures"],
    ['antiking', "👑 Anti-King (Check-Seeking)"],
    ['amazon', "🦄 Amazon Royale"],
    ['crossbow', "🏹 Bishop Crossbow"],
    ['rookfortress', "🏰 Rook Fortress"],
    ['fourqueens', "👑 Four-Queens Blitz"],
    ['nocastle', "🚫 No-Castles Classical"],
    ['promorace', "🚀 Pawn Promotion Race"],
    ['queenodds', "⚖️ Queen Odds Challenge"],
    ['wolfpack', "🐺 Wolfpack (8 Knights)"],
    ['fivecheck', "🔥 Five-Check Marathon"],
    ['centerking', "🌀 Center Vortex Kings"],
    ['pawnarmy', "🛡️ 24-Pawn Phalanx"],
    ['qvsrr', "⚡ Queen vs. Double Rooks"],
    ['mirrorhorde', "🎭 Mirror Horde"],
    ['assassins', "🗡️ Silent Assassins"],
    ['bunker', "🧱 Bunker Defense"],
    ['omega960', "🌟 Ultimate Omega960"]
  ];

  function parse(v) {
    var m = /^(\d{2,5})\|(\d{1,2})$/.exec(String(v || ''));
    if (!m) return null;
    var b = Number(m[1]), i = Number(m[2]);
    return b >= 30 && b <= 10800 && i <= 60 ? { b: b, i: i } : null;
  }
  // "600|5" becomes "10+5"
  function label(v) {
    var t = parse(v);
    if (!t) return String(v || '').replace('|', '+');
    return (t.b < 60 ? t.b + 's' : String(Math.round(t.b / 6) / 10)) + '+' + t.i;
  }
  function kind(v) {
    var t = parse(v); if (!t) return '';
    var sec = t.b + 40 * t.i;
    return sec < 180 ? '⚡ Bullet' : sec < 600 ? '🔥 Blitz' : sec <= 2000 ? '⏱️ Rapid' : '🏛️ Classical';
  }
  function full(v) { return kind(v) + ' ' + label(v).replace('+', ' + '); }

  function css() {
    if (document.getElementById('cfa-tc-css')) return;
    var s = document.createElement('style'); s.id = 'cfa-tc-css';
    s.textContent =
      '.cfa-tc-btn{display:flex!important;align-items:center;justify-content:space-between;gap:10px;width:100%;box-sizing:border-box;cursor:pointer;text-align:left;font-family:inherit;transition:border-color .15s}' +
      '.cfa-tc-btn:hover:not(:disabled),.cfa-tc-btn:focus-visible{border-color:#7fffd4;outline:none}.cfa-tc-btn:disabled{opacity:.6;cursor:default}' +
      '.cfa-tc-btn i{font-style:normal;color:#7fffd4;font-size:12px;font-weight:800;white-space:nowrap}' +
      '.cfa-tc-back{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.66);box-sizing:border-box}' +
      '.cfa-tc-box{width:100%;max-width:430px;max-height:calc(100dvh - 32px);overflow-y:auto;box-sizing:border-box;padding:16px;background:#1e1e24;border:1px solid #3c4043;border-radius:16px;color:#fff;font-family:inherit;box-shadow:0 24px 60px rgba(0,0,0,.6)}' +
      '.cfa-tc-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;font-size:17px;font-weight:900;color:#7fffd4}' +
      '.cfa-tc-x{width:36px;height:36px;flex-shrink:0;border:0;border-radius:10px;background:#2b2b36;color:#ddd;font-size:15px;cursor:pointer}' +
      '.cfa-tc-h{margin:12px 0 7px;font-size:12px;font-weight:800;color:#b0b5c0}' +
      '.cfa-tc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:7px}' +
      '.cfa-tc-chip{min-height:40px;padding:6px 4px;border:1px solid #3c4043;border-radius:10px;background:#262830;color:#fff;font-family:inherit;font-size:14.5px;font-weight:800;cursor:pointer}' +
      '.cfa-tc-chip:hover{border-color:#7fffd4}.cfa-tc-chip[aria-pressed=true]{background:#7fffd4;border-color:#7fffd4;color:#16161b}' +
      '.cfa-tc-own{display:flex;gap:8px;align-items:flex-end}.cfa-tc-own label{flex:1;min-width:0;font-size:11.5px;color:#b0b5c0;font-weight:700}' +
      '.cfa-tc-own input,.cfa-tc-find{display:block;width:100%;box-sizing:border-box;margin-top:4px;height:40px;padding:0 10px;border:1px solid #3c4043;border-radius:10px;background:#16161b;color:#fff;font-size:16px;font-weight:700}' +
      '.cfa-tc-own input:focus,.cfa-tc-find:focus{border-color:#7fffd4;outline:none}' +
      '.cfa-tc-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin-top:8px;border-radius:12px;background:#16161b}' +
      '.cfa-tc-tabs button{min-height:38px;border:0;border-radius:9px;background:none;color:#cfd4e0;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer}.cfa-tc-tabs button[aria-pressed=true]{background:#7fffd4;color:#16161b}' +
      '.cfa-tc-list{display:grid;gap:5px;max-height:min(260px,38dvh);overflow-y:auto;margin-top:8px}.cfa-tc-list .cfa-tc-chip{text-align:left;padding:6px 12px;font-size:13.5px;font-weight:700}' +
      '.cfa-tc-note{margin:8px 0 0;font-size:12px;color:#b0b5c0;line-height:1.45}.cfa-tc-note:empty{display:none}' +
      '.cfa-tc-go{position:sticky;bottom:0;box-shadow:0 0 0 8px #1e1e24;width:100%;min-height:46px;margin-top:14px;border:0;border-radius:12px;background:#7fffd4;color:#16161b;font-family:inherit;font-size:15.5px;font-weight:900;cursor:pointer}.cfa-tc-go:disabled{opacity:.5;cursor:default}' +
      '@media(max-width:600px){.cfa-tc-back{align-items:flex-end;padding:0}.cfa-tc-box{max-width:none;max-height:90dvh;border-radius:18px 18px 0 0;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}.cfa-tc-chip{min-height:44px}}';
    document.head.appendChild(s);
  }

  function make(tag, cls, text) {
    var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text;
    if (tag === 'button') e.type = 'button';
    return e;
  }

  function openBox(title) {
    css();
    var old = document.querySelector('.cfa-tc-back'); if (old && old._close) old._close();
    var back = make('div', 'cfa-tc-back'), box = make('div', 'cfa-tc-box'), top = make('div', 'cfa-tc-top'), x = make('button', 'cfa-tc-x', '✕'), was = document.activeElement;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title);
    x.setAttribute('aria-label', 'Close');
    top.append(make('span', '', title), x); box.append(top); back.append(box); document.body.append(back);
    function key(e) {
      e.stopPropagation(); // moves and shortcuts on the page behind stay quiet
      if (e.key === 'Escape') { back._close(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(box.querySelectorAll('button,input'), function (b) { return !b.disabled && b.offsetParent; }), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    back._close = function () { back.remove(); if (was && was.focus) was.focus(); };
    back.addEventListener('keydown', key);
    back.addEventListener('mousedown', function (e) { if (e.target === back) back._close(); });
    x.onclick = back._close; x.focus();
    return { box: box, close: back._close };
  }

  // Groups of times, and a row to type your own. onPick gets "seconds|added seconds".
  function times(host, now, onPick) {
    var chips = [], mins, inc;
    function show(v) { chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c._v === v)); }); }
    GROUPS.forEach(function (g) {
      host.append(make('div', 'cfa-tc-h', g[0]));
      var grid = make('div', 'cfa-tc-grid');
      g[1].forEach(function (v) {
        var c = make('button', 'cfa-tc-chip', label(v)); c._v = v;
        c.onclick = function () { show(v); mins.value = inc.value = ''; onPick(v, true); };
        chips.push(c); grid.append(c);
      });
      host.append(grid);
    });
    host.append(make('div', 'cfa-tc-h', '✏️ Your own'));
    var row = make('div', 'cfa-tc-own');
    function field(text, min, max, step) {
      var l = make('label', '', text), i = make('input'); i.type = 'number'; i.min = min; i.max = max; i.step = step; i.inputMode = 'decimal'; l.append(i); row.append(l); return i;
    }
    mins = field('Minutes each (½ to 180)', 0.5, 180, 0.5); inc = field('Seconds added per move (0 to 60)', 0, 60, 1);
    host.append(row);
    if (!chips.some(function (c) { return c._v === now; }) && parse(now)) { mins.value = parse(now).b / 60; inc.value = parse(now).i; }
    function typed() {
      if (mins.value === '' && inc.value === '') return;
      var v = Math.round(Number(mins.value) * 60) + '|' + Math.round(Number(inc.value) || 0), ok = mins.value !== '' && parse(v);
      show(ok ? v : ''); onPick(ok ? v : '', false);
    }
    mins.oninput = inc.oninput = typed;
    show(now);
  }

  function pickTime(now, onPick) {
    var d = openBox('Pick a time'), own = '', go;
    times(d.box, now, function (v, tapped) {
      if (tapped) { d.close(); onPick(v); return; }
      own = v; go.disabled = !v; go.textContent = v ? 'Use ' + label(v) : 'Type a time first'; go.style.display = '';
    });
    go = make('button', 'cfa-tc-go'); go.style.display = 'none';
    go.onclick = function () { d.close(); onPick(own); };
    d.box.append(go);
  }

  // Challenge box: normal chess with a clock, or any variant. onSend gets (time, variant) and variant is '' for normal chess.
  function challenge(name, now, onSend) {
    var d = openBox('Challenge ' + name), tc = parse(now) ? now : '600|0', variant = '', mode = 'chess';
    var tabs = make('div', 'cfa-tc-tabs'), a = make('button', '', '♟️ Chess'), b = make('button', '', '🎲 Variant'), p1 = make('div'), p2 = make('div'), go = make('button', 'cfa-tc-go');
    tabs.append(a, b);
    function paint() {
      a.setAttribute('aria-pressed', String(mode === 'chess')); b.setAttribute('aria-pressed', String(mode === 'variant'));
      p1.style.display = mode === 'chess' ? '' : 'none'; p2.style.display = mode === 'variant' ? '' : 'none';
      go.disabled = mode === 'chess' ? !tc : !variant;
      go.textContent = mode === 'chess' ? (tc ? '⚔️ Send ' + label(tc) + ' challenge' : 'Type a time first') : (variant ? '⚔️ Send ' + variantName(variant) + ' challenge' : 'Pick a variant');
    }
    a.onclick = function () { mode = 'chess'; paint(); }; b.onclick = function () { mode = 'variant'; paint(); };
    times(p1, tc, function (v) { tc = v; paint(); });
    var find = make('input', 'cfa-tc-find'), list = make('div', 'cfa-tc-list');
    find.type = 'search'; find.placeholder = '🔍 Search ' + VARIANTS.length + ' variants'; find.setAttribute('aria-label', 'Search variants');
    function fill() {
      var q = find.value.trim().toLowerCase(); list.textContent = '';
      VARIANTS.forEach(function (v) {
        if (q && v[1].toLowerCase().indexOf(q) < 0) return;
        var c = make('button', 'cfa-tc-chip', v[1]); c.setAttribute('aria-pressed', String(variant === v[0]));
        c.onclick = function () { variant = v[0]; Array.prototype.forEach.call(list.children, function (o) { o.setAttribute('aria-pressed', String(o === c)); }); paint(); };
        list.append(c);
      });
      if (!list.children.length) list.append(make('div', 'cfa-tc-note', 'No variant with that name.'));
    }
    find.oninput = fill; fill();
    p2.append(find, list, make('p', 'cfa-tc-note', 'Variant games have no clock, so take your time.'));
    go.onclick = function () { if (go.disabled) return; go.disabled = true; d.close(); onSend(tc, mode === 'variant' ? variant : ''); };
    d.box.append(tabs, p1, p2, go); paint();
  }

  function variantName(k) {
    for (var i = 0; i < VARIANTS.length; i++) if (VARIANTS[i][0] === k) return VARIANTS[i][1].replace(/^[^A-Za-z0-9]+/, '').replace(/\s*\(.*$/, '');
    return '';
  }

  // Turns a plain list into the picker. The list stays as the place the page reads the time from.
  function dress(sel) {
    if (!sel || sel._cfaTc) return; sel._cfaTc = true; css();
    var proto = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value'), start = proto.get.call(sel), btn = make('button', sel.className + ' cfa-tc-btn'), name = make('span'), change = make('i', '', 'Change ▾');
    btn.setAttribute('aria-haspopup', 'dialog'); btn.append(name, change);
    function add(v) { var o = make('option', '', full(v)); o.value = v; sel.append(o); }
    sel.textContent = '';
    GROUPS.forEach(function (g) { g[1].forEach(add); });
    function paint() { var v = proto.get.call(sel); name.textContent = full(v); btn.setAttribute('aria-label', 'Time: ' + full(v)); btn.disabled = sel.disabled; }
    Object.defineProperty(sel, 'value', {
      configurable: true, get: function () { return proto.get.call(sel); },
      set: function (v) {
        if (!parse(v)) return;
        if (!Array.prototype.some.call(sel.options, function (o) { return o.value === v; })) add(v);
        proto.set.call(sel, v); paint();
      }
    });
    sel.value = start;
    sel.style.setProperty('display', 'none', 'important');
    sel.after(btn);
    btn.onclick = function () { pickTime(sel.value, function (v) { sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); }); };
    new MutationObserver(paint).observe(sel, { attributes: true, attributeFilter: ['disabled'] });
  }

  window.cfaTc = { label: label, full: full, parse: parse, dress: dress, pickTime: pickTime, challenge: challenge, variantName: variantName };
  Array.prototype.forEach.call(document.querySelectorAll('#timeControlSelect,#ar-tc-sel'), dress);
})();
