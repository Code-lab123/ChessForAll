/* Lesson coaches: who they are, the pop-out picker, and plain-English reasons worked out from the board.
   Used by Lessons.html. */
(function() {
  // ---------- The coaches ----------
  // look: the drawn face. icon: legends get a simple badge instead of a face.
  var COACHES = {
    pawnelope: {
      name: 'Pawnelope', style: 'Best for beginners', level: 'New players', color: '#ff9ec4',
      look: { skin: '#ffd9b8', hair: '#8a4b2a', cut: 'buns', shirt: '#ff7fb0' },
      about: 'Pawnelope started as the smallest piece on the board and made it all the way to queen. She uses short words, never rushes you, and thinks every mistake is a clue.',
      good: ['First lessons', 'Spotting free pieces', 'Staying calm'],
      habit: 'Is anything not protected, mine or theirs?',
      intro: ['Take your time. Look at every piece once before you touch one.', 'Small steps! What did their last move change?'],
      wrong: ['That is okay! Now we know one move it is not.', 'Good try. Let us look at it together.'],
      right: ['You did it! One step closer to queen.', 'Yes! See how looking first helps?']
    },
    rookwood: {
      name: 'Professor Rookwood', style: 'Explains every why', level: 'All levels', color: '#b8a1ff',
      look: { skin: '#f3c9a5', hair: '#e8e8ee', cut: 'side', shirt: '#5a4a8a', glasses: true, beard: '#e8e8ee' },
      about: 'The professor has read every chess book in the library, twice. He cares less about the right move and more about why it is right.',
      good: ['Understanding ideas', 'Learning patterns', 'Curious minds'],
      habit: 'What does this move do, and what does it stop doing?',
      intro: ['Before we move, let us name the problem in the position.', 'Every good move has a reason. Find the reason first.'],
      wrong: ['An interesting thought. Here is what it misses.', 'Let us study why that does not work.'],
      right: ['Correct, and now you know the reason too.', 'Splendid. Remember the pattern, not only the move.']
    },
    castle: {
      name: 'Captain Castle', style: 'Safety first', level: 'Beginner to club', color: '#7fc8ff',
      look: { skin: '#d9a074', hair: '#2b2b36', cut: 'cap', shirt: '#24507a', beard: '#2b2b36' },
      about: 'The Captain has never lost a ship or left a king in the open. Learn from him if your pieces keep getting taken.',
      good: ['Not losing pieces', 'King safety', 'Defending'],
      habit: 'If I move there, what can they take?',
      intro: ['Check for danger first, sailor. Then attack.', 'Steady. Who is guarding what?'],
      wrong: ['We are taking on water! Look what they can do next.', 'Hold the ship. That leaves a hole.'],
      right: ['Smooth sailing. Safe and strong.', 'Well steered! Nothing left hanging.']
    },
    zip: {
      name: 'Zip', style: 'Forks and tricks', level: 'Improving players', color: '#ffd54f',
      look: { skin: '#c98d5e', hair: '#3a2417', cut: 'spiky', shirt: '#ff8c3a' },
      about: 'Zip never walks in a straight line. He jumps around the board looking for moves that hit two things at once.',
      good: ['Forks', 'Quick tactics', 'Knight jumps'],
      habit: 'Can one move hit two things?',
      intro: ['Checks, captures, threats. Go!', 'Something here can be hit twice. Can you see it?'],
      wrong: ['Whoops, wrong landing spot! Jump again.', 'Close! Look for a move with more punch.'],
      right: ['Boing! Nailed it.', 'Zip, zap, done!']
    },
    gambit: {
      name: 'Grandma Gambit', style: 'Brave sacrifices', level: 'Club players', color: '#ff8a80',
      look: { skin: '#f6d3b8', hair: '#c9c9d6', cut: 'bun', shirt: '#a03a5a', glasses: true },
      about: 'She bakes cookies, tells stories, and will happily give up her queen to catch your king. Nobody at the park wants to play her twice.',
      good: ['Sacrifices', 'Attacking the king', 'Being brave'],
      habit: 'What would happen if I gave something up?',
      intro: ['Sometimes you give a little to get a lot, dear.', 'Look at their king. Is he comfortable? Let us fix that.'],
      wrong: ['Not that one, sweetheart. Too gentle.', 'Oh dear. Look what they can do now.'],
      right: ['Delicious! Have a cookie.', 'That is my brave player!']
    },
    eddie: {
      name: 'Endgame Eddie', style: 'Finishing games', level: 'All levels', color: '#9be27d',
      look: { skin: '#8d5a3a', hair: '#1a1a1f', cut: 'short', shirt: '#3c7a3c' },
      about: 'Eddie loves the quiet part when most pieces are gone. He turns one extra pawn into a win while everyone else is packing up.',
      good: ['Endgames', 'Using your king', 'Making a queen'],
      habit: 'Which pawn can become a queen?',
      intro: ['Fewer pieces means every move counts double.', 'Think about where you want to be five moves from now.'],
      wrong: ['Easy now. That lets them back in.', 'Slow down. One careful move wins this.'],
      right: ['That is how you close out a game.', 'Clean finish.']
    },
    luna: {
      name: 'Luna Longview', style: 'Calm planning', level: 'Club players', color: '#8fd3ff',
      look: { skin: '#e8b98f', hair: '#2c3e75', cut: 'long', shirt: '#3a4a8f' },
      about: 'Luna watches the stars and the whole board at the same time. She helps when you see your own move but forget about theirs.',
      good: ['Thinking ahead', 'Quiet moves', 'Seeing their reply'],
      habit: 'If I play this, what will they do?',
      intro: ['Breathe. Look at the whole board, corner to corner.', 'Picture your move, then picture their best answer.'],
      wrong: ['Look one move further. What do they answer?', 'Not yet. There is a reply you did not see.'],
      right: ['You saw it coming. Beautiful.', 'Calm and clear. Well done.']
    },
    boomer: {
      name: 'Coach Boomer', style: 'Big energy', level: 'All levels', color: '#ffab5e',
      look: { skin: '#e3a57e', hair: '#d9532c', cut: 'band', shirt: '#c62f2f' },
      about: 'Coach Boomer has a whistle and is not afraid to use it. He will cheer for you like it is the world final.',
      good: ['Staying motivated', 'Practice streaks', 'Checkmates'],
      habit: 'Do I have a check? Do I have a capture?',
      intro: ['Game face on! Find me a forcing move!', 'Eyes up, champ! Where is their king?'],
      wrong: ['Shake it off! Champions miss, then they fix it!', 'Good hustle! Look again!'],
      right: ['BOOM! That is what I am talking about!', 'Yes! Run it back, next one!']
    },
    magnus: {
      name: 'Magnus Carlsen', style: 'Practical and patient', level: 'Legend', color: '#7fffd4', icon: '🎯',
      about: 'A former World Champion from Norway, known for squeezing wins out of positions that look equal.',
      good: ['Good habits', 'Endgames', 'Patience'],
      habit: 'What is their best reply?',
      intro: ['Keep it practical. Find the forcing idea first.'],
      wrong: ['Not quite. Work out their best reply first.'],
      right: ['Clean. The rest plays itself.']
    },
    hikaru: {
      name: 'Hikaru Nakamura', style: 'Speed and tactics', level: 'Legend', color: '#ffd54f', icon: '⚡',
      about: 'An American grandmaster and one of the best speed chess players ever.',
      good: ['Fast tactics', 'Blitz', 'Calculation'],
      habit: 'What are all my checks and captures?',
      intro: ['Look at checks, captures and threats right away.'],
      wrong: ['Hold on. Go through all the checks and captures again.'],
      right: ['Super clean. You saw it fast.']
    },
    tal: {
      name: 'Mikhail Tal', style: 'Wild attacks', level: 'Legend', color: '#ff8a65', icon: '🔥',
      about: 'World Champion from Latvia, called the Magician of Riga because of his surprising sacrifices.',
      good: ['Attacking', 'Sacrifices', 'Imagination'],
      habit: 'How can I bring one more piece to the attack?',
      intro: ['Look for energy. Put pressure on their pieces.'],
      wrong: ['Too tame. Look for something sharper.'],
      right: ['When your pieces work together, the defense falls apart.']
    },
    judit: {
      name: 'Judit Polgár', style: 'Active pieces', level: 'Legend', color: '#ff9ecb', icon: '👑',
      about: 'A Hungarian grandmaster, widely seen as the strongest woman ever to play chess.',
      good: ['Taking the lead', 'Attacking', 'Active pieces'],
      habit: 'Does my move ask them a hard question?',
      intro: ['Take the lead. Every move should ask a hard question.'],
      wrong: ['That lets them off the hook. Keep the pressure on.'],
      right: ['Exact and active. That is how you keep control.']
    },
    capa: {
      name: 'José Raúl Capablanca', style: 'Simple and clear', level: 'Legend', color: '#a5d6a7', icon: '🏛️',
      about: 'World Champion from Cuba, famous for making hard positions look easy.',
      good: ['Simple plans', 'Endgames', 'Clear thinking'],
      habit: 'What is the simplest strong move?',
      intro: ['Find the simplest strong move on the board.'],
      wrong: ['Look for loose pieces and keep it simple.'],
      right: ['Simple and logical. Every piece has a job.']
    },
    fischer: {
      name: 'Bobby Fischer', style: 'Exact calculation', level: 'Legend', color: '#90caf9', icon: '🦅',
      about: 'The first World Champion born in the United States, known for deep, exact preparation.',
      good: ['Calculation', 'Accuracy', 'Openings'],
      habit: 'Did I check this all the way to the end?',
      intro: ['There is one best move here. Work it out to the end.'],
      wrong: ['Not exact. Find the line that leaves them no choice.'],
      right: ['Exact. No guessing.']
    }
  };

  // ---------- Pictures ----------
  function face(id) {
    var c = COACHES[id], o = c.look, s = '';
    if (!o) {
      return '<span class="cc-pic" style="--cc:' + c.color + '" aria-hidden="true"><span class="cc-ico">' + c.icon + '</span></span>';
    }
    if (o.cut === 'long') s += '<path d="M17 30q0-19 15-19t15 19v20H17z" fill="' + o.hair + '"/>';
    if (o.cut === 'buns') s += '<circle cx="17" cy="17" r="6.500" fill="' + o.hair + '"/><circle cx="47" cy="17" r="6.500" fill="' + o.hair + '"/>';
    if (o.cut === 'bun') s += '<circle cx="32" cy="10" r="6" fill="' + o.hair + '"/>';
    s += '<path d="M12 64q1-17 20-17t20 17z" fill="' + o.shirt + '"/><path d="M27 41h10v8q-5 4-10 0z" fill="' + o.skin + '"/><ellipse cx="32" cy="31" rx="13" ry="14.500" fill="' + o.skin + '"/>';
    if (o.beard) s += '<path d="M19 33q1 14 13 14t13-14q-3 5-8 4-5-2-10 0-5 1-8-4z" fill="' + o.beard + '"/>';
    s += {
      buns: '<path d="M18.500 29q0-14 13.500-14t13.500 14q-6-7-13.500-7t-13.500 7z" fill="' + o.hair + '"/>',
      bun: '<path d="M18.500 30q-1-16 13.500-16t13.500 16q-5-9-13.500-9t-13.500 9z" fill="' + o.hair + '"/>',
      side: '<path d="M18 31q-3-16 14-17 17 1 14 17-2-6-4-8-11 1-17-3-5 4-7 11z" fill="' + o.hair + '"/>',
      long: '<path d="M18.500 30q0-16 13.500-16t13.500 16q-3-7-9-9-9 6-18 9z" fill="' + o.hair + '"/>',
      short: '<path d="M18.500 28q0-14 13.500-14t13.500 14q-3-6-13.500-6t-13.500 6z" fill="' + o.hair + '"/>',
      spiky: '<path d="M18 29l-3-9 6 2 0-9 7 5 4-9 4 9 7-5 0 9 6-2-3 9q-5-7-14-7t-14 7z" fill="' + o.hair + '"/>',
      band: '<path d="M18.500 27q0-14 13.500-14t13.500 14z" fill="' + o.hair + '"/><path d="M18.600 23h26.800v5H18.600z" fill="#fff"/>',
      cap: '<path d="M17 22q2-11 15-11t15 11z" fill="#f4f6fa"/><path d="M15 22h34q-3 5-17 5t-17-5z" fill="#1b2b45"/><circle cx="32" cy="17" r="2.500" fill="#ffd54f"/>'
    }[o.cut] || '';
    s += '<circle cx="27" cy="32" r="1.800" fill="#1a1a1f"/><circle cx="37" cy="32" r="1.800" fill="#1a1a1f"/><path d="M27.500 38.500q4.500 4 9 0" fill="none" stroke="#7a2f2f" stroke-width="1.800" stroke-linecap="round"/>';
    if (o.glasses) s += '<g fill="none" stroke="#1a1a1f" stroke-width="1.500"><circle cx="26.500" cy="32" r="4.500"/><circle cx="37.500" cy="32" r="4.500"/><path d="M31 32h2"/></g>';
    return '<span class="cc-pic" style="--cc:' + c.color + '" aria-hidden="true"><svg viewBox="0 0 64 64">' + s + '</svg></span>';
  }

  function say(id, what) {
    var list = (COACHES[id] || COACHES.magnus)[what];
    return list[Math.floor(Math.random() * list.length)];
  }

  // ---------- The pop-out ----------
  var css = document.createElement('style');
  css.textContent =
    '.cc-pic{display:inline-flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,var(--cc),#1e2230 135%);}' +
    '.cc-pic svg{width:100%;height:100%;display:block;}.cc-ico{font-size:1.35em;line-height:1;}' +
    '.cc-back{position:fixed;inset:0;z-index:100000;background:rgba(8,9,13,.78);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;}' +
    '.cc-box{position:relative;width:min(860px,100%);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;box-sizing:border-box;background:#1e1e24;border:1px solid #3c4043;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.6);color:#fff;font-family:inherit;}' +
    '.cc-head{display:flex;align-items:center;justify-content:space-between;padding:14px 14px 10px 18px;}.cc-head h2{margin:0;font-size:18px;font-weight:900;color:#7fffd4;}' +
    '.cc-x{width:40px;height:40px;border-radius:10px;border:1px solid #3c4043;background:#2b2b36;color:#fff;font-size:20px;line-height:1;cursor:pointer;}' +
    '.cc-body{display:grid;grid-template-columns:1fr 300px;gap:16px;padding:0 18px 18px;min-height:0;}' +
    '.cc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;overflow-y:auto;align-content:start;padding:2px;}' +
    '.cc-sub{grid-column:1/-1;font-size:12px;font-weight:800;color:#ffd54f;padding:4px 2px 0;}' +
    '.cc-card{display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 6px;background:#16161b;border:1px solid #2e3240;border-radius:12px;color:#fff;font-family:inherit;cursor:pointer;text-align:center;}' +
    '.cc-card .cc-p{width:52px;height:52px;font-size:20px;}.cc-card b{font-size:12.5px;line-height:1.2;}.cc-card small{font-size:11px;color:#aab0bd;line-height:1.25;}' +
    '.cc-card[aria-pressed=true]{border-color:#7fffd4;background:rgba(127,255,212,.1);}' +
    '.cc-info{display:flex;flex-direction:column;gap:10px;background:#16161b;border:1px solid #2e3240;border-radius:12px;padding:16px;overflow-y:auto;}' +
    '.cc-top{display:flex;align-items:center;gap:12px;}.cc-top .cc-p{width:76px;height:76px;font-size:30px;flex-shrink:0;}.cc-top b{font-size:17px;display:block;line-height:1.2;}.cc-top small{font-size:12.5px;color:#7fffd4;}' +
    '.cc-info p{margin:0;font-size:13.5px;line-height:1.5;color:#d7dbe4;}.cc-tags{display:flex;flex-wrap:wrap;gap:6px;}.cc-tags span{font-size:12px;background:#2b2b36;border-radius:999px;padding:4px 10px;}' +
    '.cc-go{margin-top:auto;min-height:44px;border:0;border-radius:10px;background:#7fffd4;color:#121216;font-size:14.5px;font-weight:800;font-family:inherit;cursor:pointer;}' +
    '.cc-note{font-size:11.5px;color:#9aa0ad;line-height:1.4;}' +
    '@media(max-width:700px){.cc-back{padding:8px;}.cc-box{max-height:calc(100dvh - 16px);}.cc-body{display:flex;flex-direction:column;padding:0 12px 12px;gap:10px;}.cc-info{order:-1;padding:12px;gap:8px;flex-shrink:0;}.cc-top .cc-p{width:56px;height:56px;font-size:22px;}.cc-grid{grid-template-columns:repeat(3,1fr);flex:1;min-height:120px;}.cc-info p{font-size:13px;}}';
  (document.head || document.documentElement).appendChild(css);

  function openPicker(current, onPick) {
    if (document.querySelector('.cc-back')) return;
    var shown = COACHES[current] ? current : 'magnus', before = document.activeElement;
    var back = document.createElement('div');
    back.className = 'cc-back';
    var card = function(id) {
      var c = COACHES[id];
      return '<button type="button" class="cc-card" data-id="' + id + '"><span class="cc-p">' + face(id) + '</span><b>' + c.name + '</b><small>' + c.style + '</small></button>';
    };
    var ids = Object.keys(COACHES);
    back.innerHTML = '<div class="cc-box" role="dialog" aria-modal="true" aria-labelledby="ccTitle"><div class="cc-head"><h2 id="ccTitle">Choose your coach</h2><button type="button" class="cc-x" aria-label="Close">✕</button></div>' +
      '<div class="cc-body"><div class="cc-grid"><div class="cc-sub">Club coaches</div>' + ids.filter(function(i) { return COACHES[i].look; }).map(card).join('') +
      '<div class="cc-sub">Legends</div>' + ids.filter(function(i) { return !COACHES[i].look; }).map(card).join('') +
      '<div class="cc-sub cc-note">Legends are practice characters based on how these players played. The words are ours, not theirs.</div></div><div class="cc-info"></div></div></div>';
    var info = back.querySelector('.cc-info');
    function show(id) {
      shown = id;
      var c = COACHES[id];
      info.innerHTML = '<div class="cc-top"><span class="cc-p">' + face(id) + '</span><div><b>' + c.name + '</b><small>' + c.style + ' · ' + c.level + '</small></div></div>' +
        '<p>' + c.about + '</p><div class="cc-tags">' + c.good.map(function(g) { return '<span>' + g + '</span>'; }).join('') + '</div>' +
        '<p><strong>Always asks:</strong> ' + c.habit + '</p><button type="button" class="cc-go">' + (id === current ? 'Keep ' : 'Learn with ') + c.name + '</button>';
      back.querySelectorAll('.cc-card').forEach(function(b) { b.setAttribute('aria-pressed', String(b.dataset.id === id)); });
    }
    function close() {
      document.removeEventListener('keydown', onKey, true);
      back.remove();
      if (before && before.focus) before.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') { e.stopPropagation(); return; }
      var all = back.querySelectorAll('button'), first = all[0], last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    back.addEventListener('click', function(e) {
      var b = e.target.closest('.cc-card');
      if (b) return show(b.dataset.id);
      if (e.target === back || e.target.closest('.cc-x')) return close();
      if (e.target.closest('.cc-go')) { close(); onPick(shown); }
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(back);
    show(shown);
    back.querySelector('.cc-x').focus();
  }

  // ---------- Reasons, worked out from the position ----------
  // g holds the page's own chess rules: legal, pseudo, step, check, san, sq
  var VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
  var NAME = { P: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' };
  var DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], LINE = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function explainer(g) {
    function white(p) { return p === p.toUpperCase(); }
    function val(p) { return p ? VAL[p.toUpperCase()] : 0; }
    function nm(p) { return NAME[p.toUpperCase()]; }
    function at(st, i) { return '<strong>' + nm(st.b[i]) + ' on ' + g.sq(i) + '</strong>'; }
    function other(t) { return t === 'w' ? 'b' : 'w'; }
    function turnTo(st, t) { return { b: st.b.slice(), turn: t, cas: '-', ep: '-' }; }
    function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
    function isMate(st) { return g.check(st, st.turn === 'w') && !g.legal(st).length; }
    function san(st, m) { return g.san(st, m, g.legal(st)); }
    function taken(st, m) { return m.ep ? 1 : val(st.b[m.to]); }
    function find(st, uci) {
      return g.legal(st).find(function(x) { return g.sq(x.from) + g.sq(x.to) === uci.slice(0, 4) && (!x.promo || x.promo.toLowerCase() === (uci.charAt(4) || 'q')); });
    }
    function cheapest(st, sq) {
      return g.legal(st).filter(function(m) { return m.to === sq; }).sort(function(a, b) {
        return (val(st.b[a.from]) || 99) - (val(st.b[b.from]) || 99);
      })[0];
    }
    // What the side to move can win by trading on one square
    function win(st, sq) {
      if (!st.b[sq]) return 0;
      var m = cheapest(st, sq);
      return m ? Math.max(0, val(st.b[sq]) - win(g.step(st, m), sq)) : 0;
    }
    function bestWin(st) {
      var seen = {}, best = { gain: 0 };
      g.legal(st).forEach(function(m) {
        if (!st.b[m.to] || seen[m.to]) return;
        seen[m.to] = 1;
        var w = win(st, m.to);
        if (w > best.gain) best = { gain: w, m: cheapest(st, m.to) };
      });
      return best;
    }
    function mateNow(st) { return g.legal(st).find(function(m) { return isMate(g.step(st, m)); }); }
    function points(st, t) {
      return st.b.reduce(function(n, p) { return p ? n + (white(p) === (t === 'w') ? val(p) : -val(p)) : n; }, 0);
    }

    // Everything true about a move
    function look(st, m) {
      var me = st.turn, af = g.step(st, m), mine = af.b[m.to], f = { after: af, me: me, taken: taken(st, m) };
      f.check = g.check(af, af.turn === 'w');
      f.replies = g.legal(af);
      f.mate = f.check && !f.replies.length;
      f.stale = !f.check && !f.replies.length;
      f.risk = win(af, m.to);
      f.net = f.taken - f.risk;
      var king = af.b.indexOf(me === 'w' ? 'k' : 'K');
      f.king = king;
      var free = turnTo(af, me);
      f.hits = g.pseudo(free).filter(function(x) { return x.from === m.to && af.b[x.to] && white(af.b[x.to]) !== white(mine); }).map(function(x) { return x.to; })
        .filter(function(s, i, a) { return a.indexOf(s) === i && (s === king || val(af.b[s]) > val(mine) || (val(af.b[s]) > 1 && !guarded(af, s))); });
      f.threatMate = f.check ? null : mateNow(free);
      // Lines through the enemy pieces
      var kind = mine.toUpperCase(), dirs = (kind === 'B' ? DIAG : kind === 'R' ? LINE : kind === 'Q' ? DIAG.concat(LINE) : []);
      dirs.forEach(function(d) {
        var r = Math.floor(m.to / 8) + d[0], c = m.to % 8 + d[1], got = [];
        while (r >= 0 && r < 8 && c >= 0 && c < 8 && got.length < 2) { if (af.b[r * 8 + c]) got.push(r * 8 + c); r += d[0]; c += d[1]; }
        if (got.length < 2 || got.some(function(s) { return white(af.b[s]) === white(mine); })) return;
        if (got[1] === king && got[0] !== king) f.pin = got[0];
        else if (got[0] === king && val(af.b[got[1]]) > 1) f.skewer = got;
        else if (val(af.b[got[0]]) >= 5 && val(af.b[got[0]]) > val(mine) && val(af.b[got[1]]) > 1) f.skewer = got;
      });
      // A piece behind it that now sees something new
      var was = {};
      g.pseudo(turnTo(st, me)).forEach(function(x) { was[x.from + '-' + x.to] = 1; });
      g.pseudo(free).forEach(function(x) {
        if (x.from === m.to || !/[BRQ]/i.test(af.b[x.from]) || was[x.from + '-' + x.to] || !st.b[x.from] || m.cas) return;
        var t = af.b[x.to];
        if (t && white(t) !== white(mine) && x.to !== m.to && (x.to === king || val(t) > val(af.b[x.from]) || (val(t) > 1 && !guarded(af, x.to)))) f.opened = x;
      });
      return f;
    }
    function guarded(st, sq) {
      // Pretend the piece is the other color and see whether its friends could take there
      var t = turnTo(st, white(st.b[sq]) ? 'w' : 'b');
      t.b[sq] = white(st.b[sq]) ? 'p' : 'P';
      return g.pseudo(t).some(function(x) { return x.to === sq; });
    }

    function mateWords(st, m, f) {
      var af = f.after, k = f.king, r0 = Math.floor(k / 8), c0 = k % 8, own = [], covered = [];
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        var r = r0 + dr, c = c0 + dc, s = r * 8 + c;
        if ((!dr && !dc) || r < 0 || r > 7 || c < 0 || c > 7) continue;
        if (af.b[s] && white(af.b[s]) === white(af.b[k])) own.push(g.sq(s)); else covered.push(g.sq(s));
      }
      var how = [];
      if (own.length) how.push('its own pieces block ' + list(own));
      if (covered.length) how.push('your pieces cover ' + list(covered));
      return 'That is <strong>checkmate</strong>. The king on ' + g.sq(k) + ' is attacked and cannot run: ' + how.join(', and ') + '. They also cannot take the piece giving check or block it.';
    }

    // The least you win next move, whatever they answer (99 = checkmate)
    function grip(f) {
      if (!f.replies.length || f.replies.length > 14) return 0;
      return f.replies.reduce(function(least, r) {
        if (least < 2) return least;
        var nx = g.step(f.after, r);
        if (mateNow(nx)) return least;
        return Math.min(least, bestWin(nx).gain);
      }, 99);
    }

    function whyRight(st, m, o) {
      o = o || {};
      var f = look(st, m), p = st.b[m.from], out = [], to = g.sq(m.to);
      if (f.mate) return mateWords(st, m, f);
      var swap = f.taken - f.risk;
      if (f.taken) {
        var got = m.ep ? '<strong>pawn</strong>' : at(st, m.to);
        if (!cheapest(f.after, m.to)) out.push('Your ' + nm(p) + ' takes the ' + got + ' for free. Nothing can take it back.');
        else if (swap > 0) out.push('Your ' + nm(p) + ' takes the ' + got + '. Even if they take back, you come out ahead.');
        else if (swap === 0) out.push('Your ' + nm(p) + ' takes the ' + got + '. It is an even trade, but it helps what comes next.');
      }
      if (swap <= -2) out.push('You are <strong>giving up your ' + nm(p) + ' on purpose</strong>.' + (o.more ? ' If they take it, you get something better.' : ''));
      if (m.promo) out.push('Your pawn reaches the end and becomes a <strong>' + NAME[m.promo.toUpperCase()] + '</strong>.');
      if (m.cas) out.push('Castling tucks your king away and brings your rook into the game.');
      if (f.check) {
        out.push('It is <strong>check</strong>, so they must fix that before doing anything else.' +
          (f.replies.length === 1 ? ' They have only one legal move: ' + san(f.after, f.replies[0]) + '.' : ''));
      }
      if (f.hits.length > 1) {
        out.push('It is a <strong>fork</strong>: your ' + nm(f.after.b[m.to]) + ' attacks the ' + list(f.hits.slice(0, 3).map(function(s) { return at(f.after, s); })) + ' at the same time, and they only get one move.');
      } else if (f.skewer) {
        out.push('It is a <strong>skewer</strong>: when the ' + at(f.after, f.skewer[0]) + ' moves away, the ' + at(f.after, f.skewer[1]) + ' behind it is open.');
      } else if (f.hits.length === 1 && !f.check) {
        out.push('Now you are attacking the ' + at(f.after, f.hits[0]) + '.');
      }
      if (f.pin !== undefined) out.push('The ' + at(f.after, f.pin) + ' is <strong>pinned</strong>: it is stuck shielding its king.');
      if (f.opened) out.push('Moving away also opens the line for your ' + at(f.after, f.opened.from) + ', which now attacks the ' + at(f.after, f.opened.to) + '.');
      var sure = o.more || f.hits.length > 1 || f.skewer ? 0 : grip(f);
      if (sure === 99) out.push('Whatever they answer, you have checkmate next.');
      else if (sure >= 2) out.push('Whatever they answer, you can win ' + (sure >= 9 ? 'a queen' : sure >= 5 ? 'at least a rook' : sure >= 3 ? 'at least a knight or bishop' : 'at least two pawns') + ' worth of material next.');
      if (f.threatMate && sure !== 99) out.push('It also threatens checkmate next move' + (o.more ? '.' : ' with ' + san(turnTo(f.after, f.me), f.threatMate) + '.'));
      var danger = win(turnTo(st, other(f.me)), m.from);
      if (danger > 0 && !f.risk && !f.taken) out.push('It also gets your ' + nm(p) + ' out of danger.');
      if (!out.length && /p/i.test(p)) {
        var left = white(p) ? Math.floor(m.to / 8) : 7 - Math.floor(m.to / 8);
        if (left <= 3) out.push('Your pawn is now only ' + left + (left === 1 ? ' step' : ' steps') + ' from becoming a queen.');
      }
      if (out.length === 1 && f.check && !f.taken && !sure && !o.more && f.replies.length > 1) out.push('Their king has to move or hide, and your pieces get the time to do what they want.');
      if (!out.length && f.replies.length <= 4) out.push('It leaves them almost no good moves: only ' + f.replies.length + ' are legal.');
      if (!out.length) {
        var reach = function(s, i) { return g.pseudo(turnTo(s, f.me)).filter(function(x) { return x.from === i; }).length; };
        var a = reach(st, m.from), b = reach(f.after, m.to);
        out.push(b > a ? 'Your ' + nm(p) + ' gets a better square. It could reach ' + a + ' squares before, and ' + b + ' from ' + to + '.'
          : o.game ? 'This is a quiet move that improves the position without a direct threat.' : 'This quiet move takes away their best plan and keeps yours going.');
      }
      if (o.start) {
        var won = points(f.after, f.me) - points(o.start, f.me);
        if (!o.more && won >= 2 && won > f.taken) out.push('Added up, the whole idea won you about ' + won + ' points of material.');
      }
      return out.join(' ');
    }

    function whyWrong(st, m, expUci) {
      var f = look(st, m), s = '<strong>' + san(st, m) + '</strong>', p = st.b[m.from], exp = expUci && find(st, expUci), better = exp ? look(st, exp) : {};
      if (f.mate) return s + ' is checkmate too!';
      if (f.stale) return s + ' leaves them with no legal move, but they are not in check. That is <strong>stalemate</strong>, so the game is a draw.';
      var mate = mateNow(f.after);
      if (mate) return 'After ' + s + ' they can play <strong>' + san(f.after, mate) + '</strong>, and that is checkmate. Always check that your king is safe first.';
      var loot = bestWin(f.after);
      if (loot.gain - f.taken >= 2) {
        var how = '<strong>' + san(f.after, loot.m) + '</strong>';
        if (loot.m.to === m.to) return s + ' puts your ' + nm(f.after.b[m.to]) + ' where their ' + nm(f.after.b[loot.m.from]) + ' can take it with ' + how + '. You lose more than you get.';
        return 'After ' + s + ' they can play ' + how + ' and win your ' + at(f.after, loot.m.to) + '.';
      }
      if (f.check) {
        var r = f.replies.slice().sort(function(a, b) { return (b.to === m.to) - (a.to === m.to); })[0], rp = f.after.b[r.from];
        var way = r.to === m.to ? 'they can just take your ' + nm(f.after.b[m.to]) : /k/i.test(rp) ? 'the king can step to ' + g.sq(r.to) : 'their ' + nm(rp) + ' can block on ' + g.sq(r.to);
        return s + ' is check, but ' + way + ' (' + san(f.after, r) + ') and the attack is over.' + (better.mate ? ' You have a check that ends the game right now.' : '');
      }
      if (better.mate) return s + ' misses the big one: you can checkmate them <strong>this move</strong>.';
      if (f.taken) {
        if (better.taken > f.taken) return s + ' takes a ' + (m.ep ? 'pawn' : nm(st.b[m.to])) + ', but there is something bigger to win.';
        return s + ' wins or trades something, but it lets them off too easily. There is a stronger move first.';
      }
      if (f.hits.length || f.threatMate) return s + ' makes a threat, but they get a free move to answer it. Look for a move they cannot ignore.';
      return s + ' does not check, take or attack anything important, so they get a free move to fix their problem.';
    }

    // First hint: what kind of move to look for, without naming the piece
    function idea(st, expUci, rest) {
      var m = find(st, expUci);
      if (!m) return '';
      var f = look(st, m);
      if (f.mate) {
        var runs = g.legal(turnTo(st, other(st.turn))).filter(function(x) { return x.from === f.king && !x.cas; }).map(function(x) { return g.sq(x.to); });
        return 'You can <strong>checkmate right now</strong>. Their king is on ' + g.sq(f.king) + '. ' +
          (runs.length ? 'Right now it could step to ' + list(runs.slice(0, 4)) + '. Find a check that covers that too.' : 'It already has no safe square to step to, so you only need a check they cannot block or take.');
      }
      var cur = f.after, ends = false;
      (rest || []).forEach(function(u) { var x = find(cur, u); if (x) cur = g.step(cur, x); });
      ends = isMate(cur);
      var mine = Math.ceil(((rest || []).length + 1) / 2);
      var first = ends ? 'There is a <strong>forced checkmate in ' + mine + '</strong>. ' : '';
      if (f.net <= -2) return first + 'The best move <strong>gives something up</strong>. Do not be scared of losing a piece. Ask what opens up after they take it.';
      if (m.promo) return first + 'One of your pawns is <strong>almost a queen</strong>. Can it get there now?';
      if (f.taken && !cheapest(f.after, m.to)) return first + 'One of their pieces is <strong>not protected</strong>. Go through them one by one and ask: who guards this?';
      if (f.hits.length > 1) return first + 'One of your pieces can <strong>attack two things at once</strong>. Look for the square where it does.';
      if (f.skewer || f.pin !== undefined) return first + 'Two of their pieces are standing <strong>on the same line</strong>. Which of your pieces can use that line?';
      if (f.opened) return first + 'One of your pieces is <strong>standing in the way</strong> of another. Move it with a threat and you attack twice.';
      if (f.check) return first + 'Look at <strong>every check</strong> you have. One of them gives them no good answer.';
      if (f.taken && f.net > 0) return first + 'You can <strong>trade a small piece for a bigger one</strong>. Compare what you give and what you get.';
      if (f.taken) return first + 'Start with a <strong>capture</strong>. It takes away one of their defenders.';
      if (f.threatMate) return first + 'The best move is quiet, but it <strong>threatens checkmate</strong>. How can you get closer to their king?';
      if (/p/i.test(st.b[m.from])) return first + 'A <strong>pawn move</strong> does the job here. Where does one more step matter most?';
      if (/k/i.test(st.b[m.from])) return first + 'Your <strong>king</strong> is a strong piece when few pieces are left. Where does it help most?';
      return first + 'No check and no capture this time. Look for a <strong>quiet move</strong> that puts a piece on a much better square.';
    }

    return { right: whyRight, wrong: whyWrong, idea: idea, look: look, find: find };
  }

  window.CFA_COACHES = COACHES;
  window.cfaCoach = { face: face, say: say, open: openPicker, explainer: explainer };
})();
