// Week: zeven dagen onder elkaar. Eén tik op een dag om te wijzigen, één knop om de lege dagen te vullen binnen het budget.
import {$,S,EASY,EV,ME,act,aan,busy,cap,dag,dagTaken,days,dienst,diff,dish,doeners,dt,esc,eten,eters,eur,evs,fmt,gasten,haler,iedereen,ik,laatst,leegDag,meeEters,mensen,naam,nietThuis,nietVoor,plus,porties,rondeVan,samen,solo,today,toast,whole,wie,wissel,zetDag,zetRonde} from '../gegevens.js';
import {ava,dicht,doe,foto,ic,kiesWie,kop,label,link,mini,paneel,pr,step,tegel,top,wieIn} from '../basis.js';
import {begroting,etenKost} from '../winkel.js';
import {bevatVan,gegeten} from './koken.js';
import {etenRij,over} from './budget.js';

// ---- wat speelt er op een dag ----
const plannen=k=>aan('huis')?[...whole(S).filter(p=>p.id!='los'&&p.key==k).map(p=>p.kn||p.n),...dagTaken(k).map(([,t])=>t.n)]:[];
const regels=k=>[...evs(k).map(e=>`${mini('agenda','agenda')}${e.f?`<span class="num">${e.f}</span> `:''}${esc(e.n)}`),...plannen(k).map(x=>mini('vlag','plan')+esc(x))];
const avonddienst=e=>dienst(e)&&e.f<'19:00'&&e.e>'18:00';
const werkers=k=>{const l=EV.filter(e=>e.d==k&&avonddienst(e));return mensen().filter(p=>l.some(e=>e.n.includes(p.n))).map(p=>p.id)};
// Een drukke avond: iets rond etenstijd, of twee plantaken op één dag. Eters over de vloer tellen niet.
const druk=k=>evs(k).some(e=>!e.all&&(avonddienst(e)||e.f<'21:00'&&e.e>'17:00'&&!/kom(en|t) eten|eters/i.test(e.n)))||plannen(k).length>1;
const kanKoken=k=>{const w=werkers(k),l=doeners().map(p=>p.id),vrij=l.filter(i=>!w.includes(i));return vrij.length?vrij:l};

// ---- wat past er op een dag ----
export const nietDoor=(d,mee)=>d.easy?[]:nietVoor({bevat:bevatVan(d)},mee);
const elders=(id,k)=>days().find(x=>x!=k&&eten(x)?.id==id);
// Wat een gerecht die dag aan het avondeten van de week toevoegt, en hoeveel er per lege dag nog te besteden is.
const erbij=(id,k,plan={})=>etenKost({...plan,[k]:id})-etenKost({...plan,[k]:''});
const leeg=()=>days().filter(k=>!eten(k)&&!nietThuis(k));
const ruimte=k=>{const g=begroting();if(!g.b)return null;const over=g.be-etenKost({[k]:''}),n=leeg().filter(x=>x!=k).length+1;return{over:Math.round(over),per:over/n,n}};
// Laagste eerst: lang geleden, op drukke avonden snel klaar, en niet duurder dan wat er per dag nog te besteden is.
const zin=(d,k)=>{const l=laatst(d.id),ago=l?Math.min(60,diff(l,today())):60;return Math.max(0,14-ago)*6-ago/10+(druk(k)?d.min*2:0)};
const punten=(d,k,r=ruimte(k))=>nietDoor(d,meeEters(S.week[k])).length*1000+(elders(d.id,k)?400:0)+zin(d,k)+(r?Math.min(200,Math.max(0,erbij(d.id,k)-Math.max(0,r.per))*10):0);
export const rang=k=>{const r=ruimte(k);return S.dishes.map(d=>[punten(d,k,r),d]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])};
const eetNiet=l=>`${esc(naam(l.map(p=>p.id)))} ${l.length>1?'eten':'eet'} dit niet`;
const waarom=(d,k,r)=>{const n=nietDoor(d,meeEters(S.week[k])),x=elders(d.id,k),p=Math.round(erbij(d.id,k));
  return(n.length?label(eetNiet(n),'let'):`${ic('klok')}${d.min} min${p?`, circa ${eur(p)}`:''}${x?`, al op ${dag(x)}`:gegeten(d)?', '+gegeten(d):''}`)+(!n.length&&r&&r.over>0&&p>r.over?' '+label('Boven budget','let'):'')};
