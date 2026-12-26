// Boodschappen: grote regels in de volgorde van de winkel. Details zitten achter de hoeveelheid.
import {S,act,render,rondes,rondeVan,rondeDagen,kiesWie,wissel,solo,ava,days,fmt,uid,ik,bar,dag,esc,eur,ic,kop,lijst,open,paneel,dicht,PADEN,pr,seg,sec,som,step,TICK,today,naam,cap,toast} from '../basis.js';
let keus='',kar=false,R=null; // keus: '' is alles, 'nu' is vanavond, anders een ronde
export function teken(){
  const alles=lijst(),rs=rondes();if(keus&&keus!='nu'&&!rs.some(r=>r.id==keus))keus='';const r0=rs.find(r=>r.id==keus),l=keus=='nu'?lijst(today()):r0?lijst(r0):alles,o=open(l),k=l.filter(x=>S.got[x.id]),tot=som(l),wie=r=>r.w.length?r.w.length==1&&r.w[0]==ik()?'Jij':naam(r.w):'Nog niemand';
  const rij=x=>`<div class="row gro"><button class="t" role="checkbox" aria-checked="${!!S.got[x.id]}" data-a="pak:${esc(x.id)}">${TICK}<b class="g">${esc(x.naam)}</b></button><button class="qty" data-a="product:${esc(x.id)}" aria-label="${esc(x.naam)}, details">${x.k>1?x.k+' ×':x.pak||1}</button></div>`;
  return`<header class="top shop"><div class="in">${bar('<h1>Boodschappen</h1>')}<p class="big num" style="margin-top:8px">${o.length?'Nog '+o.length:l.length?'Alles mee':'Lijst is leeg'}</p>${pr(l.length?k.length/l.length:0)}<div class="sp num"><span>${k.length} in de kar</span><span>ongeveer ${eur(tot)}${keus?'':` van ${eur(S.budget)}`}</span></div>
   ${solo()?'':`<div class="ronden" role="group" aria-label="Boodschappenrondes"><button data-a="keus:" aria-pressed="${!keus}">Alles</button>${rs.map(r=>`<button data-a="keus:${r.id}" aria-pressed="${keus==r.id}">${ava(r.w)}${r.d==today()?'Vandaag':cap(dag(r.d))}</button>`).join('')}${keus=='nu'?'<button data-a="keus:" aria-pressed="true">Alleen vanavond</button>':''}</div>`}</div></header>
  <div class="in">${r0?`<button class="row" data-a="ronde:${r0.id}" style="margin-top:8px"><span class="g"><b class="${r0.w.length?'':'late'}">${r0.w.length?esc(wie(r0))+(r0.w.length>1?' halen dit':' haalt dit'):'Wie haalt dit?'}</b><span class="s soft">Voor het eten van ${spreiding(r0)}</span></span>${ic('right')}</button>`:''}<button class="row" data-a="nieuw" style="margin-top:8px"><span class="round f">${ic('plus')}</span><b class="g">Iets toevoegen</b></button>
  ${PADEN.map((p,i)=>{const r=o.filter(x=>x.pad==i);return r.length?sec(p)+`<div class="rows">${r.map(rij).join('')}</div>`:''}).join('')}
  ${k.length?`<div style="height:22px"></div><button class="row" data-a="kar" aria-expanded="${kar}"><b class="g">In de kar</b><span class="soft num">${k.length}</span>${ic(kar?'down':'right')}</button>${kar?`<div class="rows">${k.map(rij).join('')}</div>`:''}<div class="klaar"><button class="btn wide" data-a="klaar">Klaar met boodschappen</button></div>`:''}
  ${o.length&&!k.length?`<button class="btn alt wide" style="margin-top:28px" data-a="ah">Zet op Mijn lijst bij Albert Heijn</button>`:''}</div>`}
