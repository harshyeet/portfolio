(() => {
  const root = document.documentElement;
  for (const b of document.querySelectorAll('[data-theme-toggle]')) b.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    dispatchEvent(new Event('themechange'));
  });

  for (const b of document.querySelectorAll('[data-copy],[data-copy-url]')) {
    const label = b.textContent;
    b.addEventListener('click', async () => {
      try {
        let text = b.dataset.copy;
        if (!text) {
          const r = await fetch(b.dataset.copyUrl);
          if (!r.ok) throw new Error(r.status);
          text = await r.text();
        }
        await navigator.clipboard.writeText(text);
        b.textContent = 'copied';
      } catch { b.textContent = "couldn't copy"; }
      setTimeout(() => { b.textContent = label; }, 1600);
    });
  }

  // 404: three taps to hatch nugget
  const egg = document.getElementById('egg');
  if (!egg) return;
  const btn = egg.querySelector('button'), bubble = egg.querySelector('.bubble');
  const lines = ['crk.', 'one more...', 'oh. hi. this is not my hill.', 'the page? i thought YOU had it.', "home's that way. ↖", 'peep.'];
  let taps = 0, hush;
  btn.addEventListener('click', () => {
    const hatched = taps > 2, cls = hatched ? 'hop' : 'knock';
    bubble.textContent = lines[hatched ? 3 + (taps - 3) % 3 : taps];
    taps++;
    egg.dataset.cracks = Math.min(3, taps);
    if (taps === 3) btn.setAttribute('aria-label', 'pet nugget the chick');
    egg.classList.remove(cls); void egg.offsetWidth; egg.classList.add(cls);
    setTimeout(() => egg.classList.remove(cls), 500);
    bubble.classList.add('on');
    clearTimeout(hush); hush = setTimeout(() => bubble.classList.remove('on'), 3000);
  });
})();
