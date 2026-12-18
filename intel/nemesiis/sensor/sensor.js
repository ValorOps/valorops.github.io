// Live NemesIIS honeypot feed. Reads the JSON named in <body data-feed>: the
// nemesiis-sensor-feed Cloudflare Worker. Event shape:
// {ts, src, asn, cc, kind: probe|exploit|post|artex, campaign, method, path, ua, markers[], attck[], note}
{
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defang=ip=>String(ip||'').replace(/\./g,'[.]');
const KIND={probe:['Probe','M'],exploit:['Exploit attempt','H'],post:['Post-exploitation','H'],artex:['ARTEX marker','I']};
const B=document.body.dataset;
// Campaigns the decoy emulates. Slug matches intel/<slug>/.
const CAMP={nemesiis:'NemesIIS','fortimanager':'FortiManager','exchange-owa':'Exchange OWA','fortiweb':'FortiWeb','cisco-asa':'Cisco ASA','vcenter':'vCenter'};
let ALL=[],EV=[],known=new Map(),timer=null;
const sel=$('fCamp');
const q0=new URLSearchParams(location.search).get('c');
if(q0&&CAMP[q0])sel.value=q0;

function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),1400)}
const ago=ts=>{const s=(Date.now()-new Date(ts))/1e3;return s<90?'just now':s<5400?Math.round(s/60)+' min ago':s<172800?Math.round(s/3600)+' h ago':Math.round(s/86400)+' days ago'};
const fmt=ts=>new Date(ts).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});

async function loadKnown(){
  // Indicator trackers of every emulated campaign: ip -> campaign slugs it appears in.
  await Promise.all(Object.keys(CAMP).map(async slug=>{
    try{(await (await fetch('../../'+slug+'/data.json')).json()).forEach(r=>{if(/ipv4|ip_port/.test(r.t)){const ip=String(r.v).split(':')[0];if(!known.has(ip))known.set(ip,new Set());known.get(ip).add(slug)}})}catch(e){}
  }));
}
const camp=e=>CAMP[e.campaign]?e.campaign:'nemesiis';
function applyFilter(){
  const c=sel.value;EV=c?ALL.filter(e=>camp(e)===c):ALL;
  const u=new URL(location.href);if(c)u.searchParams.set('c',c);else u.searchParams.delete('c');history.replaceState(null,'',u);
  $('tbl').hidden=!EV.length;kpis();rows();
}
sel.addEventListener('change',applyFilter);
function kpis(){
  const day=EV.filter(e=>Date.now()-new Date(e.ts)<864e5);
  const items=[[day.length,'Events, last 24 h'],[new Set(EV.map(e=>e.src)).size,'Unique sources'],
    [EV.filter(e=>e.kind==='exploit'||e.kind==='post').length,'Exploit attempts'],[EV.filter(e=>e.kind==='artex').length,'ARTEX-marked'],
    [new Set(EV.filter(e=>known.has(e.src)).map(e=>e.src)).size,'Sources already in a tracker']];
  $('kpis').innerHTML=items.map(([n,l])=>`<div class="kpi"><div class="n">${n}</div><div class="l">${l}</div></div>`).join('');
}
function rows(){
  if(!EV.length){$('rows').innerHTML='';return}
  $('rows').innerHTML=EV.slice(0,200).map(e=>{const [lab,c]=KIND[e.kind]||[e.kind,'M'];
    return `<tr class="r"><td title="${esc(e.ts)}">${esc(fmt(e.ts))}</td><td class="v">${esc(defang(e.src))}${known.has(e.src)?` <span class="tag I" title="In the ${esc([...known.get(e.src)].map(k=>CAMP[k]).join(', '))} tracker">In tracker</span>`:''}<br><span class="finding" style="margin:0">${esc([e.asn,e.cc].filter(Boolean).join(' · '))}</span></td><td><span class="tag ${c}">${esc(lab)}</span><br><a class="finding" style="margin:0;color:var(--brass)" href="../../${esc(camp(e))}/">${esc(CAMP[camp(e)])}</a></td><td class="v">${esc(e.method||'')} ${esc(e.path||'')}${e.ua?`<br><span class="finding" style="margin:0">${esc(e.ua)}</span>`:''}${(e.markers||[]).length?`<br><span class="finding" style="margin:0">ARTEX: ${esc(e.markers.join(', '))}</span>`:''}${e.note?`<br><span class="finding" style="margin:0">${esc(e.note.replace(/https?:\/\/\S+/g,u=>u.replace(/^http/,'hxxp').replace(/\./g,'[.]')))}</span>`:''}</td><td class="hide-s">${(e.attck||[]).map(t=>`<a class="tag" href="https://attack.mitre.org/techniques/${esc(t.replace('.','/'))}/" target="_blank" rel="noopener">${esc(t)}</a>`).join(' ')}</td></tr>`}).join('');
}
async function load(){
  let f;
  try{f=await (await fetch(B.feed+(B.feed.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'})).json()}catch(e){f=null}
  const live=f&&f.status==='live';
  ALL=(f&&Array.isArray(f.events)?f.events:[]).slice().sort((a,b)=>new Date(b.ts)-new Date(a.ts));
  $('state').className='chip '+(live?'active':'mon');
  $('state').textContent=live?'Live':'Standby';
  $('asof').textContent=!f?'Feed unavailable':f.updated?'Feed updated '+ago(f.updated):'Waiting for the sensor';
  $('standby').hidden=live&&ALL.length>0;
  $('standbyMsg').textContent=!f?'The feed could not be loaded. Try again in a minute.':live?'The sensor is live and waiting for its first hit.':'The sensor is being built. This page fills in on its own once it goes live.';
  applyFilter();
  clearTimeout(timer);if(live)timer=setTimeout(load,60e3);
}
$('copyIps').addEventListener('click',async()=>{
  const ips=[...new Set(EV.filter(e=>e.kind!=='probe').map(e=>e.src))];
  if(!ips.length)return toast('No exploit sources yet');
  try{await navigator.clipboard.writeText(ips.join('\n'));toast(ips.length+' IPs copied')}catch(e){toast('Copy blocked by the browser')}
});
$('feedLink').href=B.feed;
loadKnown().then(load);
}
