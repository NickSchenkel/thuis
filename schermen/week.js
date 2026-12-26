// Week: zeven stroken tafelkleed. Eén tik op een dag om te wijzigen, één knop om de week te vullen.
import {$,S,EASY,EV,act,aan,busy,cap,dag,dagTaken,days,dienst,diff,dish,doeners,dt,esc,eten,eters,eur,evs,fmt,gasten,haler,iedereen,ik,laatst,leegDag,meeEters,mensen,naam,nietThuis,nietVoor,plus,porties,rondeVan,samen,solo,today,toast,whole,wie,wissel,zetDag,zetRonde} from '../gegevens.js';
import {ava,bar,dicht,doe,ic,kiesWie,kleur,kop,link,paneel,plate,seg,step} from '../basis.js';
import {kosten,verdeel} from '../winkel.js';
import {bevatVan,gegeten} from './koken.js';

// ---- wat speelt er op een dag ----
const plannen=k=>aan('huis')?[...whole(S).filter(p=>p.id!='los'&&p.key==k).map(p=>p.kn||p.n),...dagTaken(k).map(([,t])=>t.n)]:[];
const regels=k=>[...evs(k).map(e=>`${e.f?`<span class="num">${e.f}</span> `:''}${esc(e.n)}`),...plannen(k).map(esc)];
const avonddienst=e=>dienst(e)&&e.f<'19:00'&&e.e>'18:00';
const werkers=k=>{const l=EV.filter(e=>e.d==k&&avonddienst(e));return mensen().filter(p=>l.some(e=>e.n.includes(p.n))).map(p=>p.id)};
// Een drukke avond: iets rond etenstijd, of twee plantaken op één dag. Eters over de vloer tellen niet.
const druk=k=>evs(k).some(e=>!e.all&&(avonddienst(e)||e.f<'21:00'&&e.e>'17:00'&&!/kom(en|t) eten|eters/i.test(e.n)))||plannen(k).length>1;
const kanKoken=k=>{const w=werkers(k),l=doeners().map(p=>p.id),vrij=l.filter(i=>!w.includes(i));return vrij.length?vrij:l};

