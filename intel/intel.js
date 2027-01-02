(() => {
  const CAMPAIGNS = [{
    slug: 'nemesiis', short: 'NemesIIS', title: 'NemesIIS and ARTEX', status: 'active',
    cve: 'CVE-2026-142748', cvss: '9.8', updated: '1 Jan 2027', checked: '1 Jan 2027',
    summary: 'Pre-auth code injection in ASP.NET on IIS, mass-exploited within hours of the 8 Dec patch. ARTEX agentic framework seen in follow-on activity.',
    tags: 'iis asp.net .net framework microsoft rce webshell machinekey viewstate artex agentic godpotato worm autohunt tdagent gunlib happyqq nmss ransomware',
    links: [['Brief', 'nemesiis/', true], ['Attack flow', 'nemesiis/flow/'], ['Indicator tracker', 'nemesiis/iocs/'], ['Honeypot sensor', '../honeypot/'], ['CSV', 'nemesiis/iocs.csv']]
  }, {
    slug: 'papercut', short: 'PaperCut', title: 'PaperCut NG/MF zero-day chain', status: 'active',
    cve: 'CVE-2026-160619', cvss: '9.2', updated: '2 Jan 2027', checked: '2 Jan 2027',
    summary: 'Attackers chained up to four unpatched flaws to run code on internet-facing print servers, and a Monero crew was using its own route by 25 Dec. Fixed in 26.0.8 and 25.0.15; version 24 gets no fix. CISA KEV, due 2 Jan.',
    tags: 'papercut ng mf print server printing zero-day cve-2026-160620 cve-2026-160621 cve-2026-160616 cve-2026-160617 cve-2026-160618 cve-2026-150054 cve-2026-94182 deserialization monero miner xmrig p2s kdev edgeupdsvc wincachesync 9191 lupovis esentire kev education school',
    links: [['Brief', 'papercut/', true], ['Attack flow', 'papercut/flow/'], ['Indicator tracker', 'papercut/iocs/'], ['CSV', 'papercut/iocs.csv']]
  }, {
    slug: 'halopsa', short: 'HaloPSA', title: 'HaloPSA Halo2Shell takeover', status: 'active',
    cve: 'CVE-2026-160777', cvss: '9.8', updated: '2 Jan 2027', checked: '2 Jan 2027',
    summary: 'One anonymous ticket request leads to full control of a self-hosted HaloPSA server and the client secrets in it. Exploited within 12 hours of the public exploit. Fixed in 2.250.115 and 2.264.9. CISA KEV, due 3 Jan.',
    tags: 'halo halopsa halo2shell haloitsm psa msp ticketing cve-2026-160778 slack import sql wkhtmltoimage system huntress lupovis monero miner self-hosted kev iis sentitems raven',
    links: [['Brief', 'halopsa/', true], ['Attack flow', 'halopsa/flow/'], ['Indicator tracker', 'halopsa/iocs/'], ['CSV', 'halopsa/iocs.csv']]
  }, {
    slug: 'f5-apm', short: 'F5 BIG-IP APM', title: 'F5 BIG-IP APM code execution', status: 'active',
    cve: 'CVE-2026-145717', cvss: '9.8', updated: '2 Jan 2027', checked: '2 Jan 2027',
    summary: 'One request with no login runs code on BIG-IP devices that publish virtual desktops. Used on 27 Dec to add a hidden admin and open a shell in three seconds; some intruders patch the hole behind them. Hotfixes are out. CISA KEV, was due 12 Dec.',
    tags: 'f5 big-ip bigip apm access policy manager vdi vmware view horizon tmm irule samlart jwt ldapservicesso winsync wocplugin k000163963 k000164487 lupovis rhysida kev edge',
    links: [['Brief', 'f5-apm/', true], ['Attack flow', 'f5-apm/flow/'], ['Indicator tracker', 'f5-apm/iocs/'], ['CSV', 'f5-apm/iocs.csv']]
  }, {
    slug: 'netscaler', short: 'Citrix NetScaler', title: 'Citrix NetScaler session theft', status: 'active',
    cve: 'CVE-2026-19490', cvss: '9.3', updated: '2 Jan 2027', checked: '2 Jan 2027',
    summary: 'A SAML flaw hands out sessions with no login. One operator took 94 in eight seconds on 24 Dec, and others have since downloaded the target list. Run 14.1-73.64 or 13.1-64.43 and end every session after the upgrade. In CISA KEV.',
    tags: 'citrix netscaler adc gateway saml sso single sign-on auth bypass cwe-288 storefront clientless vpn nsc_aaac anonymous ctx696939 ctx697390 cve-2026-88771 cve-2026-88772 cve-2026-88773 cve-2026-141110 socradar bishop fox previdian kev edge',
    links: [['Brief', 'netscaler/', true], ['Attack flow', 'netscaler/flow/'], ['Indicator tracker', 'netscaler/iocs/'], ['CSV', 'netscaler/iocs.csv']]
  }, {
    slug: 'ios-d0wnp0ur', short: 'iOS 27 Safari', title: 'iOS 27 Safari flaw and the d0wnp0ur kit', status: 'active',
    cve: 'CVE-2026-132519', cvss: '8.8', updated: '2 Jan 2027', checked: '2 Jan 2027',
    summary: 'Opening a web page can be enough on iOS 27.0 to 27.2.1. Attackers had a public Safari exploit on live sites within about 14 hours. Unreliable so far, with no confirmed data theft. Update to 27.3.1 or later.',
    tags: 'apple ios ipados iphone ipad safari webkit d0wnp0ur downpour exploit kit cve-2026-113897 darksword cookies session mobile mdm lockdown mode iverify report uri 27.3 27.3.1 26.7.4 drive-by',
    links: [['Brief', 'ios-d0wnp0ur/', true], ['Attack flow', 'ios-d0wnp0ur/flow/'], ['Indicator tracker', 'ios-d0wnp0ur/iocs/'], ['CSV', 'ios-d0wnp0ur/iocs.csv']]
  }, {
    slug: 'fortimanager', short: 'FortiManager', title: 'FortiManager authentication bypass', status: 'exploitable',
    cve: 'CVE-2026-147577', cvss: '9.6', updated: '23 Dec 2026', checked: '23 Dec 2026',
    summary: 'No-login code execution on the console that manages FortiGate fleets. Exploited on FortiManager 8.0.1 to 8.0.2 and 7.6.8; fixed in 8.0.3 and 7.6.9.',
    tags: 'fortinet fortimanager fortianalyzer fortigate firewall auth bypass cwe-287 msp a_auth_keys',
    links: [['Brief', 'fortimanager/', true], ['Attack flow', 'fortimanager/flow/'], ['Indicator tracker', 'fortimanager/iocs/'], ['Honeypot sensor', '../honeypot/?c=fortimanager'], ['CSV', 'fortimanager/iocs.csv']]
  }, {
    slug: 'softseal', short: 'SoftSeal', title: 'SoftSeal: Microsoft 365 email spoofing', status: 'exploitable',
    cve: 'ADV260002', cvss: '', updated: '20 Dec 2026', checked: '20 Dec 2026',
    summary: 'Attacker Microsoft 365 tenants forged mail from 101 brands that passed SPF, DMARC and ARC, signed by Microsoft. Any domain that authorizes Microsoft 365 in SPF could be spoofed.',
    tags: 'microsoft 365 m365 exchange online email spoofing phishing spf dmarc arc dkim inbound connector enhanced filtering guardio softseal adv260002 github',
    links: [['Brief', 'softseal/', true], ['Attack flow', 'softseal/flow/'], ['Indicator tracker', 'softseal/iocs/'], ['CSV', 'softseal/iocs.csv']]
  }, {
    slug: 'exchange-owa', short: 'Exchange OWA', title: 'Exchange OWA zero-day', status: 'exploitable',
    cve: 'CVE-2026-145693', cvss: '9.3', updated: '20 Dec 2026', checked: '20 Dec 2026',
    summary: 'One crafted email runs script in the reader\'s Outlook Web Access session on on-prem Exchange. Exploited, no patch, mitigation only; Exchange 2016 and 2019 will never be fixed.',
    tags: 'microsoft exchange server se 2016 2019 owa outlook web access xss cwe-79 spoofing zero-day eems eomt csp m2 cve-2026-42897 ta488 owareaper void blizzard laundry bear proofpoint kev',
    links: [['Brief', 'exchange-owa/', true], ['Attack flow', 'exchange-owa/flow/'], ['Indicator tracker', 'exchange-owa/iocs/'], ['Honeypot sensor', '../honeypot/?c=exchange-owa'], ['CSV', 'exchange-owa/iocs.csv']]
  }, {
    slug: 'vcenter', short: 'vCenter', title: 'VMware vCenter directory auth bypass', status: 'active',
    cve: 'CVE-2026-123903', cvss: '9.8', updated: '31 Dec 2026', checked: '1 Jan 2027',
    summary: 'A failed login to vCenter\'s directory service leaves the attacker with SSO admin rights. Exploited five days after the 24 Nov patch to plant a rogue admin and steal the SAML signing key. A third vCenter flaw, CVE-2026-149566, was listed as exploited on 30 Dec and needs a newer build.',
    tags: 'vmware broadcom vcenter vsphere vcf vmdir vmware directory service sso single sign-on ldap srp auth bypass golden saml sts svcmon service monitor vmsa-2026-0011 vmsa-2026-0012 cve-2026-123890 cve-2026-149566 hive pro ai-assisted kev esxi',
    links: [['Brief', 'vcenter/', true], ['Attack flow', 'vcenter/flow/'], ['Indicator tracker', 'vcenter/iocs/'], ['CSV', 'vcenter/iocs.csv']]
  }, {
    slug: 'fortiweb', short: 'FortiWeb', title: 'FortiWeb GUI authentication bypass', status: 'exploitable',
    cve: 'CVE-2026-142383', cvss: '9.8', updated: '1 Jan 2027', checked: '1 Jan 2027',
    summary: 'One unauthenticated request to the FortiWeb admin GUI acts as the built-in admin. Exploited from 15 Dec to plant backdoor admins that survive the patch; one intruder stole the WAF config and signed in to internal apps. CISA KEV, due 19 Dec.',
    tags: 'fortinet fortiweb waf web application firewall path traversal cwe-22 auth bypass fwbcgi backdoor admin fg-ir-26-280 lava security cve-2025-64446 kev',
    links: [['Brief', 'fortiweb/', true], ['Attack flow', 'fortiweb/flow/'], ['Indicator tracker', 'fortiweb/iocs/'], ['CSV', 'fortiweb/iocs.csv']]
  }, {
    slug: 'cisco-asa', short: 'Cisco ASA', title: 'Cisco ASA and FTD VPN code execution', status: 'exploitable',
    cve: 'CVE-2026-131524', cvss: '10.0', updated: '30 Dec 2026', checked: '30 Dec 2026',
    summary: 'No-login code execution as root through the remote-access VPN web server on ASA and FTD firewalls. Exploited since November; the fix shipped quietly in September, but four more VPN flaws need the December builds. CISA KEV, due 19 Dec.',
    tags: 'cisco asa ftd secure firewall threat defense firepower anyconnect ssl vpn webvpn ikev2 remote access heap overflow cwe-122 rce root cscwu17860 cve-2026-131525 cve-2026-131526 cve-2026-131527 cve-2026-131529 hardening release kev',
    links: [['Brief', 'cisco-asa/', true], ['Attack flow', 'cisco-asa/flow/'], ['Indicator tracker', 'cisco-asa/iocs/'], ['CSV', 'cisco-asa/iocs.csv']]
  }, {
    slug: 'veeam-vspc', short: 'Veeam console', title: 'Veeam Service Provider Console takeover', status: 'exploitable',
    cve: 'CVE-2026-58073', cvss: '9.5', updated: '30 Dec 2026', checked: '30 Dec 2026',
    summary: 'Two flaws chain to no-login code execution on the console MSPs use to manage client backups. Exploited since at least November, including in AI-agent campaigns in Italy. Fixed in 9.3.0.35057, but stolen agent certificates are not revoked. CISA KEV, due 19 Dec.',
    tags: 'veeam vspc service provider console availability console vac backup msp cloud connect cve-2026-58072 cve-2026-58067 cve-2026-58071 kb4893 agent impersonation certificate path traversal cwe-22 rce 9999 6180 bishop fox n-able csirt italia artex ai agents kev ransomware',
    links: [['Brief', 'veeam-vspc/', true], ['Attack flow', 'veeam-vspc/flow/'], ['Indicator tracker', 'veeam-vspc/iocs/'], ['CSV', 'veeam-vspc/iocs.csv']]
  }, {
    slug: 'nodejs', short: 'Node.js', title: 'Node.js 26 JSON.parse memory corruption', status: 'exploitable',
    cve: 'CVE-2026-143945', cvss: '9.8', updated: '18 Dec 2026', checked: '18 Dec 2026',
    summary: 'Deeply nested, malformed JSON corrupts memory in Node.js 26 even when the SyntaxError is caught. Anyone who can send JSON can crash the app; one reported exploit ran code. No attacks reported. Fixed in 26.15.1.',
    tags: 'node node.js nodejs javascript v8 json.parse json use-after-free memory corruption dos rce 26.15.1 openjs npm express',
    links: [['Brief', 'nodejs/', true], ['Attack flow', 'nodejs/flow/'], ['Indicator tracker', 'nodejs/iocs/'], ['CSV', 'nodejs/iocs.csv']]
  }];
  // status: 'active' = exploitation ongoing, checked daily; 'exploitable' = still exploitable on unpatched
  // systems but no longer actively tracked; 'closed' = no longer a meaningful risk.
  const CHIP = { active: 'active', exploitable: 'mon', closed: 'closed' };
  const LABEL = { active: 'Active', exploitable: 'Still exploitable', closed: 'Closed' };
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = v => String(v || '').trim().toLowerCase().replace(/\[\.\]|\(\.\)/g, '.').replace(/^hxxp/, 'http');
  const host = v => norm(v).replace(/^https?:\/\//, '').split(/[/:?]/)[0];
  const isIoc = t => /^\d{1,3}(\.\d{1,3}){3}(:\d+)?$|^[a-f0-9]{32}$|^[a-f0-9]{40}$|^[a-f0-9]{64}$|^https?:\/\/|^([a-z0-9-]+\.)+[a-z]{2,}$/.test(t);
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
  // Palette rows are compact (title, id, status); the full detail lives on the cards below.
  function rowHtml(c, i) {
    return `<a class="row sm${i === active ? ' on' : ''}" href="${esc(c.links[0][1])}" data-i="${i}">
      <span><span class="rt">${esc(c.title)}</span><span class="rs"><code>${esc(c.cve)}</code>${c.cvss ? ` · CVSS ${esc(c.cvss)}` : ''} · updated ${esc(c.updated)}</span></span>
      <span class="chip ${CHIP[c.status] || 'closed'}">${esc(LABEL[c.status] || c.status)}</span></a>`;
  }
  const ORDER = { active: 0, exploitable: 1, closed: 2 };
  const when = c => new Date(c.updated).getTime() || 0;
  // Active first, then still exploitable, then closed; most recently updated first within each.
  const SORTED = CAMPAIGNS.slice().sort((a, b) => (ORDER[a.status] ?? 3) - (ORDER[b.status] ?? 3) || when(b) - when(a));
  const PALETTE_MAX = 5;
  function cardHtml(c) {
    const [brief, ...rest] = c.links;
    return `<article class="camp" data-status="${esc(c.status)}">
      <div class="camp-top"><span class="ico">${icon}</span><span class="chip ${CHIP[c.status] || 'closed'}">${esc(LABEL[c.status] || c.status)}</span></div>
      <h3><a href="${esc(brief[1])}">${esc(c.title)}</a></h3>
      <div class="camp-id"><code>${esc(c.cve)}</code>${c.cvss ? `<span class="cvss">CVSS ${esc(c.cvss)}</span>` : ''}</div>
      <p>${esc(c.summary)}</p>
      <div class="camp-when">Updated ${esc(c.updated)}${c.checked ? ` · checked ${esc(c.checked)}` : ''}</div>
      <div class="camp-links"><a class="lk p" href="${esc(brief[1])}">${esc(brief[0])}</a>${rest.map(([l, h]) => `<a class="lk" href="${esc(h)}">${esc(l)}</a>`).join('')}</div>
    </article>`;
  }
  const grid = $('cgrid'), filt = $('filt');
  let fs = 'all';
  function renderGrid() {
    if (!grid) return;
    const list = SORTED.filter(c => fs === 'all' || c.status === fs);
    grid.innerHTML = list.length ? list.map(cardHtml).join('') : '<div class="empty">No campaigns with this status right now.</div>';
  }
  if (filt) {
    const opts = [['all', 'All', CAMPAIGNS.length]].concat(['active', 'exploitable', 'closed']
      .map(k => [k, LABEL[k], CAMPAIGNS.filter(c => c.status === k).length]).filter(o => o[2]));
    filt.innerHTML = opts.map(([k, l, n]) => `<button type="button" data-f="${k}" aria-pressed="${k === fs}">${esc(l)} <span>${n}</span></button>`).join('');
    filt.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      fs = b.dataset.f;
      filt.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      renderGrid();
    });
  }
  renderGrid();
  const eb = $('nowTracking');
  if (eb) {
    const act = CAMPAIGNS.filter(c => c.status === 'active'), ex = CAMPAIGNS.filter(c => c.status === 'exploitable');
    const last = act.map(c => c.checked).filter(Boolean).sort((a, b) => new Date(b) - new Date(a))[0];
    const n = (k, w) => `<b>${k}</b> ${w}${k === 1 ? '' : 's'}`;
    eb.innerHTML = (act.length ? n(act.length, 'active attack') : 'No active attacks')
      + (ex.length ? `<span class="sep">·</span><b>${ex.length}</b> still exploitable` : '')
      + (last ? `<span class="sep">·</span>checked ${esc(last.replace(/ \d{4}$/, ''))}` : '');
  }
  let shown = SORTED;
  function render() {
    const t = q.value.trim();
    const toks = t.split(/[\s,;]+/).map(norm).filter(Boolean);
    if (toks.length && toks.every(isIoc)) return checkIocs(toks);
    const s = t.toLowerCase();
    const all = SORTED.filter(c => !s || [c.title, c.cve, c.summary, c.tags].join(' ').toLowerCase().includes(s));
    shown = s ? all : all.slice(0, PALETTE_MAX);
    if (active >= shown.length) active = 0;
    const more = !s && SORTED.length > shown.length
      ? `<a class="more" href="#campaigns">See all ${SORTED.length} campaigns <span aria-hidden="true">↓</span></a>` : '';
    out.classList.toggle('idle', !s);
    out.innerHTML = `<div class="sec">${s ? 'Matching campaigns' : 'Tracked campaigns'}</div><div class="rows">` +
      (shown.length ? shown.map(rowHtml).join('') : `<div class="empty">No campaign matches "${esc(t)}". Paste an IP or hash to check it against every tracker.</div>`) + '</div>' + more;
  }
  async function checkIocs(toks) {
    out.classList.remove('idle');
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
