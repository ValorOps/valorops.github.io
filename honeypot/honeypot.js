// valorops.dev Honeypot page: the decoy's own log, live.
// Reads the JSON named in <body data-feed> (the nemesiis-sensor-feed Cloudflare Worker):
// {status, since, updated, events:[{ts, src, asn, cc, kind: probe|exploit|post|artex, campaign, method, path, ua, markers[], attck[], note, known}]}
// src is "withheld-xxxxxx" when an address isn't published; the label stays the same for that source.
// Privacy: the decoy's own address, ports and location are never in the feed or on this page,
// and the Worker publishes hits 15 minutes late, floored to 10 minutes, with requests
// reduced to known shapes (no attacker-typed text).
(() => {
'use strict';
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hidden = ip => /^withheld-/.test(ip);
const defang = ip => hidden(ip) ? String(ip).replace('withheld-', 'withheld #') : String(ip || '').replace(/\.(?=[^.]*$)/, '[.]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FEED = document.body.dataset.feed;
const CAMPS = [
  {slug:'nemesiis', name:'IIS / ASP.NET', sub:'NemesIIS', cve:'CVE-2026-142748', tint:'rgba(255,95,87,.16)'},
  {slug:'fortimanager', name:'FortiManager', sub:'admin console', cve:'CVE-2026-147577', tint:'rgba(255,197,51,.14)'},
  {slug:'fortiweb', name:'FortiWeb', sub:'admin console', cve:'CVE-2026-142383', tint:'rgba(255,197,51,.14)'},
  {slug:'cisco-asa', name:'Cisco ASA', sub:'VPN portal', cve:'CVE-2026-131524', tint:'rgba(90,140,200,.16)'},
  {slug:'vcenter', name:'vCenter', sub:'web + directory', cve:'CVE-2026-123903', tint:'rgba(90,140,200,.16)'},
  {slug:'exchange-owa', name:'Exchange OWA', sub:'webmail', cve:'CVE-2026-145693', tint:'rgba(180,140,255,.14)'}];
const CAMP = Object.fromEntries(CAMPS.map(c => [c.slug, c]));
const KC = {probe:'#7d8fa6', exploit:'#ff5f57', post:'#d4af37', artex:'#b48cff'};
const KL = {probe:'Probe', exploit:'Exploit attempt', post:'Post-exploit', artex:'ARTEX'};
// Malware the sensor caught that matches a file researchers have published. The Worker sends only the id.
const KNOWN = {nmsloader:{name:'NmsLoader', file:'godpotato_loader.exe', sha:'99e2740d5b3ce0b2d3b72e624530c20a48343333288eee41fa0cdd830abfefd9', campaign:'nemesiis',
  what:'A loader that stays in the web server\'s memory instead of landing on disk. Researchers found that it switches off a Windows malware check (AMSI), decrypts a second program, and uses GodPotato to gain full control of the server.',
  links:[['Blackfish Security: teardown', 'https://blackfish-defended.com/research/nemesiis-fileless-stage2-turf-war/'], ['AlphaCTI: full attack chain', 'https://alphacti.us/research-nemesiis.html'], ['Delft Threat Intelligence Lab: report (PDF)', 'https://delftintellab.com/reports/nemesiis-exploitation-report.pdf']]}};
let regionName = cc => cc;
try { const dn = new Intl.DisplayNames(['en'], {type:'region'}); regionName = cc => { try { return dn.of(cc) || cc } catch (e) { return cc } }; } catch (e) {}

let ALL = [], EV = [], feed = null, filter = '', lastTs = 0, known = new Map(), mode = 'live', drip = [], hits = [], cur = null;
const q0 = new URLSearchParams(location.search).get('c'); if (q0 && CAMP[q0]) filter = q0;

// Attacker-controlled text (path, user agent, note, markers) is cleaned before display:
// control and bidi-override characters removed, length capped, links defanged so
// nothing typed at the decoy turns into a working link on this page. Rendering also escapes it.
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '')
  .slice(0, n).replace(/\bhttp(s?):\/\//gi, 'hxxp$1://').replace(/(hxxps?:\/\/[^\s/]+)/gi, m => m.replace(/\./g, '[.]'));
const norm = e => {
  const t = Date.parse(e.ts) || 0, c = CAMP[e.campaign] ? e.campaign : 'nemesiis';
  const note = clean(e.note, 300), req = (clean(e.method, 10) + ' ' + clean(e.path, 200)).trim() || note || '(request)';
  return {ts:e.ts, t, src:clean(e.src, 45), asn:clean(e.asn, 12), cc:clean(e.cc, 2).toUpperCase(), campaign:c, kind: KC[e.kind] ? e.kind : 'probe', req, known: Object.hasOwn(KNOWN, e.known) ? e.known : '',
    ua:clean(e.ua, 160), note, markers:(Array.isArray(e.markers) ? e.markers : []).slice(0, 6).map(m => clean(m, 60)),
    attck:(Array.isArray(e.attck) ? e.attck : []).filter(a => /^T\d{4}(\.\d{3})?$/.test(a)), country: e.cc ? regionName(clean(e.cc, 2).toUpperCase()) : hidden(e.src) ? 'Withheld' : 'Unknown'};
};
const where = e => hidden(e.src) ? 'address not published' : (e.asn || 'AS unknown') + ' · ' + e.country;
const r5 = t => new Date(Math.floor(t / 6e5) * 6e5); // the feed itself is floored to 10 min
const hhmm = t => r5(t).toTimeString().slice(0, 5);
const stamp = t => r5(t).toLocaleString(undefined, {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'});
const ago = t => { const s = (Date.now() - t) / 1e3; return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 172800 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' days ago' };
// The sensor checks in every 15 min even when nothing hits it, so a quiet log and a dead sensor look different.
const beat = () => { const u = feed && Date.parse(feed.updated); if (!u) return ''; const ok = Date.now() - u < 45 * 60e3;
  return `<span style="color:${ok ? '#4ade80' : '#ffc533'}">sensor ${ok ? 'checked in' : 'last seen'} ${ago(u)}</span>` };
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 1500) }

/* ---------- terminal ---------- */
const scr = $('screen');
const trim = () => { while (scr.children.length > 60) scr.firstElementChild.remove() };
const cursor = () => { scr.querySelectorAll('.cur').forEach(c => c.remove()); const l = scr.lastElementChild; if (l) l.insertAdjacentHTML('beforeend', ' <span class="cur"></span>') };
function raw(html, cls) { const d = document.createElement('div'); d.className = 'ln ' + (cls || ''); d.innerHTML = html || '&nbsp;'; scr.appendChild(d); trim(); cursor(); return d }
function typeInto(el, text, fast) {
  if (fast || reduced) { el.textContent = text; return }
  let i = 0; const n = Math.max(1, Math.round(text.length / 28));
  const step = () => { i = Math.min(text.length, i + n); el.textContent = text.slice(0, i); if (i < text.length) setTimeout(step, 18) }; step();
}
function line(e, fast) {
  const d = raw(`<span class="t">${hhmm(e.t)}</span>  <span class="K">${e.kind.toUpperCase()}</span><span class="cc">${esc(e.cc || '--')}</span> <span class="src">${esc(defang(e.src))}</span>  <span class="cp hide-s">${esc(e.campaign.padEnd(12, ' '))}</span> <span class="rq"></span>`, e.kind);
  typeInto(d.querySelector('.rq'), e.req, fast);
  const sub = (txt, cls) => { const go = () => { raw(esc(txt), 'sub ' + cls) }; fast ? go() : setTimeout(go, 450) };
  if (e.kind === 'exploit') { sub('↳ decoy answers as if it worked. Waiting for the next move…', ''); if (!fast && !reduced) { scr.classList.remove('glitch'); void scr.offsetWidth; scr.classList.add('glitch') } }
  if (e.kind === 'post') sub('↳ they believed it. Logged what they did next' + (e.note ? ': ' + e.note : '.'), 'post');
  if (e.kind === 'artex' && e.markers && e.markers.length) sub('↳ ARTEX markers: ' + e.markers.join(', '), '');
  cursor();
}
function boot() {
  scr.innerHTML = '';
  raw('<span style="color:#d4af37">decoy sensor</span> · six personas listening · ' + (feed && feed.status === 'live' ? '<span style="color:#4ade80">live</span>' : '<span style="color:#ffc533">standby</span>') + (beat() ? ' · ' + beat() : ''));
  raw('<span class="t">' + (filter ? 'showing ' + esc(CAMP[filter].name) + ' only · ' : '') + 'newest last · 15 min delay · times rounded to 10 min</span>');
  raw('');
  const recent = EV.slice(0, 16).reverse();
  recent.forEach(e => line(e, true));
  idle(true);
}
let idleShown = 0;
function idle(force) {
  if (mode !== 'live' || !EV.length) { if (!EV.length) raw('<span class="idle">no hits logged yet · listening…</span>', 'idle'); return }
  if (!force && Date.now() - idleShown < 3e5) return;
  if (Date.now() - EV[0].t < 36e5) return;
  idleShown = Date.now();
  raw(`<span class="idle">${hhmm(Date.now())}  ···      quiet · last hit ${ago(EV[0].t)} · still listening</span>${beat() ? ' <span class="idle">· </span>' + beat() : ''}`, 'idle');
}

/* ---------- side panel ---------- */
function board() {
  $('board').innerHTML = CAMPS.map(c => `<li><button type="button" data-c="${c.slug}" class="${filter === c.slug ? 'sel' : ''}" aria-pressed="${filter === c.slug}"><i></i>${esc(c.name)}<span>${ALL.filter(e => e.campaign === c.slug).length}</span></button></li>`).join('');
  $('allBtn').hidden = !filter;
}
$('board').addEventListener('click', ev => { const b = ev.target.closest('button[data-c]'); if (b) setFilter(filter === b.dataset.c ? '' : b.dataset.c) });
$('allBtn').addEventListener('click', () => setFilter(''));
function flash(slug) {
  const b = document.querySelector(`#board button[data-c="${slug}"]`), p = $('p-' + slug);
  [b, p].forEach(el => { if (!el) return; el.classList.add('hit'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('hit'), 1500) });
}
function watch(e) {
  if (!e) return;
  if (!cur || cur.src !== e.src) { const mine = EV.filter(x => x.src === e.src && x.t <= e.t); cur = {src:e.src, stages:new Set(mine.map(x => x.kind === 'artex' ? 'probe' : x.kind)), n:mine.length || 1} }
  else { cur.n++; cur.stages.add(e.kind === 'artex' ? 'probe' : e.kind) }
  const st = [['probe','Recon','#7d8fa6'], ['exploit','Exploit','#ff5f57'], ['post','Post','#d4af37']];
  $('wBody').innerHTML = `<div class="ip">${esc(defang(e.src))}</div><div class="who">${esc(where(e))}</div><div class="who">Going after <b style="color:var(--ink)">${esc(CAMP[e.campaign].name)}</b> · ${cur.n} request${cur.n > 1 ? 's' : ''}</div>
  <div class="chain">${st.map(([k, l, c]) => `<div style="--c:${c}" class="${cur.stages.has(k) ? 'on' : ''}">${l}</div>`).join('')}</div><div class="last">${esc(e.req)}</div>`;
}
const sc = $('scope'), sx = sc.getContext('2d');
function scope() {
  const dpr = Math.min(2, devicePixelRatio || 1), w = sc.clientWidth, h = 70, now = Date.now();
  if (sc.width !== Math.round(w * dpr)) { sc.width = Math.round(w * dpr); sc.height = h * dpr }
  sx.setTransform(dpr, 0, 0, dpr, 0, 0); sx.clearRect(0, 0, w, h); hits = hits.filter(x => now - x.t < 120000);
  sx.strokeStyle = 'rgba(236,238,241,.06)'; sx.lineWidth = 1;
  for (let y = 10; y < h; y += 20) { sx.beginPath(); sx.moveTo(0, y); sx.lineTo(w, y); sx.stroke() }
  sx.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const age = (1 - x / w) * 120000; let v = reduced ? 0 : Math.sin(now / 400 + x * .08) * 1.5;
    for (const p of hits) { const d = Math.abs((now - p.t) - age); if (d < 1400) v += (p.k === 'probe' ? 12 : p.k === 'exploit' ? 26 : 22) * Math.exp(-d / 350) }
    sx.lineTo(x, h - 14 - v);
  }
  sx.strokeStyle = '#d4af37'; sx.lineWidth = 1.5; sx.shadowColor = '#d4af37'; sx.shadowBlur = 8; sx.stroke(); sx.shadowBlur = 0;
  for (const p of hits) { const x = w * (1 - (now - p.t) / 120000); sx.fillStyle = KC[p.k]; sx.fillRect(x - 1, h - 6, 2, 4) }
  $('rate').textContent = mode === 'replay' ? 'replaying the log · ' + (rp ? stamp(rp.at) : '') : hits.filter(x => now - x.t < 60000).length + ' hits/min · ' + (feed && feed.status === 'live' ? 'live, checks every ' + (delay >= 120e3 ? Math.round(delay / 60e3) + ' min while quiet' : 'minute') : 'standby');
  if (!reduced || mode === 'replay') requestAnimationFrame(scope); else setTimeout(scope, 5000);
}

/* ---------- sections ---------- */
function strip() {
  const srcs = new Set(EV.map(e => e.src)), ex = EV.filter(e => e.kind === 'exploit' || e.kind === 'post').length, cc = new Set(EV.map(e => e.cc).filter(Boolean));
  const since = feed && feed.since ? new Date(feed.since).toLocaleDateString(undefined, {day:'numeric', month:'short'}) : '';
  const cells = [['live', 'Last hit', (EV.length ? ago(EV[0].t) : 'none yet') + (beat() ? `<small>${beat()}</small>` : '')], ['', 'Hits logged', EV.length + (since ? `<small>since ${since}</small>` : '')], ['', 'Unique attackers', srcs.size], ['', 'Exploit attempts', ex], ['', 'Countries', cc.size]];
  $('strip').innerHTML = cells.map(([k, l, v]) => `<div class="${k}"><div class="k">${l}</div><div class="v">${v}</div></div>`).join('');
}
function spark(slug) {
  const span = 48, b = new Array(span).fill(0), now = Date.now();
  ALL.forEach(e => { if (e.campaign !== slug) return; const hh = Math.floor((now - e.t) / 36e5); if (hh < span) b[span - 1 - hh]++ });
  const m = Math.max(1, ...b), pts = b.map((v, i) => `${(i / (span - 1) * 100).toFixed(1)},${(32 - v / m * 28).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>`;
}
function personas() {
  $('personas').innerHTML = CAMPS.map(c => {
    const d = ALL.filter(e => e.campaign === c.slug), deep = d.filter(e => e.kind !== 'probe').length;
    return `<article class="card persona" id="p-${c.slug}" style="--tint:${c.tint}"><div class="top"><div><h3>${c.name}</h3><div class="cve">${c.sub} · ${c.cve}</div></div><span class="led"></span></div>
    <div class="n">${d.length}<small>hits · ${deep} beyond recon</small></div><div style="color:${deep ? 'var(--red)' : 'var(--probe)'}" title="Hits per hour, last 48 hours">${spark(c.slug)}</div>
    <div class="meta"><span>last hit ${d.length ? ago(d[0].t) : 'never'}</span><a class="more" href="../intel/${c.slug}/">Campaign brief →</a></div></article>`;
  }).join('');
}
function funnel() {
  const by = k => new Set(EV.filter(e => e.kind === k).map(e => e.src)).size, p = new Set(EV.map(e => e.src)).size, x = by('exploit'), q = by('post');
  const st = [['Showed up', p, 'Sent anything at all to one of the six decoys', 'var(--probe)'], ['Tried the exploit', x, 'Sent a real exploit request for the CVE', 'var(--red)'], ['Kept going', q, 'Believed it worked, then uploaded malware or ran commands', 'var(--gold)']];
  $('funnel').innerHTML = st.map(([t, n, s, c], i) => `<div class="card fstage"><div class="eyebrow" style="color:${c}">Stage ${i + 1}</div><div class="n">${n}</div><h3 style="font-size:1rem;margin-top:6px">${t}</h3><p>${s}</p><div class="bar"><i style="background:${c}" data-w="${p ? (n / p * 100).toFixed(1) : 0}%"></i></div>${i < 2 && n ? `<span class="drop">${Math.round(st[i + 1][1] / n * 100)}% continue →</span>` : ''}</div>`).join('');
  requestAnimationFrame(() => document.querySelectorAll('#funnel .bar i').forEach(i => i.style.width = i.dataset.w));
}
function sessions() {
  const by = {}; EV.forEach(e => (by[e.src] = by[e.src] || []).push(e));
  const score = a => (a.some(e => e.kind === 'post') ? 1e6 : 0) + (a.some(e => e.kind === 'exploit') ? 1e3 : 0) + Math.min(a.length, 50);
  const best = Object.values(by).sort((a, b) => score(b) - score(a) || b[0].t - a[0].t).slice(0, 3);
  if (!best.length) { $('sessions').innerHTML = '<p class="empty">No attackers yet. The first one shows up here.</p>'; return }
  $('sessions').innerHTML = best.map((a, i) => {
    const grp = []; a.slice().reverse().forEach(x => { const g = grp[grp.length - 1]; if (g && g.e.req === x.req && g.e.kind === x.kind) { g.n++; g.last = x } else grp.push({e:x, n:1, last:x}) });
    const steps = grp.slice(-5), e = a[0], more = grp.slice(0, -5).reduce((s, g) => s + g.n, 0);
    return `<article class="card sess"><div class="who"><span class="ip">${esc(defang(e.src))}</span><span class="tag k-${a.some(x => x.kind === 'exploit') ? 'exploit' : 'probe'}">${esc(CAMP[e.campaign].name)}</span></div><div class="asn">${esc(where(e))} · ${a.length} request${a.length > 1 ? 's' : ''}</div>
    <ol data-sess="${i}">${more > 0 ? `<li class="on more" style="--c:var(--line-2)">… ${more} earlier request${more > 1 ? 's' : ''}</li>` : ''}${steps.map(({e:x, n, last}) => `<li style="--c:${KC[x.kind]}"><b>${KL[x.kind]}${n > 1 ? ' ×' + n : ''}</b> · ${stamp(x.t)}${n > 1 && stamp(last.t) !== stamp(x.t) ? ' to ' + stamp(last.t) : ''}<br><code>${esc(x.req.length > 140 ? x.req.slice(0, 140) + '…' : x.req)}</code></li>`).join('')}</ol>
    <button class="btn" type="button" data-replay="${i}">▶ Replay this attacker</button></article>`;
  }).join('');
  for (let i = 0; i < best.length; i++) replaySess(i, true);
}
$('sessions').addEventListener('click', ev => { const b = ev.target.closest('[data-replay]'); if (b) replaySess(b.dataset.replay) });
function replaySess(i, instant) {
  const li = [...document.querySelectorAll(`[data-sess="${i}"] li:not(.more)`)];
  li.forEach(l => l.classList.remove('on'));
  li.forEach((l, k) => setTimeout(() => l.classList.add('on'), instant || reduced ? 0 : 300 + k * 900));
}
function intel() {
  const cnt = f => { const m = {}; EV.forEach(e => { const k = f(e); m[k] = (m[k] || 0) + 1 }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 6) };
  const lb = rows => { const mx = rows[0] ? rows[0][1] : 1; return rows.length ? rows.map(([n, c]) => `<li><span class="nm">${esc(n)}</span><span class="ct">${c}</span><span class="b"><i style="width:${c / mx * 100}%"></i></span></li>`).join('') : '<li class="empty">Nothing yet</li>' };
  $('lbCountry').innerHTML = lb(cnt(e => e.country)); $('lbAsn').innerHTML = lb(cnt(e => e.asn || (hidden(e.src) ? 'Withheld' : 'Unknown')));
  const grid = Array.from({length:7}, () => new Array(24).fill(0)); EV.forEach(e => { const t = new Date(e.t); grid[t.getDay()][t.getHours()]++ });
  const mx = Math.max(1, ...grid.flat()), days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  $('heat').innerHTML = grid.map((r, i) => `<em>${days[i]}</em>` + r.map((v, h) => `<span title="${days[i]} ${h}:00, ${v} hit${v === 1 ? '' : 's'}" style="background:rgba(255,95,87,${v ? (.15 + v / mx * .8).toFixed(2) : .05})"></span>`).join('')).join('') + '<em></em>' + Array.from({length:24}, (_, h) => `<em style="text-align:center">${h % 6 ? '' : h}</em>`).join('');
  const at = {}; EV.forEach(e => e.attck.forEach(a => at[a] = (at[a] || 0) + 1));
  const al = Object.entries(at).sort((a, b) => b[1] - a[1]);
  $('attck').innerHTML = al.length ? al.map(([k, v]) => `<span>${esc(k)}<b>${v}</b></span>`).join('') : '<span>none yet</span>';
}
function row(e) {
  const kn = known.get(e.src);
  return `<tr><td class="m">${stamp(e.t)}</td><td class="m">${esc(defang(e.src))}${kn ? `<span class="intree" title="In the ${esc([...kn].map(k => CAMP[k] ? CAMP[k].name : k).join(', '))} tracker">in tracker</span>` : ''}<br><span style="color:var(--ink-dim);font-family:var(--sans)">${esc(hidden(e.src) ? 'address not published' : (e.cc || '--') + ' · ' + (e.asn || 'AS unknown'))}</span></td><td><span class="tag k-${e.kind}">${KL[e.kind]}</span><br><a class="tg" href="../intel/${e.campaign}/" style="font-size:13px">${esc(CAMP[e.campaign].name)}</a></td><td class="m"><div class="rq">${esc(e.req)}</div>${e.ua ? `<div style="color:var(--ink-dim);font-size:12px;margin-top:3px">${esc(e.ua)}</div>` : ''}${e.known ? `<a class="tg" href="#known" style="font-size:12px">Matches ${esc(KNOWN[e.known].name)}</a>` : ''}</td><td class="m hide-s">${e.attck.map(t => `<a class="tg" href="https://attack.mitre.org/techniques/${esc(t.replace('.', '/'))}/" target="_blank" rel="noopener">${esc(t)}</a>`).join(' ')}</td></tr>`;
}
function knownTools() {
  const rows = Object.entries(KNOWN).map(([id, k]) => ({k, d:EV.filter(e => e.known === id)})).filter(x => x.d.length);
  $('known').hidden = !rows.length;
  $('knownList').innerHTML = rows.map(({k, d}) => { const n = new Set(d.map(e => e.src)).size; return `<article class="card known"><div class="eyebrow">${esc(CAMP[k.campaign].sub)} · ${esc(CAMP[k.campaign].cve)}</div><h3>${esc(k.name)}</h3><p>${esc(k.what)}</p>
    <p><b>Caught here:</b> uploaded ${d.length} time${d.length > 1 ? 's' : ''} by ${n} source${n > 1 ? 's' : ''}, last ${ago(d[0].t)}.</p>
    <dl><dt>File name</dt><dd>${esc(k.file)}</dd><dt>SHA-256</dt><dd>${esc(k.sha)}</dd></dl>
    <p class="refs">${k.links.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}<a href="../intel/${k.campaign}/">Campaign brief</a></p></article>` }).join('');
}
let shown = 25;
function table() {
  $('rows').innerHTML = EV.length ? EV.slice(0, shown).map(row).join('') : '<tr><td colspan="5" class="empty">No hits yet.</td></tr>';
  $('moreRows').hidden = EV.length <= shown; $('moreRows').textContent = 'Show ' + Math.min(50, EV.length - shown) + ' more of ' + (EV.length - shown) + ' remaining';
}
$('moreRows').addEventListener('click', () => { shown += 50; table() });
function sections() { strip(); personas(); funnel(); sessions(); knownTools(); intel(); table(); board() }

/* ---------- filter, live polling, replay ---------- */
function setFilter(c) {
  filter = c; EV = c ? ALL.filter(e => e.campaign === c) : ALL;
  const u = new URL(location.href); if (c) u.searchParams.set('c', c); else u.searchParams.delete('c'); history.replaceState(null, '', u);
  $('ttl').textContent = 'decoy :: tail -f events.log' + (c ? ' | grep ' + c : '');
  if (mode === 'replay') setMode('live'); else boot();
  cur = null; watch(EV[0]); sections();
}
function onEvent(e, fast) { line(e, fast); flash(e.campaign); watch(e); hits.push({t:Date.now(), k:e.kind}) }
function pump() {
  if (mode === 'live' && drip.length) {
    const e = drip.shift(); if (!filter || e.campaign === filter) onEvent(e);
    const tb = $('rows'); if (!filter || e.campaign === filter) { tb.insertAdjacentHTML('afterbegin', row(e)); tb.firstElementChild.classList.add('new'); if (tb.children.length > shown) tb.lastElementChild.remove() }
    if (!drip.length) { strip(); personas(); funnel(); sessions(); knownTools(); intel(); board() }
  }
  setTimeout(pump, drip.length > 20 ? 250 : 900);
}
let pollT = null;
async function load(first) {
  let f = null; prevTs = lastTs;
  try { f = await (await fetch(FEED + (FEED.includes('?') ? '&' : '?') + 't=' + Date.now(), {cache:'no-store'})).json() } catch (e) {}
  if (f) feed = f;
  const live = feed && feed.status === 'live';
  $('state').textContent = !feed ? 'Feed unavailable' : live ? 'Live' : 'Standby';
  const evs = (f && Array.isArray(f.events) ? f.events : []).map(norm).filter(e => e.t).sort((a, b) => b.t - a.t);
  if (first) {
    ALL = evs; lastTs = ALL[0] ? ALL[0].t : 0; EV = filter ? ALL.filter(e => e.campaign === filter) : ALL;
    boot(); watch(EV[0]); sections();
    if (!feed) raw('<span style="color:#ff5f57">feed unreachable · retrying in a minute</span>');
  } else if (f) {
    const fresh = evs.filter(e => e.t > lastTs).sort((a, b) => a.t - b.t);
    if (fresh.length) { lastTs = fresh[fresh.length - 1].t; ALL = evs; EV = filter ? ALL.filter(e => e.campaign === filter) : ALL; drip.push(...fresh) }
    else idle();
  }
  // Poll politely: every minute while hits are arriving, slowing to every 5 minutes
  // when the feed is quiet, and not at all while the tab is hidden.
  gotNew = !!(f && !first && evs.some(e => e.t > prevTs));
  delay = !f || first ? 60e3 : gotNew ? 60e3 : Math.min(300e3, delay * 1.5);
  clearTimeout(pollT); if (!document.hidden) pollT = setTimeout(load, delay);
}
let delay = 60e3, gotNew = false, prevTs = 0;
document.addEventListener('visibilitychange', () => {
  clearTimeout(pollT);
  if (!document.hidden) { delay = 60e3; pollT = setTimeout(load, 1500) }
});
let rp = null;
function setMode(m) {
  mode = m; $('mLive').classList.toggle('on', m === 'live'); $('mReplay').classList.toggle('on', m === 'replay');
  $('mLive').setAttribute('aria-pressed', m === 'live'); $('mReplay').setAttribute('aria-pressed', m === 'replay');
  if (m === 'replay') {
    const list = EV.slice().sort((a, b) => a.t - b.t);
    if (!list.length) { toast('Nothing to replay yet'); return setMode('live') }
    const span = Math.max(1, list[list.length - 1].t - list[0].t);
    rp = {list, i:0, t0:performance.now(), start:list[0].t, speed:span / 60000, at:list[0].t};
    scr.innerHTML = ''; raw('<span style="color:#d4af37">replaying the whole log in about a minute</span>'); raw('');
    runReplay();
  } else { rp = null; boot() }
}
function runReplay() {
  if (!rp || mode !== 'replay') return;
  rp.at = rp.start + (performance.now() - rp.t0) * rp.speed; let n = 0;
  while (rp.i < rp.list.length && rp.list[rp.i].t <= rp.at && n < 3) { onEvent(rp.list[rp.i++], true); n++ }
  if (rp.i >= rp.list.length) { raw('<span style="color:#d4af37">end of log · back to live</span>'); setTimeout(() => { if (mode === 'replay') setMode('live') }, 2500); rp = null; return }
  setTimeout(runReplay, 70);
}
$('mLive').addEventListener('click', () => setMode('live'));
$('mReplay').addEventListener('click', () => setMode(mode === 'replay' ? 'live' : 'replay'));

$('copyIps').addEventListener('click', async () => {
  const ips = [...new Set(EV.filter(e => e.kind !== 'probe' && !hidden(e.src)).map(e => e.src))];
  if (!ips.length) return toast('No exploit sources yet');
  try { await navigator.clipboard.writeText(ips.join('\n')); toast(ips.length + ' IPs copied') } catch (e) { toast('Copy blocked by the browser') }
});
$('feedLink').href = FEED;

async function loadKnown() {
  await Promise.all(CAMPS.map(async c => {
    try { (await (await fetch('../intel/' + c.slug + '/data.json')).json()).forEach(r => { if (/ipv4|ip_port/.test(r.t)) { const ip = String(r.v).split(':')[0]; if (!known.has(ip)) known.set(ip, new Set()); known.get(ip).add(c.slug) } }) } catch (e) {}
  }));
}
loadKnown().then(() => load(true)).then(() => { requestAnimationFrame(scope); pump() });
setInterval(() => { if (EV.length) strip() }, 30000);
})();
