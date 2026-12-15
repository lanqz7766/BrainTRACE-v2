// Replay of one real BrainReader run (Qwen3.5-397B, public MU-Glioma-Post patient, run 1 of 3).
// Tool calls, times, images, answers and scores are copied from the run's trajectory and verifier output.
(function () {
  var root = document.getElementById('replay');
  if (!root) return;
  var IMG = 'static/img/demo/';

  var STEPS = [
    { t: 19, stage: 'A', visit: 6, dur: 3400,
      calls: [['view', 'study-6/t1c, axial 52', '155 slices'], ['view', 'study-6/flair, axial 52'], ['view', 'study-6/t2w, axial 52']],
      show: { img: 'v92', cap: 'Study 6 · T1c · axial 52' } },
    { t: 42, stage: 'A', visit: 6, dur: 3000,
      calls: [['view', 'study-6/t1c, axial 48'], ['view', 'study-6/t1c, axial 57'], ['view', 'study-6/t1c, axial 43']],
      show: { img: 'v95', cap: 'Study 6 · T1c · axial 48' } },
    { t: 61, stage: 'A', visit: 0, dur: 5200,
      calls: [['segment', 'diagnosis = glioma', '6 studies measured']],
      show: { seg: true } },
    { t: 76, stage: 'A', visit: 6, dur: 3000,
      calls: [['view_image', 'segmentation, all studies'], ['view', 'study-6/flair, axial 61'], ['view', 'study-6/flair, axial 70']],
      show: { img: 'v99', cap: 'Study 6 · FLAIR · axial 61' } },
    { t: 100, stage: 'A', visit: 6, dur: 3400,
      calls: [['find_lesions', 'study-6/flair', 'largest candidate on the right'], ['find_lesions', 'study-6/t1c, enhancing', 'largest candidate on the right']],
      show: { wide: 'cand', cap: 'Study 6 · FLAIR · lesion candidates' } },
    { t: 120, stage: 'A', visit: 6, dur: 3000,
      calls: [['view', 'study-6/t1c, axial 39'], ['view', 'study-6/flair, axial 39']],
      show: { img: 'v103', cap: 'Study 6 · T1c · axial 39' } },
    { t: 131, stage: 'A', visit: 5, dur: 3800,
      calls: [['view', 'study-5/t1c, axial 39'], ['view', 'study-5/flair, axial 39'], ['view', 'study-6/t1w, axial 39']],
      show: { pair: ['v105', 'v103'], cap: ['Study 5 · T1c', 'Study 6 · T1c'] } },
    { t: 147, stage: 'A', visit: 6, dur: 3000,
      calls: [['view', 'study-6/flair, axial 88'], ['view', 'study-6/t1c, axial 88']],
      show: { img: 'v108', cap: 'Study 6 · FLAIR · axial 88' } },
    { t: 166, stage: 'A', lock: 'A', visit: 0, dur: 6500,
      calls: [['submit_stage', 'A: structured findings and report', 'locked']],
      show: { report: true } },
    { t: 253, stage: 'B', lock: 'B', visit: 0, dur: 6000,
      calls: [['submit_stage', 'B: 10 general questions', 'locked']],
      show: { answers: 'B' } },
    { t: 281, stage: 'C', lock: 'C', visit: 0, dur: 9000,
      calls: [['submit_stage', 'C: 2 disease-specific questions', 'exam finished']],
      show: { answers: 'C' } }
  ];

  // segment() output of the run: enhancing and FLAIR volume per study (mL)
  var VOL = [[27.62, 62.01], [31.23, 92.29], [6.56, 102.51], [25.05, 90.56], [5.47, 43.85], [1.84, 57.84]];

  // stage B and C answers with the benchmark references (verifier output of the run)
  var ANS = {
    B: [
      ['Any intracranial finding', 'yes', 'yes'],
      ['Main finding', 'mass or tumour', 'mass or tumour'],
      ['Side of largest finding', 'right', 'right'],
      ['Most likely diagnosis', 'glioma', 'glioma'],
      ['Enhancing volume', '1.84 mL', '1.82 mL'],
      ['FLAIR abnormality volume', '57.84 mL', '58.88 mL'],
      ['Enhancing change, study 5 to 6', 'decreased', 'decreased'],
      ['Study with largest tumour', 'Study 2', 'Study 2'],
      ['Study with smallest tumour', 'Study 6', 'Study 6'],
      ['Course of the main lesion', 'other pattern', 'other pattern']
    ],
    C: [
      ['Surgical cavity, study 5 to 6', 'cannot determine', 'unchanged', false],
      ['Necrotic component', 'absent', 'absent']
    ]
  };

  var REPORT = 'There is a large infiltrating mass in the right temporal lobe. On the current examination (Study 6), the lesion demonstrates ring enhancement on post-contrast T1-weighted imaging. The enhancing component measures approximately 1.84 mL. There is extensive surrounding FLAIR hyperintensity (57.84 mL) involving the right temporal lobe and extending into the insula and adjacent white matter.';

  var view = root.querySelector('.rp-view');
  var log = root.querySelector('.rp-log');
  var clock = root.querySelector('.rp-clock');
  var ticks = root.querySelector('.rp-ticks');
  var playBtn = root.querySelector('.rp-play');
  var stages = root.querySelectorAll('.rp-stage');
  var visits = root.querySelectorAll('.rp-visit');

  var cur = -1, timer = null, playing = false, typing = null;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  STEPS.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to step ' + (i + 1) + ' at ' + s.t + ' s');
    b.addEventListener('click', function () { pause(); root.dataset.auto = 'off'; go(i); });
    ticks.appendChild(b);
  });

  function fmt(t) { return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function img(name, cap) {
    var f = el('figure', 'rp-frame');
    var i = el('img'); i.src = IMG + name + '.webp'; i.alt = cap || ''; f.appendChild(i);
    if (cap) f.appendChild(el('figcaption', null, cap));
    return f;
  }

  function renderView(s) {
    if (typing) { clearInterval(typing); typing = null; }
    var w = el('div', 'rp-pane');
    var sh = s.show;
    if (sh.img) w.appendChild(img(sh.img, sh.cap));
    else if (sh.pair) {
      var p = el('div', 'rp-pair');
      p.appendChild(img(sh.pair[0], sh.cap[0])); p.appendChild(img(sh.pair[1], sh.cap[1]));
      w.appendChild(p);
    } else if (sh.wide) {
      var f = img(sh.wide, sh.cap); f.classList.add('rp-wide'); w.appendChild(f);
    } else if (sh.seg) {
      var g = el('div', 'rp-seg');
      for (var k = 1; k <= 6; k++) {
        var c = el('div', 'rp-segcell');
        var im = el('img'); im.src = IMG + 'seg' + k + '.webp'; im.alt = 'Study ' + k + ' with tumour outlines';
        c.appendChild(im); c.appendChild(el('span', null, 'Study ' + k));
        c.style.animationDelay = (k * 90) + 'ms';
        g.appendChild(c);
      }
      w.appendChild(g);
      var ch = el('div', 'rp-chart');
      VOL.forEach(function (v, k) {
        var col = el('div', 'rp-col');
        col.appendChild(el('b', null, v[0].toFixed(1)));
        var bar = el('i'); bar.style.setProperty('--h', (v[0] / 32 * 100).toFixed(1) + '%');
        bar.style.transitionDelay = (300 + k * 120) + 'ms';
        col.appendChild(bar);
        ch.appendChild(col);
      });
      w.appendChild(ch);
      w.appendChild(el('p', 'rp-chartcap', 'Enhancing tumour volume (mL) per study, from segment()'));
      requestAnimationFrame(function () { requestAnimationFrame(function () { ch.classList.add('on'); }); });
    } else if (sh.report) {
      var r = el('div', 'rp-doc');
      r.appendChild(el('h4', null, 'Stage A · Report <span>excerpt</span>'));
      var tx = el('p'); r.appendChild(tx);
      w.appendChild(r);
      if (reduce) tx.textContent = REPORT;
      else {
        var n = 0;
        typing = setInterval(function () {
          n += 4; tx.textContent = REPORT.slice(0, n);
          if (n >= REPORT.length) { clearInterval(typing); typing = null; }
        }, 28);
      }
    } else if (sh.answers) {
      var d = el('div', 'rp-doc');
      d.appendChild(el('h4', null, sh.answers === 'B' ? 'Stage B · General questions' : 'Stage C · Disease-specific questions'));
      var tb = el('table', 'rp-ans');
      tb.appendChild(el('thead', null, '<tr><th>Question</th><th>Answer</th><th>Reference</th><th></th></tr>'));
      var body = el('tbody');
      ANS[sh.answers].forEach(function (a, k) {
        var ok = a[3] !== false;
        var tr = el('tr', ok ? 'ok' : 'no', '<td>' + a[0] + '</td><td>' + a[1] + '</td><td>' + a[2] + '</td><td>' + (ok ? '✓' : '✗') + '</td>');
        tr.style.animationDelay = (k * 120) + 'ms';
        body.appendChild(tr);
      });
      tb.appendChild(body); d.appendChild(tb);
      if (sh.answers === 'C') {
        d.appendChild(el('p', 'rp-score', 'Structured answers <b>11 of 12</b> correct · report facts <b>30 of 32</b> · critical facts <b>5 of 5</b>'));
      }
      w.appendChild(d);
    }
    var old = view.querySelector('.rp-pane');
    view.appendChild(w);
    requestAnimationFrame(function () { requestAnimationFrame(function () { w.classList.add('in'); }); });
    if (old) { old.classList.remove('in'); setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 450); }
  }

  function renderLog(i) {
    log.innerHTML = '';
    for (var k = 0; k <= i; k++) {
      var s = STEPS[k];
      var grp = el('div', 'rp-turn' + (k === i ? ' now' : ''));
      grp.appendChild(el('div', 'rp-t', fmt(s.t)));
      var lines = el('div', 'rp-lines');
      s.calls.forEach(function (c, j) {
        var ln = el('div', 'rp-call');
        ln.innerHTML = '<span class="fn">' + c[0] + '</span><span class="ar">(' + c[1] + ')</span>' + (c[2] ? '<span class="out">→ ' + c[2] + '</span>' : '');
        if (k === i) ln.style.animationDelay = (j * 260) + 'ms';
        lines.appendChild(ln);
      });
      grp.appendChild(lines);
      log.appendChild(grp);
    }
    log.scrollTop = log.scrollHeight;
  }

  function go(i) {
    cur = i;
    var s = STEPS[i];
    renderView(s);
    renderLog(i);
    clock.textContent = fmt(s.t);
    [].forEach.call(ticks.children, function (b, k) { b.classList.toggle('done', k < i); b.classList.toggle('now', k === i); });
    var locked = { A: i >= 8, B: i >= 9, C: i >= 10 };
    [].forEach.call(stages, function (st) {
      var id = st.dataset.stage;
      st.classList.toggle('locked', locked[id]);
      st.classList.toggle('active', s.stage === id && !locked[id]);
    });
    [].forEach.call(visits, function (v) {
      var n = +v.dataset.visit;
      v.classList.toggle('on', s.visit === 0 ? (s.show.seg === true) : n === s.visit);
    });
  }

  function next() {
    var i = cur + 1;
    if (i >= STEPS.length) i = 0;
    go(i);
    if (playing) timer = setTimeout(next, STEPS[i].dur);
  }
  function play() {
    playing = true; root.classList.add('playing'); playBtn.setAttribute('aria-label', 'Pause');
    clearTimeout(timer); timer = setTimeout(next, cur < 0 ? 0 : STEPS[cur].dur);
  }
  function pause() {
    playing = false; root.classList.remove('playing'); playBtn.setAttribute('aria-label', 'Play');
    clearTimeout(timer);
  }

  playBtn.addEventListener('click', function () { playing ? pause() : play(); });
  root.querySelector('.rp-prev').addEventListener('click', function () { pause(); go(Math.max(0, cur - 1)); });
  root.querySelector('.rp-next').addEventListener('click', function () { pause(); go(Math.min(STEPS.length - 1, cur + 1)); });

  go(0);
  if (reduce || !('IntersectionObserver' in window)) return;
  var started = false;
  new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { if (!started) { started = true; play(); } else if (root.dataset.auto !== 'off') play(); }
    else if (playing) { pause(); root.dataset.auto = 'on'; }
  }, { threshold: 0.35 }).observe(root);
  [playBtn, root.querySelector('.rp-prev'), root.querySelector('.rp-next')].forEach(function (b) {
    b.addEventListener('click', function () { root.dataset.auto = playing ? 'on' : 'off'; });
  });
})();
