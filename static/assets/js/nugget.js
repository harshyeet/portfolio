// nugget: watches your cursor, eats seeds, naps when ignored, dances to last.fm
(() => {
  const scene = document.getElementById('scene'), el = document.getElementById('nugget');
  if (!scene || !el) return;
  const root = document.documentElement;
  const btn = el.querySelector('button'), bubble = el.querySelector('.bubble'), hill = scene.querySelector('.hill');
  const face = el.querySelector('.face'), glint = el.querySelector('.glint');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // same curve as .hill-front: M0 140 Q720 -40 1440 110 in a 1440x160 box
  const hillY = t => ((1 - t) ** 2 * 140 + 2 * t * (1 - t) * -40 + t * t * 110) / 160;

  let W, hillTop, hillH, pos = innerWidth < 761 ? .5 : .74, seeds = [], eaten = 0;
  let busy = false, raf = 0, last = 0, lineNo = 0, sayT, napT;

  const clampPos = p => { const m = Math.min(.5, 64 / W); return Math.min(1 - m, Math.max(m, p)); };
  const groundAt = p => hillTop + hillY(p) * hillH;
  const place = () => {
    const p = clampPos(pos), x = p * W, half = 112;
    el.style.transform = `translate(${x}px, ${groundAt(p) + 7 - scene.clientHeight}px)`;
    bubble.style.setProperty('--nudge', `${Math.max(0, half - x) - Math.max(0, x + half - W)}px`);
  };
  const measure = () => {
    W = scene.clientWidth; hillH = hill.clientHeight;
    hillTop = hill.getBoundingClientRect().top - scene.getBoundingClientRect().top;
    if (!W) return;
    place();
    for (const s of seeds) { s.el.style.left = s.p * W + 'px'; s.el.style.top = groundAt(s.p) + 'px'; }
  };

  const say = (text, ms = 2600) => {
    bubble.textContent = text; bubble.classList.add('on');
    clearTimeout(sayT); sayT = setTimeout(() => bubble.classList.remove('on'), ms);
  };
  const look = (x, y) => {
    face.style.transform = `translate(${x * 6}px, ${y * 4}px)`;
    glint.style.transform = `translate(${x * 2.5}px, ${y * 2}px)`;
  };
  const nap = () => {
    if (busy || seeds.length || el.classList.contains('dancing')) return wake();
    el.classList.add('asleep'); look(0, 0); say('zzz', 4000);
  };
  const wake = () => {
    el.classList.remove('asleep');
    clearTimeout(napT);
    napT = setTimeout(nap, root.dataset.theme === 'dark' ? 14000 : 30000);
  };
  const once = (cls, ms) => {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  };

  // walk to the nearest seed, eat it, repeat
  const step = now => {
    const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now;
    const s = seeds.reduce((a, b) => Math.abs(a.p - pos) < Math.abs(b.p - pos) ? a : b);
    const d = (s.p - pos) * W, dir = Math.sign(d) || 1, move = 230 * dt;
    if (calm.matches || Math.abs(d) <= move + 1) {
      pos = s.p; place(); raf = 0; el.classList.remove('walking');
      return eat(s, dir);
    }
    pos += dir * move / W; place(); el.classList.add('walking'); look(dir, .3);
    raf = requestAnimationFrame(step);
  };
  const go = () => { if (!raf && !busy && seeds.length) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const eat = (s, dir) => {
    busy = true; el.style.setProperty('--dir', dir); once('peck', 900);
    setTimeout(() => {
      s.el.remove(); seeds = seeds.filter(x => x !== s); busy = false; eaten++;
      el.style.setProperty('--fat', Math.min(1.3, 1 + eaten * .02));
      if (eaten === 10) say('ten seeds. i am spherical now.');
      else if (eaten === 25) say('please. no more. (one more)');
      else if (!seeds.length) say(pick(['crunchy.', 'thank u', 'more?', '10/10 seed', 'nom']), 1500);
      look(0, 0); wake(); go();
    }, calm.matches ? 200 : 850);
  };

  scene.addEventListener('click', e => {
    if (e.target.closest('a, button, h1, p, header') || scene.querySelectorAll('.seed').length > 7) return;
    if (String(getSelection())) return;
    const r = scene.getBoundingClientRect(), p = clampPos((e.clientX - r.left) / W), y = groundAt(p);
    const d = document.createElement('i'); d.className = 'seed';
    d.style.left = p * W + 'px'; d.style.top = y + 'px'; scene.append(d);
    const land = () => { seeds.push({ el: d, p }); wake(); go(); };
    if (calm.matches) return land();
    const from = Math.min(0, e.clientY - r.top - y);
    d.animate([{ transform: `translateY(${from}px) rotate(-200deg)` }, { transform: 'none' }],
      { duration: 180 + Math.sqrt(-from) * 18, easing: 'cubic-bezier(.5,0,.9,.6)' }).finished.then(land, land);
  });

  const lines = ['peep.', 'hey. that tickles.', 'got any seeds?', 'i do security too. i guard this hill.', "i don't know what a heap overflow is either", "don't read the footer.", 'again.'];
  btn.addEventListener('click', () => {
    const slept = el.classList.contains('asleep'); wake(); once('hop', 500);
    say(slept ? "i wasn't asleep." : lines[lineNo++ % lines.length]);
  });

  let queued = false;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .4), len = Math.hypot(dx, dy) || 1;
      if (el.classList.contains('asleep') && len > 160) return; // let sleeping chicks lie
      wake();
      if (!raf && !busy) { const k = Math.min(1, len / 160); look(dx / len * k, dy / len * k); }
    });
  }, { passive: true });

  addEventListener('nowplaying', e => {
    const was = el.classList.contains('dancing');
    el.classList.toggle('dancing', e.detail);
    if (e.detail && !was) wake();
  });
  addEventListener('themechange', () => { wake(); say(root.dataset.theme === 'dark' ? 'bedtime?' : 'morning.', 1600); });
  new ResizeObserver(measure).observe(scene);
  measure(); el.classList.add('ready'); wake();
  setTimeout(() => say("i'm nugget. click the grass to feed me.", 5000), 900);
})();
