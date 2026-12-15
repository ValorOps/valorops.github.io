{
const N=[
{t:'Scanner',s:'Mass spray',d:'Automated scanners fire one crafted request at IIS servers across the internet. Exploitation began within a day of the 8 December fix, and by 10 December Huntress had counted 3,247 affected servers across about 2,945 organizations.'},
{t:'IIS',s:'Front desk',d:'IIS is the front desk. It accepts the request and hands it inward to ASP.NET. Nothing is broken here: IIS simply passes the odd-looking address along.'},
{t:'ASP.NET parser',s:'Cookieless URL',d:'The request uses the old cookieless session format, where the session ID rides inside the URL path instead of a cookie, plus path tricks that the legacy parsing code handles badly. ASP.NET misreads what the address means.'},
{t:'Page compile',s:'Text to code',d:'ASP.NET compiles .aspx pages into code the first time they are requested. Because of the misread path, attacker text lands in that compile step, and anything compiled stops being data and becomes code. A stock Windows default.aspx is enough, so a default IIS install with ASP.NET enabled is exposed.'},
{t:'w3wp.exe',s:'App pool rights',d:'The compiled code runs inside the IIS worker process with the app pool account\'s rights. No login is ever checked. That is remote code execution: commands typed from anywhere on the internet, run as if someone were sitting at the server.'},
{t:'Confirm',s:'whoami',d:'The first command is usually whoami. If the answer comes back with HTTP 200, the attacker knows their code ran and whose account they hold. A successful whoami is proof of compromise, not a harmless probe.'},
{t:'Recon',s:'Map the server',d:'Next they find the web root, the folders they can write to, config files and anything that names other systems. w3wp.exe launching cmd.exe or discovery tools is the classic sign of this stage.'},
{t:'Key theft',s:'Keys, secrets',d:'The prize is the ASP.NET machine key plus connection strings, stored credentials and cloud tokens. The machine key lets them forge cookies and ViewState later; the secrets work from anywhere, not just this server.'},
{t:'Persistence',s:'Second door',d:'They build a way back that survives the patch: web shells in the site folder, scheduled tasks with harmless-sounding names such as WinComponent, WinUpdate or WinWatchdog, or their own remote access such as an SSH server.'},
{t:'Return',s:'Forged ViewState',d:'Even after patching, a stolen machine key lets them send a signed, poisoned ViewState and run code again through a legitimate feature. That is why patching alone is not remediation once code has run.'}];
const s=document.getElementById('s'),fig=document.getElementById('fig');
const kk=document.getElementById('kk'),kt=document.getElementById('kt'),kd=document.getElementById('kd');
const playB=document.getElementById('play');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let step=0,prevStep=0,timer=null,pos=[],raf=0;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function layout(){
  const W=fig.clientWidth;
  if(W>=700){const pad=12,cw=(W-pad*2)/5,bw=Math.min(cw-14,180);fig.style.height='380px';
    pos=N.map((_,i)=>{const r=i<5?0:1,c=r?4-(i-5):i;return{x:pad+c*cw+cw/2,y:r?282:100,w:bw,h:68,r}});}
  else{const bw=Math.min(W-32,320);fig.style.height=(N.length*80+56)+'px';
    pos=N.map((_,i)=>({x:W/2,y:48+i*80+(i>4?36:0),w:bw,h:58,r:i>4?1:0}));}
}
function draw(){
  layout();const W=fig.clientWidth;let h='';
  const lab=(txt,y)=>`<text x="${W>=700?12:W/2-Math.min(W-32,320)/2}" y="${y}" font-weight="800" font-size="13" fill="var(--ink)" opacity=".75">${txt}</text>`;
  h+=lab('THE EXPLOIT',W>=700?40:14);
  h+=lab('AFTER CODE RUNS',W>=700?222:pos[5].y-pos[5].h/2-12);
  for(let i=1;i<N.length;i++){const a=pos[i-1],b=pos[i],on=i<=step;
    h+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${on?'var(--mag)':'var(--line)'}" stroke-width="${on?5:2}" stroke-dasharray="${on?'':'6 6'}" stroke-linecap="round"/>`;}
  N.forEach((n,i)=>{const p=pos[i],on=i<=step,cur=i===step;
    const fill=cur?'var(--mag)':on?'var(--ink)':'var(--land)';
    const tx=on?'var(--land)':'var(--ink)';
    h+=`<g><rect x="${p.x-p.w/2+3}" y="${p.y-p.h/2+4}" width="${p.w}" height="${p.h}" rx="8" fill="var(--line)" opacity=".35"/>
<rect x="${p.x-p.w/2}" y="${p.y-p.h/2}" width="${p.w}" height="${p.h}" rx="8" fill="${fill}" stroke="var(--ink)" stroke-width="2"/>
<text x="${p.x}" y="${p.y-4}" text-anchor="middle" font-weight="800" font-size="14" fill="${tx}">${esc(n.t)}</text>
<text x="${p.x}" y="${p.y+15}" text-anchor="middle" font-size="13" fill="${tx}" opacity=".9">${esc(n.s)}</text></g>`;});
  h+=`<circle id="pk" r="9" fill="var(--mag)" stroke="var(--land)" stroke-width="3"/>`;
  s.innerHTML=h;
  const pk=s.querySelector('#pk'),to=pos[step],from=pos[prevStep]||to;
  const py=p=>p.y-p.h/2-14;
  cancelAnimationFrame(raf);
  if(calm||from===to){pk.setAttribute('cx',to.x);pk.setAttribute('cy',py(to));return}
  const t0=performance.now();
  const anim=t=>{const k=Math.min(1,(t-t0)/650),e=k<.5?2*k*k:1-((-2*k+2)**2)/2;
    pk.setAttribute('cx',from.x+(to.x-from.x)*e);pk.setAttribute('cy',py(from)+(py(to)-py(from))*e);
    if(k<1)raf=requestAnimationFrame(anim)};
  raf=requestAnimationFrame(anim);
}
function caption(){const n=N[step];
  kk.textContent=`Step ${step+1} of ${N.length}`+(step<5?' · The exploit':' · After code runs');
  kt.textContent=n.t+': '+n.s;kd.textContent=n.d;}
function go(i){prevStep=step;step=Math.max(0,Math.min(N.length-1,i));draw();caption();
  if(step===N.length-1)stop();}
function stop(){clearInterval(timer);timer=null;playB.textContent='Play'}
function start(){stop();if(step===N.length-1){prevStep=0;step=0;draw();caption();}
  playB.textContent='Pause';timer=setInterval(()=>go(step+1),3800)}
document.getElementById('next').onclick=()=>{stop();go(step+1)};
document.getElementById('prev').onclick=()=>{stop();go(step-1)};
playB.onclick=()=>timer?stop():start();
addEventListener('keydown',e=>{if(e.key==='ArrowRight'){stop();go(step+1)}if(e.key==='ArrowLeft'){stop();go(step-1)}});
const ro=new ResizeObserver(()=>{prevStep=step;draw()});ro.observe(fig);
draw();caption();if(calm)stop();else start();
}
