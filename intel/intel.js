(() => {
  const CAMPAIGNS = [{
    slug: 'nemesiis', title: 'NemesIIS and ARTEX', status: 'active', statusLabel: 'Active',
    cve: 'CVE-2026-142748', cvss: '9.8', updated: '15 Dec 2026',
    summary: 'Pre-auth code injection in ASP.NET on IIS, mass-exploited within hours of the 8 Dec patch. ARTEX agentic framework seen in follow-on activity.',
    tags: 'iis asp.net .net framework microsoft rce webshell machinekey viewstate artex agentic godpotato',
    links: [['Brief', 'nemesiis/', true], ['Attack flow', 'nemesiis/flow/'], ['Indicator tracker', 'nemesiis/iocs/'], ['CSV', 'nemesiis/iocs.csv']]
  }, {
    slug: 'fortimanager', title: 'FortiManager authentication bypass', status: 'active', statusLabel: 'Active',
    cve: 'CVE-2026-147577', cvss: '9.6', updated: '15 Dec 2026',
    summary: 'No-login code execution on the console that manages FortiGate fleets. Exploited on FortiManager 8.0.1 to 8.0.2 and 7.6.8; fixed in 8.0.3 and 7.6.9.',
    tags: 'fortinet fortimanager fortianalyzer fortigate firewall auth bypass cwe-287 msp a_auth_keys',
    links: [['Brief', 'fortimanager/', true], ['Attack flow', 'fortimanager/flow/'], ['Indicator tracker', 'fortimanager/iocs/'], ['CSV', 'fortimanager/iocs.csv']]
  }];
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = v => String(v || '').trim().toLowerCase().replace(/\[\.\]|\(\.\)/g, '.').replace(/^hxxp/, 'http');
  const host = v => norm(v).replace(/^https?:\/\//, '').split(/[/:?]/)[0];
  const isIoc = t => /^\d{1,3}(\.\d{1,3}){3}(:\d+)?$|^[a-f0-9]{32}$|^[a-f0-9]{40}$|^[a-f0-9]{64}$|^https?:\/\//.test(t);
  let idx = null, active = 0;
  const out = $('out'), q = $('q');

  async function loadIdx() {
    if (idx) return idx;
    idx = new Map();
    for (const c of CAMPAIGNS) {
      try {
        const d = await (await fetch(c.slug + '/data.json')).json();
        d.forEach(r => { const k = r.t === 'ip_port' ? host(r.v) : norm(r.v); if (!idx.has(k)) idx.set(k, []); idx.get(k).push({ c, r }); });
      } catch (e) { /* tracker data unavailable: campaign search still works */ }
    }
    return idx;
  }
  const icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8.4 8 9 4.6-.6 8-4.5 8-9V6z"/></svg>';
  function rowHtml(c, i) {
    return `<a class="row${i === active ? ' on' : ''}" href="${esc(c.links[0][1])}" data-i="${i}">
      <span class="ico">${icon}</span>
      <span><span class="rt">${esc(c.title)}</span><span class="rs" style="display:block"><code>${esc(c.cve)}</code> · CVSS ${esc(c.cvss)} · updated ${esc(c.updated)}</span><span class="rs" style="display:block">${esc(c.summary)}</span></span>
      <span class="chip ${c.status === 'active' ? 'active' : c.status === 'monitoring' ? 'mon' : 'closed'}">${esc(c.statusLabel)}</span></a>
      <div class="links">${c.links.map(([l, h, p]) => `<a class="lk${p ? ' p' : ''}" href="${esc(h)}">${esc(l)}</a>`).join('')}</div>`;
  }
  let shown = CAMPAIGNS;
  function render() {
    const t = q.value.trim();
    const toks = t.split(/[\s,;]+/).map(norm).filter(Boolean);
    if (toks.length && toks.every(isIoc)) return checkIocs(toks);
    const s = t.toLowerCase();
    shown = CAMPAIGNS.filter(c => !s || [c.title, c.cve, c.summary, c.tags].join(' ').toLowerCase().includes(s));
    if (active >= shown.length) active = 0;
    out.innerHTML = `<div class="sec">${s ? 'Matching campaigns' : 'Tracked campaigns'}</div><div class="rows">` +
      (shown.length ? shown.map(rowHtml).join('') : `<div class="empty">No campaign matches "${esc(t)}". Paste an IP or hash to check it against every tracker.</div>`) + '</div>';
  }
  async function checkIocs(toks) {
    out.innerHTML = '<div class="sec">Checking indicators</div><div class="rows"><div class="empty">Loading tracker data…</div></div>';
    const m = await loadIdx();
    const res = toks.map(t => [t, m.get(t) || m.get(host(t))]);
    const hits = res.filter(r => r[1]).length;
    out.innerHTML = `<div class="sec">${hits} of ${res.length} found in tracked campaigns</div><div class="rows">` + res.map(([t, h]) => h
      ? `<div class="hit"><code>${esc(t)}</code><div class="rs">${esc([...new Set(h.map(x => `${x.c.title}: ${x.r.s}, ${x.r.f} confidence`))].join(' | '))}</div><div class="links" style="padding:8px 0 0"><a class="lk" href="${esc(h[0].c.links[2][1])}">Open tracker</a></div></div>`
      : `<div class="empty"><code style="font:12px var(--mono)">${esc(t)}</code> is not in any tracker. A miss is not a clean bill of health.</div>`).join('') + '</div>';
  }
  q.addEventListener('input', render);
  q.addEventListener('keydown', e => {
    if (!shown.length) return;
    if (e.key === 'ArrowDown') { active = (active + 1) % shown.length; render(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { active = (active - 1 + shown.length) % shown.length; render(); e.preventDefault(); }
    if (e.key === 'Enter') { const a = out.querySelector('.row.on'); if (a) location.href = a.href; }
  });
  document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); } });
    render();
})();
