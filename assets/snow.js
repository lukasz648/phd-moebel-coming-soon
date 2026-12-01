// Leichter Schneefall auf <canvas>. Wird bei prefers-reduced-motion nicht gestartet.
(function () {
  var canvas = document.querySelector(".snow");
  if (!canvas || !canvas.getContext) return;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var ctx = canvas.getContext("2d");
  var flakes = [], w = 0, h = 0, dpr = 1, raf = 0, last = 0;

  function resize() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.round(Math.min(160, (w * h) / 9000));
    while (flakes.length < target) flakes.push(make(true));
    flakes.length = target;
  }
  function make(anywhere) {
    var z = Math.random();
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 0.8 + z * 2.4,
      vy: 18 + z * 42,
      vx: -6 + Math.random() * 12,
      a: 0.35 + z * 0.55,
      ph: Math.random() * Math.PI * 2
    };
  }
  function frame(t) {
    var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.ph += dt * 1.2;
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(f.ph) * 10) * dt;
      if (f.y > h + 10) { flakes[i] = make(false); continue; }
      if (f.x > w + 10) f.x = -10; else if (f.x < -10) f.x = w + 10;
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff"; ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, w, h); }
  function sync() { (mq && mq.matches) || document.hidden ? stop() : start(); }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", sync);
  if (mq && mq.addEventListener) mq.addEventListener("change", sync);
  sync();
})();
