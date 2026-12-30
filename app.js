(() => {
  /* ==================== Theme Management ==================== */
  const root = document.documentElement;
  const saved = localStorage.getItem('hepjepa2_v8_theme');
  if (saved) root.setAttribute('data-theme', saved);

  const themeBtn = document.getElementById('theme-btn');
  const metaTheme = document.getElementById('meta-theme-color');
  function syncThemeBtn() {
    const isDark = root.getAttribute('data-theme') === 'dark';
    if (themeBtn) themeBtn.textContent = isDark ? '☀ Light' : '☾ Dark';
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#101217' : '#faf9f6');
  }
  syncThemeBtn();

  function palette() {
    const s = getComputedStyle(root);
    const isDark = root.getAttribute('data-theme') === 'dark';
    return {
      bg: s.getPropertyValue('--bg').trim(),
      bgSubtle: s.getPropertyValue('--bg-subtle').trim(),
      surface: s.getPropertyValue('--surface').trim(),
      ink: s.getPropertyValue('--ink').trim(),
      ink2: s.getPropertyValue('--ink-2').trim(),
      muted: s.getPropertyValue('--ink-muted').trim(),
      rule: s.getPropertyValue('--rule').trim(),
      accent: s.getPropertyValue('--accent').trim(),
      accentSoft: s.getPropertyValue('--accent-soft').trim(),
      blue: s.getPropertyValue('--blue').trim(),
      blueSoft: s.getPropertyValue('--blue-soft').trim(),
      teal: s.getPropertyValue('--teal').trim(),
      purple: s.getPropertyValue('--purple').trim(),
      amber: s.getPropertyValue('--amber').trim(),
      barMuted: s.getPropertyValue('--muted-series').trim(),
      grid: isDark ? 'rgba(240, 238, 232, 0.08)' : 'rgba(22, 21, 19, 0.075)',
      tooltipBg: isDark ? '#1c202c' : '#161513',
      isDark
    };
  }

  /* ==================== Scroll Progress, Collapsible Desktop Header, Nav & Left TOC Scroll-Spy ==================== */
  const rail = document.getElementById('scroll-rail');
  const topbar = document.getElementById('topbar');
  const topbarHoverZone = document.getElementById('topbar-hover-zone');
  const navLinks = [...document.querySelectorAll('nav.nav-links a')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const tocRail = document.getElementById('toc-rail');
  const tocLinks = [...document.querySelectorAll('.toc-list a')];
  const tocItems = [...document.querySelectorAll('.toc-list li')];
  const tocTargets = tocLinks.map((a) => ({ link: a, li: a.closest('li'), el: document.querySelector(a.getAttribute('href')) })).filter((t) => t.el);

  const desktopTocMQ = window.matchMedia('(min-width: 1180px)');
  let lastScrollY = window.scrollY;
  let topbarPinnedByHover = false;

  function setTopbarCollapsed(collapsed) {
    if (!topbar) return;
    const active = collapsed && desktopTocMQ.matches && !topbarPinnedByHover;
    topbar.classList.toggle('topbar-collapsed', active);
    document.body.classList.toggle('topbar-is-collapsed', active);
  }

  function syncTopbarOnScroll() {
    const y = window.scrollY;
    const delta = y - lastScrollY;
    lastScrollY = y;
    if (!desktopTocMQ.matches) {
      setTopbarCollapsed(false);
      return;
    }
    if (y < 80) {
      setTopbarCollapsed(false);
    } else if (delta > 5 && y > 110) {
      setTopbarCollapsed(true);
    } else if (delta < -8) {
      setTopbarCollapsed(false);
    }
  }

  if (topbar) {
    topbar.addEventListener('mouseenter', () => { topbarPinnedByHover = true; setTopbarCollapsed(false); });
    topbar.addEventListener('mouseleave', () => { topbarPinnedByHover = false; });
    topbar.addEventListener('focusin', () => { topbarPinnedByHover = true; setTopbarCollapsed(false); });
    topbar.addEventListener('focusout', (e) => {
      if (!topbar.contains(e.relatedTarget)) topbarPinnedByHover = false;
    });
  }
  if (topbarHoverZone) {
    topbarHoverZone.addEventListener('mouseenter', () => {
      if (desktopTocMQ.matches) setTopbarCollapsed(false);
    });
  }
  if (desktopTocMQ.addEventListener) {
    desktopTocMQ.addEventListener('change', () => {
      if (!desktopTocMQ.matches) setTopbarCollapsed(false);
    });
  }

  function syncScrollSpy() {
    const h = document.documentElement;
    if (rail) rail.style.width = `${Math.min(100, (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100)}%`;
    syncTopbarOnScroll();
    const pos = window.scrollY + 150;
    let activeSec = '';
    sections.forEach((sec) => { if (sec.offsetTop <= pos) activeSec = sec.id; });
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${activeSec}`));

    let activeTarget = tocTargets[0] || null;
    tocTargets.forEach((t) => {
      const top = t.el.getBoundingClientRect().top + window.scrollY;
      if (top <= pos) activeTarget = t;
    });
    const activeToc = activeTarget ? activeTarget.link : null;
    const activeTocSec = activeTarget && activeTarget.li ? activeTarget.li.dataset.sec : '';
    tocLinks.forEach((a) => a.classList.toggle('active', a === activeToc));
    tocItems.forEach((li) => {
      const isAct = activeTarget && li === activeTarget.li;
      const isParent = li.dataset.kind === 'section' && li.dataset.sec === activeTocSec;
      li.classList.toggle('is-active', Boolean(isAct));
      li.classList.toggle('is-parent-active', Boolean(isParent));
    });
    if (tocRail) tocRail.classList.toggle('toc-compact', window.scrollY >= 160);
  }
  window.addEventListener('scroll', syncScrollSpy, { passive: true });
  syncScrollSpy();

  const toast = document.getElementById('toast');
  let tTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(tTimer);
    tTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  document.querySelectorAll('a[data-coming-soon="true"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      showToast(`${a.dataset.label || 'Resource'} will be linked upon public release.`);
    });
  });

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = document.getElementById(btn.dataset.target);
      if (!el) return;
      navigator.clipboard.writeText(el.textContent.trim()).then(() => {
        const old = btn.textContent;
        btn.textContent = 'COPIED';
        showToast('Copied to clipboard');
        setTimeout(() => { btn.textContent = old; }, 1600);
      });
    });
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== Scroll-Driven Equation Walkthrough (Left-to-Right + Popouts + Hover) ==================== */
  const eqScrolly = document.getElementById('eq-scrolly');
  const eqPopout = document.getElementById('eq-popout');
  const eqHint = document.getElementById('eq-hint');
  const eqPieces = [...document.querySelectorAll('.eq-piece')];
  const eqTerms = [...document.querySelectorAll('.eq-term-wrap')];
  const eqDots = [...document.querySelectorAll('[data-eq-dot]')];

  const eqCopy = {
    lat: {
      title: 'Masked Latent Prediction (ℒ<sub>lat</sub>)',
      body: 'Smooth-L1 regression from the 22-block predictor’s p<sub>T</sub>-rank queries to the EMA teacher’s normalised latents on hidden Cambridge/Aachen subtrees at every encoder block.'
    },
    ctx: {
      title: 'Context Self-Distillation (½ ℒ<sub>ctx</sub>)',
      body: 'k<sub>T</sub>-distance-weighted self-distillation on visible context particles; paired with multi-depth supervision, it lets shallow blocks keep particle detail while deep blocks abstract jet topology (+2.4 pts linear).'
    },
    code: {
      title: 'Decaying Kinematic Codebook (λ(s) ℒ<sub>code</sub>)',
      body: 'KL divergence against K = 16,384 frozen kinematic and track-displacement centroids, annealing linearly from λ = 1.0 → 0.1 over steps s/S so particle detail never drifts out of the teacher targets.'
    }
  };

  let eqHoveredTerm = null;
  let eqScrollPhase = 0; // plays once when scrolled into view: 0 -> 1 -> 2 -> 3 -> 4 (never replays on scroll up)
  let eqStarted = false;
  let eqTimers = [];

  function clearEqTimers() {
    eqTimers.forEach((id) => clearTimeout(id));
    eqTimers = [];
  }

  function renderEqPopout(termKey) {
    if (!eqPopout || !eqHint) return;
    if (termKey && eqCopy[termKey]) {
      eqPopout.className = `eq-popout open ${termKey}`;
      eqPopout.innerHTML = `<strong>${eqCopy[termKey].title}</strong>${eqCopy[termKey].body}`;
      eqHint.classList.remove('show');
    } else {
      eqPopout.classList.remove('open');
      eqHint.classList.toggle('show', eqScrollPhase >= 4);
    }
  }

  function applyEqPhase(phase) {
    eqScrollPhase = phase;
    const maxShown = phase === 0 ? 0 : (phase >= 4 ? 3 : phase);
    eqPieces.forEach((el) => {
      const step = Number(el.dataset.eqStep || 0);
      el.classList.toggle('shown', step <= maxShown);
    });

    const activeKey = phase === 1 ? 'lat' : (phase === 2 ? 'ctx' : (phase === 3 ? 'code' : null));
    eqTerms.forEach((el) => {
      const step = Number(el.dataset.eqStep || 0);
      const key = el.dataset.eqTerm;
      el.classList.toggle('boxed', step <= maxShown);
      el.classList.toggle('labeled', phase >= 4 || step === phase);
      el.classList.toggle('active', eqHoveredTerm ? key === eqHoveredTerm : key === activeKey);
    });

    eqDots.forEach((d) => {
      const n = Number(d.dataset.eqDot);
      d.classList.toggle('active', phase === n);
      d.classList.toggle('done', phase > n);
    });

    renderEqPopout(eqHoveredTerm || activeKey);
  }

  function playEqSequenceOnce() {
    if (eqStarted) return;
    eqStarted = true;
    if (reduceMotion) {
      applyEqPhase(4);
      return;
    }
    applyEqPhase(0);
    eqTimers.push(setTimeout(() => applyEqPhase(1), 350));
    eqTimers.push(setTimeout(() => applyEqPhase(2), 2150));
    eqTimers.push(setTimeout(() => applyEqPhase(3), 3950));
    eqTimers.push(setTimeout(() => applyEqPhase(4), 5750));
  }

  applyEqPhase(0);

  if (eqScrolly && 'IntersectionObserver' in window) {
    const eqIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          playEqSequenceOnce();
          eqIO.unobserve(eqScrolly);
        }
      });
    }, { threshold: 0.65, rootMargin: '0px 0px -14% 0px' });
    eqIO.observe(eqScrolly);
  } else {
    applyEqPhase(4);
  }

  eqTerms.forEach((el) => {
    const key = el.dataset.eqTerm;
    const enter = () => {
      if (eqScrollPhase < 4) { clearEqTimers(); eqScrollPhase = 4; }
      eqHoveredTerm = key;
      applyEqPhase(4);
    };
    const leave = () => {
      eqHoveredTerm = null;
      applyEqPhase(eqScrollPhase);
    };
    el.addEventListener('mouseenter', enter);
    el.addEventListener('mouseleave', leave);
    el.addEventListener('focus', enter);
    el.addEventListener('blur', leave);
    el.addEventListener('click', () => {
      if (eqScrollPhase < 4) { clearEqTimers(); eqScrollPhase = 4; }
      eqHoveredTerm = eqHoveredTerm === key ? null : key;
      applyEqPhase(4);
    });
  });

  /* ==================== Figure 1: Interactive Architecture Diagram ==================== */
  const archNotes = {
    mask: '<strong>Cambridge/Aachen Subtree Masking:</strong> Clusters particles by angular distance ΔR and hides disjoint internal subtrees with p<sub>T</sub> caps—cutting whole-prong erasure from 27% to 10%.',
    encoder: '<strong>Student Encoder f<sub>θ</sub>:</strong> Pairwise-biased particle transformer (S: 8×128, W: 8×512, D: 16×256) seeing only visible context particles. Only this encoder is kept after pretraining.',
    teacher: '<strong>EMA Teacher f̄:</strong> Moving average of the encoder (m: 0.9997 → 0.9999) processing the full jet and supplying normalised latent targets from <em>every</em> block.',
    predictor: '<strong>Deep Predictor g<sub>φ</sub> &amp; Rank Queries:</strong> 22 narrow blocks reading every encoder block and indexing hidden targets purely by p<sub>T</sub> rank—preventing local coordinate interpolation.',
    loss: '<strong>Joint Objective:</strong> Multi-depth masked prediction (ℒ<sub>lat</sub>) + k<sub>T</sub>-weighted visible context self-distillation (½ℒ<sub>ctx</sub>) + linearly decaying KL loss against K=16,384 kinematic centroids (λ(s)ℒ<sub>code</sub>).'
  };
  document.querySelectorAll('.arch-node').forEach((node) => {
    node.addEventListener('click', () => {
      const box = document.getElementById('arch-info');
      if (box && archNotes[node.dataset.arch]) box.innerHTML = archNotes[node.dataset.arch];
    });
  });

  /* ==================== Figure 2: Interactive Cambridge/Aachen Subtree Masking Canvas ==================== */
  let caMode = 'ca';
  let caSeed = 42;
  let caJet = null;
  let caAnimFrame = null;
  let caProgress = 1;

  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateJet(seed) {
    const rng = mulberry32(seed);
    const gauss = () => {
      const u = Math.max(1e-6, rng());
      const v = rng();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    // 3 well-separated physical prongs (isotropic in Δη–Δφ inside the R=0.8 jet cone)
    const baseAngle = rng() * Math.PI * 2;
    const prongs = [
      { cx: Math.cos(baseAngle) * 0.38, cy: Math.sin(baseAngle) * 0.38, label: 'Prong 1 (b)', spread: 0.11, n: 15, ptScale: 1.15 },
      { cx: Math.cos(baseAngle + 2.15) * 0.41, cy: Math.sin(baseAngle + 2.15) * 0.41, label: 'Prong 2 (q)', spread: 0.105, n: 14, ptScale: 1.05 },
      { cx: Math.cos(baseAngle + 4.15) * 0.36, cy: Math.sin(baseAngle + 4.15) * 0.36, label: 'Prong 3 (q′)', spread: 0.11, n: 13, ptScale: 0.95 }
    ];
    const pts = [];
    prongs.forEach((pr, pid) => {
      for (let i = 0; i < pr.n; i++) {
        let x = pr.cx + gauss() * pr.spread;
        let y = pr.cy + gauss() * pr.spread;
        const rad = Math.hypot(x, y);
        if (rad > 0.78) { x *= 0.78 / rad; y *= 0.78 / rad; }
        const r = Math.hypot(x - pr.cx, y - pr.cy);
        const pt = pr.ptScale * Math.exp(-r * 3.8) * (0.4 + 0.9 * rng());
        pts.push({ x, y, pt, prong: pid });
      }
    });
    // Soft wide-angle QCD radiation inside the R=0.8 cone
    for (let i = 0; i < 8; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = 0.25 + Math.sqrt(rng()) * 0.52;
      pts.push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, pt: 0.16 + 0.18 * rng(), prong: -1 });
    }

    // Actual Cambridge/Aachen agglomerative angular clustering (merge closest ΔR pairs)
    let nodes = pts.map((p, idx) => ({ id: idx, x: p.x, y: p.y, pt: p.pt, members: [idx], left: null, right: null }));
    const merges = [];
    while (nodes.length > 1) {
      let bestI = 0, bestJ = 1, bestD = Infinity;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (d < bestD) { bestD = d; bestI = i; bestJ = j; }
        }
      }
      const a = nodes[bestI], b = nodes[bestJ];
      const ptSum = a.pt + b.pt;
      const merged = {
        id: nodes.length + merges.length + 100,
        x: (a.x * a.pt + b.x * b.pt) / ptSum,
        y: (a.y * a.pt + b.y * b.pt) / ptSum,
        pt: ptSum,
        members: [...a.members, ...b.members],
        left: a,
        right: b,
        dR: bestD
      };
      merges.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, dR: bestD, members: merged.members });
      nodes.splice(bestJ, 1);
      nodes.splice(bestI, 1);
      nodes.push(merged);
    }

    // Choose 2 disjoint internal C/A subtrees (size 5–9 particles each, never erasing a whole prong)
    const caMasked = new Set();
    const caGroups = [];
    const candidates = [];
    function collect(node) {
      if (!node || !node.left) return;
      if (node.members.length >= 5 && node.members.length <= 9) candidates.push(node);
      collect(node.left);
      collect(node.right);
    }
    collect(nodes[0]);
    candidates.sort((a, b) => b.members.length - a.members.length);
    for (const c of candidates) {
      if (caGroups.length >= 2) break;
      if (c.members.some((m) => caMasked.has(m))) continue;
      // Ensure we leave at least some particles visible in the same prong
      const pid = pts[c.members[0]].prong;
      const sameProngTotal = pts.filter((p) => p.prong === pid).length;
      if (pid >= 0 && c.members.length > sameProngTotal * 0.72) continue;
      c.members.forEach((m) => caMasked.add(m));
      caGroups.push(c);
    }

    // 1D Chain window masking: sort by Δφ (angle) and mask one contiguous window of ~30% particles (erases an entire prong!)
    const sortedIdx = pts.map((_, i) => i).sort((a, b) => (pts[a].x * 0.8 + pts[a].y * 0.6) - (pts[b].x * 0.8 + pts[b].y * 0.6));
    const winLen = Math.round(pts.length * 0.30);
    const startIdx = Math.floor(pts.length * 0.06);
    const chainMasked = new Set(sortedIdx.slice(startIdx, startIdx + winLen));

    return { pts, merges, caMasked, caGroups, chainMasked, chainOrder: sortedIdx };
  }

  function drawCACanvas(progress = 1) {
    const canvas = document.getElementById('canvas-ca');
    if (!canvas) return;
    if (!caJet) caJet = generateJet(caSeed);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = rect.width;
    const H = rect.height;
    const p = palette();

    ctx.clearRect(0, 0, W, H);

    const padL = 52, padR = 22, padT = 32, padB = 42;
    const availW = Math.max(40, W - padL - padR);
    const availH = Math.max(40, H - padT - padB);
    const side = Math.min(availW, availH);
    const ox = padL + (availW - side) / 2;
    const oy = padT + (availH - side) / 2;
    const halfSpan = 0.95; // [-0.95, +0.95] equally on Δη and Δφ -> exact 1:1 square
    const scale = side / (2 * halfSpan);
    const mapX = (eta) => ox + (eta + halfSpan) * scale;
    const mapY = (phi) => oy + (halfSpan - phi) * scale;

    // Subtle square coordinate grid matching Chart.js axes
    const ticks = [-0.8, -0.4, 0, 0.4, 0.8];
    ctx.strokeStyle = p.grid;
    ctx.lineWidth = 1;
    ticks.forEach((v) => {
      const gx = mapX(v);
      ctx.beginPath(); ctx.moveTo(gx, oy); ctx.lineTo(gx, oy + side); ctx.stroke();
      const gy = mapY(v);
      ctx.beginPath(); ctx.moveTo(ox, gy); ctx.lineTo(ox + side, gy); ctx.stroke();
    });

    // Subtle R = 0.8 jet-cone reference circle
    ctx.save();
    ctx.strokeStyle = p.rule;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(mapX(0), mapY(0), 0.8 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Square plot frame (bottom + left axes)
    ctx.strokeStyle = p.rule;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox, oy + side);
    ctx.lineTo(ox + side, oy + side);
    ctx.stroke();

    ctx.fillStyle = p.muted;
    ctx.font = '10.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ticks.forEach((v) => {
      ctx.fillText(v === 0 ? '0.0' : v.toFixed(1), mapX(v), oy + side + 15);
    });
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText('Δη (pseudorapidity offset)', ox + side / 2, oy + side + 34);

    ctx.save();
    ctx.translate(ox - 36, oy + side / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Δφ (azimuth)', 0, 0);
    ctx.restore();

    ctx.font = '10.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ticks.forEach((v) => {
      ctx.fillText(v === 0 ? '0.0' : v.toFixed(1), ox - 7, mapY(v) + 3.5);
    });

    const isCA = caMode === 'ca';
    const maskedSet = isCA ? caJet.caMasked : caJet.chainMasked;

    // Draw subtle angular tree edges (C/A mode) or 1D sweep polyline (Chain mode) left-to-right with progress
    if (isCA) {
      const maxEdges = Math.floor(caJet.merges.length * progress);
      ctx.lineWidth = 1;
      for (let i = 0; i < maxEdges; i++) {
        const m = caJet.merges[i];
        if (m.dR > 0.38) continue;
        const allMasked = m.members.every((id) => maskedSet.has(id));
        ctx.strokeStyle = allMasked
          ? (p.isDark ? 'rgba(236, 120, 72, 0.45)' : 'rgba(200, 83, 36, 0.38)')
          : (p.isDark ? 'rgba(106, 163, 235, 0.22)' : 'rgba(41, 92, 156, 0.18)');
        ctx.beginPath();
        ctx.moveTo(mapX(m.ax), mapY(m.ay));
        ctx.lineTo(mapX(m.bx), mapY(m.by));
        ctx.stroke();
      }
      // Subtle dashed circular hull around each masked subtree (isotropic in Δη–Δφ)
      if (progress > 0.35) {
        const hullAlpha = Math.min(1, (progress - 0.35) / 0.45);
        caJet.caGroups.forEach((g) => {
          let maxR = 0.08;
          g.members.forEach((id) => {
            const pt = caJet.pts[id];
            maxR = Math.max(maxR, Math.hypot(pt.x - g.x, pt.y - g.y));
          });
          const cx = mapX(g.x);
          const cy = mapY(g.y);
          const rr = (maxR + 0.065) * scale;
          ctx.save();
          ctx.globalAlpha = hullAlpha;
          ctx.fillStyle = p.accentSoft;
          ctx.strokeStyle = p.accent;
          ctx.lineWidth = 1.3;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
      }
    } else {
      // Draw 1D chain sweep line and highlight the masked contiguous slice
      const ord = caJet.chainOrder;
      const maxSteps = Math.max(1, Math.floor((ord.length - 1) * progress));
      ctx.lineWidth = 1.1;
      for (let k = 0; k < maxSteps; k++) {
        const a = caJet.pts[ord[k]], b = caJet.pts[ord[k + 1]];
        const inMask = maskedSet.has(ord[k]) && maskedSet.has(ord[k + 1]);
        ctx.strokeStyle = inMask
          ? (p.isDark ? 'rgba(236, 120, 72, 0.55)' : 'rgba(200, 83, 36, 0.45)')
          : (p.isDark ? 'rgba(240, 238, 232, 0.14)' : 'rgba(22, 21, 19, 0.11)');
        ctx.beginPath();
        ctx.moveTo(mapX(a.x), mapY(a.y));
        ctx.lineTo(mapX(b.x), mapY(b.y));
        ctx.stroke();
      }
      // Shaded circular region covering the erased chain slice
      if (progress > 0.3) {
        const maskedPts = [...maskedSet].map((id) => caJet.pts[id]);
        const cx = maskedPts.reduce((s, q) => s + q.x, 0) / maskedPts.length;
        const cy = maskedPts.reduce((s, q) => s + q.y, 0) / maskedPts.length;
        let maxR = 0.12;
        maskedPts.forEach((q) => { maxR = Math.max(maxR, Math.hypot(q.x - cx, q.y - cy)); });
        ctx.save();
        ctx.globalAlpha = Math.min(1, (progress - 0.3) / 0.5);
        ctx.fillStyle = p.accentSoft;
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(mapX(cx), mapY(cy), (maxR + 0.06) * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Draw jet constituent particles (radius ~ sqrt(pT)), revealed smoothly left-to-right by Δη
    caJet.pts.forEach((pt, idx) => {
      const normX = (pt.x + halfSpan) / (2 * halfSpan);
      const localAlpha = Math.max(0, Math.min(1, (progress * 1.25 - normX * 0.7) * 3.2));
      if (localAlpha <= 0) return;
      const px = mapX(pt.x);
      const py = mapY(pt.y);
      const r = 3.1 + Math.sqrt(Math.max(0.05, pt.pt)) * 4.4;
      const isMasked = maskedSet.has(idx);

      ctx.save();
      ctx.globalAlpha = localAlpha;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      if (isMasked) {
        ctx.fillStyle = p.accent;
        ctx.fill();
        ctx.strokeStyle = p.surface;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      } else {
        ctx.fillStyle = p.blue;
        ctx.fill();
      }
      ctx.restore();
    });

    // Clean top legend centred over the square plot
    const compact = W < 420;
    const t1 = 'Visible context';
    const t2 = compact ? (isCA ? 'Masked C/A' : 'Masked 1D') : (isCA ? 'Masked C/A subtrees' : 'Masked 1D chain window');
    ctx.font = compact ? '500 10.5px Inter, sans-serif' : '500 11.2px Inter, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const legY = Math.max(12, oy - 16);
    const w1 = ctx.measureText(t1).width + 14;
    const w2 = ctx.measureText(t2).width + 14;
    const gap = compact ? 16 : 22;
    const startX = Math.max(8, ox + (side - (w1 + gap + w2)) / 2);

    ctx.fillStyle = p.blue;
    ctx.beginPath(); ctx.arc(startX + 4, legY, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.ink2;
    ctx.fillText(t1, startX + 12, legY);

    const leg2X = startX + w1 + gap;
    ctx.fillStyle = p.accent;
    ctx.beginPath(); ctx.arc(leg2X + 4, legY, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.ink2;
    ctx.fillText(t2, leg2X + 12, legY);
  }

  function animateCA(runAnim = true) {
    if (caAnimFrame) cancelAnimationFrame(caAnimFrame);
    if (!runAnim || reduceMotion) {
      caProgress = 1;
      drawCACanvas(1);
      return;
    }
    const start = performance.now();
    const dur = 1350;
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      caProgress = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      drawCACanvas(caProgress);
      if (t < 1) caAnimFrame = requestAnimationFrame(step);
    }
    caAnimFrame = requestAnimationFrame(step);
  }

  document.querySelectorAll('[data-ca]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-ca]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      caMode = b.dataset.ca;
      const cap = document.getElementById('ca-cap');
      if (cap) {
        cap.innerHTML = caMode === 'ca'
          ? '<strong>Cambridge/Aachen subtree masking hides coherent angular branches while preserving sibling prongs.</strong> With p<sub>T</sub> and leading-subjet caps, whole-prong erasure drops from 27% (1D chain windows) to 10%, lifting frozen <em>k</em>NN accuracy by +5.3 points.'
          : '<strong>1D chain windows mask a contiguous sweep of particles, frequently wiping out an entire prong (27% of jets).</strong> Without sibling prong context, hidden-target prediction becomes ill-posed and frozen <em>k</em>NN drops by 5.3 points.';
      }
      animateCA(true);
    });
  });

  const resampleBtn = document.getElementById('ca-resample');
  if (resampleBtn) {
    resampleBtn.addEventListener('click', () => {
      caSeed += 17;
      caJet = generateJet(caSeed);
      animateCA(true);
    });
  }

  window.addEventListener('resize', () => {
    if (mountedStages.has('stage-ca')) drawCACanvas(1);
  });

  /* ==================== Chart.js Progressive Left-to-Right & Staggered Bar Animations ==================== */
  const instances = {};

  const barLabelPlugin = {
    id: 'barValueLabels',
    afterDatasetsDraw(chart) {
      if (chart.config.type !== 'bar') return;
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      const p = palette();
      ctx.save();
      chart.data.datasets.forEach((ds, dsIdx) => {
        const meta = chart.getDatasetMeta(dsIdx);
        if (meta.hidden) return;
        meta.data.forEach((bar, i) => {
          const v = ds.data[i];
          if (v === null || v === undefined) return;
          const fmt = ds.valueFormat || ((x) => String(x));
          const text = fmt(v);
          const isNeg = v < 0;
          const bw = bar.width || 24;
          ctx.fillStyle = ds.labelColor || p.ink2;

          if (bw < 22) {
            // Narrow mobile bars: draw crisp rotated vertical labels so neighbouring numbers never collide
            ctx.save();
            ctx.font = '600 9px "IBM Plex Mono", monospace';
            const yOff = isNeg ? bar.y + 4 : bar.y - 4;
            ctx.translate(bar.x, yOff);
            ctx.rotate(-Math.PI / 2);
            ctx.textAlign = isNeg ? 'right' : 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, 0, 0);
            ctx.restore();
          } else {
            ctx.font = '600 10.5px "IBM Plex Mono", monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = isNeg ? 'top' : 'bottom';
            ctx.fillText(text, bar.x, isNeg ? bar.y + 4 : bar.y - 4);
          }
        });
      });
      ctx.restore();
    }
  };

  // Silky-smooth 60fps Left-to-Right reveal clip plugin for all line charts (zero Frame-0 flash!)
  const lineRevealPlugin = {
    id: 'lineLeftToRightReveal',
    beforeInit(chart) {
      chart.$revealT = (chart.config.type === 'line' && chart.options && chart.options.$leftToRight) ? 0 : 1;
    },
    beforeDatasetsDraw(chart) {
      if (chart.config.type !== 'line') return;
      const t = chart.$revealT === undefined
        ? ((chart.options && chart.options.$leftToRight) ? 0 : 1)
        : chart.$revealT;
      if (t >= 1) return;
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(chartArea.left - 10, chartArea.top - 16, Math.max(0, (chartArea.width + 20) * t), chartArea.height + 32);
      ctx.clip();
      chart.$clipped = true;
    },
    afterDatasetsDraw(chart) {
      if (chart.$clipped) {
        chart.ctx.restore();
        chart.$clipped = false;
      }
    }
  };

  function staggeredBarAnimation(enabled) {
    if (!enabled || reduceMotion) return false;
    return {
      duration: 1150,
      easing: 'easeOutCubic',
      delay(ctx) {
        if (ctx.type !== 'data' || ctx.mode !== 'default') return 0;
        return ctx.dataIndex * 65 + ctx.datasetIndex * 45;
      }
    };
  }

  function driveLeftToRight(chart, durationMs = 1550) {
    let start = null;
    chart.$revealT = 0;
    function frame(now) {
      if (chart._destroyed) return;
      if (start === null) start = now;
      const u = Math.min(1, (now - start) / durationMs);
      // Smooth ease-in-out so the curve glides visibly from left to right
      chart.$revealT = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      chart.draw();
      if (u < 1) {
        chart.$raf = requestAnimationFrame(frame);
      } else {
        chart.$revealT = 1;
        chart.draw();
      }
    }
    chart.$raf = requestAnimationFrame(frame);
  }

  function lineOptions(p, { yTitle = '', yMin, yMax, legend = true, anim = true } = {}) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      $leftToRight: anim && !reduceMotion,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: legend,
          position: 'top',
          labels: { color: p.ink2, boxWidth: 11, padding: 13, font: { family: 'Inter', size: 11.5 } }
        },
        tooltip: {
          backgroundColor: p.tooltipBg,
          titleFont: { family: 'Inter', size: 12, weight: '600' },
          bodyFont: { family: 'IBM Plex Mono', size: 11 },
          padding: 10,
          cornerRadius: 8
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: p.rule },
          ticks: { color: p.ink2, font: { family: 'Inter', size: 11 } }
        },
        y: {
          min: yMin,
          max: yMax,
          grid: { color: p.grid },
          border: { display: false },
          title: { display: !!yTitle, text: yTitle, color: p.muted, font: { family: 'Inter', size: 11.5, weight: '500' } },
          ticks: { color: p.muted, font: { family: 'IBM Plex Mono', size: 10.5 } }
        }
      }
    };
  }

  function barOptions(p, { yTitle = '', yMin, yMax, legend = false, anim = true } = {}) {
    const narrow = window.innerWidth < 560;
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: staggeredBarAnimation(anim),
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: legend,
          position: 'top',
          labels: { color: p.ink2, boxWidth: narrow ? 9 : 11, padding: narrow ? 8 : 13, font: { family: 'Inter', size: narrow ? 10 : 11.5 } }
        },
        tooltip: {
          backgroundColor: p.tooltipBg,
          titleFont: { family: 'Inter', size: 12, weight: '600' },
          bodyFont: { family: 'IBM Plex Mono', size: 11 },
          padding: 10,
          cornerRadius: 8
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: p.rule },
          ticks: { color: p.ink2, font: { family: 'Inter', size: narrow ? 9.5 : 11 } }
        },
        y: {
          min: yMin,
          max: yMax,
          grid: { color: p.grid },
          border: { display: false },
          title: { display: !!yTitle, text: yTitle, color: p.muted, font: { family: 'Inter', size: narrow ? 10 : 11.5, weight: '500' } },
          ticks: { color: p.muted, font: { family: 'IBM Plex Mono', size: narrow ? 9.5 : 10.5 } }
        }
      }
    };
  }

  function mountChart(key, canvasId, config) {
    if (typeof Chart === 'undefined') return;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    if (instances[key]) {
      if (instances[key].$raf) cancelAnimationFrame(instances[key].$raf);
      instances[key]._destroyed = true;
      instances[key].destroy();
    }
    const wantL2R = config.type === 'line' && config.options && config.options.$leftToRight;
    if (config.type === 'line') {
      config.plugins = [...(config.plugins || []), lineRevealPlugin];
    }
    const ch = new Chart(canvas, config);
    instances[key] = ch;
    if (wantL2R) driveLeftToRight(ch, 1550);
  }

  /* ==================== Figure 3: Design Ladder (Left-to-Right Line) ==================== */
  function buildLadderChart(anim = true) {
    const p = palette();
    const labels = [
      ['HEP-JEPA', '-P'],
      ['1. Rank', 'query'],
      ['2. Deep', 'pred.'],
      ['3. C/A', 'mask'],
      ['4. Code-', 'book'],
      ['5a. 4-blk', 'multi'],
      ['5b. Wide', 'pred.'],
      ['5c. All', 'blocks (S)']
    ];
    mountChart('ladder', 'chart-ladder', {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'Linear probe (1M val)', data: [66.3, 74.6, 75.8, 77.3, 78.6, 79.5, 80.0, 80.2], borderColor: p.blue, backgroundColor: p.blue, borderWidth: 2.5, pointRadius: 4.5, pointHoverRadius: 6.5, tension: 0.16 },
          { label: 'kNN read-out (0 params)', data: [52.9, 65.5, 65.9, 71.2, 73.2, 74.4, 74.8, 75.6], borderColor: p.accent, backgroundColor: p.accent, borderWidth: 2.5, pointStyle: 'rectRot', pointRadius: 5.5, pointHoverRadius: 7.5, tension: 0.16 }
        ]
      },
      options: lineOptions(p, { yTitle: 'Validation Accuracy (%)', yMin: 50, yMax: 84, anim, nPoints: labels.length })
    });
  }

  /* ==================== Figure 4: Few-Label Scaling (Left-to-Right Line) ==================== */
  let fewMode = 'finetune';
  function buildFewLabelChart(anim = true) {
    const p = palette();
    const isFt = fewMode === 'finetune';
    const labels = isFt ? ['1k', '10k', '100k', '1M', '100M'] : ['1k', '10k', '100k', '1M'];
    const datasets = isFt
      ? [
          { label: 'HEP-JEPA2-D (ours)', data: [76.2, 78.0, 81.8, 84.1, 85.62], borderColor: p.accent, backgroundColor: p.accent, borderWidth: 2.7, pointRadius: 4.5, tension: 0.15 },
          { label: 'HEP-JEPA2-S (ours)', data: [72.7, 76.3, 81.8, 83.3, 85.31], borderColor: p.blue, backgroundColor: p.blue, borderWidth: 2.3, pointRadius: 4, tension: 0.15 },
          { label: 'MPMv2 CNF (pub.)', data: [63.5, 79.1, 82.3, 83.4, null], borderColor: p.teal, backgroundColor: p.teal, borderWidth: 2, borderDash: [5, 4], pointRadius: 3.8, tension: 0.15 },
          { label: 'From scratch (S)', data: [48.6, 71.8, 78.7, 81.4, 84.99], borderColor: p.barMuted, backgroundColor: p.barMuted, borderWidth: 2, borderDash: [3, 3], pointRadius: 3.8, tension: 0.15 }
        ]
      : [
          { label: 'HEP-JEPA2-D (frozen)', data: [75.9, 76.8, 78.7, 81.9], borderColor: p.accent, backgroundColor: p.accent, borderWidth: 2.7, pointRadius: 4.5, tension: 0.15 },
          { label: 'HEP-JEPA2-S (frozen)', data: [72.3, 76.7, 78.8, 80.1], borderColor: p.blue, backgroundColor: p.blue, borderWidth: 2.3, pointRadius: 4, tension: 0.15 },
          { label: 'MPM-W (frozen)', data: [70.1, 76.8, 78.6, 79.9], borderColor: p.teal, backgroundColor: p.teal, borderWidth: 2, borderDash: [5, 4], pointRadius: 3.8, tension: 0.15 },
          { label: 'Random encoder (S)', data: [38.2, 49.2, 55.3, 58.7], borderColor: p.barMuted, backgroundColor: p.barMuted, borderWidth: 2, borderDash: [3, 3], pointRadius: 3.8, tension: 0.15 }
        ];
    mountChart('fewlabel', 'chart-fewlabel', {
      type: 'line',
      data: { labels, datasets },
      options: lineOptions(p, { yTitle: 'JetClass Test Accuracy (%)', yMin: isFt ? 45 : 35, yMax: 88, anim, nPoints: labels.length })
    });
  }
  document.querySelectorAll('[data-few]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-few]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      fewMode = b.dataset.few;
      buildFewLabelChart(true);
    });
  });

  /* ==================== Figure 5: JetClass 20M (Vertical Bars) ==================== */
  let jcMode = 'frozen';
  function buildJetClassBar(anim = true) {
    const p = palette();
    const specs = {
      mass: {
        labels: [['ParT'], ['JetParticle', '-JEPA'], ['HEP-JEPA2', '-S'], ['LLoCa', '-Tr.'], ['L-GATr', '(5-seed)'], ['HEP-JEPA2', '-W'], ['HEP-JEPA2', '-D'], ['L-GATr', '(pub.)']],
        vals: [86.10, 86.11, 86.17, 86.40, 86.50, 86.51, 86.57, 86.60],
        ours: [false, false, true, false, false, true, 'best', false],
        yMin: 85.8, yMax: 86.75, yTitle: '100M Test Accuracy (%) — With Masses'
      },
      nomass: {
        labels: [['ParT', '(our pipe)'], ['OmniX', '(labels)'], ['MPMv2', '(SSL)'], ['HEP-JEPA2', '-S'], ['HEP-JEPA2', '-S-dist.'], ['HEP-JEPA2', '-W'], ['HEP-JEPA2', '-D']],
        vals: [84.99, 85.14, 85.16, 85.31, 85.33, 85.61, 85.62],
        ours: [false, false, false, true, true, true, 'best'],
        yMin: 84.7, yMax: 85.8, yTitle: '100M Test Accuracy (%) — Mass-Free'
      },
      frozen: {
        labels: [['LeJEPA', 'Lin.'], ['HJ2-D', 'kNN'], ['HJ2-S', 'Lin.'], ['HJ2-W', 'Lin.'], ['HJ2-D', 'Lin.'], ['HJ2-D', '(+m) Lin.'], ['MPMv2', 'Attn.'], ['HJ2-D', 'Attn.']],
        vals: [77.40, 78.73, 80.21, 81.84, 82.17, 82.60, 83.97, 84.67],
        ours: [false, true, true, true, true, 'best', false, 'best'],
        yMin: 75, yMax: 86, yTitle: 'Frozen Encoder Test Accuracy (%)'
      }
    };
    const s = specs[jcMode];
    const colors = s.ours.map((o) => (o === 'best' ? p.accent : o ? p.blue : p.barMuted));
    mountChart('jcbar', 'chart-jcbar', {
      type: 'bar',
      plugins: [barLabelPlugin],
      data: {
        labels: s.labels,
        datasets: [{ label: 'Accuracy (%)', data: s.vals, backgroundColor: colors, borderRadius: 5, maxBarThickness: 44, valueFormat: (v) => v.toFixed(2) }]
      },
      options: barOptions(p, { yTitle: s.yTitle, yMin: s.yMin, yMax: s.yMax, legend: false, anim })
    });
  }
  document.querySelectorAll('[data-jc]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-jc]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      jcMode = b.dataset.jc;
      buildJetClassBar(true);
    });
  });

  /* ==================== Figure 6: Cross-Detector Transfer (Vertical Bars) ==================== */
  let trMode = 'atlas';
  function buildTransferChart(anim = true) {
    const p = palette();
    const specs = {
      atlas: {
        labels: [['ATLAS', 'PFN'], ['ATLAS', 'PartNet'], ['ParT', '(9M)'], ['Scratch S', '(9M)'], ['Scratch D', '(9M)'], ['HEP-JEPA2', '-S (9M)'], ['HEP-JEPA2', '-D (9M)']],
        vals: [85.3, 155.8, 172.1, 174.1, 174.9, 187.9, 201.9],
        ours: [false, false, false, false, false, true, 'best'],
        yMin: 0, yMax: 225, yTitle: 'Full-Sim ATLAS Inclusive Rej₅₀ (9M)', fmt: (v) => v.toFixed(1)
      },
      top: {
        labels: [['JetParticle', '-JEPA'], ['Scratch', 'S'], ['ParT'], ['MPM-S'], ['L-GATr'], ['L-GATr', '-slim'], ['HEP-JEPA2', '-S'], ['HEP-JEPA2', '-D']],
        vals: [1294, 1368, 1602, 1787, 2240, 2264, 2305, 2368],
        ours: [false, false, false, false, false, false, true, 'best'],
        yMin: 1000, yMax: 2550, yTitle: 'Delphes Top Tagging Rej₃₀ (1.2M)', fmt: (v) => String(Math.round(v))
      },
      qg: {
        labels: [['PFN-Ex'], ['Scratch', 'S'], ['MPM-S'], ['ParT'], ['HEP-JEPA2', '-S'], ['PET', 'v2-s'], ['HEP-JEPA2', '-W'], ['HEP-JEPA2', '-D']],
        vals: [34.7, 40.0, 40.8, 41.3, 41.4, 41.7, 41.9, 42.1],
        ours: [false, false, false, false, true, false, true, 'best'],
        yMin: 32, yMax: 43.5, yTitle: 'Pythia Quark/Gluon Rej₅₀ (1.6M)', fmt: (v) => v.toFixed(1)
      }
    };
    const s = specs[trMode];
    const colors = s.ours.map((o) => (o === 'best' ? p.accent : o ? p.blue : p.barMuted));
    mountChart('transfer', 'chart-transfer', {
      type: 'bar',
      plugins: [barLabelPlugin],
      data: {
        labels: s.labels,
        datasets: [{ label: 'Rejection', data: s.vals, backgroundColor: colors, borderRadius: 5, maxBarThickness: 44, valueFormat: s.fmt }]
      },
      options: barOptions(p, { yTitle: s.yTitle, yMin: s.yMin, yMax: s.yMax, legend: false, anim })
    });
  }
  document.querySelectorAll('[data-tr]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-tr]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      trMode = b.dataset.tr;
      buildTransferChart(true);
    });
  });

  /* ==================== Figure 7: LHC Olympics (Left-to-Right Line) ==================== */
  let lhcoProng = 'two';
  function buildLhcoChart(anim = true) {
    const p = palette();
    const isTwo = lhcoProng === 'two';
    const labels = ['300', '500', '772', '1000', '2000', '5000'];
    mountChart('lhco', 'chart-lhco', {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'HEP-JEPA2-S (fine-tuned)', data: isTwo ? [5.3, 27.1, 55.4, 56.3, 61.3, 67.2] : [1.1, 1.8, 28.2, 47.0, 56.9, 59.2], borderColor: p.accent, backgroundColor: p.accent, borderWidth: 2.7, pointRadius: 4.5, tension: 0.16 },
          { label: 'HEP-JEPA2-D (fine-tuned)', data: isTwo ? [5.9, 33.8, 40.7, 42.9, 61.6, 68.1] : [1.0, 2.2, 14.7, 27.8, 51.8, 59.7], borderColor: p.amber, backgroundColor: p.amber, borderWidth: 2.1, borderDash: [4, 3], pointRadius: 4, tension: 0.16 },
          { label: 'HEP-JEPA2-W (frozen + trees)', data: isTwo ? [20.4, 25.1, 25.2, 26.3, 29.4, 34.5] : [9.2, 16.9, 19.9, 21.6, 23.8, 26.4], borderColor: p.blue, backgroundColor: p.blue, borderWidth: 2.3, pointRadius: 4, tension: 0.16 },
          { label: '56 Substructure Obs. (trees)', data: isTwo ? [19.6, 30.3, 34.1, 35.3, 41.1, 45.3] : [2.3, 12.2, 26.4, 31.2, 33.6, 36.0], borderColor: p.teal, backgroundColor: p.teal, borderWidth: 2, borderDash: [6, 4], pointRadius: 3.8, tension: 0.16 },
          { label: 'OmniLearn (fine-tuned)', data: isTwo ? [1.0, 5.7, 21.8, 23.1, 28.9, 25.7] : [1.0, 3.2, 12.4, 19.1, 23.9, 33.6], borderColor: p.purple, backgroundColor: p.purple, borderWidth: 1.8, borderDash: [2, 3], pointRadius: 3.5, tension: 0.16 }
        ]
      },
      options: lineOptions(p, { yTitle: 'Max Significance Improvement (εS / √εB)', yMin: 0, yMax: 72, anim, nPoints: labels.length })
    });
  }
  document.querySelectorAll('[data-lhco]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-lhco]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      lhcoProng = b.dataset.lhco;
      buildLhcoChart(true);
    });
  });

  /* ==================== Figure 8: Detector Symmetries & B-Field (Grouped Vertical Bars) ==================== */
  function buildSymChart(anim = true) {
    const p = palette();
    const narrow = window.innerWidth < 560;
    mountChart('sym', 'chart-sym', {
      type: 'bar',
      plugins: [barLabelPlugin],
      data: {
        labels: narrow
          ? [['φ-refl.+C', '(Exact)'], ['z → −z', '(Exact)'], ['φ-refl.', '(Flips B)'], ['90° Rot.', '(η ↔ φ)']]
          : [['φ-reflect + C', '(Exact)'], ['z → −z Mirror', '(Exact)'], ['φ-reflect Alone', '(Flips B-field)'], ['90° Rotation', '(Swaps η ↔ φ)']],
        datasets: [
          { label: narrow ? 'HEP-JEPA2-D (1M)' : 'HEP-JEPA2-D (1M fine-tuned)', data: [-0.25, 0.06, -4.59, -9.41], backgroundColor: p.accent, borderRadius: 4, maxBarThickness: 32, valueFormat: (v) => (v > 0 ? '+' : '') + v.toFixed(1) },
          { label: narrow ? 'Scratch S (1M)' : 'Scratch S (1M labels)', data: [-0.06, 0.04, -0.47, -0.25], backgroundColor: p.barMuted, borderRadius: 4, maxBarThickness: 32, valueFormat: (v) => (v > 0 ? '+' : '') + v.toFixed(1) },
          { label: narrow ? 'ParT (100M)' : 'ParT Scratch (100M labels)', data: [-0.25, 0.01, -4.96, -4.54], backgroundColor: p.blue, borderRadius: 4, maxBarThickness: 32, valueFormat: (v) => (v > 0 ? '+' : '') + v.toFixed(1) },
          { label: narrow ? 'Scratch S (100M)' : 'Scratch S (100M labels)', data: [-0.18, 0.00, -2.25, -9.18], backgroundColor: p.teal, borderRadius: 4, maxBarThickness: 32, valueFormat: (v) => (v > 0 ? '+' : '') + v.toFixed(1) }
        ]
      },
      options: barOptions(p, { yTitle: narrow ? 'Accuracy Shift (pts)' : 'Accuracy Shift (percentage points)', yMin: narrow ? -13.5 : -11, yMax: narrow ? 2.5 : 1.5, legend: true, anim })
    });
  }

  /* ==================== Figure 9: Full Physics Probes (Section 4.1 & 4.3) ==================== */
  let physMode = 'probes';
  function buildPhysChart(anim = true) {
    const p = palette();
    const narrow = window.innerWidth < 560;
    const cap = document.getElementById('phys-cap');
    const dir = document.getElementById('phys-dir');
    if (physMode === 'probes') {
      if (dir) dir.textContent = '↑ higher is better';
      if (cap) {
        cap.innerHTML = '<strong>Frozen HEP-JEPA2 particle embeddings segment prongs, align Z<sub>bb</sub> with H<sub>bb</sub> across decays (79% vs. 45% MPM), recover unseen Z flavour (89.4%), and separate b- from W-prongs unsupervised (0.73 AUC).</strong> Own particle inputs explain only 21% of HEP-JEPA2-W\'s embedding variance (vs. 61% in MPM-W).';
      }
      mountChart('phys', 'chart-phys', {
        type: 'bar',
        plugins: [barLabelPlugin],
        data: {
          labels: narrow
            ? [['2-Prong', 'IoU'], ['Top', 'Roles'], ['Zbb →', 'Hbb'], ['Unseen', 'Z Flav.'], ['b vs W', 'AUC']]
            : [['2-Prong', 'IoU (%)'], ['Top Decay', 'Roles (%)'], ['Zbb → Hbb', 'Match (%)'], ['Unseen Z', 'Flavour (%)'], ['Unsup. b vs W', 'AUC (×100)']],
          datasets: [
            { label: narrow ? 'HEP-JEPA2-W' : 'HEP-JEPA2-W (frozen)', data: [76.5, 54.4, 79.0, 89.4, 73.0], backgroundColor: p.accent, borderRadius: 4, maxBarThickness: 30, valueFormat: (v) => v.toFixed(v % 1 === 0 ? 0 : 1) },
            { label: narrow ? 'MPM-W' : 'MPM-W (masked tokens)', data: [73.9, 49.2, 45.0, 86.8, 52.0], backgroundColor: p.blue, borderRadius: 4, maxBarThickness: 30, valueFormat: (v) => v.toFixed(v % 1 === 0 ? 0 : 1) },
            { label: narrow ? 'Random' : 'Random Encoder', data: [57.2, 29.0, 23.0, 56.2, 51.0], backgroundColor: p.barMuted, borderRadius: 4, maxBarThickness: 30, valueFormat: (v) => v.toFixed(v % 1 === 0 ? 0 : 1) }
          ]
        },
        options: barOptions(p, { yTitle: 'Frozen Probe Score (%)', yMin: 0, yMax: narrow ? 116 : 102, legend: true, anim })
      });
    } else if (physMode === 'cf') {
      if (dir) dir.textContent = 'match Real W (89%)';
      if (cap) {
        cap.innerHTML = '<strong>Zero-shot counterfactual surgery: removing the b prong from a top-quark jet and boosting back lands nearest the W/Z prototype 89% of the time in HEP-JEPA2-S—identical to real W jets (89%) vs. 23% for mass-matched QCD.</strong> Prototypes are unmodified class means with zero training.';
      }
      mountChart('phys', 'chart-phys', {
        type: 'bar',
        plugins: [barLabelPlugin],
        data: {
          labels: [
            ['Real W', '(HJ2-S)'],
            ['Top − b', '(HJ2-S)'],
            ['Top − b', '(S-dist.)'],
            ['Top − b', '(HJ2-W)'],
            ['Top − b', '(MPM-S)'],
            ['Top − b', '(HJ2-D)'],
            ['Top − b', '(MPM-W)'],
            ['Mass-match', 'QCD (S)']
          ],
          datasets: [{
            label: 'Nearest W/Z Prototype (%)',
            data: [89, 89, 88, 83, 78, 75, 69, 23],
            backgroundColor: [p.teal, p.accent, p.accent, p.blue, p.barMuted, p.blue, p.barMuted, p.barMuted],
            borderRadius: 5,
            maxBarThickness: 42,
            valueFormat: (v) => `${v}%`
          }]
        },
        options: barOptions(p, { yTitle: 'Nearest to W / Z Prototype (%)', yMin: 0, yMax: 102, legend: false, anim })
      });
    } else {
      if (dir) dir.textContent = '↑ higher = PID retained';
      if (cap) {
        cap.innerHTML = '<strong>Selective forgetting: because the kinematic codebook omits particle type, pooled HEP-JEPA2 features drop e/μ accuracy in t→bℓν to 57–61% (vs. 97.4% for random weights).</strong> Adding an explicit particle-type pretraining target restores 97.0% immediately.';
      }
      mountChart('phys', 'chart-phys', {
        type: 'bar',
        plugins: [barLabelPlugin],
        data: {
          labels: [
            ['Random', '(W)'],
            ['Explicit', 'PID Target'],
            ['Particle', 'Inputs'],
            ['MPM-W'],
            ['MPM-S'],
            ['HEP-JEPA2', '-S'],
            ['HEP-JEPA2', '-D'],
            ['HEP-JEPA2', '-W']
          ],
          datasets: [{
            label: 'e/μ Balanced Accuracy (%)',
            data: [97.4, 97.0, 81.1, 70.0, 61.8, 60.5, 59.2, 57.5],
            backgroundColor: [p.barMuted, p.teal, p.barMuted, p.blue, p.blue, p.accent, p.accent, p.accent],
            borderRadius: 5,
            maxBarThickness: 42,
            valueFormat: (v) => `${v.toFixed(1)}%`
          }]
        },
        options: barOptions(p, { yTitle: 'Lepton Flavour (e/μ) Accuracy (%)', yMin: 45, yMax: 104, legend: false, anim })
      });
    }
  }
  document.querySelectorAll('[data-phys]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-phys]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      physMode = b.dataset.phys;
      buildPhysChart(true);
    });
  });

  /* ==================== Figure 10: Depth Organisation + EMD (Left-to-Right Line) ==================== */
  let depthMetric = 'ori';
  function buildDepthChart(anim = true) {
    const p = palette();
    const labels = ['B1/8', 'B2/8', 'B3/8', 'B4/8', 'B5/8', 'B6/8', 'B7/8', 'Final'];
    const cap = document.getElementById('depth-cap');
    const dir = document.getElementById('depth-dir');
    const specs = {
      ori: {
        dir: '↓ lower = more invariant',
        yTitle: 'Jet Principal-Axis Orientation R² (Linear)', yMin: 0.38, yMax: 0.88,
        note: '<strong>Shallow blocks retain local particle geometry; deep blocks organise around decay topology.</strong> Linear and nonlinear jet-orientation decodability drop sharply in the deeper blocks of HEP-JEPA2 (to R² = 0.46–0.52) while MPM stays pinned near 0.79.',
        ds: [
          { label: 'HEP-JEPA2-S (8 blocks)', data: [0.75, 0.76, 0.75, 0.73, 0.67, 0.59, 0.52, 0.46], borderColor: p.accent, backgroundColor: p.accent, borderWidth: 2.7, pointRadius: 4.5, tension: 0.2 },
          { label: 'HEP-JEPA2-D (16 blocks)', data: [0.79, 0.78, 0.76, 0.70, 0.64, 0.59, 0.55, 0.52], borderColor: p.blue, backgroundColor: p.blue, borderWidth: 2.4, pointRadius: 4.2, tension: 0.2 },
          { label: 'MPM-S (masked tokens)', data: [0.79, 0.80, 0.80, 0.80, 0.80, 0.79, 0.79, 0.79], borderColor: p.barMuted, backgroundColor: p.barMuted, borderWidth: 2.1, borderDash: [5, 4], pointRadius: 3.8, tension: 0.2 }
        ]
      },
      cls: {
        dir: '↑ higher is better',
        yTitle: 'Per-Block 10-Class JetClass Accuracy (%)', yMin: 60, yMax: 83,
        note: '<strong>Deep-block class refinement is driven specifically by combining every-block supervision with context self-distillation.</strong> HEP-JEPA2-D continues climbing to 80.6% through block 16 while MPM levels off after mid-depth.',
        ds: [
          { label: 'HEP-JEPA2-D (16 blocks)', data: [63.2, 68.0, 72.1, 76.2, 78.4, 79.7, 80.6, 80.6], borderColor: p.accent, backgroundColor: p.accent, borderWidth: 2.7, pointRadius: 4.5, tension: 0.2 },
          { label: 'HEP-JEPA2-S (8 blocks)', data: [65.0, 68.5, 72.0, 74.1, 76.0, 77.6, 78.2, 78.4], borderColor: p.blue, backgroundColor: p.blue, borderWidth: 2.4, pointRadius: 4.2, tension: 0.2 },
          { label: 'MPM-S (masked tokens)', data: [64.5, 69.5, 72.8, 74.5, 75.0, 75.4, 75.7, 75.9], borderColor: p.barMuted, backgroundColor: p.barMuted, borderWidth: 2.1, borderDash: [5, 4], pointRadius: 3.8, tension: 0.2 }
        ]
      },
      tau: {
        dir: '↑ higher is better',
        yTitle: 'Within-Class Multi-Prong τ₃₂ (R²)', yMin: 0.20, yMax: 0.70,
        note: '<strong>Within-class multi-prong substructure (τ₃₂) sharpens across the same deep blocks where orientation drops.</strong> HEP-JEPA2-D reaches R² = 0.64 (0.73 with full multi-block pooled features), well ahead of MPM (0.50).',
        ds: [
          { label: 'HEP-JEPA2-D (16 blocks)', data: [0.24, 0.46, 0.54, 0.61, 0.64, 0.64, 0.64, 0.64], borderColor: p.accent, backgroundColor: p.accent, borderWidth: 2.7, pointRadius: 4.5, tension: 0.2 },
          { label: 'HEP-JEPA2-S (8 blocks)', data: [0.32, 0.46, 0.52, 0.54, 0.57, 0.59, 0.60, 0.61], borderColor: p.blue, backgroundColor: p.blue, borderWidth: 2.4, pointRadius: 4.2, tension: 0.2 },
          { label: 'MPM-S (masked tokens)', data: [0.28, 0.39, 0.45, 0.48, 0.49, 0.50, 0.50, 0.50], borderColor: p.barMuted, backgroundColor: p.barMuted, borderWidth: 2.1, borderDash: [5, 4], pointRadius: 3.8, tension: 0.2 }
        ]
      },
      emd: {
        dir: '↓ lower = decay-organised',
        yTitle: 'Between-Class Aligned EMD (Spearman ρ)', yMin: 0.10, yMax: 0.33,
        note: '<strong>Between-class alignment with aligned Energy Mover\'s Distance drops in deep HEP-JEPA2 blocks (0.29 → 0.15) while MPM stays flat and HEP-JEPA-P rises.</strong> Deep layers reorganise distances around decay type rather than raw optimal-transport energy flow.',
        ds: [
          { label: 'HEP-JEPA2-D (16 blocks)', data: [0.27, 0.29, 0.27, 0.24, 0.21, 0.18, 0.16, 0.15], borderColor: p.accent, backgroundColor: p.accent, borderWidth: 2.7, pointRadius: 4.5, tension: 0.2 },
          { label: 'HEP-JEPA2-S (8 blocks)', data: [0.25, 0.26, 0.25, 0.24, 0.22, 0.19, 0.17, 0.16], borderColor: p.blue, backgroundColor: p.blue, borderWidth: 2.4, pointRadius: 4.2, tension: 0.2 },
          { label: 'MPM-S (masked tokens)', data: [0.25, 0.26, 0.27, 0.27, 0.26, 0.26, 0.26, 0.27], borderColor: p.barMuted, backgroundColor: p.barMuted, borderWidth: 2.1, borderDash: [5, 4], pointRadius: 3.8, tension: 0.2 },
          { label: 'HEP-JEPA-P (single-block)', data: [0.12, 0.15, 0.18, 0.20, 0.22, 0.24, 0.25, 0.26], borderColor: p.teal, backgroundColor: p.teal, borderWidth: 1.9, borderDash: [3, 3], pointRadius: 3.5, tension: 0.2 }
        ]
      }
    };
    const s = specs[depthMetric];
    if (cap) cap.innerHTML = s.note;
    if (dir && s.dir) dir.textContent = s.dir;
    mountChart('depth', 'chart-depth', {
      type: 'line',
      data: { labels, datasets: s.ds },
      options: lineOptions(p, { yTitle: s.yTitle, yMin: s.yMin, yMax: s.yMax, anim, nPoints: labels.length })
    });
  }
  document.querySelectorAll('[data-depth]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-depth]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      depthMetric = b.dataset.depth;
      buildDepthChart(true);
    });
  });

  /* ==================== Figure 11: Interactive Subsampled MERIDIAN Representation Map ==================== */
  let meridianData = null;
  let meridianLoading = false;
  let meridianMode = 'compare'; // 'compare' | 'hepjepa2_s' | 'hepjepa2_w' | 'hepjepa2_d' | 'mpm_s' | 'mpm_w'
  let meridianPrevSingle = 'hepjepa2_s';
  let meridianLeftKey = 'hepjepa2_s';
  let meridianLeftPrev = 'hepjepa2_s';
  let meridianRightKey = 'mpm_s';
  let meridianRightPrev = 'mpm_s';
  let meridianLockedClass = null; // null or 0..9
  let meridianHoverClass = null;  // null or 0..9
  let meridianAnimFrame = null;
  let meridianMorphT = 1;
  let meridianMorphLeftT = 1;
  let meridianMorphRightT = 1;
  let meridianRevealT = 1;

  function syncMeridianCompareBars() {
    if (!meridianData) return;
    const stL = document.getElementById('meridian-stat-left');
    const stR = document.getElementById('meridian-stat-right');
    const mL = meridianData.models[meridianLeftKey];
    const mR = meridianData.models[meridianRightKey];
    if (stL && mL) stL.textContent = `15-NN own class: ${mL.knnFull}%`;
    if (stR && mR) stR.textContent = `15-NN own class: ${mR.knnFull}%`;
  }

  function activeMeridianClass() {
    return meridianHoverClass !== null ? meridianHoverClass : meridianLockedClass;
  }

  function updateMeridianLegendUI() {
    const leg = document.getElementById('meridian-legend');
    if (!leg || !meridianData) return;
    const isDark = root.getAttribute('data-theme') === 'dark';
    const sel = activeMeridianClass();
    leg.querySelectorAll('.meridian-pill[data-mcls]').forEach((btn) => {
      const idx = Number(btn.dataset.mcls);
      const cls = meridianData.classes[idx];
      const dot = btn.querySelector('.meridian-dot');
      if (dot && cls) dot.style.backgroundColor = isDark ? cls.colorDark : cls.colorLight;
      btn.classList.toggle('active', meridianLockedClass === idx || meridianHoverClass === idx);
      btn.classList.toggle('dimmed', sel !== null && sel !== idx);
    });
    const resetBtn = leg.querySelector('.meridian-reset');
    if (resetBtn) resetBtn.style.display = meridianLockedClass !== null ? 'inline-flex' : 'none';
  }

  function buildMeridianLegend() {
    const leg = document.getElementById('meridian-legend');
    if (!leg || !meridianData || leg.childElementCount > 0) return;
    const isDark = root.getAttribute('data-theme') === 'dark';
    meridianData.classes.forEach((cls, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'meridian-pill';
      btn.dataset.mcls = String(idx);
      btn.innerHTML = `<span class="meridian-dot" style="background:${isDark ? cls.colorDark : cls.colorLight}"></span>${cls.label}`;
      btn.addEventListener('mouseenter', () => {
        meridianHoverClass = idx;
        updateMeridianLegendUI();
        drawMeridianCanvas();
      });
      btn.addEventListener('mouseleave', () => {
        meridianHoverClass = null;
        updateMeridianLegendUI();
        drawMeridianCanvas();
      });
      btn.addEventListener('click', () => {
        meridianLockedClass = meridianLockedClass === idx ? null : idx;
        meridianHoverClass = null;
        updateMeridianLegendUI();
        drawMeridianCanvas();
      });
      leg.appendChild(btn);
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'meridian-pill meridian-reset';
    resetBtn.textContent = 'All classes';
    resetBtn.style.display = 'none';
    resetBtn.addEventListener('click', () => {
      meridianLockedClass = null;
      meridianHoverClass = null;
      updateMeridianLegendUI();
      drawMeridianCanvas();
    });
    leg.appendChild(resetBtn);
  }

  function drawMeridianPanel(ctx, box, modelFrom, modelTo, morphT, revealT, p, selCls, showBadge) {
    const { x, y, w, h } = box;
    const padX = Math.max(12, w * 0.045);
    const padTop = 34;
    const padBot = 14;
    const plotW = Math.max(10, w - padX * 2);
    const plotH = Math.max(10, h - padTop - padBot);

    // Keep aspect ratio faithful to the Procrustes-aligned 2D coordinates
    const asp = meridianData.aspect || 0.886;
    let drawW = plotW;
    let drawH = drawW * asp;
    if (drawH > plotH) {
      drawH = plotH;
      drawW = drawH / asp;
    }
    const ox = x + padX + (plotW - drawW) * 0.5;
    const oy = y + padTop + (plotH - drawH) * 0.5;

    const classes = meridianData.classes;
    const cArr = meridianData.c;
    const n = cArr.length;
    const xs0 = modelFrom.x, ys0 = modelFrom.y;
    const xs1 = modelTo.x, ys1 = modelTo.y;
    const eased = morphT < 0.5 ? 4 * morphT * morphT * morphT : 1 - Math.pow(-2 * morphT + 2, 3) / 2;
    const dotR = w < 330 ? 1.55 : 1.85;
    const hiR = w < 330 ? 2.15 : 2.45;
    const dimColor = p.isDark ? 'rgba(130, 138, 154, 0.14)' : 'rgba(165, 165, 165, 0.22)';

    const limit = Math.max(1, Math.floor(n * revealT));

    if (selCls === null) {
      // Interleaved random order (matching class_map_figure.py) so overlapping classes blend honestly
      ctx.globalAlpha = p.isDark ? 0.86 : 0.84;
      const colorCache = classes.map((cls) => (p.isDark ? cls.colorDark : cls.colorLight));
      let lastCi = -1;
      for (let i = 0; i < limit; i++) {
        const ci = cArr[i];
        if (ci !== lastCi) {
          ctx.fillStyle = colorCache[ci];
          lastCi = ci;
        }
        const px = ox + ((xs0[i] + (xs1[i] - xs0[i]) * eased) / 1000) * drawW;
        const py = oy + (1 - (ys0[i] + (ys1[i] - ys0[i]) * eased) / 1000) * drawH;
        ctx.beginPath();
        ctx.arc(px, py, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      // Context points first, then highlighted class crisp on top
      const fg = [];
      ctx.fillStyle = dimColor;
      ctx.beginPath();
      for (let i = 0; i < limit; i++) {
        const px = ox + ((xs0[i] + (xs1[i] - xs0[i]) * eased) / 1000) * drawW;
        const py = oy + (1 - (ys0[i] + (ys1[i] - ys0[i]) * eased) / 1000) * drawH;
        if (cArr[i] === selCls) {
          fg.push(px, py);
        } else {
          ctx.moveTo(px + dotR, py);
          ctx.arc(px, py, dotR, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      ctx.fillStyle = p.isDark ? classes[selCls].colorDark : classes[selCls].colorLight;
      ctx.globalAlpha = 0.94;
      ctx.beginPath();
      for (let j = 0; j < fg.length; j += 2) {
        ctx.moveTo(fg[j] + hiR, fg[j + 1]);
        ctx.arc(fg[j], fg[j + 1], hiR, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;

      // Subtle centroid callout pill for the highlighted class
      const c0 = modelFrom.centres[selCls];
      const c1 = modelTo.centres[selCls];
      if (c0 && c1) {
        const cx = ox + ((c0[0] + (c1[0] - c0[0]) * eased) / 1000) * drawW;
        const cy = oy + (1 - (c0[1] + (c1[1] - c0[1]) * eased) / 1000) * drawH;
        const lbl = classes[selCls].label;
        ctx.font = '600 11px Inter, sans-serif';
        const tw = ctx.measureText(lbl).width + 14;
        const bx = Math.max(x + 8, Math.min(x + w - tw - 8, cx - tw / 2));
        const by = Math.max(y + 30, Math.min(y + h - 24, cy - 22));
        ctx.fillStyle = p.isDark ? 'rgba(18, 21, 28, 0.9)' : 'rgba(255, 255, 255, 0.94)';
        ctx.strokeStyle = p.isDark ? classes[selCls].colorDark : classes[selCls].colorLight;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 20, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = p.ink;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, bx + tw / 2, by + 10.5);
      }
    }

    // Panel title & verified full-feature 15-NN stat badge
    if (showBadge) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '600 12px "Space Grotesk", Inter, sans-serif';
      ctx.fillStyle = p.ink;
      ctx.fillText(modelTo.title, x + 13, y + 10);

      const statText = `15-NN own class: ${modelTo.knnFull}%`;
      ctx.textAlign = 'right';
      ctx.font = '500 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = p.muted;
      ctx.fillText(statText, x + w - 13, y + 11.5);
    }
  }

  function drawMeridianCanvas() {
    const canvas = document.getElementById('canvas-meridian');
    if (!canvas || !meridianData) return;
    const p = palette();
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const W = rect.width;
    const H = rect.height;
    ctx.clearRect(0, 0, W, H);
    const sel = activeMeridianClass();

    if (meridianMode === 'compare') {
      const mL0 = meridianData.models[meridianLeftPrev] || meridianData.models[meridianLeftKey];
      const mL1 = meridianData.models[meridianLeftKey];
      const mR0 = meridianData.models[meridianRightPrev] || meridianData.models[meridianRightKey];
      const mR1 = meridianData.models[meridianRightKey];
      const stacked = window.innerWidth <= 640;
      if (stacked) {
        const halfH = H / 2;
        drawMeridianPanel(ctx, { x: 0, y: 0, w: W, h: halfH }, mL0, mL1, meridianMorphLeftT, meridianRevealT, p, sel, false);
        ctx.strokeStyle = p.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(14, halfH);
        ctx.lineTo(W - 14, halfH);
        ctx.stroke();
        drawMeridianPanel(ctx, { x: 0, y: halfH, w: W, h: halfH }, mR0, mR1, meridianMorphRightT, meridianRevealT, p, sel, false);
      } else {
        const halfW = W / 2;
        drawMeridianPanel(ctx, { x: 0, y: 0, w: halfW, h: H }, mL0, mL1, meridianMorphLeftT, meridianRevealT, p, sel, false);
        ctx.strokeStyle = p.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(halfW, 12);
        ctx.lineTo(halfW, H - 12);
        ctx.stroke();
        drawMeridianPanel(ctx, { x: halfW, y: 0, w: halfW, h: H }, mR0, mR1, meridianMorphRightT, meridianRevealT, p, sel, false);
      }
    } else {
      const fromM = meridianData.models[meridianPrevSingle] || meridianData.models[meridianMode];
      const toM = meridianData.models[meridianMode];
      drawMeridianPanel(ctx, { x: 0, y: 0, w: W, h: H }, fromM, toM, meridianMorphT, meridianRevealT, p, sel, true);
    }
  }

  function animateMeridian(kind = 'reveal') {
    if (!meridianData) return;
    if (meridianAnimFrame) cancelAnimationFrame(meridianAnimFrame);
    if (reduceMotion) {
      meridianRevealT = 1;
      meridianMorphT = 1;
      meridianMorphLeftT = 1;
      meridianMorphRightT = 1;
      drawMeridianCanvas();
      return;
    }
    const start = performance.now();
    const dur = kind === 'reveal' ? 620 : 660;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      if (kind === 'morph') {
        meridianMorphT = t;
        meridianRevealT = 1;
      } else if (kind === 'morph-left') {
        meridianMorphLeftT = t;
        meridianMorphRightT = 1;
        meridianRevealT = 1;
      } else if (kind === 'morph-right') {
        meridianMorphRightT = t;
        meridianMorphLeftT = 1;
        meridianRevealT = 1;
      } else {
        meridianRevealT = 1 - Math.pow(1 - t, 3);
        meridianMorphT = 1;
        meridianMorphLeftT = 1;
        meridianMorphRightT = 1;
      }
      drawMeridianCanvas();
      if (t < 1) meridianAnimFrame = requestAnimationFrame(step);
      else meridianAnimFrame = null;
    };
    meridianAnimFrame = requestAnimationFrame(step);
  }

  function updateMeridianCaption() {
    const cap = document.getElementById('meridian-cap');
    if (!cap || !meridianData) return;
    if (meridianMode === 'compare') {
      const mL = meridianData.models[meridianLeftKey];
      const mR = meridianData.models[meridianRightKey];
      const extra = (meridianLeftKey === 'hepjepa2_s' && meridianRightKey === 'mpm_s')
        ? '; 78% vs. 52% on H → ℓνqq\''
        : '';
      cap.innerHTML = `<strong>Side-by-side MERIDIAN comparison: ${mL.title} (${mL.knnFull}% full-feature 15-NN own-class share) vs. ${mR.title} (${mR.knnFull}%${extra}).</strong> Procrustes-aligned embeddings of the same 30k JetClass validation jets (6,000 stratified jets shown; 600 per class). Use either dropdown to compare any pair of encoders, or hover/click any decay class above to isolate it.`;
      return;
    }
    const m = meridianData.models[meridianMode];
    const isJepa = meridianMode.startsWith('hepjepa2');
    const summary = isJepa
      ? `<strong>${m.title} keeps ${m.knnFull}% of a jet's 15 nearest neighbours in its own decay class in full feature space (${m.knn2d}% in 2D; T₁₅ = ${m.t15}).</strong>`
      : `<strong>${m.title} keeps ${m.knnFull}% of a jet's 15 nearest neighbours in its own decay class in full feature space (${m.knn2d}% in 2D; T₁₅ = ${m.t15}), with heavier hadronic overlap.</strong>`;
    cap.innerHTML = `${summary} Aligned to HEP-JEPA2-S class centres via orthogonal Procrustes on the same 6,000 stratified validation jets. Click another model to watch the jets morph, or hover/click any decay class above.`;
  }

  function buildMeridianStage(anim = true) {
    const loader = document.getElementById('meridian-loading');
    const box = document.getElementById('meridian-box');
    if (box) box.classList.toggle('is-compare', meridianMode === 'compare');

    if (meridianData) {
      buildMeridianLegend();
      updateMeridianLegendUI();
      syncMeridianCompareBars();
      updateMeridianCaption();
      if (anim) animateMeridian('reveal');
      else { meridianRevealT = 1; meridianMorphT = 1; meridianMorphLeftT = 1; meridianMorphRightT = 1; drawMeridianCanvas(); }
      return;
    }
    if (meridianLoading) return;
    meridianLoading = true;
    fetch('assets/meridian_data.json?v=8.11')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        meridianData = data;
        meridianLoading = false;
        if (loader) loader.classList.add('hidden');
        buildMeridianLegend();
        updateMeridianLegendUI();
        syncMeridianCompareBars();
        updateMeridianCaption();
        if (anim) animateMeridian('reveal');
        else { meridianRevealT = 1; meridianMorphT = 1; meridianMorphLeftT = 1; meridianMorphRightT = 1; drawMeridianCanvas(); }
      })
      .catch(() => {
        meridianLoading = false;
        if (loader) loader.textContent = 'Could not load MERIDIAN data.';
      });
  }

  const selLeftEl = document.getElementById('meridian-select-left');
  const selRightEl = document.getElementById('meridian-select-right');
  if (selLeftEl) {
    selLeftEl.addEventListener('change', () => {
      const next = selLeftEl.value;
      if (next === meridianLeftKey) return;
      meridianLeftPrev = meridianLeftKey;
      meridianLeftKey = next;
      syncMeridianCompareBars();
      updateMeridianCaption();
      if (meridianData) {
        meridianMorphLeftT = 0;
        animateMeridian('morph-left');
      } else {
        buildMeridianStage(true);
      }
    });
  }
  if (selRightEl) {
    selRightEl.addEventListener('change', () => {
      const next = selRightEl.value;
      if (next === meridianRightKey) return;
      meridianRightPrev = meridianRightKey;
      meridianRightKey = next;
      syncMeridianCompareBars();
      updateMeridianCaption();
      if (meridianData) {
        meridianMorphRightT = 0;
        animateMeridian('morph-right');
      } else {
        buildMeridianStage(true);
      }
    });
  }

  document.querySelectorAll('[data-meridian]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.meridian;
      if (next === meridianMode) return;
      document.querySelectorAll('[data-meridian]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const wasSingle = meridianMode !== 'compare';
      if (wasSingle) meridianPrevSingle = meridianMode;
      meridianMode = next;
      const box = document.getElementById('meridian-box');
      if (box) box.classList.toggle('is-compare', meridianMode === 'compare');
      updateMeridianCaption();
      if (meridianData) {
        if (wasSingle && next !== 'compare') {
          meridianMorphT = 0;
          animateMeridian('morph');
        } else {
          meridianPrevSingle = next === 'compare' ? 'hepjepa2_s' : next;
          meridianMorphT = 1;
          animateMeridian('reveal');
        }
      } else {
        buildMeridianStage(true);
      }
    });
  });

  window.addEventListener('resize', () => {
    if (meridianData) drawMeridianCanvas();
  });

  /* ==================== Progressive Scroll Reveal & Lazy On-View Chart Mounting ==================== */
  const builders = {
    'stage-ca': () => animateCA(true),
    'stage-ladder': buildLadderChart,
    'stage-fewlabel': buildFewLabelChart,
    'stage-jcbar': buildJetClassBar,
    'stage-transfer': buildTransferChart,
    'stage-lhco': buildLhcoChart,
    'stage-sym': buildSymChart,
    'stage-phys': buildPhysChart,
    'stage-depth': buildDepthChart,
    'stage-meridian': buildMeridianStage
  };
  const mountedStages = new Set();

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('hepjepa2_v8_theme', next);
      syncThemeBtn();
      mountedStages.forEach((stageId) => {
        if (stageId === 'stage-ca') drawCACanvas(1);
        else if (stageId === 'stage-meridian') { updateMeridianLegendUI(); drawMeridianCanvas(); }
        else if (builders[stageId]) builders[stageId](false);
      });
    });
  }

  if ('IntersectionObserver' in window) {
    // Prose, headers, tables, and figure frames fade in gently once cleanly inside the viewport
    const revIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          revIO.unobserve(e.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -55px 0px' });

    document.querySelectorAll('.reveal').forEach((el) => revIO.observe(el));

    // Plots & C/A canvas start once comfortably in view (~35% visible) with smooth L->R / bar rise
    const plotThreshold = window.innerHeight < 650 ? 0.25 : 0.35;
    const plotIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const id = e.target.id;
          if (id && builders[id] && !mountedStages.has(id)) {
            mountedStages.add(id);
            builders[id](true);
          }
          plotIO.unobserve(e.target);
        }
      });
    }, { threshold: plotThreshold, rootMargin: '0px 0px -8% 0px' });

    Object.keys(builders).forEach((id) => {
      const el = document.getElementById(id);
      if (el) plotIO.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
    Object.keys(builders).forEach((id) => { mountedStages.add(id); builders[id](false); });
  }
})();
