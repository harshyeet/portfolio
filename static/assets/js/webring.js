// The footer already has a built-in copy of the ring. When the webring's own site answers,
// use its member list and its prev/next links, so new members show up without an edit here.
(() => {
  const hub = 'https://webring.h3ap0verflow.xyz/';
  const ring = document.querySelector('.ring');
  if (!ring) return;
  const me = ring.dataset.me, badges = ring.querySelector('.ring-badges');

  const s = document.createElement('script');
  s.src = hub + 'members.js';
  s.onload = () => {
    if (typeof MEMBERS === 'undefined' || !MEMBERS.length) return;
    for (const a of ring.querySelectorAll('[data-ring]')) a.href = `${hub}go.html?from=${me}&to=${a.dataset.ring}`;

    const links = MEMBERS.filter(m => m.domain !== me).map(m => {
      const a = document.createElement('a'), img = new Image(88, 31);
      a.href = `https://${m.domain}/`;
      a.title = img.alt = m.name;
      a.target = '_blank'; a.rel = 'noopener';
      img.src = `${hub}badges/${m.badge}`;
      a.append(img);
      return a;
    });
    const list = as => [...as].map(a => a.href).join();
    if (list(links) !== list(badges.children)) badges.replaceChildren(...links);
  };
  document.head.append(s);
})();
