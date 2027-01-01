/* sw.js — Offline-First PWA Service Worker for Chess For All */
var CACHE_NAME = 'chess-for-all-v4';
var CORE_ASSETS = [
  './',
  './index.html',
  './Style.css',
  './favicon.svg',
  './icon-192.png',
  './manifest.json',
  './auth.js',
  './sidebar.js',
  './chess-core.js',
  './Play-Bot.html',
  './season-bots.js',
  './Play-Online.html',
  './Variants.html',
  './Puzzle.html',
  './Puzzle-Rush.html',
  './Daily-Puzzle.html',
  './Puzzle-Maker.html',
  './Blunder-Dojo.html',
  './Analysis.html',
  './Lessons.html',
  './coaches.js',
  './game-stats.js',
  './puzzle-packs.js',
  './Train.html',
  './Practice-Plan.html',
  './Repertoire-Builder.html',
  './Opening-Explorer.html',
  './Insights.html',
  './Watch.html',
    './Arena.html',
  './Classroom.html',
  './Bot-Maker.html',
  './Friends.html',

  './Leaderboard.html',
  './Account.html',
  './Guess-Elo.html',
  './Openings.html',
  './Legal.html',
  './puzzles(2).json',
  './stockfish-19-lite-single.js',
  './stockfish-19-lite-single.wasm'
];

self.addEventListener('install', function(event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return Promise.allSettled(CORE_ASSETS.map(function(url) { return cache.add(url); }));
    })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE_NAME; }).map(function(k) { return caches.delete(k); })
      );
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = req.url || '';
  if (url.indexOf('supabase.co') !== -1 || url.indexOf('lichess.org') !== -1 || url.indexOf('chess.com') !== -1) {
    return;
  }

  // Ask the website whether each page and script changed, instead of trusting the browser's saved copy for 10 minutes
  var fresh = req;
  if (url.indexOf(self.location.origin) === 0 && /(\/|\.html|\.js|\.css)$/i.test(url.split(/[?#]/)[0])) {
    try { fresh = new Request(req, { cache: 'no-cache' }); } catch (e) {}
  }

  event.respondWith(
    fetch(fresh).then(function(netRes) {
      if (netRes && netRes.ok && netRes.type === 'basic') {
        var copy = netRes.clone();
        caches.open(CACHE_NAME).then(function(cache) { cache.put(req, copy); });
      }
      return netRes;
    }).catch(function() {
      return caches.match(req, { ignoreSearch: true }).then(function(cached) {
        return cached || caches.match('./index.html');
      });
    })
  );
});
