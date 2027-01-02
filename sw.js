/* sw.js — Offline-First PWA Service Worker for Chess For All */
var CACHE_NAME = 'chess-for-all-v6';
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
  './holiday-bots.js',
  './season-brain.js',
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
  './time-picker.js',
  './famous-games.js',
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
  './elo-games.json',
  './Openings.html',
  './Legal.html',
  './2Knights.html',
  './alapin-sicilian.html',
  './Alekhines-Defense.html',
  './benko-gambit.html',
  './Benoni.html',
  './birds-opening.html',
  './bogo-indian-defense.html',
  './budapest-gambit.html',
  './Caro-Kann.html',
  './Catalan.html',
  './Chess-Rules.html',
  './colle-system.html',
  './danish-gambit.html',
  './Dutch-Defense.html',
  './English.html',
  './Evans-Gambit.html',
  './Four-Knights.html',
  './French-Defense.html',
  './Grunfeld.html',
  './Helpfull-Tips.html',
  './History-of-Chess.html',
  './Italian.html',
  './Kings-Gambit.html',
  './kings-indian-defense.html',
  './Kings-Indian.html',
  './larsens-opening.html',
  './London.html',
  './Nimzo-Indian.html',
  './Perc.html',
  './Petrov.html',
  './philidor-defense.html',
  './ponziani-opening.html',
  './Queens-Gambit.html',
  './queens-indian-defense.html',
  './reti-opening.html',
  './Ruy-Lopez.html',
  './Scandinavian.html',
  './schliemann-defense.html',
  './Scotch-Game.html',
  './Sicillian.html',
  './Slav.html',
  './smith-morra-gambit.html',
  './trompowsky-attack.html',
  './Vienna.html'
];
// Bigger files: saved a little later, when nobody is waiting for a page
var LATER_ASSETS = [
  './puzzles(2).json',
  './stockfish-19-lite-single.js',
  './stockfish-19-lite-single.wasm'
];

// While the site is being worked on, always show the newest files
var ALWAYS_NEW = /^(localhost|127\.)/.test(self.location.hostname) && self.location.search.indexOf('saved') === -1;

// One saved copy per file, whatever comes after the ? in the address
function keyOf(url) { var u = new URL(url, self.location.href); return u.origin + u.pathname; }

// Ask the website if a file changed (a tiny question when it did not) and save the new one
function refresh(url) {
  return fetch(new Request(url, { cache: 'no-cache', credentials: 'same-origin' })).then(function(res) {
    if (!res || !res.ok || res.type !== 'basic' || res.redirected) return res;
    var copy = res.clone();
    return caches.open(CACHE_NAME).then(function(cache) {
      return cache.match(keyOf(url)).then(function(old) {
        var changed = !!old && (old.headers.get('etag') || old.headers.get('last-modified')) !== (res.headers.get('etag') || res.headers.get('last-modified'));
        if (old && !changed) return res;
        return cache.put(keyOf(url), copy).then(function() {
          if (changed && /(\/|\.html|\.js|\.css)$/i.test(keyOf(url))) tellPages(keyOf(url));
          return res;
        });
      });
    }).catch(function() { return res; });
  });
}
function tellPages(url) {
  return self.clients.matchAll().then(function(list) { list.forEach(function(c) { c.postMessage({ cfaNew: url }); }); });
}

// Save files a few at a time, so the page on screen never has to wait in line
function saveAll(list, onlyMissing) {
  var line = list.slice();
  function next() {
    var name = line.shift();
    if (!name) return Promise.resolve();
    var url = keyOf(name);
    return caches.open(CACHE_NAME).then(function(cache) {
      return cache.match(url).then(function(have) {
        if (have && onlyMissing) return;
        return fetch(new Request(url, { cache: 'no-cache' })).then(function(res) {
          if (!res.ok) throw new Error('not saved');
          return cache.put(url, res);
        }).catch(function() {
          // Could not get it now: keep the copy from the last version
          return caches.match(url).then(function(old) { if (old) return cache.put(url, old); });
        });
      });
    }).catch(function() {}).then(next);
  }
  return Promise.all([next(), next(), next(), next()]);
}

self.addEventListener('install', function(event) {
  event.waitUntil(saveAll(CORE_ASSETS).then(function() { return self.skipWaiting(); }));
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      // Bring the big files along instead of downloading them again
      return Promise.all(LATER_ASSETS.map(function(name) {
        return caches.match(keyOf(name)).then(function(old) {
          if (old) return caches.open(CACHE_NAME).then(function(cache) { return cache.put(keyOf(name), old); });
        });
      })).catch(function() {}).then(function() {
        return Promise.all(keys.filter(function(k) { return k !== CACHE_NAME; }).map(function(k) { return caches.delete(k); }));
      });
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('message', function(event) {
  if (event.data === 'cfa-save-big' && !ALWAYS_NEW) event.waitUntil(saveAll(LATER_ASSETS, true));
});

self.addEventListener('fetch', function(event) {
  var req = event.request;
  if (req.method !== 'GET' || req.url.indexOf(self.location.origin) !== 0 || req.headers.has('range')) return;
  var url = keyOf(req.url);

  event.respondWith(
    caches.open(CACHE_NAME).then(function(cache) { return cache.match(url); }).then(function(saved) {
      var fromSite = refresh(req.url);
      if (saved && !ALWAYS_NEW) {
        // Show the saved copy right away, and get the newest one for the next page
        event.waitUntil(fromSite.catch(function() {}));
        return saved;
      }
      return fromSite.then(function(res) {
        if (res.redirected && req.mode === 'navigate') return Response.redirect(res.url, 302);
        return res.ok || res.status === 404 || !saved ? res : saved;
      }).catch(function() {
        // Only a page may fall back to the home page; a missing picture or data file stays missing
        return saved || (req.mode === 'navigate' ? caches.match(keyOf('./index.html')) : Response.error());
      }).then(function(res) { return res || Response.error(); });
    })
  );
});
