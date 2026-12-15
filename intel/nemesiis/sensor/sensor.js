// Live NemesIIS honeypot feed. Reads the JSON named in <body data-feed>: the
// nemesiis-sensor-feed Cloudflare Worker. Event shape:
// {ts, src, asn, cc, kind: probe|exploit|post|artex, method, path, ua, markers[], attck[], note}
{
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defang=ip=>String(ip||'').replace(/\./g,'[.]');
const KIND={probe:['Probe','M'],exploit:['Exploit attempt','H'],post:['Post-exploitation','H'],artex:['ARTEX marker','I']};
const B=document.body.dataset;
let EV=[],known=new Set(),timer=null;

function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),1400)}
const ago=ts=>{const s=(Date.now()-new Date(ts))/1e3;return s<90?'just now':s<5400?Math.round(s/60)+' min ago':s<172800?Math.round(s/3600)+' h ago':Math.round(s/86400)+' days ago'};
const fmt=ts=>new Date(ts).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});

async function loadKnown(){
  try{(await (await fetch(B.tracker)).json()).forEach(r=>{if(/ipv4|ip_port/.test(r.t))known.add(String(r.v).split(':')[0])})}catch(e){}
}
function kpis(){
  const day=EV.filter(e=>Date.now()-new Date(e.ts)<864e5);
  const items=[[day.length,'Events, last 24 h'],[new Set(EV.map(e=>e.src)).size,'Unique sources'],
    [EV.filter(e=>e.kind==='exploit'||e.kind==='post').length,'Exploit attempts'],[EV.filter(e=>e.kind==='artex').length,'ARTEX-marked'],
    [new Set(EV.filter(e=>known.has(e.src)).map(e=>e.src)).size,'Sources already in the tracker']];
  $('kpis').innerHTML=items.map(([n,l])=>`<div class="kpi"><div class="n">${n}</div><div class="l">${l}</div></div>`).join('');
}
function rows(){
  if(!EV.length){$('rows').innerHTML='';return}
  $('rows').innerHTML=EV.slice(0,200).map(e=>{const [lab,c]=KIND[e.kind]||[e.kind,'M'];
    return `<tr class="r"><td title="${esc(e.ts)}">${esc(fmt(e.ts))}</td><td class="v">${esc(defang(e.src))}${known.has(e.src)?' <span class="tag I">In tracker</span>':''}<br><span class="finding" style="margin:0">${esc([e.asn,e.cc].filter(Boolean).join(' · '))}</span></td><td><span class="tag ${c}">${esc(lab)}</span></td><td class="v">${esc(e.method||'')} ${esc(e.path||'')}${e.ua?`<br><span class="finding" style="margin:0">${esc(e.ua)}</span>`:''}${(e.markers||[]).length?`<br><span class="finding" style="margin:0">ARTEX: ${esc(e.markers.join(', '))}</span>`:''}${e.note?`<br><span class="finding" style="margin:0">${esc(e.note.replace(/\./g,'[.]').replace(/^payload URL\(s\): https?/,'payload URL(s): hxxp'))}</span>`:''}</td><td class="hide-s">${(e.attck||[]).map(t=>`<a class="tag" href="https://attack.mitre.org/techniques/${esc(t.replace('.','/'))}/" target="_blank" rel="noopener">${esc(t)}</a>`).join(' ')}</td></tr>`}).join('');
}
async function load(){
  let f;
  try{f=await (await fetch(B.feed+(B.feed.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'})).json()}catch(e){f=null}
  const live=f&&f.status==='live';
  EV=(f&&Array.isArray(f.events)?f.events:[]).slice().sort((a,b)=>new Date(b.ts)-new Date(a.ts));
  $('state').className='chip '+(live?'active':'mon');
  $('state').textContent=live?'Live':'Standby';
  $('asof').textContent=!f?'Feed unavailable':f.updated?'Feed updated '+ago(f.updated):'Waiting for the sensor';
  $('standby').hidden=live&&EV.length>0;
  $('standbyMsg').textContent=!f?'The feed could not be loaded. Try again in a minute.':live?'The sensor is live and waiting for its first hit.':'The sensor is being built. This page fills in on its own once it goes live.';
  $('tbl').hidden=!EV.length;
  kpis();rows();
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