const wieKort=w=>samen(w)?'Samen':ME&&wie(w).join()==ME?'Jij':esc(naam(w));

export function teken(){
  const l=days(),gat=leeg().length;
  return`${top('Week',{r:gat&&S.dishes.length?link('voorstel',`Vul ${gat==1?'lege dag':gat+' lege dagen'}`,'vul','vol'):''})}${etenRij()}<div class="in"><div class="rows dagen">${l.map(k=>{const d=eten(k),w=S.week[k]||{},u=nietThuis(k),e=regels(k),n=eters(w),kok=wie(w.w);
   return`<button class="dag${k==today()?' nu':''}" data-a="dag:${k}"><span class="dat">${cap(fmt(k,{weekday:'short'}))}<b class="num">${dt(k).getDate()}</b></span><span class="g"><h3${d?'':' class="soft"'}>${d?esc(d.n):u?'Niet thuis':'Nog niets gepland'}</h3>${!d?'':w.ok?`<span class="meta">${label('Gegeten','goed')}</span>`:d.easy?'':!solo()&&!kok.length?`<span class="meta">${label('Nog geen kok','let','erbij')}</span>`:`<span class="meta w">${solo()?'':ava(w.w)}${solo()||kok.length>1?'':`<span>${wieKort(w.w)}</span>`}<span class="met">${ic('klok')}${d.min} min</span>${n!=mensen().length?`<span class="met">${ic('personen')}${n}</span>`:''}</span>`}${e.slice(0,2).map(x=>`<span class="meta"><span>${x}</span></span>`).join('')}${e.length>2?`<span class="meta"><span>en nog ${e.length-2}</span></span>`:''}</span>${d?foto(d):u?'':`<span class="gat">${ic('plus')}</span>`}</button>`}).join('')}</div>
  <div class="rows" style="margin-top:16px">${!gat&&anderen().length?`<button class="row" data-a="voorstel">${tegel('wissel')}<b class="g">Andere week voorstellen</b>${ic('right','kk')}</button>`:''}<button class="row" data-a="gerechten">${tegel('vork','eten')}<b class="g">Alle gerechten</b><span class="soft num">${S.dishes.length||''}</span>${ic('right','kk')}</button></div></div>`}

// ---- een dag ----
let K;
// Aan tafel, in de nieuwe vorm. Een oude dag kent alleen een aantal; dan telt wie kookt als eerste mee.
const tafel=w=>{const al=mensen().map(p=>p.id),n=+w?.p||0;return w?.mee?{mee:w.mee.filter(i=>al.includes(i)),gast:gasten(w)}:!n?iedereen():{mee:n<al.length?al.filter(i=>[...new Set([...wie(w.w),...al])].slice(0,n).includes(i)):al,gast:Math.max(0,n-al.length)}};
const pas=(k,f)=>act('',()=>{const n={...S.week[k],w:wie(S.week[k].w),...tafel(S.week[k])};delete n.p;f(n);S.week[k]=n});
// Een ander gerecht laat staan wie er kookt en wie er mee-eet.
const zet=(k,d,w)=>{const o=S.week[k],had=o&&dish(o.d),een=kanKoken(k);zetDag(k,{d,...(had?{w:wie(o.w),...tafel(o)}:{w:een.length==1?een:[]}),...(w?{w}:{})})};
// Zonder ronde begint de volgende vandaag, of morgen als er vandaag al gehaald is.
const nieuweRonde=k=>S.rondes[today()]?.af&&k>today()?plus(today(),1):today();
function haalt(k){const r=rondeVan(k),w=haler(k);if(S.week[k].in)return`<div class="set"><span>${mini('mand','win')}Boodschappen</span>`+label('In huis','goed')+'</div>';
  return w.length?`<button class="set" data-a="ronde:${r.d}"><span>${mini('mand','win')}Haalt</span><span class="tel" style="gap:6px;align-items:center">${ava(w)}<b>${samen(w)?'Samen':w[0]==ik()&&w.length==1?'Ik':esc(naam(w))}, ${r.d<=today()?'vandaag':dag(r.d)}</b>${ic('right','kk')}</span></button>`:`<div class="set"><span>${mini('mand','win')}Haalt</span>${kiesWie('haaltdag',[])}</div>`}
