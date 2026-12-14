// valorops.dev site script: threat mesh at the top of every page, footer year.
// Gold signals travel between nodes; red intrusions head for a node and get caught by a gold ring.
(() => {
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
  const cv = document.querySelector('.mesh canvas');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const GOLD = '212,175,55', RED = '255,95,87', INK = '236,238,241';
  let W = 0, H = 0, dpr = 1, nodes = [], edges = [], packets = [], threats = [], rings = [], raf = 0, last = 0, visible = true;

  // Seeded random so the mesh looks the same on every visit.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function build() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 7; nodes = []; edges = []; packets = []; threats = []; rings = [];
    const n = Math.round(Math.min(70, Math.max(26, (W * H) / 16000)));
    for (let i = 0; i < n; i++) {
      nodes.push({ x: rnd() * W, y: rnd() * H, r: 1.2 + rnd() * 1.6, hub: rnd() < 0.12, glow: 0, ph: rnd() * 6.28 });
    }
    const seen = new Set();
    nodes.forEach((a, i) => {
      nodes.map((b, j) => [j, (a.x - b.x) ** 2 + (a.y - b.y) ** 2]).filter(([j]) => j !== i)
        .sort((p, q) => p[1] - q[1]).slice(0, 3).forEach(([j]) => {
          const k = i < j ? i + ':' + j : j + ':' + i;
          if (!seen.has(k)) { seen.add(k); edges.push([i, j]); }
        });
    });
    nodes.forEach(nd => { nd.adj = []; });
    edges.forEach(([i, j]) => { nodes[i].adj.push(j); nodes[j].adj.push(i); });
  }

  function spawnPacket() {
    const e = edges[(Math.random() * edges.length) | 0];
    const flip = Math.random() < 0.5;
    packets.push({ a: flip ? e[1] : e[0], b: flip ? e[0] : e[1], t: 0, v: 0.35 + Math.random() * 0.4, hops: 2 + ((Math.random() * 4) | 0) });
  }
  function spawnThreat() {
    const target = nodes[(Math.random() * nodes.length) | 0];
    const side = Math.random() < 0.5 ? -40 : W + 40;
    const sy = Math.random() * H;
    threats.push({ x: side, y: sy, sx: side, sy, tx: target.x, ty: target.y, t: 0, v: 0.22 + Math.random() * 0.12, node: target });
  }

  function draw(dt, t) {
    ctx.clearRect(0, 0, W, H);
    // edges
    ctx.lineWidth = 1;
    for (const [i, j] of edges) {
      const a = nodes[i], b = nodes[j];
      const g = Math.max(a.glow, b.glow);
      ctx.strokeStyle = g > 0.02 ? `rgba(${GOLD},${0.07 + g * 0.25})` : `rgba(${INK},0.07)`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    // packets
    for (let p = packets.length - 1; p >= 0; p--) {
      const k = packets[p]; k.t += k.v * dt;
      const a = nodes[k.a], b = nodes[k.b];
      if (k.t >= 1) {
        b.glow = 1;
        if (--k.hops > 0 && b.adj.length) { k.a = k.b; k.b = b.adj[(Math.random() * b.adj.length) | 0]; k.t = 0; }
        else { packets.splice(p, 1); continue; }
      }
      const x = a.x + (b.x - a.x) * k.t, y = a.y + (b.y - a.y) * k.t;
      const tx = a.x + (b.x - a.x) * Math.max(0, k.t - 0.18), ty = a.y + (b.y - a.y) * Math.max(0, k.t - 0.18);
      const grad = ctx.createLinearGradient(tx, ty, x, y);
      grad.addColorStop(0, `rgba(${GOLD},0)`); grad.addColorStop(1, `rgba(${GOLD},0.85)`);
      ctx.strokeStyle = grad; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = `rgba(${GOLD},1)`; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.29); ctx.fill();
    }
    // threats: red trace, caught short of the node
    for (let q = threats.length - 1; q >= 0; q--) {
      const h = threats[q]; h.t += h.v * dt;
      const stop = 0.9;
      const tt = Math.min(h.t, stop);
      h.x = h.sx + (h.tx - h.sx) * tt; h.y = h.sy + (h.ty - h.sy) * tt;
      const back = Math.max(0, tt - 0.12);
      const bx = h.sx + (h.tx - h.sx) * back, by = h.sy + (h.ty - h.sy) * back;
      const fade = h.t > stop ? Math.max(0, 1 - (h.t - stop) * 3) : 1;
      const grad = ctx.createLinearGradient(bx, by, h.x, h.y);
      grad.addColorStop(0, `rgba(${RED},0)`); grad.addColorStop(1, `rgba(${RED},${0.8 * fade})`);
      ctx.strokeStyle = grad; ctx.lineWidth = 1.4; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(h.x, h.y); ctx.stroke(); ctx.setLineDash([]);
      if (h.t >= stop && !h.caught) { h.caught = true; rings.push({ x: h.x, y: h.y, r: 2, a: 1 }); h.node.glow = 1; }
      if (fade <= 0) threats.splice(q, 1);
    }
    // catch rings
    for (let r = rings.length - 1; r >= 0; r--) {
      const g = rings[r]; g.r += 34 * dt; g.a -= 0.9 * dt;
      if (g.a <= 0) { rings.splice(r, 1); continue; }
      ctx.strokeStyle = `rgba(${GOLD},${g.a * 0.8})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, 6.29); ctx.stroke();
    }
    // nodes
    for (const nd of nodes) {
      nd.glow = Math.max(0, nd.glow - dt * 0.8);
      const tw = 0.35 + 0.15 * Math.sin(t * 0.0012 + nd.ph);
      if (nd.glow > 0.02 || nd.hub) {
        const g = Math.max(nd.glow, nd.hub ? 0.25 : 0);
        ctx.fillStyle = `rgba(${GOLD},${g * 0.18})`; ctx.beginPath(); ctx.arc(nd.x, nd.y, nd.r + 7 * g, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = nd.glow > 0.02 ? `rgba(${GOLD},${0.5 + nd.glow * 0.5})` : `rgba(${INK},${tw})`;
      ctx.beginPath(); ctx.arc(nd.x, nd.y, nd.r + (nd.hub ? 0.8 : 0), 0, 6.29); ctx.fill();
    }
  }

  let pAcc = 0, tAcc = 2.2;
  function frame(t) {
    raf = 0;
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    pAcc += dt; tAcc += dt;
    if (pAcc > 0.5 && packets.length < 9) { pAcc = 0; spawnPacket(); }
    if (tAcc > 3.4 && threats.length < 2) { tAcc = 0; spawnThreat(); }
    draw(dt, t);
    if (visible && !document.hidden && !reduce.matches) raf = requestAnimationFrame(frame);
  }
  function still() {
    // Reduced motion: one composed frame with a few signals in flight and one caught intrusion.
    for (let i = 0; i < 6; i++) { spawnPacket(); packets[i].t = 0.3 + Math.random() * 0.6; }
    spawnThreat(); threats[0].t = 0.6;
    draw(0, 0);
  }
  function start() {
    if (raf) cancelAnimationFrame(raf), raf = 0;
    build();
    if (reduce.matches) { still(); return; }
    last = 0; raf = requestAnimationFrame(frame);
  }
  const resume = () => { if (!raf && visible && !document.hidden && !reduce.matches) { last = 0; raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; resume(); }).observe(cv);
  document.addEventListener('visibilitychange', resume);
  reduce.addEventListener?.('change', start);
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(start, 150); });
  start();
})();