const spreiding=r=>{const d=rondeDagen(r);return!d.length?'deze dag':d.length==1?dag(d[0]):`${dag(d[0])} tot en met ${dag(d.at(-1))}`};
// Een ronde: wie gaat, wanneer, en daaruit volgt voor welke dagen.
function ronde(id){R=id;const r=S.rondes.find(x=>x.id==id);if(!r)return;const l=rondes(),i=l.indexOf(r),n=lijst(r).length;
  paneel(`${kop('Boodschappen halen')}<p class="soft">Voor het eten van ${spreiding(r)}, ${n} ${n==1?'product':'producten'}.</p><h3 style="margin:22px 0 8px">Wie gaat?</h3>${kiesWie('rondewie',r.w)}<h3 style="margin:22px 0 8px">Wanneer?</h3><div class="dgn">${days().map(k=>`<button data-a="rondedag:${k}" aria-pressed="${k==r.d}" ${l.some(x=>x!=r&&x.d==k)?'disabled':''}>${fmt(k,{weekday:'short'})}<b>${+k.slice(8)}</b></button>`).join('')}</div>
  <p class="soft s" style="margin-top:10px">Een ronde geldt tot de volgende. Verschuif je de dag, dan verdeelt de lijst zich opnieuw.</p><div class="acts"><button class="btn" data-a="dicht">Klaar</button><button class="btn alt" data-a="extraronde">Extra ronde</button></div>${l.length>1?'<button class="link" style="width:100%;text-align:center;margin-top:10px" data-a="wegronde">Haal deze ronde weg</button>':''}`)}
function detail(id){const x=lijst().find(y=>y.id==id);if(!x)return;
  paneel(`${kop(x.naam)}<p class="soft">${[x.pak,x.prijs?eur(x.prijs,1):''].filter(Boolean).join(', ')||'Zelf toegevoegd'}</p><div style="margin-top:16px">${x.voor.map(([k,n])=>`<div class="set"><span>${esc(n)}</span><span class="soft">${dag(k)}</span></div>`).join('')}
  ${x.los?`<div class="set"><span>Aantal</span>${step('aantal:'+id,x.k,'Aantal')}</div>${x.los.by?`<div class="set"><span>Toegevoegd door</span><span class="soft">${esc(naam(x.los.by))}</span></div>`:''}`:`<div class="set"><span>Nodig</span><span class="soft num">${+x.q.toFixed(1)} ${x.u||(x.q==1?'stuk':'stuks')}</span></div>`}</div>
  <button class="btn alt wide" style="margin-top:14px" data-a="${x.los?'weg':'inhuis'}:${esc(id)}">${x.los?'Haal van de lijst':'Dit hebben we altijd in huis'}</button>`)}
export const acties={
  pak(id){act('',()=>{S.got[id]?delete S.got[id]:S.got[id]=1})},keus(v){keus=v;render()},kar(){kar=!kar;render()},product:detail,
  ronde,rondevan(k){const r=rondeVan(k);if(r)ronde(r.id)},
  rondewie(i){act('',()=>{const r=S.rondes.find(x=>x.id==R);r.w=wissel(r.w,i)});ronde(R)},
  rondedag(k){act('',()=>S.rondes.find(x=>x.id==R).d=k);ronde(R)},
  extraronde(){const vrij=days().slice(1).filter(k=>!S.rondes.some(r=>r.d==k)),k=vrij.at(-3)||vrij[0];if(!k)return;const id=uid();act('',()=>S.rondes.push({id,w:[],d:k}));ronde(id)},
  wegronde(){act('Ronde weg',()=>{S.rondes=S.rondes.filter(r=>r.id!=R);if(!S.rondes.some(r=>r.d<=today()))rondes()[0].d=today()});dicht()},
  vanavond(){keus='nu';document.dispatchEvent(new CustomEvent('ga',{detail:'boodschappen'}))},
  aantal(id,n){act('',()=>{const e=S.extra.find(x=>x.id==id);e.k=Math.max(1,e.k+ +n)});detail(id)},
  weg(id){act('Van de lijst',()=>S.extra=S.extra.filter(e=>e.id!=id));dicht()},
  inhuis(id){act(cap(id)+' komt niet meer vanzelf op de lijst',()=>S.huis[id]=1);dicht()},
  klaar(){kar=false;act('Opgeruimd, alles is in huis',()=>{for(const x of lijst())if(S.got[x.id]){if(x.los){S.extra=S.extra.filter(e=>e!=x.los);delete S.got[x.id]}else S.huis[x.id]=1}S.got={}})},
  ah(){toast('Dit werkt in de echte app, niet in de proefversie')}};
