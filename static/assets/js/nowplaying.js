// shows the current track, or the last one with when it was played.
// reads listenbrainz if a user is set, otherwise last.fm (needs a key from a pro account)
(() => {
  const el = document.getElementById('np');
  if (!el) return;
  const { lb, user, key } = el.dataset;
  const state = el.querySelector('.np-state > span'), title = el.querySelector('strong'), artist = el.querySelector('.np-artist'), img = el.querySelector('img');
  let track, timer, broken, stop = false, seenLive = 0;

  const get = async url => {
    const r = await fetch(url), body = await r.json();
    if (body.error === 33 || body.error === 10) stop = true; // pro required / bad key: don't keep asking
    if (!r.ok || body.error) throw new Error(body.error || r.status);
    return body;
  };
  const sources = {
    async listenbrainz() {
      const base = `https://api.listenbrainz.org/1/user/${encodeURIComponent(lb)}/`;
      // playing-now sometimes answers with a bot check page instead of json, so either call may fail alone
      const [playing, recent] = await Promise.allSettled([get(base + 'playing-now'), get(base + 'listens?count=1')]);
      const now = playing.value?.payload.listens[0], l = now || recent.value?.payload.listens[0];
      if (!l || (!now && playing.reason && track?.live && Date.now() - seenLive < 3e5)) return; // one bad reply shouldn't stop the music
      if (now) seenLive = Date.now();
      const m = l.track_metadata, map = m.mbid_mapping || {}, from = m.additional_info?.origin_url;
      return {
        live: !!now, name: m.track_name, artist: m.artist_name, album: m.release_name, at: l.listened_at,
        url: from?.startsWith('https://') && from,
        art: map.caa_id && `https://coverartarchive.org/release/${map.caa_release_mbid}/${map.caa_id}-250.jpg`,
      };
    },
    async lastfm() {
      const q = new URLSearchParams({ method: 'user.getrecenttracks', user, api_key: key, format: 'json', limit: 1 });
      const t = [(await get('https://ws.audioscrobbler.com/2.0/?' + q)).recenttracks.track].flat()[0];
      if (!t) return;
      const art = t.image?.at(-1)?.['#text'];
      return {
        live: t['@attr']?.nowplaying === 'true', name: t.name, artist: t.artist['#text'] || t.artist.name, at: t.date?.uts, url: t.url,
        art: art && !art.includes('2a96cbd8b46e442fc41c2b86b821562f') && art, // that one is last.fm's grey star
      };
    },
  };

  // web scrobbler sends no cover or link, so look them up once per song
  const plain = t => (t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const found = new Map();
  const fill = async t => {
    const id = plain(t.name) + '|' + plain(t.artist);
    if (!found.has(id)) found.set(id, Promise.allSettled([
      get(`https://api.listenbrainz.org/1/user/${encodeURIComponent(lb)}/listens?count=100`),
      get('https://itunes.apple.com/search?' + new URLSearchParams({ term: `${t.artist} ${t.name}`, entity: 'song', limit: 10 })),
    ]).then(([mine, shop]) => {
      const before = mine.value?.payload.listens.map(l => l.track_metadata)
        .find(m => m.additional_info?.origin_url && plain(m.track_name) === plain(t.name) && plain(m.artist_name) === plain(t.artist));
      const hits = (shop.value?.results || []).filter(x => plain(x.trackName) === plain(t.name) && plain(t.artist).includes(plain(x.artistName).split(' ')[0]));
      const hit = hits.find(x => plain(x.collectionName) === plain(t.album)) || hits[0];
      return { url: before?.additional_info.origin_url, art: hit?.artworkUrl100?.replace('100x100', '200x200') };
    }));
    const more = await found.get(id);
    t.url ||= more.url || 'https://open.spotify.com/search/' + encodeURIComponent(`${t.artist} ${t.name}`);
    t.art ||= more.art;
    t.looked = true;
    if (t === track) render();
  };
  const load = lb ? sources.listenbrainz : sources.lastfm;

  const ago = d => {
    const s = (Date.now() - d) / 1000, f = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    if (s < 60) return 'just now';
    if (s < 3600) return f.format(-Math.floor(s / 60), 'minute');
    if (s < 86400) return f.format(-Math.floor(s / 3600), 'hour');
    return f.format(-Math.floor(s / 86400), 'day');
  };
  const render = () => {
    el.classList.toggle('live', track.live);
    if (track.live) state.textContent = 'listening right now';
    else {
      const d = new Date(track.at * 1000), old = d.toDateString() !== new Date().toDateString();
      const at = d.toLocaleString('en', { ...(old && { day: 'numeric', month: 'short' }), hour: 'numeric', minute: '2-digit' }).toLowerCase();
      state.textContent = `last played ${ago(d)} (${at})`;
    }
    title.textContent = track.name;
    artist.textContent = track.artist || '';
    if (track.url && track.url.startsWith('https://')) el.href = track.url;
    const art = track.art && track.art.startsWith('https://') && track.art !== broken && track.art;
    if (!art) { img.hidden = true; img.removeAttribute('src'); }
    else if (img.getAttribute('src') !== art) { img.src = art; img.hidden = false; }
    // no cover anywhere: show a cd instead, but not while we're still looking
    el.classList.toggle('no-cover', !art && (!lb || !!track.looked || track.art === broken && !!broken));
    el.hidden = false;
    dispatchEvent(new CustomEvent('nowplaying', { detail: track.live }));
  };
  img.addEventListener('error', () => { broken = img.getAttribute('src'); render(); });

  const poll = async () => {
    clearTimeout(timer);
    if (document.hidden || stop) return;
    try {
      const next = await load();
      if (next) {
        // same song as last time: keep the cover and link we already found
        if (track && next.name === track.name && next.artist === track.artist) { next.url ||= track.url; next.art ||= track.art; next.looked = track.looked; }
        track = next;
        if (lb && !(track.url && track.art)) fill(track).catch(() => {});
      }
    } catch {}
    if (track) render(); // on a failed poll this just refreshes "x minutes ago"
    clearTimeout(timer);
    if (!stop) timer = setTimeout(poll, 20000);
  };
  document.addEventListener('visibilitychange', poll);
  poll();
})();
