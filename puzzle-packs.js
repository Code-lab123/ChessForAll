/* puzzle-packs.js — the big puzzle library. Each page opens with its small puzzle file first,
   then this adds more in the background: one set sorted by lesson topic, and one fresh pack each day. */
(function() {
  'use strict';
  var PACKS = 7, TOTAL = 35126;
  function get(file) {
    return fetch(file).then(function(r) { return r.ok ? r.json() : []; }).then(function(d) { return Array.isArray(d) ? d : []; }).catch(function() { return []; });
  }
  window.CfaPuzzles = {
    total: TOTAL,
    topics: function() { return get('puzzles-more.json'); },
    // Calls add(list) for each set, a moment after the page is ready so the first board is never held up
    later: function(add) {
      setTimeout(function() {
        get('puzzles-more.json').then(function(d) {
          if (d.length) add(d);
          return PACKS ? get('puzzles-pack-' + (Math.floor(Date.now() / 86400000) % PACKS + 1) + '.json') : [];
        }).then(function(d) { if (d.length) add(d); });
      }, 1200);
    }
  };
})();
