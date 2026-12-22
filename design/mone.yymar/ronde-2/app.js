const KEUS={},qs=(s,e=document)=>e.querySelector(s);
PAG.forEach(p=>p.kaarten.forEach(k=>KEUS[k.id]=k.best));
let P=PAG[0],thema='licht',zicht='kaarten';
try{const o=JSON.parse(localStorage.getItem('mone-keus-2')||'{}');for(const k in o)if(k in KEUS&&PAG.some(p=>p.kaarten.some(c=>c.id==k&&c.v[o[k]])))KEUS[k]=o[k]}catch{}
const LET='ABCD';
/* ---- Beweging ---- */
const rustig=matchMedia('(prefers-reduced-motion:reduce)');
/* Elke vorm komt op zoals hij gelezen wordt: kolommen omhoog, balken naar rechts, lijnen van links, tegels en ringen. */
const AN={};[['y','PartsArea MonthStack ColumnsYear Waterfall StepChoice StepChart YearColumns GapColumns MonthBars PeakLine TwoColumns DayBars FillJar HouseShape'],['x','BalanceBars ZoomBars UsedBars ChoiceBars RateBars YearSplit ShareBar GoalBar TwoBars RaceBar GainBlocks DivergingRow DivergingBars ProgressRow Funnel RangeRuler ZoomScale'],['lijn','StepArc MeterArc PayPath RspPath YearLineLater StackedArea GainLine StepLine PaceLine DeclineArea ScrubArea GapArea GapLines Timeline YearLine Flow LoopFlow TwoPaths StageTrack'],['tegel','Treemap TermGrid Waffle DayTiles DayCalendar UnitStack MonthGrid StackLabels'],['ring','DonutList SplitCircle PersonRing']].forEach(([k,l])=>l.split(' ').forEach(n=>AN[n]=k));
const anim=(k,v)=>k.id=='studie'&&v.ds=='Waterfall'?'x':v.ds=='StepLine'&&k.id=='stop'?'y':AN[(v.ds||'').split(' ')[0]]||'zacht';
const kijker='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){kijker.unobserve(e.target);speel(e.target)}}),{threshold:.3}):null;
function speel(g){
  const v=[...g.querySelectorAll('svg rect:not(.strook):not([fill=transparent]),svg pattern~circle,.kal>button,.kaart [data-tegel]')].filter(e=>!e.closest('pattern,clipPath,defs')),st=Math.min(45,360/v.length);
  v.forEach((e,i)=>{e.classList.add('bw');e.style.setProperty('--d',Math.round(i*st)+'ms')});
  g.dataset.speel='nu';setTimeout(()=>{delete g.dataset.speel;v.forEach(e=>{e.classList.remove('bw');e.style.removeProperty('--d')})},1300);
}
const klaarzetten=()=>{if(rustig.matches||!kijker)return;document.querySelectorAll('.groep[data-an]').forEach(g=>{g.dataset.speel='wacht';kijker.observe(g)})};
/* Een getal in de kop telt van oud naar nieuw; tijdens het slepen staat het er meteen. */
const TEL=/^(\D*)(\d[\d.]*)(\D*)$/;
function tel2(n,van,naar){
  const a=van.match(TEL),b=naar.match(TEL);cancelAnimationFrame(n._t);n._naar=naar;
  if(rustig.matches||document.body.hasAttribute('data-sleept')||!a||!b||a[1]!=b[1]||a[3]!=b[3]){n.data=naar;return}
  const x=+a[2].replaceAll('.',''),y=+b[2].replaceAll('.',''),t0=performance.now();
  const stap=t=>{const f=Math.min(1,Math.max(0,(t-t0)/300)),e=1-(1-f)**3;n.data=f<1?b[1]+Math.round(x+(y-x)*e).toLocaleString('nl-NL')+b[3]:naar;if(f<1)n._t=requestAnimationFrame(stap)};n._t=requestAnimationFrame(stap);
}
/* Bijwerken in plaats van vervangen: zo beweegt alleen wat verandert, en blijven focus en schuif staan. */
function morf(o,n){
  if(o.nodeType==3){const oud=o._naar??o.data;if(oud!==n.data){o.parentElement.closest('.groot,.mid')?tel2(o,o.data,n.data):o.data=n.data}return}
  for(const a of [...o.attributes])if(!n.hasAttribute(a.name)&&a.name!='data-speel'&&a.name!='style')o.removeAttribute(a.name);
  for(const a of n.attributes)if(o.getAttribute(a.name)!==a.value&&!(o.tagName=='INPUT'&&a.name=='value'))o.setAttribute(a.name,a.value);
  if(o.tagName=='INPUT'&&o.value!=n.getAttribute('value'))o.value=n.getAttribute('value');
  const oc=[...o.childNodes],nc=[...n.childNodes];let bij=0;
  nc.forEach((c,i)=>{const p=oc[i];if(!p){o.append(c);if(c.classList){c.classList.add('erbij');c.style.setProperty('--d',Math.min(bij++*30,240)+'ms')}}else if(p.nodeName!=c.nodeName)p.replaceWith(c);else morf(p,c)});
  oc.slice(nc.length).forEach(c=>c.remove());
}
function bij(el,html){
  const t=document.createElement('template');t.innerHTML=html;const n=el.cloneNode(false);n.append(t.content);
  const ks=[...el.querySelectorAll('.kaart')],h=ks.map(k=>k.offsetHeight);morf(el,n);
  if(!rustig.matches)ks.forEach((k,i)=>{const nu=k.offsetHeight;if(k.isConnected&&h[i]&&Math.abs(nu-h[i])>2)k.animate([{height:h[i]+'px'},{height:nu+'px'}],{duration:300,easing:'cubic-bezier(.32,.72,0,1)'})});
}
const groep=(k,v,w)=>`<div class="groep app" data-an="${anim(k,v)}"><div class="groepkop"><span>${k.titel}</span><span>${k.rechts||''}</span></div>${v.f(w)}</div>`;
const lijst=()=>`<div class="fix">${P.lijst.map(([k,rs])=>`<section><h3>${k}</h3>${rs.map(([a,b])=>`<div><p>${a}</p><p><b>${b}</b></p></div>`).join('')}</section>`).join('')}</div>`;
const kaarten=()=>P.lijst?lijst():P.kaarten.map(k=>`<section class="keuze" id="k-${k.id}"><h3 class="vraag">${k.vraag}</h3><p class="was">${k.was}</p><div class="rijv">${k.v.map((v,i)=>`<div class="var"><button class="kies" data-kies="${k.id}:${i}" aria-pressed="${KEUS[k.id]==i}"><i>${LET[i]}</i><span><b>${v.n}</b>${k.v.length>1&&i==k.best?'<em>mijn voorstel</em>':''}</span></button><div data-kaart="${k.id}:${i}"></div><p class="noot">${v.z}${v.ds&&v.ds!='geen'?` <b>${v.ds}</b>`:''}${v.nieuw?`<br><span class="diep"><b class="diep">Nieuw:</b> ${v.nieuw}</span>`:''}</p></div>`).join('')}</div></section>`).join('');
const NAV=[['Overzicht','overzicht'],['Werk','geld'],['Huis','huis'],['Vermogen','lijn']];
const blijf=n=>`<div class="groep"><div class="groepkop"><span>${n}</span></div><div class="kaart" style="border-style:dashed;box-shadow:none;background:none"><div class="in stil" style="text-align:center;padding:26px">blijft zoals nu</div></div></div>`;
const kop=s=>`<div class="pk"><div><h3>${s.kop}</h3>${s.sub?`<p>${s.sub}</p>`:''}</div>`;
const nav2=s=>(s.tabs?`<div class="subnav">${s.tabs.map((t,i)=>`<span class="${i==s.tab?'aan':''}">${t}</span>`).join('')}</div>`:'')+(s.sub2?`<div class="sub2">${s.sub2.map((t,i)=>i==s.aan2?`<b>${t}</b>`:`<span>${t}</span>`).join('')}</div>`:'');
const caps=n=>`<div class="caps">${NAV.map(([t,i],j)=>`<span class="${j==n?'aan':''}"><svg viewBox="0 0 24 24">${IC[i]}</svg>${t}</span>`).join('')}</div>`;
const pk=id=>P.kaarten.find(k=>k.id==id);
const gk=(id,w)=>{const k=pk(id);return groep(k,k.v[KEUS[id]],w)};
const tel=(s,t)=>`<div><p class="bij">Telefoon, ${t}</p><div class="scherm tel" data-thema="${t}"><div class="rol" tabindex="0">${kop(s)}<span class="av">Y</span></div>${nav2(s)}${s.links.length?'':(s.blijft||[]).map(blijf).join('')}${(s.volg||[...(s.boven||[]),...s.links,...s.rechts]).map(i=>gk(i,318)).join('')}${s.links.length?(s.blijft||[]).map(blijf).join(''):''}</div>${caps(s.nav)}</div></div>`;
const desk=(s,t)=>`<div class="deskwrap"><p class="bij">Desktop, ${t}</p><div class="deskmaat"><div class="scherm desk" data-thema="${t}"><div class="rol" tabindex="0"><div class="vel"><div class="vol" style="display:flex;flex-direction:column;gap:18px">${kop(s)}</div>${nav2(s)}</div>${(()=>{const l=(s.blijft||[]).map(blijf),a=[...s.links,...s.rechts];if(!s.boven&&!l.length&&a.length==1)return `<div class="vol">${gk(a[0],1016)}</div>`;return (s.boven||[]).map(i=>`<div class="vol">${gk(i,1016)}</div>`).join('')+`<div class="kol">${s.links.length?s.links.map(i=>gk(i,476)).join(''):l.join('')}</div><div class="kol">${s.rechts.map(i=>gk(i,476)).join('')+(s.links.length?l.join(''):'')}</div>`+(s.onder||[]).map(i=>`<div class="vol">${gk(i,1016)}</div>`).join('')})()}</div></div>${caps(s.nav)}</div></div></div>`;
const schermen=()=>{const ss=P.schermen||[{...P}];const drie=['vermogen','salaris','overzicht'].includes(P.id);return `<div class="schermen">${(drie?['licht','donker']:[thema]).map(t=>ss.map(s=>tel(s,t)).join('')).join('')}${P.schermen?ss.map(s=>drie?desk(s,'licht')+desk(s,'donker'):desk(s,thema)).join(''):desk(ss[0],drie?'licht':thema)+(drie?desk(ss[0],'donker'):'')}</div>`};
function schaal(){document.querySelectorAll('.deskmaat').forEach(d=>{const f=Math.min(1,d.clientWidth/1440);d.firstElementChild.style.cssText=`transform:scale(${f});transform-origin:0 0`;d.style.height=900*f+'px'})}
function vul(){document.querySelectorAll('[data-kaart]').forEach(e=>{const [id,i]=e.dataset.kaart.split(':'),k=pk(id);const w=Math.min(360,e.clientWidth)-40;const h=groep(k,k.v[i],w);e.firstChild?bij(e,h):e.innerHTML=h})}
function teken(boven,stil){
  document.body.dataset.thema=thema;
  const st=[...document.querySelectorAll('.rol')].map(r=>r.scrollTop);
  qs('#tabs').innerHTML=PAG.map(p=>`<button data-pag="${p.id}" aria-current="${p==P}">${p.naam}</button>`).join('');
  document.querySelectorAll('[data-thema-knop]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.themaKnop==thema));
  document.querySelectorAll('[data-zicht]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.zicht==zicht));
  qs('#blad').innerHTML=`<header><h2>${P.naam}</h2><p>${P.lijst?P.intro:zicht=='kaarten'?'Kies per kaart A, B of C. De hele pagina bouwt zich daaruit op.':'Opgebouwd uit je keuzes. Je kunt erin scrollen en tikken.'}</p></header>${zicht=='kaarten'||P.lijst?kaarten():schermen()}`;
  if(zicht=='kaarten'||P.lijst)vul();else{schaal();if(!boven)document.querySelectorAll('.rol').forEach((r,i)=>r.scrollTop=st[i]||0)}
  if(boven)scrollTo(0,0);
  if(!stil){klaarzetten();const b=qs('#blad');b.classList.remove('wissel');void b.offsetWidth;b.classList.add('wissel')}
}
/* Alleen de kaarten opnieuw, zodat focus en scroll blijven. */
function ververs(){if(zicht=='kaarten')vul();else{const v=qs('.schermen');const t=document.createElement('template');t.innerHTML=schermen();const n=t.content.firstChild;bij(v,n.innerHTML);schaal()}}
const tipel=qs('#tip');let vast=false;
function toonTip(e,inh){const r=e.getBoundingClientRect();tipel.innerHTML=inh;tipel.classList.add('aan');const b=tipel.getBoundingClientRect();tipel.style.left=Math.max(8,Math.min(innerWidth-b.width-8,r.left+r.width/2-b.width/2))+'px';tipel.style.top=(r.top-b.height-8>70?r.top-b.height-8:r.bottom+8)+'px'}
const tipInh=t=>{const [a,b,c]=t.split('|');return b?`${a}<b>${b}</b>${c||''}`:a};
const weg=()=>{tipel.classList.remove('aan');vast=false};
document.addEventListener('pointerover',e=>{if(vast)return;const t=e.target.closest('[data-tip]');t?toonTip(t,tipInh(t.dataset.tip)):weg()});
document.addEventListener('focusin',e=>{const t=e.target.closest('[data-tip]');if(t&&e.target.matches(':focus-visible'))toonTip(t,tipInh(t.dataset.tip))});
addEventListener('scroll',weg,true);
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let t;
  if(t=q('[data-info]')){toonTip(t,t.dataset.info);vast=true;return}
  if((t=q('[data-tip]'))&&!q('[data-zet]')){toonTip(t,tipInh(t.dataset.tip));vast=true}else weg();
  if(t=q('[data-pag]')){P=PAG.find(p=>p.id==t.dataset.pag);history.replaceState(null,'','#'+P.id);teken(1);return}
  if(t=q('[data-thema-knop]')){thema=t.dataset.themaKnop;teken(0,1);return}
  if(t=q('[data-zicht]')){zicht=t.dataset.zicht;teken(1);return}
  if(t=q('[data-kies]')){const [k,i]=t.dataset.kies.split(':');KEUS[k]=+i;try{localStorage.setItem('mone-keus-2',JSON.stringify(KEUS))}catch{}document.querySelectorAll(`[data-kies^="${k}:"]`).forEach(b=>b.setAttribute('aria-pressed',b==t));return}
  if(t=q('[data-zet]')){const [k,v]=t.dataset.zet.split(':');S[k]=+v;ververs();return}
  if(t=q('[data-open]')){const k=t.dataset.open;S.open[k]=!S.open[k];ververs();return}
  if(q('#kopieer')){const txt=PAG.filter(p=>p.kaarten.length).map(p=>`## ${p.naam}\n`+p.kaarten.filter(k=>k.v.length>1||k.vast).map(k=>`- ${k.titel}: ${LET[KEUS[k.id]]}, ${k.v[KEUS[k.id]].n}${KEUS[k.id]==k.best?'':' (afwijkend van het voorstel)'}`).join('\n')).join('\n\n');const b=qs('#kopieer');navigator.clipboard?.writeText(txt).then(()=>{b.textContent='Gekopieerd';setTimeout(()=>b.textContent='Kopieer keuzes',1800)}).catch(()=>{b.textContent='Kopiëren lukt hier niet'})}
});
document.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches('g[data-zet]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}if(e.key=='Escape')weg()});
document.addEventListener('pointerdown',e=>{if(e.target.matches('[data-schuif]'))document.body.dataset.sleept=''});
for(const n of['pointerup','pointercancel'])addEventListener(n,()=>delete document.body.dataset.sleept);
document.addEventListener('input',e=>{const t=e.target.closest('[data-schuif]');if(!t)return;S[t.dataset.schuif]=+t.value;ververs()});
addEventListener('resize',()=>{if(zicht=='kaarten'||P.lijst)vul();else schaal()});
{const h=location.hash.slice(1),p=PAG.find(p=>p.id==h);if(p)P=p}
teken(1);