const datum=k=>cap(fmt(k,{weekday:'long',day:'numeric',month:'long'})), speelt=k=>regels(k).map(x=>`<p class="meta los"><span>${x}</span></p>`).join('');
const rij=(a,i,t,c='')=>`<button class="row ${c}" data-a="${a}">${tegel(i,c?'let':'')}<span class="g">${t}</span></button>`;
function dagpaneel(k){K=k;const w=S.week[k]||{},d=eten(k),b=busy(k);
  const volg=b.length&&w.h?`<p class="s soft">${solo()?'Je':'Jullie'} eigen keuze. ${link('volg','Volg weer de agenda','agenda')}</p>`:'';
  if(nietThuis(k))return paneel(`${kop(datum(k))}${speelt(k)}${volg}<p class="soft klein">${solo()?'Je eet':'Jullie eten'} niet thuis. Voor deze dag komt er niets op de lijst.</p><button class="btn alt wide" style="margin-top:20px" data-a="thuis:${k}:1">Toch thuis eten</button>`);
  if(!d)return kiezer(k,volg);
  const weg=werkers(k),n=nietDoor(d,meeEters(w)),open=!w.ok,p=Math.round(erbij(d.id,k)),t=tafel(w);
  const kaart=`${foto(d)}<span class="g"><b>${esc(d.n)}</b><span class="s soft">${d.easy?'Geen boodschappen':`${d.min} min, ${eters(w)} ${eters(w)==1?'persoon':'personen'}${p?`, circa ${eur(p)}`:''}`}</span></span>`;
  paneel(`${kop(datum(k))}${speelt(k)}${volg}<div class="rows">${d.easy?`<div class="row gr">${kaart}</div>`:`<button class="row gr" data-a="kook:${k}">${kaart}${ic('right','kk')}</button>`}</div>
  ${n.length?`<p class="klein">${label(eetNiet(n),'let')}</p>`:''}${b.length&&!w.h?`<p class="soft s">Volgens de agenda ${solo()?'ben je':'zijn jullie'} dan weg.</p>`:''}${open?'':`<p class="klein">${label('Gegeten','goed')} ${link('nietgegeten','Toch niet','terug')}</p>`}
  ${open&&!d.easy?`${solo()?'':`<h3>${mini('kook','eten')}Wie kookt?</h3>${kiesWie('kookt',w.w)}${weg.length?`<p class="soft s" style="margin-top:8px">${esc(naam(weg))} ${weg.length>1?'werken':'werkt'} die avond</p>`:''}`}<div class="rows" style="margin-top:14px">${solo()?'':haalt(k)}${mensen().length>1?`<div class="set"><span>${mini('personen')}Eet mee</span><div class="wie" role="group" aria-label="Eet mee">${mensen().map(p=>`<button data-a="mee:${p.id}" aria-pressed="${t.mee.includes(p.id)}">${wieIn(p,1)}</button>`).join('')}</div></div>`:''}<div class="set"><span>${mini('erbij')}Gasten</span>${step('gast',t.gast,'Aantal gasten')}</div></div>`:''}
  <div class="rows" style="margin-top:14px">${open?rij('ander:'+k,'vork','Ander gerecht')+rij('verzet:'+k,'wissel','Naar een andere dag')+rij(`thuis:${k}:0`,'uit','Niet thuis eten'):''}${rij('leeg','prullen','Dag leegmaken','weg')}</div>`)}

// ---- een gerecht kiezen: wat het best past bovenaan ----
const knop=(k,d,s)=>`<button class="row gr" data-a="kies:${d.id}:${k}" data-n="${esc(d.n.toLowerCase())}">${foto(d)}<span class="g"><b>${esc(d.n)}</b><span class="s soft num">${s}</span></span></button>`;
function kiezer(k,volg=''){K=k;const nu=eten(k),r=ruimte(k),l=rang(k).filter(d=>d!=nu);
  paneel(`${kop(`Eten ${k==today()?'vandaag':'op '+dag(k)}`)}${speelt(k)}${volg}${r?`<p class="s soft num" style="margin-bottom:10px">${r.over>0?`Nog ${eur(r.over)} voor avondeten${r.n>1?`, ${r.n} dagen te gaan`:''}`:label('Het budget voor avondeten is op','let')}${druk(k)?'. Drukke avond, snel klaar staat bovenaan':''}</p>`:druk(k)?'<p class="s soft" style="margin-bottom:10px">Drukke avond, dus wat snel klaar is staat bovenaan</p>':''}
  ${l.length>5?`<label class="zoek">${ic('zoek','k')}<input id="gzoek" type="search" autocomplete="off" enterkeyhint="search" placeholder="Zoek een gerecht" aria-label="Zoek een gerecht"></label>`:''}
  <div class="rows sug" id="glijst">${l.map(d=>knop(k,d,waarom(d,k,r))).join('')}<p class="soft row" id="gniets" hidden>Geen gerecht gevonden</p>${Object.values(EASY).filter(d=>d!=nu).map(d=>knop(k,d,'Geen boodschappen')).join('')}</div>
  <div class="rows" style="margin-top:14px">${rij('gerecht::'+k,'plus','Nieuw gerecht')}${nu?'':rij(`thuis:${k}:0`,'uit','Niet thuis eten')}</div>`);
  $('sheet').scrollTop=0}
