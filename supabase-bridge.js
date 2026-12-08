
(function() {
  var SUPABASE_URL = 'https://kpvvgyivxznpgkaymyea.supabase.co/rest/v1/';
  var SUPABASE_ANON_KEY = 'sb_publishable__oPBEXNpwM-uhv8hdDJTfA_CMsz9nJ6';

  var HEADERS = {
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'resolution=merge-duplicates,return=representation'
  };

  window.ClubDB = {
    url: SUPABASE_URL,
    key: SUPABASE_ANON_KEY,
    ready: (SUPABASE_URL.indexOf('supabase.co') !== -1 && SUPABASE_ANON_KEY.length > 20),

    /* 1. Fetch all users -> returns { username: userObj } just like users.json */
    getAllUsers: async function() {
      if (!this.ready) return null;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_users?select=username,data', {
        headers: HEADERS
      });
      if (!res.ok) throw new Error('Supabase users fetch failed: ' + res.status);
      var rows = await res.json();
      var map = {};
      rows.forEach(function(r) {
        if (r && r.username) map[r.username.toLowerCase()] = r.data || {};
      });
      return map;
    },

    /* 2. Save/upsert all or updated users into club_users */
    upsertUsers: async function(usersMap) {
      if (!this.ready || !usersMap) return false;
      var payload = Object.keys(usersMap).map(function(k) {
        return {
          username: k.toLowerCase(),
          data: usersMap[k],
          updated_at: new Date().toISOString()
        };
      });
      if (!payload.length) return true;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_users', {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify(payload)
      });
      return res.ok;
    },

    /* 3. Fetch all custom Puzzle Studio puzzles */
    getAllPuzzles: async function() {
      if (!this.ready) return null;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_puzzles?select=id,data&order=created_at.desc', {
        headers: HEADERS
      });
      if (!res.ok) throw new Error('Supabase puzzles fetch failed: ' + res.status);
      var rows = await res.json();
      return rows.map(function(r) { return r.data; }).filter(Boolean);
    },

    /* 4. Upsert custom Puzzle Studio puzzles */
    upsertPuzzles: async function(puzzleList) {
      if (!this.ready || !Array.isArray(puzzleList)) return false;
      var payload = puzzleList.map(function(p) {
        return { id: String(p.id), data: p };
      });
      if (!payload.length) return true;
      var res = await fetch(SUPABASE_URL + '/rest/v1/club_puzzles', {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify(payload)
      });
      return res.ok;
    },

    /* 5. Instant Live Room State (Play-Online.html ~50ms sync!) */
    getRoom: async function(code) {
      if (!this.ready || !code) return null;
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms?room_code=eq.' + encodeURIComponent(code), {
        headers: HEADERS
      });
      if (!res.ok) return null;
      var rows = await res.json();
      return (rows && rows[0]) ? rows[0].state : null;
    },

    saveRoom: async function(code, stateObj) {
      if (!this.ready || !code) return false;
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_rooms', {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify([{
          room_code: String(code),
          state: stateObj,
          updated_at: new Date().toISOString()
        }])
      });
      return res.ok;
    }
  };
})();
