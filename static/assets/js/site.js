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

  // 404 cat goes boing
  const cat = document.getElementById('cat');
  let ctx;
  cat?.addEventListener('click', () => {
    try {
      ctx ??= new AudioContext();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime, f = 220 + Math.random() * 300;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 2.2, t + .18);
      o.frequency.exponentialRampToValueAtTime(f * .7, t + .35);
      g.gain.setValueAtTime(.25, t);
      g.gain.exponentialRampToValueAtTime(.01, t + .35);
      o.connect(g).connect(ctx.destination);
      o.start(); o.stop(t + .36);
    } catch {}
  });
})();
