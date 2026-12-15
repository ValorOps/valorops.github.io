{
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let D=[],view=[],shown=60,open=-1,sortK='',sortD=1;
const F={q:'',t:'',k:'',f:'',n:''};
const norm=v=>String(v||'').trim().toLowerCase().replace(/\[\.\]|\(\.\)|\{\.\}/g,'.').replace(/^hxxp/,'http');
const host=v=>norm(v).replace(/^https?:\/\//,'').split(/[/:?]/)[0];
let IDX=new Map();
const PAGE=60;
const cnt=(arr,key)=>{const m=new Map();arr.forEach(r=>m.set(r[key],(m.get(r[key])||0)+1));return [...m].sort((a,b)=>b[1]-a[1])};
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),1400)}
async function copy(t,msg){try{await navigator.clipboard.writeText(t);toast(msg)}catch(e){toast('Copy blocked by the browser')}}
function bars(el,data,key,cls,max){
  const top=Math.max(...data.map(d=>d[1]));
  el.innerHTML=data.slice(0,max||99).map(([n,c])=>`<button class="bar ${cls||''} ${key&&F[key]===n?'on':''}" data-key="${key||''}" data-v="${esc(n)}" aria-pressed="${key&&F[key]===n}"><span class="lab" title="${esc(n)}">${esc(n||'Unknown')}</span><span class="tr"><i style="width:${(c/top*100).toFixed(1)}%"></i></span><span class="ct">${c}</span></button>`).join('');
}
function kpis(){
  const pub=D.filter(r=>r.o==='P'),int=D.filter(r=>r.o==='I');
  const corr=int.filter(r=>r.m).length;
  const B=document.body.dataset,focus=B.focus?D.filter(r=>r.k===B.focus).length:null;
  const hi=D.filter(r=>r.f==='High').length;
  const multi=new Set(D.filter(r=>r.n>1).map(r=>r.key)).size;
  const items=[[D.length,'Indicators tracked'],[hi,'High confidence'],[multi,'Corroborated by 2+ sources'],...(focus!==null?[[focus,B.focusLabel||('Tied to '+B.focus)]]:[]),[new Set(pub.map(r=>r.s)).size,'Public sources']];
  let h=items.map(([n,l])=>`<div class="kpi"><div class="n">${n}</div><div class="l">${l}</div></div>`).join('');
  if(int.length)h+=`<div class="kpi"><div class="n">${corr}/${int.length}</div><div class="l">Privately reported indicators also in public reporting</div><div class="gauge"><i style="width:${(corr/int.length*100).toFixed(0)}%"></i></div></div>`;
  $('kpis').innerHTML=h;
}
function panels(){
  bars($('pCluster'),cnt(D,'k'),'k','hot');
  bars($('pType'),cnt(D,'t'),'t','',10);
  bars($('pSrc'),cnt(D,'s'),'','');
  const ips=D.filter(r=>r.o==='I'&&/ipv4|ip_port/.test(r.t));
  if(!ips.length){$('ownPanel').hidden=true;return}
  const own=cnt(ips.map(r=>({x:(r.no||'Unknown').split(' (')[0].replace(/,? (LLC|Inc|Ltd|Co Ltd|Pty Ltd|OU)\.?$/i,'').replace(/ via .*/,'')})),'x');
  bars($('pOwn'),own,'','own',8);
  $('ownFinding').innerHTML=`<b>${own[0][1]} of ${ips.length}</b> privately reported IPs sit on ${esc(own[0][0])}. Rented VPS and VPN exits dominate, so range or ASN blocks beat single IPs.`;
}
function filters(){
  const opt=(el,lab,arr)=>{el.innerHTML=`<option value="">${lab}</option>`+arr.map(([n,c])=>`<option value="${esc(n)}">${esc(n)} (${c})</option>`).join('')};
  opt($('fType'),'All types',cnt(D,'t'));opt($('fClus'),'All clusters',cnt(D,'k'));
}
function apply(){
  const q=F.q.toLowerCase();
  view=D.filter(r=>(!F.t||r.t===F.t)&&(!F.k||r.k===F.k)&&(!F.f||r.f===F.f)&&(!F.n||r.n>=+F.n)&&(!q||[r.v,r.vd,r.c,r.a,r.no,r.s,r.m,r.rd].join(' ').toLowerCase().includes(q)));
  if(sortK)view.sort((a,b)=>(sortK==='n'?a.n-b.n:String(a[sortK]).localeCompare(String(b[sortK])))*sortD);
  shown=PAGE;open=-1;render();
  $('fType').value=F.t;$('fRep').value=F.n;$('fClus').value=F.k;$('fConf').value=F.f;
  document.querySelectorAll('.bar[data-key]').forEach(b=>{const on=b.dataset.key&&F[b.dataset.key]===b.dataset.v;b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',!!on)});
}
function render(){
  $('count').textContent=`${view.length} of ${D.length}`;
  let h='';
  view.slice(0,shown).forEach((r,i)=>{
    h+=`<tr class="r" data-i="${i}" tabindex="0" aria-expanded="${open===i}"><td>${esc(r.t)}</td><td class="v">${esc(r.vd)}</td><td class="hide-s">${esc(r.k)}</td><td><span class="rep ${r.n>1?'multi':''}" title="Reported by ${r.n} source${r.n>1?'s':''}">${r.n}</span></td><td><span class="tag ${r.f[0]}">${esc(r.f)}</span>${r.o==='I'?' <span class="tag I">Private</span>':''}</td><td class="hide-s">${esc(r.s)}</td></tr>`;
    if(open===i){
      const row=(l,v)=>v?`<dt>${l}</dt><dd>${v}</dd>`:'';
      const src=r.u?`<a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.s)}</a>`:esc(r.s);
      h+=`<tr class="det"><td colspan="6"><dl>${row('Context',esc(r.c))}${row('Campaign',esc(r.a))}${row('Reported by',esc([...r.srcs].join(', ')))}${row('Also reported',esc(r.m))}${row('Network owner',esc(r.no))}${row('Country / ASN',esc([r.cc,r.asn].filter(Boolean).join(' · ')))}${row('Reverse DNS',esc(r.rd))}${row('Source',src)}</dl><button class="b cp" data-i="${i}">Copy live value</button></td></tr>`;
    }
  });
  $('rows').innerHTML=h||'<tr><td colspan="6">No indicators match these filters. <button class="b" id="clr">Clear filters</button></td></tr>';
  $('moreBtn').hidden=shown>=view.length;
}
function csv(){
  const cols=['type','value','context','associated_with','confidence','source','source_url'];const map={type:'t',value:'v',context:'c',associated_with:'a',confidence:'f',source:'s',source_url:'u'};
  const q=s=>`"${String(s??'').replace(/"/g,'""')}"`;
  return [cols.join(','),...view.map(r=>cols.map(c=>q(r[map[c]])).join(','))].join('\n');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('.bar[data-key]');
  if(b&&b.dataset.key){const k=b.dataset.key;F[k]=F[k]===b.dataset.v?'':b.dataset.v;apply();document.querySelector('.tools').scrollIntoView({behavior:'smooth',block:'start'});return}
  const cp=e.target.closest('.cp');if(cp){copy(view[+cp.dataset.i].v,'Copied');return}
  if(e.target.id==='clr'){Object.keys(F).forEach(k=>F[k]='');$('q').value='';apply();return}
  const tr=e.target.closest('tr.r');if(tr){const i=+tr.dataset.i;open=open===i?-1:i;render()}
  const th=e.target.closest('th[data-k]');if(th){const k=th.dataset.k;sortD=sortK===k?-sortD:1;sortK=k;document.querySelectorAll('th').forEach(x=>x.removeAttribute('aria-sort'));th.setAttribute('aria-sort',sortD>0?'ascending':'descending');apply()}
});
document.addEventListener('keydown',e=>{const tr=e.target.closest&&e.target.closest('tr.r');if(tr&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tr.click()}});
$('q').addEventListener('input',e=>{F.q=e.target.value;apply()});
$('fType').onchange=e=>{F.t=e.target.value;apply()};
$('fClus').onchange=e=>{F.k=e.target.value;apply()};
$('fConf').onchange=e=>{F.f=e.target.value;apply()};
$('fRep').onchange=e=>{F.n=e.target.value;apply()};
document.querySelectorAll('[data-bl]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.bl,set=new Set();
  view.forEach(r=>{
    if(k==='ip'&&/^(ipv4|ip_port)$/.test(r.t))set.add(r.v.split(':')[0]);
    if(k==='domain'&&/^(domain|url)$/.test(r.t))set.add(r.v);
    if(k==='hash'&&r.t==='sha256')set.add(r.v.toLowerCase());
  });
  if(!set.size){toast('None in the current filter');return}
  copy([...set].join('\n'),`Copied ${set.size} values`);
});
function check(){
  const txt=$('paste').value;
  const toks=[...new Set((txt.match(/[A-Za-z0-9._\-\[\]():\/]+/g)||[]).map(t=>norm(t).replace(/[.,;)]+$/,'')).filter(t=>t.length>3))];
  const hits=[],miss=[];
  toks.forEach(t=>{const m=IDX.get(t)||IDX.get(host(t));(m?hits.push([t,m]):(/^\d+\.\d+\.\d+\.\d+$|^[a-f0-9]{32,64}$|\./.test(t)&&miss.push(t)))});
  if(!toks.length){$('checkRes').innerHTML='<p class="finding">Paste at least one IP, domain or hash.</p>';return}
  $('checkRes').innerHTML=`<div class="sum"><b>${hits.length}</b> of ${hits.length+miss.length} indicators found in the tracker</div>`+
    hits.map(([t,m])=>`<div class="hit"><code>${esc(t)}</code><br>${esc([...new Set(m.map(r=>r.o==='I'?`Privately reported, ${r.f}`:`${r.s}: ${r.k}, ${r.f}`))].join(' | '))}</div>`).join('')+
    (miss.length?`<p class="miss">Not in tracker: ${esc(miss.slice(0,40).join(', '))}${miss.length>40?' …':''}</p>`:'')+
    `<p class="finding">A miss is not a clean bill of health. Indicators rotate quickly.</p>`;
}
$('checkBtn').onclick=check;
$('clearPaste').onclick=()=>{$('paste').value='';$('checkRes').innerHTML='<p class="finding">Matches show here with their cluster, confidence and source.</p>'};
$('reset').onclick=()=>{Object.keys(F).forEach(k=>F[k]='');$('fRep').value='';$('q').value='';sortK='';apply()};
$('moreBtn').onclick=()=>{shown+=PAGE;render()};
$('copyCsv').onclick=()=>copy(csv(),`Copied ${view.length} rows`);
async function load(){
  try{
    const res=await fetch(document.body.dataset.src||'../data.json');D=await res.json();
  }catch(e){$('rows').innerHTML='<tr><td colspan="6">The indicator data could not be loaded. Reload the page to try again.</td></tr>';return}
  const bySrc=new Map();
  D.forEach(r=>{const k=r.t==='ip_port'?host(r.v):norm(r.v);r.key=k;if(!bySrc.has(k))bySrc.set(k,new Set());bySrc.get(k).add(r.s);(r.ms||[]).forEach(x=>bySrc.get(k).add(x));
    if(!IDX.has(k))IDX.set(k,[]);IDX.get(k).push(r)});
  D.forEach(r=>{r.srcs=bySrc.get(r.key);r.n=r.srcs.size});
  const S=new Map();D.forEach(r=>{if(r.o==='P'&&r.u&&!S.has(r.s))S.set(r.s,r.u)});
  $('srcCount').textContent=`${S.size} public sources`;
  $('srcList').innerHTML=[...S].map(([n,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('');
  if(D.length<25){const p=document.querySelector('.panels');if(p)p.hidden=true}
  kpis();panels();filters();apply();
}
load();
}
