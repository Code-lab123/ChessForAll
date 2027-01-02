/* season-brain.js: how the seasonal bots choose moves, and what they say while they play.
   Stockfish scores every legal move, then this picks one the way a player of that level would:
   a few known opening moves, normal development, and believable mistakes instead of random moves.
   Needs chess-core.js. Used by season-bots.js. */
(function() {
  'use strict';
  var C = window.ChessCore;

  // own = opening moves the bot knows, calm = moves it spends developing, wobble = how unsure it is (in 1/100 pawn),
  // cap = worst move it plays by accident, slip = chance of a real mistake, big = size of that mistake, miss = chance to overlook mate in 1
  var LEVELS = {
    '500':  { own: 3, calm: 9,  wobble: 270, cap: 480, slip: 0.47, big: [200, 1000], miss: 0.40 },
    '800':  { own: 5, calm: 10, wobble: 215, cap: 370, slip: 0.36, big: [180, 800], miss: 0.20 },
    '1200': { own: 7, calm: 11, wobble: 145, cap: 260, slip: 0.25, big: [150, 550], miss: 0.05 }
  };

  // w: only when the bot is White, b: only when it is Black, no mark: either side.
  var LINES = [
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7',
    'b:e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6', 'b:e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4',
    'b:e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5', 'b:e4 e5 Nf3 Nc6 d3 Nf6 Be2 d5', 'b:e4 e5 Nf3 Nc6 c3 Nf6 d4 exd4', 'b:e4 e5 Nf3 Nc6 h3 Nf6 d3 d5',
    'b:e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Ne2 Bg7', 'b:e4 e5 Qf3 Nc6 Bc4 Nf6', 'b:e4 e5 Bc4 Nf6 d3 Nc6 Nf3 Bc5', 'b:e4 e5 Bc4 Nf6 Qf3 Nc6', 'b:e4 e5 Bc4 Nf6 Nf3 Nc6',
    'b:e4 e5 d3 Nf6 Nf3 Nc6', 'b:e4 e5 d3 Nf6 Nc3 Nc6', 'b:e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bc5', 'b:e4 e5 Nc3 Nf6 Nf3 Nc6', 'b:e4 e5 f4 exf4 Nf3 d6 Bc4 Nf6',
    'b:e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6', 'b:e4 e5 c3 Nf6', 'b:e4 e5 a3 Nf6', 'b:e4 e5 h3 Nf6', 'b:e4 e5 c4 Nf6', 'b:e4 e5 Be2 Nf6', 'b:e4 e5 g3 Nf6',
    'w:e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4', 'w:e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3', 'w:e4 e5 Nf3 f6 d4', 'w:e4 e5 Nf3 Qf6 Nc3', 'w:e4 e5 Nf3 Bd6 Bc4', 'w:e4 e5 Nf3 Bc5 Nxe5',
    'w:e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3', 'w:e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3', 'w:e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3', 'w:e4 e6 d4 d5 Nc3 Nf6 e5', 'w:e4 e6 d4 d5 Nc3 Bb4 e5',
    'w:e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3', 'w:e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3', 'w:e4 d5 exd5 Nf6 d4 Nxd5 Nf3', 'w:e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2', 'w:e4 g6 d4 Bg7 Nc3 d6 Nf3',
    'w:e4 Nf6 e5 Nd5 d4 d6 Nf3', 'w:e4 Nc6 Nf3', 'w:e4 b6 d4 Bb7 Nc3', 'w:e4 a6 d4', 'w:e4 h6 d4', 'w:e4 a5 d4', 'w:e4 h5 d4', 'w:e4 f6 d4', 'w:e4 g5 d4', 'w:e4 f5 exf5', 'w:e4 b5 Bxb5', 'w:e4 Na6 d4', 'w:e4 Nh6 d4',
    'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Be7', 'b:d4 d5 Nf3 Nf6 e3 e6 Bd3 c5', 'b:d4 d5 Nc3 Nf6 Bf4 e6', 'b:d4 d5 e3 Nf6 Nf3 e6', 'b:d4 d5 Nf3 Nf6 Bf4 e6', 'b:d4 d5 Nf3 Nf6 c4 e6', 'b:d4 d5 e4 dxe4 Nc3 Nf6',
    'w:d4 Nf6 Bf4 e6 e3 d5 Nf3', 'w:d4 Nf6 Bf4 g6 e3 Bg7 Nf3', 'w:d4 e6 Bf4 d5 e3', 'w:d4 e5 dxe5 Nc6 Nf3', 'w:d4 f5 Bf4 Nf6 e3', 'w:d4 g6 e4', 'w:d4 c5 d5', 'w:d4 d6 e4', 'w:d4 a6 e4', 'w:d4 h6 e4', 'w:d4 b6 e4', 'w:d4 Nc6 Bf4',
    'b:c4 e5 Nc3 Nf6 g3 d5', 'b:c4 e5 e4 Nf6', 'b:Nf3 d5 d4 Nf6', 'b:Nf3 d5 g3 Nf6 Bg2 e6', 'b:Nc3 d5 d4 Nf6', 'b:Nc3 d5 e4 d4', 'b:b3 e5 Bb2 Nc6 e3 Nf6', 'b:b4 e5 Bb2 Bxb4', 'b:f4 d5 Nf3 Nf6 e3 Bg4',
    'b:g4 d5 Bg2 e5', 'b:g4 d5 h3 e5', 'b:g3 e5 Bg2 d5', 'b:e3 e5 d4 exd4', 'b:e3 e5 Nf3 Nc6', 'b:d3 e5 Nf3 Nc6', 'b:c3 e5 d4 exd4', 'b:f3 e5 e4 Nf6', 'b:f3 e5 Nh3 d5',
    'b:a3 e5 e4 Nf6', 'b:a4 e5 e4 Nf6', 'b:h3 e5 e4 Nf6', 'b:h4 e5 e4 Nf6', 'b:h4 e5 Rh3 d5', 'b:a4 e5 Ra3 Bxa3', 'b:Na3 e5 e4 Nf6', 'b:Nh3 e5 e4 Nf6'
  ];
  // The harder bots know a little more than 1...e5
  var EXTRA = {
    '800': ['b:e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5', 'b:e4 c5 Bc4 e6 Nf3 Nc6', 'b:e4 c5 Nc3 Nc6 Nf3 g6', 'b:e4 c5 d3 Nc6'],
    '1200': ['b:e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7', 'b:e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5', 'b:e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6', 'b:e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6', 'b:e4 c6 Bc4 d5 exd5 cxd5', 'b:e4 c6 Nc3 d5',
      'b:e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'b:e4 c5 Nc3 Nc6 Nf3 g6', 'b:e4 c5 Bc4 e6 Nf3 Nc6', 'b:e4 c5 c3 d5 exd5 Qxd5', 'w:e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4', 'w:d4 Nf6 c4 e6 Nc3 Bb4 e3', 'w:d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3']
  };
  var FIRST = { '500': ['e4'], '800': ['e4', 'e4', 'd4'], '1200': ['e4', 'd4'] };

  function key(fen) { return fen.split(' ').slice(0, 2).join(' '); }
  function bare(s) { return s.replace(/[+#]/g, ''); }

  var books = {};
  function bookFor(level) {
    if (books[level]) return books[level];
    var out = { w: {}, b: {} };
    LINES.concat(EXTRA[level] || []).forEach(function(line) {
      var only = line.charAt(1) === ':' ? line.charAt(0) : '', st = C.parseFEN(C.START_FEN);
      (only ? line.slice(2) : line).split(' ').every(function(san) {
        var m = C.legalMoves(st).find(function(x) { return bare(C.toSan(st, x)) === san; });
        if (!m) { (out.bad = out.bad || []).push(line + ' @ ' + san); return false; }
        if (!only || only === st.turn) {
          var k = key(C.toFEN(st)), list = out[st.turn][k] = out[st.turn][k] || [], u = C.moveToUci(m);
          if (list.indexOf(u) < 0) list.push(u);
        }
        st = C.stepMove(st, m);
        return true;
      });
    });
    return (books[level] = out);
  }

  function any(list) { return list[Math.floor(Math.random() * list.length)]; }

  // A known opening move for this position, or ''
  function book(level, fen, ownMoves) {
    var L = LEVELS[level];
    if (!L || !C || ownMoves >= L.own) return '';
    if (key(fen) === key(C.START_FEN)) return { e4: 'e2e4', d4: 'd2d4' }[any(FIRST[level])];
    var b = bookFor(level), list = b[fen.split(' ')[1]][key(fen)];
    return list ? any(list) : '';
  }

  function bell() { return (Math.random() + Math.random() + Math.random() - 1.5) * 1.2; }
  var WORTH = { P: 100, N: 300, B: 310, R: 500, Q: 900, K: 0 };

  // What a person likes or avoids, before thinking about tactics
  function habit(st, uci, ownMoves, calm) {
    var at = function(s) { return (8 - s.charAt(1)) * 8 + 'abcdefgh'.indexOf(s.charAt(0)); };
    var from = uci.slice(0, 2), to = uci.slice(2, 4), pc = (st.b[at(from)] || '').toUpperCase(), took = st.b[at(to)];
    var white = st.turn === 'w', home = white ? '1' : '8', ahead = white ? 1 : -1, f = to.charAt(0), h = 0, early = ownMoves < calm;
    var castle = pc === 'K' && Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) === 2, queens = st.b.join('').toUpperCase().indexOf('Q') !== -1;
    if (took) return pc === 'K' && early ? -40 : 12;
    if (pc === 'N') h += /[ah]/.test(f) ? (early ? -110 : -35) : 0;
    if (pc === 'N' && to.charAt(1) === home && from.charAt(1) !== home) h -= early ? 60 : 25;
    if (pc === 'K' && !castle && queens) h -= early ? 150 : 60;
    if (castle) h += 65;
    if (!early) return h;
    if ((pc === 'N' || pc === 'B') && from.charAt(1) === home && !/[ah]/.test(f)) h += 50;
    if ((pc === 'N' || pc === 'B') && from.charAt(1) !== home) h -= 30;
    if (pc === 'P') {
      if (/[de]/.test(f)) h += Math.abs(to.charAt(1) - from.charAt(1)) === 2 ? 40 : 12;
      else if (f === 'f') h -= 85;
      else if (f === 'g' || f === 'b') h -= 45;
      else if (f === 'a' || f === 'h') h -= 50;
      if (from.charAt(1) !== String(+home + ahead)) h -= 20; // pushing a pawn again
    }
    if (pc === 'Q') h -= 45;
    if (pc === 'R') h -= 45;
    return h;
  }

  // scored = [{ uci, cp, mate }] from the bot's side of the board. Returns the one to play.
  function choose(level, fen, scored, ownMoves) {
    var L = LEVELS[level], st = C.parseFEN(fen), top = -1e9;
    var list = scored.map(function(m) {
      var v = typeof m.mate === 'number' ? (m.mate > 0 ? 2400 - m.mate * 10 : -2400 - m.mate * 10) : Math.max(-1400, Math.min(1400, m.cp));
      if (v > top) top = v;
      return { m: m, v: v, like: habit(st, m.uci, ownMoves, L.calm) };
    });
    list.forEach(function(x) { x.loss = top - x.v; });
    var best = list.find(function(x) { return x.loss === 0; }), early = ownMoves < L.calm;
    if (best.m.mate === 1 && Math.random() > L.miss) return best.m;

    var target = st.b[(8 - best.m.uci.charAt(3)) * 8 + 'abcdefgh'.indexOf(best.m.uci.charAt(2))];
    var gift = target ? WORTH[target.toUpperCase()] : 0; // a piece that can simply be taken is easy to see
    var slip = L.slip * (early ? 0.45 : 1) * (gift >= 300 ? 0.5 : 1);
    if (Math.random() < slip) {
      var wrong = list.filter(function(x) { return x.loss >= L.big[0] && x.loss <= L.big[1] && x.like > -50; });
      // Smaller mistakes happen more often than huge ones
      var sum = 0, at = Math.random() * wrong.reduce(function(t, x) { return t + 1 / x.loss; }, 0);
      for (var i = 0; i < wrong.length; i++) { sum += 1 / wrong[i].loss; if (sum >= at) return wrong[i].m; }
    }
    var pick = best, high = -1e9;
    list.forEach(function(x) {
      if (x.loss > (early ? Math.min(L.cap, 200) : L.cap)) return;
      var s = -x.loss + x.like + bell() * L.wobble * (early ? 0.4 : 1);
      if (s > high) { high = s; pick = x; }
    });
    return pick.m;
  }

  // move: a quiet moment, take: it captured, check, up: winning, down: losing, slip: you just blundered, win / lose: game over
  var TALK = {
    'Frosty Pete': {
      move: ['Snow problem. I’ve got this.', 'I’d think harder, but my brain is a snowball.', 'Brrr-illiant move, if I say so myself.', 'Take your time. I’m not going anywhere until March.', 'That move left me cold.', 'Is it warm in here, or is that just my attack?'],
      take: ['That one’s going in my snow fort.', 'Snow thank you for the free piece!', 'Brain freeze? You left that out.', 'I needed a new button for my coat.'],
      check: ['Check! Snowball incoming!', 'Your king just slipped on my ice.'],
      up: ['This is snow joke. I’m winning!', 'You’re on thin ice, pal.', 'I’m having a ball. A snowball.'],
      down: ['Uh oh. I’m getting slushy.', 'Someone close the door, I’m melting!', 'I had a plan, but it evaporated.'],
      slip: ['Did your mittens slip?', 'You just gave me an early present!'],
      win: ['Checkmate! You’ve been snowed under.', 'Ice try! Go get some cocoa.'],
      lose: ['I’m just a puddle with a hat now.', 'You melted me. Rematch before spring?']
    },
    'Rook the Reindeer': {
      move: ['On Dasher, on Dancer, on to your queenside!', 'My nose is glowing. That means trouble for you.', 'I pull a sleigh all night. You can’t tire me out.', 'You’re playing like you’re on the naughty list.', 'I’d trade you a carrot for a better move.', 'Hooves on the board. Let’s go.'],
      take: ['Sleighed it.', 'That piece just got antlered.', 'Mmm, tastes like carrots.', 'Straight into Santa’s sack.'],
      check: ['Check! Out of the way, sleigh coming through!', 'Your king’s on the roof with nowhere to land.'],
      up: ['You’d better watch out. Seriously.', 'I’m flying, and you’re stuck in the snow.', 'This sleigh only goes one way: downhill for you.'],
      down: ['Did you just ground my flight?', 'Foggy night. I can’t see a good move.', 'Fine, no carrots for you.'],
      slip: ['Oh deer.', 'That move belongs on the naughty list.'],
      win: ['Checkmate! I’ll go down in history.', 'Delivered right on time: one big loss.'],
      lose: ['Well, sleigh me.', 'OK, you get to lead the sleigh tonight.']
    },
    'Queen Blizzara': {
      move: ['How sweet. You think that stops a blizzard.', 'Every move you make gets a little colder.', 'I freeze plans like yours before breakfast.', 'Bundle up. It gets worse from here.', 'Your position has frost on it already.', 'Ice runs in my veins, and soon in your pawns.'],
      take: ['Frozen solid. Mine now.', 'Another sculpture for my ice garden.', 'I’ll keep that one on ice.', 'You should have dressed it warmer.'],
      check: ['Check. Feel that chill?', 'Your king is shivering.'],
      up: ['The storm is here, and you forgot your coat.', 'Your pieces are snowed in.', 'Kneel, or be snowed under.'],
      down: ['A little sunshine. It won’t last.', 'You dare warm up in my palace?', 'Careful. Ice cracks without warning.'],
      slip: ['A cold mistake.', 'Even my snowmen saw that coming.'],
      win: ['Checkmate. Winter always wins.', 'Your king makes a lovely ice sculpture.'],
      lose: ['Impossible. My crown is melting!', 'Enjoy the thaw. I’ll be back with the snow.']
    },
    'Bun Bun': {
      move: ['Hop, hop, hope that’s a good move!', 'I hid an egg behind my king. Don’t look.', 'My ears say you’re nervous.', 'Some bunny is thinking too hard.', 'I’d play faster, but I’m mid-carrot.', 'Hoppy to see that move, actually.'],
      take: ['Egg-cellent! I’ll put that in my basket.', 'Nibble, nibble. Gone.', 'Finders keepers, it’s an egg hunt!', 'Yoink! Into the burrow.'],
      check: ['Check! Hop to it!', 'Your king had better start hopping.'],
      up: ['You’re in a real hole now.', 'This is going ear-ily well for me.', 'I’ve got all the eggs!'],
      down: ['Oh no, I put all my eggs in one basket.', 'I’m having a bad hare day.', 'My lucky foot isn’t working.'],
      slip: ['You dropped an egg!', 'Oops! Did you step on that one?'],
      win: ['Checkmate! That’s all, hop along.', 'Winner gets the chocolate!'],
      lose: ['You cracked me.', 'OK, you found all the eggs. Again?']
    },
    'Buzz Beelow': {
      move: ['Buzz buzz. I’m planning something.', 'Just a busy bee doing busy bee things.', 'Bee honest. Was that on purpose?', 'I can smell a weak pawn from three gardens away.', 'Un-bee-lievable. And not in a good way.', 'My whole hive is laughing at that one.'],
      take: ['Sweet! Straight to the hive.', 'Stung! Next?', 'That’s going in the honey jar.', 'You left that flower open.'],
      check: ['Check! Feel the sting!', 'I’m right behind your king. Bzzz.'],
      up: ['You’re in a sticky situation.', 'Bee afraid.', 'This is the sweet part.'],
      down: ['Who brought the bug spray?', 'I’m losing my buzz.', 'Hive, we have a problem.'],
      slip: ['Oh, honey, no.', 'That was a bumble.'],
      win: ['Checkmate! Bee-t you!', 'And that’s the buzz. Good game.'],
      lose: ['You swatted me fair and square.', 'I’ll bee back.']
    },
    'April Showers': {
      move: ['Cloudy, with a chance of checkmate.', 'Did you hear thunder? That was my plan.', 'I hope you packed an umbrella.', 'Your attack looks a bit washed out.', 'There’s a storm behind that quiet move.', 'Drip, drip, drip. That’s your time.'],
      take: ['Washed away.', 'Swept down the drain.', 'Your piece forgot its raincoat.', 'Lightning strikes!'],
      check: ['Check! Thunder and lightning!', 'Your king is getting soaked.'],
      up: ['It’s pouring, and you’re under the leak.', 'Flood warning on your side of the board.', 'No rainbow coming for you.'],
      down: ['Ugh, the sun came out.', 'You’re drying me up.', 'It’s only a light drizzle. I’m fine.'],
      slip: ['Slippery when wet!', 'You walked straight into that puddle.'],
      win: ['Checkmate. Consider yourself rained out.', 'Forecast: you lost.'],
      lose: ['Blown away. Well played.', 'Fine. Enjoy your flowers.']
    },
    'Sandy Claws': {
      move: ['I scuttled all over that idea.', 'Sideways is a strategy.', 'Snip, snap. Your turn.', 'You’re building a sandcastle at high tide.', 'I’d wave, but I’m holding a pawn.', 'Shell yeah, good move by me.'],
      take: ['Pinched it!', 'Mine! I found it on the beach.', 'Snap! Gone.', 'That’s going in my bucket.'],
      check: ['Check! Claws out!', 'Your king’s toes look pinchable.'],
      up: ['The tide is coming in on you.', 'Your castle is made of sand.', 'This is a day at the beach.'],
      down: ['I’m in hot water.', 'Crabby. That’s how I feel.', 'I need to go back in my shell.'],
      slip: ['You dropped your ice cream!', 'That was a bit shellfish of me to take.'],
      win: ['Checkmate! Pinch me, I won!', 'Washed up! Good game.'],
      lose: ['Steamed. I’m steamed.', 'You beat the shell out of me.']
    },
    'Sunny Blaze': {
      move: ['Put on sunscreen. You’re about to get burned.', 'I’m only warming up.', 'That move could use some shade.', 'Hot day. Hotter position.', 'You look a little sweaty over there.', 'Too cool for school, too hot for you.'],
      take: ['Toasted.', 'Melted like an ice pop.', 'Sizzle! That’s mine.', 'Straight on the barbecue.'],
      check: ['Check! Feel the heat!', 'No shade for your king today.'],
      up: ['It’s a heat wave, and you’re in the middle.', 'I’m on fire!', 'Your position is getting crispy.'],
      down: ['Who brought the clouds?', 'I’m setting early today.', 'I may need a cold drink.'],
      slip: ['Ouch. Sunburn.', 'The heat’s getting to you.'],
      win: ['Checkmate! Well done. Extra well done.', 'That’s a burn.'],
      lose: ['Total eclipse.', 'You cooled me right off. Again?']
    },
    'Captain Finn': {
      move: ['Dun dun. Dun dun.', 'I circle first. Then I bite.', 'Nice little boat you have there.', 'The water looks calm, doesn’t it?', 'I can smell a mistake a mile away.', 'Keep paddling, sailor.'],
      take: ['Chomp.', 'That’s one bite. I’m still hungry.', 'Shark snack!', 'Man overboard!'],
      check: ['Check! Look behind you!', 'I see your king’s feet dangling.'],
      up: ['You’re going to need a bigger boat.', 'You’re in the deep end now.', 'Your ship is taking on water.'],
      down: ['You sail better than I expected.', 'A scratch on my fin. Nothing more.', 'I’ll dive and come back up.'],
      slip: ['There’s blunder in the water.', 'You fell right off the boat.'],
      win: ['Checkmate. Down you go, sailor.', 'The sea always wins.'],
      lose: ['Harpooned. Respect, Captain.', 'I’ve been beached.']
    },
    "Jack O'Pawntern": {
      move: ['Trick or treat? That was a trick.', 'I’d think about it, but my head’s empty.', 'I’m glowing with confidence.', 'Orange you glad you played me?', 'That move gave me goosebumps. Wait, no skin.', 'My smile was carved this way. Don’t worry.'],
      take: ['Treat! I’ll take that one.', 'Into the candy bag.', 'Squashed!', 'Ooh, a full-size candy bar!'],
      check: ['Check! Boo!', 'Your king just jumped.'],
      up: ['I’m lit!', 'You’re about to be pumpkin pie.', 'Scared yet?'],
      down: ['I feel a bit smashed.', 'My candle’s flickering.', 'I’m going soft at the edges.'],
      slip: ['You left your candy unattended!', 'Now that was spooky.'],
      win: ['Checkmate! Happy Halloween!', 'That’s how the pumpkin crumbles.'],
      lose: ['You carved me up.', 'Smashed! OK, one more round.']
    },
    'Boo Bishop': {
      move: ['Boo. Did that scare your pawns?', 'I can see right through your plan.', 'You didn’t notice that, did you?', 'I’m only here in spirit.', 'Something just moved behind you.', 'This board is haunted. By me.'],
      take: ['Ghosted.', 'Now you see it, now you don’t.', 'It’s with the spirits now.', 'I’ll haunt that square next.'],
      check: ['Check! BOO!', 'Your king looks like he’s seen a ghost.'],
      up: ['You haven’t got a ghost of a chance.', 'Your position is giving me chills.', 'Dead pieces don’t defend.'],
      down: ['Who you gonna call? Apparently you did.', 'I’m fading here.', 'That went right through me.'],
      slip: ['Frightfully bad.', 'Did a ghost push your hand?'],
      win: ['Checkmate. Rest in pieces.', 'I’ll be in your dreams. Good game!'],
      lose: ['You busted me.', 'Fine. I’ll go haunt someone else.']
    },
    'Count Checkula': {
      move: ['I have all night. Do you?', 'Vun, two, three bad moves. Ah ah ah!', 'Your pawns look delicious.', 'I do not see my reflection, but I see your weakness.', 'Come closer. My bishops do not bite. I do.', 'Such a lovely neck your king has.'],
      take: ['Bleh! Delicious.', 'Just a little bite.', 'I vanted that one.', 'It vas getting pale anyway.'],
      check: ['Check-ula!', 'Your king should have brought garlic.'],
      up: ['You are drained, my friend.', 'The night is mine.', 'Your coffin is ready. I made it comfy.'],
      down: ['Is that garlic I smell?', 'The sun is rising. I do not like this.', 'You are a pain in the neck.'],
      slip: ['You invited me in. Big mistake.', 'Fang you very much!'],
      win: ['Checkmate! Sweet dreams.', 'I came, I saw, I bit.'],
      lose: ['Right through the heart.', 'I shall return to my coffin and study.']
    }
  };

  var last = '';
  function line(name, kind) {
    var list = (TALK[name] || {})[kind], s, n = 0;
    if (!list) return '';
    if (/^(up|down)$/.test(kind) && list.length < 3) list = list.concat(TALK[name].move); // so it does not repeat itself
    do { s = any(list); } while (s === last && ++n < 8);
    last = s;
    return '“' + s + '”';
  }

  window.cfaSeasonBrain = { levels: LEVELS, book: book, bookFor: bookFor, choose: choose, line: line, talk: TALK };
})();