document.addEventListener('input',e=>{if(e.target.id!='gzoek')return;const q=e.target.value.trim().toLowerCase();let n=0;for(const b of $('glijst').querySelectorAll('[data-n]')){b.hidden=!b.dataset.n.includes(q);if(!b.hidden)n++}$('gniets').hidden=n>0});
const verzet=k=>paneel(`${kop('Naar een andere dag')}<p class="soft">${esc(eten(k).n)} staat nu op ${dag(k)}. Staat er al iets, dan ruilen ze.</p><div class="rows">${days().filter(x=>x!=k&&!nietThuis(x)&&!S.week[x]?.ok).map(x=>`<button class="row gr" data-a="ruil:${x}">${eten(x)?foto(eten(x)):`<span class="gat">${ic('plus')}</span>`}<span class="g"><b>${cap(dag(x))}</b><span class="s soft">${esc(eten(x)?.n||'Nog niets gepland')}</span></span></button>`).join('')}</div>`);
// Opnieuw tekenen zonder dat de toetsenbordfocus kwijtraakt.
function vers(){const f=document.activeElement?.dataset?.a;dagpaneel(K);if(f)[...$('sheet').querySelectorAll('[data-a]')].find(e=>e.dataset.a==f)?.focus({preventScroll:true})}
const vraagKok=k=>paneel(`${kop(`Wie kookt ${k==today()?'vandaag':dag(k)}?`)}<p class="soft" style="margin-bottom:12px">${esc(eten(k).n)}</p><div class="wie">${doeners().map(p=>`<button data-a="kok:${p.id}">${wieIn(p,1)}</button>`).join('')}<button data-a="kok:samen">${ic('personen','k')}Samen</button></div><button class="link mid" data-a="dicht">Weten we nog niet</button>`);

// ---- weekvoorstel: eerst zien, dan pas bewaren. V[dag] = {d:gerecht, w:wie kookt, was:gerechten die al langskwamen} ----
let V={},vulLeeg;
// Dagen die mogen wisselen als alles al vol is. Wat al in huis is, blijft staan.
const anderen=()=>S.dishes.length<2?[]:days().filter(k=>k>today()&&!nietThuis(k)&&!S.week[k]?.ok&&!S.week[k]?.in&&!dish(S.week[k]?.d)?.easy);
const plan=()=>Object.fromEntries(Object.keys(V).map(k=>[k,V[k].d]));
const elders2=(id,k)=>Object.keys(V).some(x=>x!=k&&V[x].d==id)||days().some(x=>x!=k&&!V[x]&&eten(x)?.id==id);
function vul(k,was=[]){const r=S.dishes.map(d=>[nietDoor(d,meeEters(S.week[k])).length*1000+(was.includes(d.id)?500:0)+(elders2(d.id,k)?400:0)+zin(d,k),d.id]).sort((a,b)=>a[0]-b[0]);return r[0][1]}
// Is het samen te duur, dan wisselt steeds het gerecht dat het meeste scheelt, zolang iedereen het eet en niets dubbel staat.
function binnenBudget(){const g=begroting();if(!g.b)return;
  for(let n=0;n<30;n++){const p=plan(),nu=etenKost(p);if(Math.round(nu)<=g.be)return;let best=null;
    for(const k in V){const mee=meeEters(S.week[k]),nuNiet=nietDoor(dish(V[k].d),mee).length;for(const d of S.dishes){if(V[k].was.includes(d.id)||elders2(d.id,k)||nietDoor(d,mee).length>nuNiet)continue;
      const w=nu-etenKost({...p,[k]:d.id}),s=w-(zin(d,k)-zin(dish(V[k].d),k))/40;if(w>.5&&(!best||s>best.s))best={k,d:d.id,s}}}
    if(!best)return;V[best.k].d=best.d}}
