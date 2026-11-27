// ---------- shared nav ----------
(function () {
  const pages = [
    ["index.html", "Home"],
    ["letter.html", "My Letter"],
    ["gallery.html", "Her Beauty"],
    ["us.html", "Us"],
    ["forever.html", "Forever"],
  ];
  const here = location.pathname.split("/").pop() || "index.html";
  const nav = document.createElement("nav");
  nav.innerHTML = pages
    .map(([href, label]) => `<a href="${href}" class="${href === here ? "active" : ""}">${label}</a>`)
    .join("");
  document.body.prepend(nav);
})();

// ---------- floating hearts & petals ----------
(function () {
  const c = document.createElement("canvas");
  c.id = "hearts";
  document.body.prepend(c);
  const ctx = c.getContext("2d");
  let W, H;
  const resize = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  resize(); addEventListener("resize", resize);
  const glyphs = ["❤", "♥", "❀", "✿", "♡"];
  const colors = ["#ff9fb6", "#ffc2cf", "#e9c27d", "#f06b8d", "#ffd9e2"];
  const make = (y) => ({
    x: Math.random() * W, y: y ?? H + 20 + Math.random() * H,
    s: 10 + Math.random() * 20, v: .3 + Math.random() * .8,
    a: Math.random() * Math.PI * 2, w: .01 + Math.random() * .02,
    g: glyphs[(Math.random() * glyphs.length) | 0], col: colors[(Math.random() * colors.length) | 0],
    o: .25 + Math.random() * .5,
  });
  const n = innerWidth < 700 ? 22 : 40;
  const ps = Array.from({ length: n }, () => make(Math.random() * innerHeight));
  window.__burst = (x, y, count = 30) => {
    for (let i = 0; i < count; i++) {
      const p = make(y); p.x = x; p.burst = { vx: (Math.random() - .5) * 8, vy: -Math.random() * 9 - 2 };
      p.o = 1; p.s = 14 + Math.random() * 22; ps.push(p);
    }
  };
  (function tick() {
    ctx.clearRect(0, 0, W, H);
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      if (p.burst) {
        p.x += p.burst.vx; p.y += p.burst.vy; p.burst.vy += .18; p.o -= .008;
        if (p.o <= 0) { ps.splice(i, 1); continue; }
      } else {
        p.y -= p.v; p.a += p.w; p.x += Math.sin(p.a) * .6;
        if (p.y < -30) Object.assign(p, make());
      }
      ctx.globalAlpha = Math.max(p.o, 0);
      ctx.fillStyle = p.col;
      ctx.font = `${p.s}px serif`;
      ctx.fillText(p.g, p.x, p.y);
    }
    requestAnimationFrame(tick);
  })();
  addEventListener("click", (e) => { if (!e.target.closest("a,button,.polaroid,.reason,.envelope")) window.__burst(e.clientX, e.clientY, 12); });
})();

// ---------- reveal on scroll ----------
(function () {
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();

// ---------- soft music box (generated, no files) ----------
(function () {
  const btn = document.createElement("button");
  btn.className = "music"; btn.title = "Play a little melody"; btn.textContent = "♫";
  document.body.append(btn);
  let ac, timer, step = 0, playing = false;
  // gentle melody in C major
  const mel = [64, 67, 72, 71, 67, 64, 65, 69, 72, 69, 65, 62, 64, 67, 72, 76, 74, 72, 71, 67, 69, 71, 72, 0];
  const bass = [48, 48, 53, 53, 50, 50, 55, 55];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function note(m, t, dur, vol) {
    if (!m) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .05);
  }
  function loop() {
    const t = ac.currentTime + .05;
    note(mel[step % mel.length], t, 1.6, .09);
    note(mel[step % mel.length] + 12, t, .8, .02);
    if (step % 3 === 0) note(bass[(step / 3 | 0) % bass.length], t, 2.4, .06);
    step++;
  }
  btn.onclick = () => {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    playing = !playing; btn.classList.toggle("on", playing);
    if (playing) { ac.resume(); loop(); timer = setInterval(loop, 420); } else clearInterval(timer);
  };
})();

// ---------- typing text ----------
document.querySelectorAll("[data-type]").forEach((el) => {
  const lines = el.dataset.type.split("|");
  let li = 0, ci = 0, del = false;
  (function t() {
    const s = lines[li];
    el.textContent = s.slice(0, ci);
    if (!del && ci < s.length) ci++;
    else if (!del) { del = true; return setTimeout(t, 1800); }
    else if (ci > 0) ci--;
    else { del = false; li = (li + 1) % lines.length; }
    setTimeout(t, del ? 35 : 75);
  })();
});