// ---- wat past er op een dag ----
export const nietDoor=(d,mee)=>d.easy?[]:nietVoor({bevat:bevatVan(d)},mee);
const elders=(id,k)=>days().find(x=>x!=k&&eten(x)?.id==id);
// Laagste eerst: wat iedereen eet, wat deze week nog niet op tafel komt, wat lang geleden is, en op drukke avonden wat snel klaar is.
const punten=(d,k)=>{const l=laatst(d.id),ago=l?Math.min(60,diff(l,today())):60;return nietDoor(d,meeEters(S.week[k])).length*1000+(elders(d.id,k)?400:0)+Math.max(0,14-ago)*6-ago/10+(druk(k)?d.min*2:0)};
export const rang=k=>S.dishes.map(d=>[punten(d,k),d]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const eetNiet=l=>`${esc(naam(l.map(p=>p.id)))} ${l.length>1?'eten':'eet'} dit niet`;
const waarom=(d,k)=>{const n=nietDoor(d,meeEters(S.week[k])),x=elders(d.id,k);return d.easy?'Geen boodschappen':n.length?eetNiet(n):x?`Al op ${dag(x)}`:druk(k)&&d.min<=25?`Snel, ${d.min} min`:`${d.min} min${gegeten(d)?', '+gegeten(d):''}`};

export function teken(){
  const l=days(),gat=l.filter(k=>!eten(k)&&!nietThuis(k)).length,s=kosten(verdeel().open);
  return`<header class="top wk in">${bar('<h1>Week</h1>',link('gerechten','Gerechten'))}</header><div>${l.map(k=>{const d=eten(k),w=S.week[k]||{},u=nietThuis(k),e=regels(k);
   return`<button class="band in ${d?'cloth':'leeg'}" style="${kleur(d)}" data-a="dag:${k}"><span class="d">${k==today()?'nu':fmt(k,{weekday:'short'})}<b>${dt(k).getDate()}</b></span><span class="g"><b ${d?'':'class="soft"'}>${d?esc(d.n):u?'Niet thuis':'Nog niets'}</b>${d&&(w.ok||!d.easy)?`<span class="who">${w.ok?'Gegeten':`${solo()?'':ava(w.w)}<span>${d.min} min${eters(w)!=mensen().length?`, ${eters(w)} ${eters(w)==1?'eter':'eters'}`:''}</span>`}</span>`:''}${e.slice(0,2).map(x=>`<span class="ev">${x}</span>`).join('')}${e.length>2?`<span class="ev">en nog ${e.length-2}</span>`:''}</span>${d?plate(d.art):u?'':`<span class="round">${ic('plus')}</span>`}</button>`}).join('')}</div>
  <div class="in" style="padding-top:18px">${gat||anderen().length?`<button class="btn wide ${gat?'':'alt'}" data-a="voorstel">${gat?`Vul ${gat==1?'de lege dag':`de ${gat} lege dagen`}`:'Stel een andere week voor'}</button>`:''}${s?`<p class="soft s" style="text-align:center;margin-top:12px">Nog ongeveer ${eur(Math.round(s))} aan boodschappen</p>`:''}</div>`}

// ---- een dag ----
let K;
// Aan tafel, in de nieuwe vorm. Een oude dag kent alleen een aantal; dan telt wie kookt als eerste mee.
const tafel=w=>{const al=mensen().map(p=>p.id),n=+w?.p||0;return w?.mee?{mee:w.mee.filter(i=>al.includes(i)),gast:gasten(w)}:!n?iedereen():{mee:n<al.length?al.filter(i=>[...new Set([...wie(w.w),...al])].slice(0,n).includes(i)):al,gast:Math.max(0,n-al.length)}};
const pas=(k,f)=>act('',()=>{const n={...S.week[k],w:wie(S.week[k].w),...tafel(S.week[k])};delete n.p;f(n);S.week[k]=n});
// Een ander gerecht laat staan wie er kookt en wie er mee-eet.
const zet=(k,d,w)=>{const o=S.week[k],had=o&&dish(o.d),een=kanKoken(k);zetDag(k,{d,...(had?{w:wie(o.w),...tafel(o)}:{w:een.length==1?een:[]}),...(w?{w}:{})})};
// Zonder ronde begint de volgende vandaag, of morgen als er vandaag al gehaald is.
const nieuweRonde=k=>S.rondes[today()]?.af&&k>today()?plus(today(),1):today();
function haalt(k){const r=rondeVan(k),w=haler(k);if(S.week[k].in)return'<div class="set"><span>Haalt</span><span class="soft">Alles is in huis</span></div>';
  return w.length?`<button class="set" data-a="ronde:${r.d}"><span>Haalt</span><span class="link">${esc(samen(w)?'Samen':w[0]==ik()&&w.length==1?'Ik':naam(w))}, ${r.d<today()?'vandaag':r.d==today()?'vandaag':dag(r.d)}</span></button>`:`<div class="set"><span>Haalt</span>${kiesWie('haaltdag',[])}</div>`}
function dagpaneel(k){K=k;const w=S.week[k]||{},d=eten(k),u=nietThuis(k),e=regels(k),b=busy(k),weg=werkers(k),n=d?nietDoor(d,meeEters(w)):[];
  const r=rang(k).filter(x=>x!=d),top=r.slice(0,8),ruil=d&&!w.ok?days().filter(x=>x!=k&&!nietThuis(x)&&!S.week[x]?.ok):[];
  const tegel=x=>`<button class="tint" style="${kleur(x)}" data-a="kies:${x.id}" aria-pressed="${x==d}">${plate(x.art)}<b>${esc(x.n)}</b><span>${x==d?'Gekozen':waarom(x,k)}</span></button>`;
  paneel(`${kop(cap(fmt(k,{weekday:'long',day:'numeric',month:'long'})))}${e.map(x=>`<p>${x}</p>`).join('')}
  ${b.length&&w.h?`<p class="soft s">Jullie eigen keuze. ${link('volg','Volg weer de agenda')}</p>`:b.length&&d?'<p class="soft s">Volgens de agenda zijn jullie weg, maar er staat eten gepland.</p>':!u&&druk(k)?'<p class="soft s">Drukke avond, dus wat snel klaar is staat vooraan.</p>':''}
  ${w.ok&&d?`<p class="soft" style="margin-top:6px">Gegeten. ${link('nietgegeten','Toch niet')}</p>`:''}
  ${u?'<p class="soft" style="margin:14px 0">Voor deze dag komt er niets op de lijst.</p>':`<div class="sug" role="group" aria-label="Kies een gerecht">${d?tegel(d):''}${top.map(tegel).join('')}${Object.values(EASY).filter(x=>x!=d).map(tegel).join('')}${r.length>top.length?`<button class="meer" data-a="gerechten:${k}">${ic('week')}<b>Alle gerechten</b></button>`:''}<button class="meer" data-a="gerecht::${k}">${ic('plus')}<b>Nieuw gerecht</b></button></div>${n.length?`<p class="late s" style="margin-top:12px">${eetNiet(n)}</p>`:''}`}
  <div style="margin-top:20px"><div class="set"><span>Eten</span>${seg('thuis:'+k,u?0:1,[[1,'Thuis'],[0,'Niet thuis']])}</div>
  ${d&&!w.ok?`${d.easy?'':`${solo()?'':`<div class="set"><span>Kookt</span>${kiesWie('kookt',w.w)}</div>${weg.length?`<p class="soft s hint">${esc(naam(weg))} ${weg.length>1?'werken':'werkt'} die avond</p>`:''}${haalt(k)}`}${mensen().length>1?`<div class="set"><span>Eet mee</span><div class="wie" role="group" aria-label="Eet mee">${mensen().map(p=>`<button data-a="mee:${p.id}" aria-pressed="${tafel(w).mee.includes(p.id)}">${ava(p.id)}${esc(p.id==ik()?'Ik':p.n)}</button>`).join('')}</div></div>`:''}<div class="set"><span>Gasten</span>${step('gast',tafel(w).gast,'Aantal gasten')}</div>`}
  ${ruil.length?`<div class="set ruil"><span>Ruil met</span></div><div class="swap">${ruil.map(x=>`<button data-a="ruil:${x}" aria-label="Ruil met ${dag(x)}, ${esc(eten(x)?.n||'nog niets')}">${eten(x)?plate(eten(x).art):'<i></i>'}${fmt(x,{weekday:'short'})}</button>`).join('')}</div>`:''}`:''}
  ${d?`${d.easy?'':`<button class="btn wide" style="margin-top:6px" data-a="kook:${k}">Bekijk het recept</button>`}<button class="link leegknop" data-a="leeg">Maak deze dag leeg</button>`:''}</div>`)}
// Opnieuw tekenen zonder dat de rij gerechten terugspringt of de toetsenbordfocus kwijtraakt.
function vers(){const f=document.activeElement?.dataset?.a,x=$('sheet').querySelector('.sug')?.scrollLeft;dagpaneel(K);const s=$('sheet').querySelector('.sug');if(s&&x)s.scrollLeft=x;if(f)[...$('sheet').querySelectorAll('[data-a]')].find(e=>e.dataset.a==f)?.focus({preventScroll:true})}
const vraagKok=k=>paneel(`${kop('Wie kookt?')}<p class="soft" style="margin-bottom:14px">${esc(eten(k).n)}, ${dag(k)}</p><div class="wie">${doeners().map(p=>`<button data-a="kok:${p.id}">${ava(p.id)}${esc(p.id==ik()?'Ik':p.n)}</button>`).join('')}<button data-a="kok:samen">Samen</button></div><button class="link leegknop" data-a="dicht">Weten we nog niet</button>`);

// ---- weekvoorstel: eerst zien, dan pas bewaren. V[dag] = {d:gerecht, w:wie kookt, was:gerechten die al langskwamen} ----
let V={},vulLeeg;
// Dagen die mogen wisselen als alles al vol is. Wat al in huis is, blijft staan.
const anderen=()=>S.dishes.length<2?[]:days().filter(k=>k>today()&&!nietThuis(k)&&!S.week[k]?.ok&&!S.week[k]?.in&&!dish(S.week[k]?.d)?.easy);
function vul(k,was=[]){const op=new Set([...Object.keys(V).filter(x=>x!=k).map(x=>V[x].d),...days().filter(x=>x!=k&&!V[x]&&eten(x)).map(x=>eten(x).id)]);
  const r=S.dishes.map(d=>[nietDoor(d,meeEters(S.week[k])).length*1000+(was.includes(d.id)?500:0)+(op.has(d.id)?400:0)+punten(d,k)%400,d.id]).sort((a,b)=>a[0]-b[0]);return r[0][1]}
// Wie de afgelopen en komende dagen het minst kookt is aan de beurt, en liefst niet twee avonden achter elkaar.
function beurt(k){if(solo())return[ik()];const w=x=>V[x]?.w||(eten(x)&&!eten(x).easy?wie(S.week[x].w):[]),om=Array.from({length:14},(_,n)=>plus(today(),n-7)).filter(x=>x!=k);
  const n=i=>om.filter(x=>w(x).includes(i)).length+(w(plus(k,-1)).includes(i)?.5:0);return[kanKoken(k).sort((a,b)=>n(a)-n(b))[0]]}
const voorstel=()=>paneel(`${kop('Zo dan?')}<p class="soft">${solo()?'Tik op het pijltje voor iets anders.':'Tik op het pijltje voor iets anders, of op het rondje voor een andere kok.'} Er verandert pas iets als je het goed vindt.</p>${days().filter(k=>V[k]).map(k=>{const d=dish(V[k].d),n=nietDoor(d,meeEters(S.week[k]));return`<div class="prop tint" style="${kleur(d)}">${plate(d.art)}<span class="g"><span class="s">${cap(dag(k))}</span><b>${esc(d.n)}</b>${n.length?`<span class="s late">${eetNiet(n)}</span>`:''}</span>${solo()?'':`<button class="round" data-a="anderekok:${k}" aria-label="${cap(dag(k))} kookt ${esc(naam(V[k].w))}, tik voor iemand anders">${ava(V[k].w)}</button>`}<button class="round" data-a="anders:${k}" aria-label="Iets anders voor ${dag(k)}">${ic('wissel')}</button></div>`}).join('')}<div class="vast"><button class="btn wide" data-a="akkoord">Zet in de week</button></div>`);
const terugOp=a=>[...$('sheet').querySelectorAll('[data-a]')].find(e=>e.dataset.a==a)?.focus({preventScroll:true});

export const acties={
  dag:dagpaneel,
  kies(id,k=K){const x=dish(id);if(!x)return;act(`${x.n} op ${dag(k)}`,()=>zet(k,id));K=k;if(!solo()&&!x.easy&&eten(k)==x&&!wie(S.week[k].w).length)vraagKok(k);else dicht()},
  kok(i){const w=i=='samen'?doeners().map(p=>p.id):[i];act(i=='samen'?`Jullie koken samen, ${dag(K)}`:`${i==ik()?'Jij kookt':naam(i)+' kookt'} ${dag(K)}`,()=>S.week[K].w=w);dicht()},
  thuis(k,ja){act('',()=>{S.week[k]={...S.week[k],h:ja=='1'?'in':'out'}});if($('sheet').open){K=k;vers()}},
  volg(){act('Volgt weer de agenda',()=>{const w={...S.week[K]};delete w.h;delete w.d;if(w.ok||w.in)delete w.ok,delete w.in;Object.keys(w).some(x=>!/^(w|p|by|mee|gast)$/.test(x))?S.week[K]=w:delete S.week[K]});vers()},
  kookt(i){pas(K,w=>w.w=wissel(w.w,i));vers()},
  mee(i){pas(K,w=>{const m=wissel(w.mee,i);if(m.length+w.gast){w.mee=m;delete w.in}});vers()},
  gast(n){pas(K,w=>{const g=Math.max(w.mee.length?0:1,Math.min(20,w.gast+ +n));if(g!=w.gast){w.gast=g;delete w.in}});vers()},
  haaltdag(i){act('',()=>{const r=rondeVan(K);zetRonde(r?r.d:nieuweRonde(K),[i])});vers()},
  leeg(){dicht();act(`${cap(dag(K))} is weer leeg`,()=>leegDag(K))},
  nietgegeten(){act('',()=>delete S.week[K].ok);vers()},
  // Alleen het gerecht wisselt van dag. Gasten en wie er kookt horen bij de avond zelf.
  ruil(x){const k=K;dicht();act(`Geruild met ${dag(x)}`,()=>{const a={...S.week[k]},b={...S.week[x]},da=eten(k),db=eten(x);
    const neem=(naar,van,oud)=>{const p=porties(van);oud?zet(naar,van.d):zet(naar,van.d,kanKoken(naar).length<doeners().length?undefined:wie(van.w));if(van.in&&porties(S.week[naar])<=p)S.week[naar].in=1};
    if(!da)throw new Error('weg');neem(x,a,db);if(db)neem(k,b,da);else leegDag(k)})},
  voorstel(){if(!S.dishes.length)return doe('gerecht');V={};const leeg=days().filter(k=>!eten(k)&&!nietThuis(k)),l=leeg.length?leeg:anderen();vulLeeg=leeg.length>0;if(!l.length)return;
    // Drukke avonden kiezen eerst, want daar past het minst.
    if(!vulLeeg)for(const k of l)V[k]={d:'',w:wie(S.week[k].w),was:[S.week[k].d]};
    for(const k of l.slice().sort((a,b)=>druk(b)-druk(a)))V[k]={d:vul(k,V[k]?.was),w:[],was:V[k]?.was||[]};for(const k of l)V[k].w=!vulLeeg&&wie(S.week[k].w).length?wie(S.week[k].w):beurt(k);voorstel()},
  anders(k){const v=V[k];v.was.push(v.d);if(S.dishes.every(d=>v.was.includes(d.id)))v.was=[v.d];v.d=vul(k,v.was);voorstel();terugOp('anders:'+k)},
  anderekok(k){const l=[...doeners().map(p=>[p.id]),doeners().map(p=>p.id)],n=l.findIndex(x=>x.join()==V[k].w.join());V[k].w=l[(n+1)%l.length];voorstel();terugOp('anderekok:'+k)},
  // Wat de ander intussen zelf koos, blijft staan.
  akkoord(){const l=Object.keys(V).filter(k=>k>=today()&&dish(V[k].d)&&!(vulLeeg&&(eten(k)||nietThuis(k))));dicht();if(!l.length)return toast('Deze dagen zijn al gevuld');act(l.length==1?'De dag is gevuld':`${l.length} dagen gevuld`,()=>{for(const k of l)zet(k,V[k].d,V[k].w)})}};