// Wie de afgelopen en komende dagen het minst kookt is aan de beurt, en liefst niet twee avonden achter elkaar.
function beurt(k){if(solo())return[ik()];const w=x=>V[x]?.w||(eten(x)&&!eten(x).easy?wie(S.week[x].w):[]),om=Array.from({length:14},(_,n)=>plus(today(),n-7)).filter(x=>x!=k);
  const n=i=>om.filter(x=>w(x).includes(i)).length+(w(plus(k,-1)).includes(i)?.5:0);return[kanKoken(k).sort((a,b)=>n(a)-n(b))[0]]}
const voorstel=()=>{const g=begroting(),e=Math.round(etenKost(plan()));paneel(`${kop(vulLeeg?'Voorstel voor de lege dagen':'Voorstel voor een andere week')}
  ${g.b?`<div class="blok"><p class="tel s num"><b>Avondeten circa ${eur(e)} <span class="soft">van ${eur(g.be)}</span></b><span class="soft">${over(e,g.be)}</span></p><div style="margin-top:8px">${pr(g.be?e/g.be:0,`background:var(--${e>g.be?'accent':'c-eten'})`)}</div></div>${e>g.be?'<p class="s soft">Goedkoper lukt niet met deze gerechten.</p>':''}`:''}
  <div class="rows" style="margin-top:14px">${days().filter(k=>V[k]).map(k=>{const d=dish(V[k].d),n=nietDoor(d,meeEters(S.week[k])),p=Math.round(erbij(d.id,k,plan()));return`<div class="prop">${foto(d)}<span class="g"><span class="s soft num">${cap(dag(k))}${p?`, circa ${eur(p)}`:''}</span><b>${esc(d.n)}</b>${n.length?label(eetNiet(n),'let'):''}</span>${solo()?'':`<button class="round" data-a="anderekok:${k}" aria-label="${cap(dag(k))} kookt ${esc(naam(V[k].w))}, tik voor iemand anders">${ava(V[k].w)}</button>`}<button class="round" data-a="anders:${k}" aria-label="Iets anders voor ${dag(k)}">${ic('wissel')}</button></div>`}).join('')}</div><div class="vast"><button class="btn wide" data-a="akkoord">${ic('check','k')}Zet in de week</button></div>`)};
const terugOp=a=>[...$('sheet').querySelectorAll('[data-a]')].find(e=>e.dataset.a==a)?.focus({preventScroll:true});

export const acties={
  dag:dagpaneel, ander(k){kiezer(k)}, verzet,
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
  voorstel(){if(!S.dishes.length)return doe('gerecht');V={};const gaten=leeg(),l=gaten.length?gaten:anderen();vulLeeg=gaten.length>0;if(!l.length)return;
    // Drukke avonden kiezen eerst, want daar past het minst.
    if(!vulLeeg)for(const k of l)V[k]={d:'',w:wie(S.week[k].w),was:[S.week[k].d]};
    for(const k of l.slice().sort((a,b)=>druk(b)-druk(a)))V[k]={d:vul(k,V[k]?.was),w:[],was:V[k]?.was||[]};binnenBudget();for(const k of l)V[k].w=!vulLeeg&&wie(S.week[k].w).length?wie(S.week[k].w):beurt(k);voorstel()},
  anders(k){const v=V[k];v.was.push(v.d);if(S.dishes.every(d=>v.was.includes(d.id)))v.was=[v.d];v.d=vul(k,v.was);voorstel();terugOp('anders:'+k)},
  anderekok(k){const l=[...doeners().map(p=>[p.id]),doeners().map(p=>p.id)],n=l.findIndex(x=>x.join()==V[k].w.join());V[k].w=l[(n+1)%l.length];voorstel();terugOp('anderekok:'+k)},
  // Wat de ander intussen zelf koos, blijft staan.
  akkoord(){const l=Object.keys(V).filter(k=>k>=today()&&dish(V[k].d)&&!(vulLeeg&&(eten(k)||nietThuis(k))));dicht();if(!l.length)return toast('Deze dagen zijn al gevuld');act(l.length==1?'De dag is gevuld':`${l.length} dagen gevuld`,()=>{for(const k of l)zet(k,V[k].d,V[k].w)})}};
