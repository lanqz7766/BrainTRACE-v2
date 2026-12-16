// Point-cloud scene of one complete reading. Points are sampled from the six real visits of a public
// MU-Glioma-Post patient (brain surface and internal edges of post-contrast T1, and the dataset's own tumour masks).
// The volumes under each visit are the enhancing volumes the agent measured with segment() in a real BrainReader run.
// The hero uses the same renderer on the last visit only, with the scan ring and the tumour shown.
(function () {
  var COL = {};
  function readCol() {
    var cs = getComputedStyle(document.documentElement);
    ['point', 'scan', 'label', 'sub', 'ring', 'ringtext'].forEach(function (k) { COL[k] = cs.getPropertyValue('--pc-' + k).trim(); });
  }
  readCol();
  document.addEventListener('themechange', readCol);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function dec(s, T) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new T(a.buffer); }
  var els = [document.getElementById('scene'), document.getElementById('hero-pc')].filter(Boolean);
  if (!els.length) return;
  fetch('static/data/points.json').then(function (r) { return r.json(); }).then(function (D) {
    var V = D.visits.map(function (v) {
      var b = dec(v.b, Int8Array), t = dec(v.t, Int8Array);
      var db = new Float32Array(b.length / 3), dt = new Float32Array(t.length / 3);
      for (var i = 0; i < db.length; i++) db[i] = Math.random() * 0.35;
      for (i = 0; i < dt.length; i++) dt[i] = 0.1 + Math.random() * 0.3;
      return { b: b, bv: dec(v.bv, Uint8Array), t: t, tl: dec(v.tl, Uint8Array), d: [db, dt] };
    });
    els.forEach(function (el) { make(el, V, el.id === 'hero-pc'); });
  });

function make(scene, V, hero) {
  var cv = scene.querySelector('canvas'), cx = cv.getContext('2d');
  var cap = scene.querySelector('.sc-cap span'), num = scene.querySelector('.sc-cap b'), dots = scene.querySelector('.sc-dots');
  var DAY = [0, 101, 192, 281, 376, 467], ML = [27.6, 31.2, 6.6, 25.1, 5.5, 1.8];
  var CAP = ['Browse the volume', 'Segment the tumour', 'Follow six visits', 'Compare the last two', 'Lock the report, then answer'];
  var DUR = [5200, 4200, 5600, 4600, 6400];
  var RINGS = ['A  First reading', 'B  General questions', 'C  Disease-specific'];
  var TCOL = { 1: [168, 56, 16], 2: [212, 113, 48], 3: [255, 128, 52] };
  var W = 0, H = 0, dpr = 1;
  var phase = 0, prev = 0, u = 1, t0 = 0, tPhase = 0, playing = false, raf = 0, timer = 0, visible = false;

  function layout(p, v) { // v: 0..5 -> [x, y, scale, alpha, tumour]
    var row = (v - 2.5) * 0.158;
    if (p === 0) return v === 5 ? [0, 0, 1.15, 1, 0] : [0, 0, 1.15, 0, 0];
    if (p === 1) return v === 5 ? [0, 0, 1.15, 1, 1] : [0, 0, 1.15, 0, 1];
    if (p === 2) return W < 640 ? [((v % 3) - 1) * 0.31, v < 3 ? -0.2 : 0.18, 0.5, 1, 1] : [row, 0.02, 0.34, 1, 1];
    if (p === 3) return v === 4 ? [W < 640 ? -0.24 : -0.2, 0, W < 640 ? 0.55 : 0.62, 1, 1] : v === 5 ? [W < 640 ? 0.24 : 0.2, 0, W < 640 ? 0.55 : 0.62, 1, 1] : [row * 1.3, 0.02, 0.3, 0, 1];
    return v === 5 ? [0, 0.02, 0.8, 1, 1] : [0, 0.02, 0.8, 0, 1];
  }
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  function size() {
    var r = scene.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
  }

  var buckets = []; for (var i = 0; i < 8; i++) buckets.push([]);
  function draw(now) {
    var t = (now - t0) / 1000;
    u = hero ? 1 : Math.min(1, (now - tPhase) / 1500);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    var K = hero ? Math.min(H, W) * 0.43 : Math.min(H * 0.4, W * 0.42), CX = hero ? W * 0.56 : W / 2, CY = hero ? H * 0.44 : H * 0.5;
    var yaw = reduce ? 0.6 : t * 0.22 + 0.6, pitch = -0.34;
    var cy_ = Math.cos(yaw), sy_ = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), f = 3.2;
    var scanH = Math.sin(t * 0.95) * 0.82;
    var pScan = hero ? 1 : phase === 0 ? Math.min(1, u * 2) : (prev === 0 ? 1 - Math.min(1, u * 2) : 0);
    for (var b = 0; b < 8; b++) buckets[b].length = 0;
    var tum = [], scanPts = [], labels = [];

    for (var v = 0; v < V.length; v++) {
      var A = layout(prev, v), Bl = layout(phase, v), vis = V[v];
      var dA = A[3] + Bl[3]; if (dA === 0) continue;
      var lp = [0, 0, 0, 0, 0], q = ease(u);
      for (var k = 0; k < 5; k++) lp[k] = A[k] + (Bl[k] - A[k]) * q;
      if (lp[3] > 0.6 && (phase === 2 || phase === 3) && u > 0.7) labels.push([CX + lp[0] * W, CY + lp[1] * H + lp[2] * K * 1.05, v, (u - 0.7) / 0.3 * lp[3]]);
      var dim = hero ? 1 : 1 - 0.3 * lp[4] * (phase >= 1 ? 1 : 0);
      for (var pass = 0; pass < 2; pass++) {
        var P = pass ? vis.t : vis.b, n = P.length / 3;
        for (var j = 0; j < n; j++) {
          var d = vis.d[pass][j], qq = ease((u - d) / 0.65);
          var ox = A[0] + (Bl[0] - A[0]) * qq, oy = A[1] + (Bl[1] - A[1]) * qq, s = A[2] + (Bl[2] - A[2]) * qq, al = A[3] + (Bl[3] - A[3]) * qq;
          if (al < 0.02) continue;
          var x = P[3 * j] / 120 * s, y = P[3 * j + 1] / 120 * s, z = P[3 * j + 2] / 120 * s;
          var X = x * cy_ - y * sy_, Y = x * sy_ + y * cy_;
          var Y2 = Y * cp - z * sp, Z2 = Y * sp + z * cp;
          var pr = f / (f + Y2 + 1.2);
          var sx = CX + ox * W + X * pr * K, sy = CY + oy * H - Z2 * pr * K;
          var depth = 0.55 + 0.45 * (1 - (Y2 + 1) / 2);
          if (pass === 0) {
            var bright = vis.bv[j] / 255;
            if (pScan > 0 && v === 5 && Math.abs(P[3 * j + 2] / 120 - scanH) < 0.045) { scanPts.push(sx, sy); continue; }
            var a = al * dim * depth * (0.35 + 0.65 * bright);
            var bi = Math.min(7, Math.floor(a * 8)); buckets[bi].push(sx, sy);
          } else {
            var ta = al * (A[4] + (Bl[4] - A[4]) * qq);
            if (ta < 0.02) continue;
            var lb = vis.tl[j];
            tum.push(sx, sy, lb, ta * depth * (lb === 2 ? 0.28 : lb === 3 ? 0.85 : 0.8));
          }
        }
      }
    }
    var ps = 1.4;
    for (b = 0; b < 8; b++) {
      var arr = buckets[b]; if (!arr.length) continue;
      cx.fillStyle = 'rgba(' + COL.point + ',' + ((b + 0.5) / 8).toFixed(3) + ')';
      for (j = 0; j < arr.length; j += 2) cx.fillRect(arr[j], arr[j + 1], ps, ps);
    }
    if (scanPts.length) {
      cx.fillStyle = 'rgba(' + COL.scan + ',' + (0.95 * pScan).toFixed(3) + ')';
      for (j = 0; j < scanPts.length; j += 2) cx.fillRect(scanPts[j] - .4, scanPts[j + 1] - .4, 2, 2);
    }
    for (j = 0; j < tum.length; j += 4) {
      var c = TCOL[tum[j + 2]];
      cx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + tum[j + 3].toFixed(3) + ')';
      cx.fillRect(tum[j] - .5, tum[j + 1] - .5, 1.7, 1.7);
    }
    cx.globalCompositeOperation = 'source-over';

    if (pScan > 0) ring(CX, CY, K, 1.08, scanH, yaw, cp, sp, f, 'rgba(' + COL.ring + ',' + (0.7 * pScan).toFixed(3) + ')', 1, 1, null);
    if (phase === 4) {
      for (var r = 0; r < 3; r++) {
        var pr2 = Math.max(0, Math.min(1, (now - tPhase - 900 - r * 900) / 900));
        if (pr2 > 0) ring(CX, CY + 0.02 * H, K, 1.02 - r * 0.06, -0.62 + r * 0.42, yaw, cp, sp, f, 'rgba(' + COL.ring + ',0.85)', 1.2, ease(pr2), RINGS[r]);
      }
    }
    labels.forEach(function (L) {
      cx.globalAlpha = Math.max(0, Math.min(1, L[3]));
      cx.textAlign = 'center';
      cx.font = '600 13px Inter, system-ui, sans-serif'; cx.fillStyle = COL.label;
      cx.fillText(ML[L[2]].toFixed(1) + ' mL', L[0], L[1] + 4);
      cx.font = '500 11px Inter, system-ui, sans-serif'; cx.fillStyle = COL.sub;
      cx.fillText('Day ' + DAY[L[2]], L[0], L[1] + 20);
      cx.globalAlpha = 1;
    });
    if (visible || u < 1) raf = requestAnimationFrame(draw); else raf = 0;
  }

  function ring(CX, CY, K, rad, h, yaw, cp, sp, f, col, lw, frac, label) {
    cx.beginPath();
    var steps = 90, last = null, end = Math.round(steps * frac);
    for (var i = 0; i <= end; i++) {
      var a = i / steps * Math.PI * 2 + yaw * 0.4;
      var X = Math.cos(a) * rad, Y = Math.sin(a) * rad, z = h;
      var Y2 = Y * cp - z * sp, Z2 = Y * sp + z * cp, pr = f / (f + Y2 + 1.2);
      var sx = CX + X * pr * K, sy = CY - Z2 * pr * K;
      if (i === 0) cx.moveTo(sx, sy); else cx.lineTo(sx, sy);
      last = [sx, sy];
    }
    cx.strokeStyle = col; cx.lineWidth = lw; cx.stroke();
    if (label && frac >= 1) {
      var xr = CX + rad * K * 1.02 + 16, yr = CY - (h * cp) * K * (f / (f + 1.2));
      cx.font = '500 12px Inter, system-ui, sans-serif'; cx.fillStyle = COL.ringtext; cx.textAlign = 'left';
      cx.fillText(label, Math.min(xr, W - 150), yr + 4);
    }
  }

  function show(p) {
    prev = phase; phase = p; tPhase = performance.now(); u = 0;
    num.textContent = '0' + (p + 1); cap.textContent = CAP[p];
    [].forEach.call(dots.children, function (b, k) { b.classList.toggle('on', k === p); });
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function tick() { show((phase + 1) % 5); timer = setTimeout(tick, DUR[phase]); }
  function play() { if (playing) return; playing = true; clearTimeout(timer); timer = setTimeout(tick, DUR[phase]); if (!raf) raf = requestAnimationFrame(draw); }
  function stop() { playing = false; clearTimeout(timer); }

  size(); t0 = performance.now(); tPhase = t0 - 2000;
  window.addEventListener('resize', function () { size(); if (!raf) raf = requestAnimationFrame(draw); });
  document.addEventListener('themechange', function () { if (!raf) raf = requestAnimationFrame(draw); });
  if (hero) {
    phase = prev = 1;
    if (reduce) { draw(performance.now()); return; }
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); }, { threshold: 0.05 }).observe(scene);
    return;
  }
  CAP.forEach(function (c, k) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', c);
    b.addEventListener('click', function () { stop(); scene.dataset.hold = '1'; show(k); });
    dots.appendChild(b);
  });
  if (reduce) { phase = prev = 2; u = 1; draw(performance.now()); cap.textContent = CAP[2]; num.textContent = '03'; return; }
  show(0);
  new IntersectionObserver(function (e) {
    visible = e[0].isIntersecting;
    if (visible && !scene.dataset.hold) play(); else if (!visible) { stop(); }
    if (visible && !raf) raf = requestAnimationFrame(draw);
  }, { threshold: 0.25 }).observe(scene);
}
})();
