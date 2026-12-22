/* Gedeeld door alle kaarten: opmaak, tekenhulp en de lijst met kaarten per pagina. */
const PAG=[],S={re:1,hj:0,sc:1,vj:3,stop:0,nm:10,open:{}};
const eu=n=>(n<0?'−':'')+'€ '+Math.round(Math.abs(n)).toLocaleString('nl-NL');
const pm=n=>(Math.round(n)==0?'':n<0?'−':'+')+'€ '+Math.round(Math.abs(n)).toLocaleString('nl-NL');
const nl=(n,d=0)=>n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
const kk=n=>nl(Math.round(n/1000))+'k';
const C={acc:'var(--accent)',diep:'var(--olijf-diep)',ink:'var(--text)',m:'var(--text-muted)',s:'var(--text-subtle)',b:'var(--border)',bs:'var(--border-strong)',sk:'var(--surface-sunken)',ok:'var(--success)',nee:'var(--danger)',soft:'var(--accent-soft)',r:'var(--surface-raised)',H:'url(#H)'};
let teller=0;
/* Een svg op ware grootte: 11px in de code is 11px op het scherm. */
const svg=(w,h,inh,label='')=>{const id='h'+(++teller);return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${label?`role="img" aria-label="${label}"`:''}><defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="5" fill="var(--surface-raised)"/><rect width="5" height="1.6" fill="var(--text-subtle)"/></pattern></defs>${inh.replaceAll('url(#H)',`url(#${id})`)}</svg>`};
const lees=t=>t.split('|').filter(Boolean).join(', ');
const tip=t=>t?` data-tip="${t}" tabindex="0" role="img" aria-label="${lees(t)}"`:'';
/* Voor html-vlakken en voor tikbare groepen: dezelfde tooltip, zonder een tweede tabstop. */
const ht=t=>` data-tip="${t}" tabindex="0"`,zt=t=>` data-tip="${t}"`;
/* Lijngrafiek: een onzichtbare strook per punt, zodat je nergens precies hoeft te mikken. */
const St=(p,h,t)=>p.map((x,i)=>{const a=i?(p[i-1]+x)/2:x-6,b=i<p.length-1?(x+p[i+1])/2:x+6;return `<rect class="strook" x="${a.toFixed(1)}" y="0" width="${(b-a).toFixed(1)}" height="${h}" data-tip="${t[i]}"/>`}).join('');
const T=(x,y,t,o={})=>`<text x="${x}" y="${y}" font-size="${o.s||12}" text-anchor="${o.a||'start'}" fill="${o.f||C.m}" ${o.b?`font-weight="600"`:''} ${o.x||''}>${t}</text>`;
const Re=(x,y,w,h,f,o={})=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${o.r??4}" fill="${f}" ${o.x||''}${tip(o.t)}/>`;
const Li=(x1,y1,x2,y2,c=C.b,o={})=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${o.w||1}" ${o.d?`stroke-dasharray="${o.d}"`:''} stroke-linecap="${o.c||'butt'}"/>`;
const Ci=(x,y,r,f,o={})=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o.x||''}${tip(o.t)}/>`;
const Pa=(d,o={})=>`<path d="${d}" fill="${o.f||'none'}" stroke="${o.c||'none'}" stroke-width="${o.w||2}" stroke-linejoin="round" stroke-linecap="round" ${o.d?`stroke-dasharray="${o.d}"`:''} ${o.x||''}/>`;
const pad=p=>'M'+p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L');
const info=t=>`<button class="info" data-info="${t}" aria-label="Uitleg">i</button>`;
const zet=(k,v,inh,x='')=>`<button data-zet="${k}:${v}" aria-pressed="${String(S[k])===String(v)}" ${x}>${inh}</button>`;
/* Segmenten met een plaatje dat naar de keuze glijdt, zoals SegmentedChoice in @yoim/ds. */
const segm=(k,op,label)=>`<div class="ks" role="group" aria-label="${label}"><i class="plaat" style="width:calc((100% - 6px - ${(op.length-1)*4}px) / ${op.length});transform:translateX(calc(${op.findIndex(o=>o[0]==S[k])} * (100% + 4px)))"></i>${op.map(([v,n])=>zet(k,v,n)).join('')}</div>`;
const zs=(k,v,t)=>`${t?zt(t):''} data-zet="${k}:${v}" class="tik" tabindex="0" role="button"`;
const kaart=(inh,kaal)=>`<div class="kaart">${kaal?inh:`<div class="in">${inh}</div>`}</div>`;
/* Een huis als vorm: dak op 34% van de hoogte. */
const huisPad=(x,y,w,h)=>{const d=h*.34;return `M${x} ${y+d}L${x+w/2} ${y}L${x+w} ${y+d}V${y+h}H${x}Z`};
let clipn=0;
const huisVul=(x,y,w,h,lagen,rand=C.bs)=>{const id='c'+(++clipn);let o=0;
  /* Een deel is oppervlak, niet hoogte: van boven gerekend loopt het dak smal toe. */
  const T0=s=>s<=.2048?Math.sqrt(.5644*s):.34+(s-.2048)*.83,yv=s=>y+h*(s<=0?1:s>=1?0:T0(1-s));return `<defs><clipPath id="${id}"><path d="${huisPad(x,y,w,h)}"/></clipPath></defs><path d="${huisPad(x,y,w,h)}" fill="var(--surface-sunken)"/><g clip-path="url(#${id})">${lagen.map(([deel,f,t])=>{const y1=yv(o),y0=o+deel>.9999?y:yv(o+deel);const r=Re(x,y0,w,y1-y0-(o?1.5:0),f,{r:0,t});o+=deel;return r}).join('')}</g><path d="${huisPad(x,y,w,h)}" fill="none" stroke="${rand}" stroke-width="1.5" stroke-linejoin="round"/>`};
const IC={huis:'<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-6h4v6"/>',auto:'<path d="M5 17H3v-5l2-5h12l3 5h1v5h-2"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5"/>',bus:'<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',kaartje:'<path d="M3 8a2 2 0 0 0 0 8v2h18v-2a2 2 0 0 1 0-8V6H3z"/><path d="M13 6v12" stroke-dasharray="2 2"/>',bank:'<path d="M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M12 3 3 9h18z"/>',prijs:'<circle cx="12" cy="9" r="6"/><path d="m9 14-1 7 4-2 4 2-1-7"/>',plus:'<path d="M12 5v14M5 12h14"/>',min:'<path d="M5 12h14"/>',hart:'<path d="M12 20S3 14 3 8.5A4.5 4.5 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14 12 20 12 20z"/>',kind:'<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9 15a4 4 0 0 0 6 0"/>',schild:'<path d="M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z"/>',brief:'<path d="M3 5h18v14H3z"/><path d="m3 7 9 7 9-7"/>',mes:'<path d="M3 21 14 10M14 10c4-4 6-5 7-7-3 0-8 3-10 6zM8 13l3 3"/>',hand:'<path d="M7 21v-6l-3-4 2-2 3 3V4h3v6-7h3v8-5h3v9l-2 4v2z"/>',overzicht:'<path d="M4 4h6v8H4zM14 4h6v5h-6zM14 13h6v7h-6zM4 16h6v4H4z"/>',geld:'<path d="M3 7h16v13H3zM3 7l12-4v4M16 13h5"/>',pot:'<path d="M5 11a7 6 0 0 1 13-2h2v5l-2 1-2 4h-3v-2h-3v2H7l-1-3a6 6 0 0 1-1-5z"/>',lijn:'<path d="M4 4v16h16M7 15l4-5 3 3 5-6"/>'};
const ic=(n,k='')=>`<span class="ic ${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg></span>`;
/* def: {id,titel,rechts,vraag,was,best,v:[{n,z,ds,nieuw,f(w)}]} */
const pagina=(id,naam,kop,o,kaarten)=>PAG.push({id,naam,kop,...o,kaarten});
