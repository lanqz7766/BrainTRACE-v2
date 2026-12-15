// Concept scene of one complete reading. The volumes are the six real visits of a public MU-Glioma-Post patient
// (post-contrast T1, 22 axial levels each) with the dataset's own tumour masks. The volumes in the labels are the
// enhancing volumes the agent measured with segment() in a real BrainReader run on this patient.
(function () {
  var scene = document.getElementById('scene');
  if (!scene) return;
  var world = scene.querySelector('.sc-world');
  var N = 22, DAY = [0, 101, 192, 281, 376, 467], ML = [27.6, 31.2, 6.6, 25.1, 5.5, 1.8];
  var CAP = ['Browse the volume', 'Segment every visit', 'Compare the last two visits', 'One report across six visits'];
  var vols = [];

  for (var v = 1; v <= 6; v++) {
    var vol = document.createElement('div');
    vol.className = 'vol'; vol.style.setProperty('--v', v);
    var spin = document.createElement('div'); spin.className = 'spin';
    for (var i = 0; i < N; i++) {
      var sl = document.createElement('div');
      sl.className = i === 8 ? 'sl key' : 'sl'; sl.style.setProperty('--i', i);
      sl.innerHTML = '<i class="b" style="background-image:url(static/img/vol/brain' + v + '.webp)"></i>' +
                     '<i class="t" style="background-image:url(static/img/vol/tumor' + v + '.webp)"></i>';
      spin.appendChild(sl);
    }
    var cut = document.createElement('div'); cut.className = 'cut'; spin.appendChild(cut);
    vol.appendChild(spin);
    var lab = document.createElement('div'); lab.className = 'lab';
    lab.innerHTML = '<b>' + ML[v - 1].toFixed(1) + ' mL</b><span>Day ' + DAY[v - 1] + '</span>';
    vol.appendChild(lab);
    world.appendChild(vol);
    vols.push(vol);
  }

  // position of each visit in each phase: [x, y, z, scale, opacity]
  function place(phase, v) {
    var x = (v - 3.5) * 150;
    if (phase === 0) return v === 6 ? [0, 0, 0, 1.75, 1] : [x * 1.4, 0, -60, 0.5, 0];
    if (phase === 1) return [x, 0, 0, 0.8, 1];
    if (phase === 2) {
      if (v === 5) return [-150, 30, 10, 1.4, 1];
      if (v === 6) return [150, -30, 10, 1.4, 1];
      return [x * 1.25, 0, -80, 0.7, 0];
    }
    return [(v - 3.5) * 150, 0, 0, 0.8, 1];
  }

  var phase = -1, timer = null, scan = null, playing = false;
  var cap = scene.querySelector('.sc-cap span'), num = scene.querySelector('.sc-cap b');
  var dots = scene.querySelector('.sc-dots');
  CAP.forEach(function (c, k) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', c);
    b.addEventListener('click', function () { stop(); scene.dataset.hold = '1'; show(k); });
    dots.appendChild(b);
  });

  function show(p) {
    phase = p;
    scene.dataset.phase = p;
    num.textContent = '0' + (p + 1); cap.textContent = CAP[p];
    [].forEach.call(dots.children, function (b, k) { b.classList.toggle('on', k === p); });
    vols.forEach(function (vol, k) {
      var q = place(p, k + 1);
      vol.style.transform = 'translate3d(' + q[0] + 'px,' + q[1] + 'px,' + q[2] + 'px) scale(' + q[3] + ')';
      vol.style.opacity = q[4];
    });
    clearInterval(scan); scan = null;
    var sls = vols[5].querySelectorAll('.sl');
    [].forEach.call(sls, function (s) { s.classList.remove('on'); });
    if (p === 0 && !scene.classList.contains('still')) {
      var k = 0, dir = 1;
      scan = setInterval(function () {
        [].forEach.call(sls, function (s) { s.classList.remove('on'); });
        sls[k].classList.add('on');
        vols[5].style.setProperty('--k', k);
        k += dir; if (k >= N - 1 || k <= 0) dir = -dir;
      }, 110);
    }
  }

  var DUR = [5200, 5200, 4600, 6200];
  function tick() { show((phase + 1) % 4); timer = setTimeout(tick, DUR[phase]); }
  function play() { if (playing) return; playing = true; clearTimeout(timer); timer = setTimeout(tick, phase < 0 ? 0 : DUR[phase]); }
  function stop() { playing = false; clearTimeout(timer); }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    scene.classList.add('still'); show(1); return;
  }
  show(0);
  new IntersectionObserver(function (e) {
    if (e[0].isIntersecting && !scene.dataset.hold) play(); else stop();
  }, { threshold: 0.3 }).observe(scene);
})();
