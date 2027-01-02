// The most famous chess games ever played. Watch.html plays them from the first move to the last.
(function() {
  var G = [
    ['The Immortal Game', 'Adolf Anderssen', 'Lionel Kieseritzky', 1851, 'London', '1-0', 'White gives up a bishop, both rooks and the queen, and still wins.',
      'e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#',
      { '2w': "The King's Gambit. White gives up a pawn to attack fast.", '11w': 'Anderssen lets his bishop go so he can chase the queen.', '18w': 'Now he offers both rooks.', '19b': 'Black takes the second rook with check. White is far behind in pieces.', '22w': 'And now the queen!', '23w': 'Checkmate with three small pieces.' }],
    ['The Evergreen Game', 'Adolf Anderssen', 'Jean Dufresne', 1852, 'Berlin', '1-0', 'A quiet rook move sets up one of the prettiest finishes in chess.',
      'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3 Rxe7+ Nxe7 Qxd7+ Kxd7 Bf5+ Ke8 Bd7+ Kf8 Bxe7#',
      { '4w': 'The Evans Gambit: a pawn for quick development.', '19w': 'The famous quiet move. White lets Black take the knight.', '20w': 'The rook goes in first.', '21w': 'The queen too! The king has to take.', '22w': 'Double check. The king can only run.', '24w': 'Checkmate.' }],
    ['The Opera Game', 'Paul Morphy', 'Duke Karl and Count Isouard', 1858, 'Paris', '1-0', 'Won in 17 moves at the opera house. A perfect lesson in quick development.',
      'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#',
      { '7w': 'The queen hits f7 and b7 at once.', '10w': 'Morphy gives up a knight to open up the black king.', '12w': 'White castles, and the rook joins in right away.', '13w': 'He gives up a rook too. Every white piece is attacking.', '16w': 'The queen goes too! Black has to take her.', '17w': 'Checkmate, with just a rook and a bishop left.' }],
    ['Battle of Hastings', 'Wilhelm Steinitz', 'Curt von Bardeleben', 1895, 'Hastings', '1-0', 'A rook walks along the seventh rank and nobody can take it.',
      'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 d5 exd5 Nxd5 O-O Be6 Bg5 Be7 Bxd5 Bxd5 Nxd5 Qxd5 Bxe7 Nxe7 Re1 f6 Qe2 Qd7 Rac1 c6 d5 cxd5 Nd4 Kf7 Ne6 Rhc8 Qg4 g6 Ng5+ Ke8 Rxe7+ Kf8 Rf7+ Kg8 Rg7+ Kh8 Rxh7+',
      { '17w': 'A pawn is given up so the knight can land on d4.', '22w': 'The rook cannot be taken: every capture loses.', '25w': 'Black left the hall without resigning. Steinitz then showed everyone the mate he had seen.' }],
    ["Rubinstein's Immortal", 'Georg Rotlewi', 'Akiba Rubinstein', 1907, 'Lodz', '0-1', 'Black leaves almost every piece hanging and wins anyway.',
      'd4 d5 Nf3 e6 e3 c5 c4 Nc6 Nc3 Nf6 dxc5 Bxc5 a3 a6 b4 Bd6 Bb2 O-O Qd2 Qe7 Bd3 dxc4 Bxc4 b5 Bd3 Rd8 Qe2 Bb7 O-O Ne5 Nxe5 Bxe5 f4 Bc7 e4 Rac8 e5 Bb6+ Kh1 Ng4 Be4 Qh4 g3 Rxc3 gxh4 Rd2 Qxd2 Bxe4+ Qg2 Rh3',
      { '20b': 'The knight jumps in and threatens the queen.', '22b': 'The queen is attacked, but Black gives up a rook as well.', '23b': 'Another rook! White has too many things to guard.', '25b': 'White gave up. Mate on h2 cannot be stopped.' }],
    ['The King Walk', 'Edward Lasker', 'George Thomas', 1912, 'London', '1-0', 'The black king is chased all the way across the board.',
      'd4 e6 Nf3 f5 Nc3 Nf6 Bg5 Be7 Bxf6 Bxf6 e4 fxe4 Nxe4 b6 Ne5 O-O Bd3 Bb7 Qh5 Qe7 Qxh7+ Kxh7 Nxf6+ Kh6 Neg4+ Kg5 h4+ Kf4 g3+ Kf3 Be2+ Kg2 Rh2+ Kg1 Kd2#',
      { '11w': 'The queen is given up to drag the king out.', '13w': 'Check after check. Every step is forced.', '18w': 'The king simply steps aside, and it is checkmate.' }],
    ['The Lightning Mate', 'Richard Reti', 'Savielly Tartakower', 1910, 'Vienna', '1-0', 'A queen sacrifice and a double check, all in 11 moves.',
      'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#',
      { '9w': 'The queen! The king has to take.', '10w': 'Double check from the bishop and the rook.', '11w': 'Checkmate.' }],
    ['Botvinnik Beats Capablanca', 'Mikhail Botvinnik', 'Jose Raul Capablanca', 1938, 'AVRO, Netherlands', '1-0', 'A bishop is given away to let one pawn run.',
      'd4 Nf6 c4 e6 Nc3 Bb4 e3 d5 a3 Bxc3+ bxc3 c5 cxd5 exd5 Bd3 O-O Ne2 b6 O-O Ba6 Bxa6 Nxa6 Bb2 Qd7 a4 Rfe8 Qd3 c4 Qc2 Nb8 Rae1 Nc6 Ng3 Na5 f3 Nb3 e4 Qxa4 e5 Nd7 Qf2 g6 f4 f5 exf6 Nxf6 f5 Rxe1 Rxe1 Re8 Re6 Rxe6 fxe6 Kg7 Qf4 Qe8 Qe5 Qe7 Ba3 Qxa3 Nh5+ gxh5 Qg5+ Kf8 Qxf6+ Kg8 e7 Qc1+ Kf2 Qc2+ Kg3 Qd3+ Kh4 Qe4+ Kxh5 Qe2+ Kh4 Qe4+ g4 Qe1+ Kh5',
      { '30w': 'The bishop pulls the queen away from the pawn.', '31w': 'Now the knight goes too.', '34w': 'The pawn is one step from becoming a queen.', '41w': 'The king has escaped every check, so Black gave up.' }],
    ['The Game of the Century', 'Donald Byrne', 'Bobby Fischer', 1956, 'New York', '0-1', 'Fischer was 13 years old when he gave up his queen in this game.',
      'Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4 c6 e4 Nbd7 Rd1 Nb6 Qc5 Bg4 Bg5 Na4 Qa3 Nxc3 bxc3 Nxe4 Bxe7 Qb6 Bc4 Nxc3 Bc5 Rfe8+ Kf1 Be6 Bxb6 Bxc4+ Kg1 Ne2+ Kf1 Nxd4+ Kg1 Ne2+ Kf1 Nc3+ Kg1 axb6 Qb4 Ra4 Qxb6 Nxd1 h3 Rxa2 Kh2 Nxf2 Re1 Rxe1 Qd8+ Bf8 Nxe1 Bd5 Nf3 Ne4 Qb8 b5 h4 h5 Ne5 Kg7 Kg1 Bc5+ Kf1 Ng3+ Ke1 Bb4+ Kd1 Bb3+ Kc1 Ne2+ Kb1 Nc3+ Kc1 Rc2#',
      { '11b': 'A surprise knight move on the edge. Taking it loses.', '17b': 'Fischer lets his queen go!', '18b': 'Now the king gets checked again and again while Black collects pieces.', '25b': 'Black has a rook, two bishops and a pawn for the queen.', '41b': 'Checkmate.' }],
    ['Fischer and Spassky, Game 6', 'Bobby Fischer', 'Boris Spassky', 1972, 'World Championship, Reykjavik', '1-0', 'So smooth that Spassky stood up and clapped for Fischer.',
      'c4 e6 Nf3 d5 d4 Nf6 Nc3 Be7 Bg5 O-O e3 h6 Bh4 b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5 Rc1 Be6 Qa4 c5 Qa3 Rc8 Bb5 a6 dxc5 bxc5 O-O Ra7 Be2 Nd7 Nd4 Qf8 Nxe6 fxe6 e4 d4 f4 Qe7 e5 Rb8 Bc4 Kh8 Qh3 Nf8 b3 a5 f5 exf5 Rxf5 Nh7 Rcf1 Qd8 Qg3 Re7 h4 Rbb7 e6 Rbc7 Qe5 Qe8 a4 Qd8 R1f2 Qe8 R2f3 Qd8 Bd3 Qe8 Qe4 Nf6 Rxf6 gxf6 Rxf6 Kg8 Bc4 Kh8 Qf4',
      { '1w': 'Fischer almost always started with e4, so this was a shock.', '20w': 'The center opens and White takes over.', '38w': 'The rook breaks the last wall.', '41w': 'Black gave up. Mate is coming.' }],
    ["Short's King March", 'Nigel Short', 'Jan Timman', 1991, 'Tilburg', '1-0', 'The white king walks up the board to help give checkmate.',
      'e4 Nf6 e5 Nd5 d4 d6 Nf3 g6 Bc4 Nb6 Bb3 Bg7 Qe2 Nc6 O-O O-O h3 a5 a4 dxe5 dxe5 Nd4 Nxd4 Qxd4 Re1 e6 Nd2 Nd5 Nf3 Qc5 Qe4 Qb4 Bc4 Nb6 b3 Nxc4 bxc4 Re8 Rd1 Qc5 Qh4 b6 Be3 Qc6 Bh6 Bh8 Rd8 Bb7 Rad1 Bg7 R8d7 Rf8 Bxg7 Kxg7 R1d4 Rae8 Qf6+ Kg8 h4 h5 Kh2 Rc8 Kg3 Rce8 Kf4 Bc8 Kg5',
      { '29w': 'The queen has Black frozen in place.', '31w': 'Here comes the king!', '34w': 'Next is Kh6 and mate on g7. Black gave up.' }],
    ['The Computer Wins', 'Deep Blue', 'Garry Kasparov', 1997, 'New York, Game 6', '1-0', 'The first time a computer beat a world champion in a match.',
      'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Ng5 Ngf6 Bd3 e6 N1f3 h6 Nxe6 Qe7 O-O fxe6 Bg6+ Kd8 Bf4 b5 a4 Bb7 Re1 Nd5 Bg3 Kc8 axb5 cxb5 Qd3 Bc6 Bf5 exf5 Rxe7 Bxe7 c4',
      { '7b': 'A well-known mistake. It lets the knight jump in.', '8w': 'The computer gives up a knight, and the black king is stuck in the middle.', '19w': 'Kasparov gave up after only 19 moves.' }],
    ["Kasparov's Immortal", 'Garry Kasparov', 'Veselin Topalov', 1999, 'Wijk aan Zee', '1-0', 'Two rooks are offered, and the black king is hunted across the whole board.',
      'e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 c6 f3 b5 Nge2 Nbd7 Bh6 Bxh6 Qxh6 Bb7 a3 e5 O-O-O Qe7 Kb1 a6 Nc1 O-O-O Nb3 exd4 Rxd4 c5 Rd1 Nb6 g3 Kb8 Na5 Ba8 Bh3 d5 Qf4+ Ka7 Rhe1 d4 Nd5 Nbxd5 exd5 Qd6 Rxd4 cxd4 Re7+ Kb6 Qxd4+ Kxa5 b4+ Ka4 Qc3 Qxd5 Ra7 Bb7 Rxb7 Qc4 Qxf6 Kxa3 Qxa6+ Kxb4 c3+ Kxc3 Qa1+ Kd2 Qb2+ Kd1 Bf1 Rd2 Rd7 Rxd7 Bxc4 bxc4 Qxh8 Rd3 Qa8 c3 Qa4+ Ke1 f4 f5 Kc1 Rd2 Qa7',
      { '24w': 'The first rook is offered.', '25w': 'And now the second one!', '27w': 'The king is pulled out into the open.', '36w': 'A quiet bishop move that wins everything.', '44w': 'Black gave up.' }],
    ['Polgar Beats Kasparov', 'Judit Polgar', 'Garry Kasparov', 2002, 'Moscow, Russia against the World', '1-0', 'The best woman player ever beats the highest rated player in the world.',
      'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 h6 Rd1+ Ke8 h3 Be7 Ne2 Nh4 Nxh4 Bxh4 Be3 Bf5 Nd4 Bh7 g4 Be7 Kg2 h5 Nf5 Bf8 Kf3 Bg6 Rd2 hxg4+ hxg4 Rh3+ Kg2 Rh7 Kg3 f6 Bf4 Bxf5 gxf5 fxe5 Re1 Bd6 Bxe5 Kd7 c4 c5 Bxd6 cxd6 Re6 Rah8 Rexd6+ Kc8 R2d5 Rh3+ Kg2 Rh2+ Kf3 R2h3+ Ke4 b6 Rc6+ Kb8 Rd7 Rh2 Ke3 Rf8 Rcc7 Rxf5 Rb7+ Kc8 Rdc7+ Kd8 Rxg7 Kc8',
      { '8w': 'The queens come off early. Black has lost the right to castle.', '31w': 'The rooks take over.', '42b': 'Kasparov gave up.' }]
  ];
  window.FAMOUS_GAMES = G.map(function(g) {
    var notes = {};
    Object.keys(g[8]).forEach(function(k) { notes[parseInt(k, 10) * 2 - (k.slice(-1) === 'w' ? 1 : 0)] = g[8][k]; });
    return { title: g[0], white: g[1], black: g[2], year: String(g[3]), event: g[4] + ', ' + g[3], result: g[5], about: g[6], moves: g[7].split(' '), notes: notes, famous: true };
  });
})();
