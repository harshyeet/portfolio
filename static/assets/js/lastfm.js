// shows the current last.fm track, or the last one with when it was played
(() => {
  const el = document.getElementById('np');
  if (!el) return;
  const state = el.querySelector('.np-state > span'), title = el.querySelector('strong'), artist = el.querySelector('.np-artist'), img = el.querySelector('img');
  const url = 'https://ws.audioscrobbler.com/2.0/?' + new URLSearchParams({ method: 'user.getrecenttracks', user: el.dataset.user, api_key: el.dataset.key, format: 'json', limit: 1 });
  const NO_ART = '2a96cbd8b46e442fc41c2b86b821562f'; // last.fm's grey star
  let track, timer;

  const ago = d => {
    const s = (Date.now() - d) / 1000, f = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    if (s < 60) return 'just now';
    if (s < 3600) return f.format(-Math.floor(s / 60), 'minute');
    if (s < 86400) return f.format(-Math.floor(s / 3600), 'hour');
    return f.format(-Math.floor(s / 86400), 'day');
  };
  const render = () => {
    const live = track['@attr']?.nowplaying === 'true';
    el.classList.toggle('live', live);
    if (live) state.textContent = 'listening right now';
    else {
      const d = new Date(track.date.uts * 1000), old = d.toDateString() !== new Date().toDateString();
      const at = d.toLocaleString('en', { ...(old && { day: 'numeric', month: 'short' }), hour: 'numeric', minute: '2-digit' }).toLowerCase();
      state.textContent = `last played ${ago(d)} (${at})`;
    }
    title.textContent = track.name;
    artist.textContent = track.artist['#text'] || track.artist.name || '';
    if (/^https:\/\/www\.last\.fm\//.test(track.url)) el.href = track.url;
    const src = track.image?.at(-1)?.['#text'] || '';
    if (src.startsWith('https://') && !src.includes(NO_ART)) { if (img.src !== src) { img.src = src; img.hidden = false; } } else img.hidden = true;
    el.hidden = false;
    dispatchEvent(new CustomEvent('nowplaying', { detail: live }));
  };
  img.addEventListener('error', () => { img.hidden = true; });

  const poll = async () => {
    clearTimeout(timer);
    if (document.hidden) return;
    try {
      const r = await fetch(url), t = r.ok && (await r.json()).recenttracks?.track, next = Array.isArray(t) ? t[0] : t;
      if (next) track = next;
    } catch {}
    if (track) render(); // on a failed poll this just refreshes "x minutes ago"
    clearTimeout(timer);
    timer = setTimeout(poll, 15000);
  };
  document.addEventListener('visibilitychange', poll);
  poll();
})();
