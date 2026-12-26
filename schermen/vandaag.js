// Vandaag beantwoordt: wat eten we, wat is er nodig, wie haalt, wie kookt. Daarna: wat ligt nog open, met één tik te regelen.
import {EASY,ME,PROEF,S,aan,act,busy,cap,conf,dag,dagTaken,days,diff,dish,doeners,due,esc,eten,eters,evs,fmt,haler,ik,laatst,LOS,meeEters,moment,naam,nietThuis,nietVoor,plus,rel,render,rondes,rondeVan,samen,short,solo,stand,today,wanneer,werkt,whole,wie,zetDag,zetIk,zetRonde} from '../gegevens.js';
import {ava,bar,dicht,ic,kiesWie,kleur,klusRij,kop,link,paneel,plate,regel,sec} from '../basis.js';
import {lijst,teHalen} from '../winkel.js';
const vork='<svg class="cut l" viewBox="0 0 34 170" aria-hidden="true"><path d="M5 6v36q0 14 12 14v108M29 6v36q0 14-12 14M17 6v42"/></svg>',mes='<svg class="cut r" viewBox="0 0 34 170" aria-hidden="true"><path d="M12 164V6q17 18 17 62t-17 34"/></svg>';
const nogniet='<span class="late">Nog niemand</span>', stuks=n=>`${n} ${n==1?'product':'producten'}`;
// Zolang niemand heeft gezegd van wie deze telefoon is, staat er een naam in plaats van jij.
const wieHet=w=>!wie(w).length?nogniet:samen(w)?'Samen':ME&&wie(w).length==1&&wie(w)[0]==ME?'Jij':esc(naam(w));
const mijn=x=>solo()||!ME||wie(x.w).includes(ik());
const uur=()=>new Date().getHours();

// ---- ideeën voor een lege dag: wat iedereen eet, nog niet in de week staat en lang niet is gegeten; snel als het druk is ----
function ideeen(k){
  const op=new Set(days().filter(eten).map(x=>S.week[x].d)),druk=evs(k).some(e=>!e.all&&e.e>'17:00')||dagTaken(k).length>1;
  return S.dishes.filter(d=>!op.has(d.id)&&!nietVoor(d).length).map(d=>[d,laatst(d.id)]).sort((a,b)=>(druk?a[0].min-b[0].min:0)||(a[1]<b[1]?-1:a[1]>b[1]?1:0)).map(x=>x[0])}
const kies=(k,l)=>`<div class="kies">${l.map(d=>`<button data-a="zeteten:${k}:${d.id}">${plate(d.art)}<span>${esc(d.n)}</span></button>`).join('')}<button data-a="dag:${k}">${l.length?'Iets anders':'Kies een gerecht'}</button></div>`;

// ---- open vragen: het dringendste eerst ----
const kaart=(v,h,s='')=>`<div class="regel"><p>${v}${s?`<span class="soft s">${s}</span>`:''}</p>${h}</div>`;
const wieVraag=a=>doeners().length==2?kiesWie(a,[]).replace(/<\/div>$/,`<button data-a="${a}:samen">Samen</button></div>`):kiesWie(a,[]);
// Dagen met boodschappen waar nog geen ronde voor is. Een nieuwe ronde begint op de eerste daarvan.
function zonderRonde(){
  const per=days().map(k=>[k,teHalen(lijst(k)).map(x=>x.id)]),los=per.filter(([k,l])=>l.length&&!rondeVan(k)&&(k!=today()||moment()!='avond'));
  if(!los.length)return;const eten=new Set(per.flatMap(x=>x[1])),hier=new Set(los.flatMap(x=>x[1]));
  return{d:los[0][0],n:teHalen(lijst()).filter(x=>hier.has(x.id)||!eten.has(x.id)).length}}
function vragen(){
  if(!ME&&!solo())return[kaart('Van wie is deze telefoon?',`<div class="wie">${doeners().map(p=>`<button data-a="mijntelefoon:${p.id}">${ava(p.id)}${esc(p.n)}</button>`).join('')}</div>`,'Dan zie je hier wat jij gaat doen.')];
  const l=[],t=today(),avond=moment()=='avond',wanneerDag=k=>k<=t?'vandaag':dag(k);
  if(!solo()){
    const haal=(d,n)=>{const i=Math.max(0,diff(t,d));if(n&&i<4)l.push([i*10+1,kaart(`Wie haalt ${wanneerDag(d)} de boodschappen?`,kiesWie('zethaler:'+d,[]),stuks(n))])};
    for(const r of rondes())if(!r.w.length)haal(r.d,teHalen(lijst(r)).length);
    const z=zonderRonde();if(z)haal(z.d,z.n);
    days().slice(0,4).forEach((k,i)=>{const d=eten(k),w=S.week[k];if(!d||d.easy||w.ok||wie(w.w).length||(!i&&avond))return;
      const b=werkt(k);l.push([i*10+2,kaart(`Wie kookt ${wanneerDag(k)}?`,wieVraag('zetkok:'+k),esc(d.n)+(b&&b!='?'?`. ${esc(naam(b))} werkt dan.`:''))])});
    if(aan('huis'))for(const p of whole(S)){const x=stand(p).open.find(x=>!wie(x.w).length&&wanneer(p,x)<=45);
      if(x){const n=wanneer(p,x);l.push([30+Math.max(-1,n),kaart(`Wie doet ‘${esc(x.n)}’?`,wieVraag('zettaak:'+x.id),(p.id==LOS?'':esc(p.n)+', ')+(n<0?'had al gemoeten':rel(n)))])}}}
  const leeg=days().slice(1,4).find(k=>!eten(k)&&!nietThuis(k));
  if(leeg)l.push([diff(t,leeg)*10+3,kaart(`Wat eten we ${dag(leeg)}?`,kies(leeg,ideeen(leeg).slice(eten(t)||nietThuis(t)||avond?0:2).slice(0,2)))]);
  return l.sort((a,b)=>a[0]-b[0]).map(x=>x[1])}

// ---- het scherm ----
const afspraak=e=>`<div class="row">${e.all?'':`<span class="time num">${e.f}</span>`}<b class="g">${esc(e.n)}${e.all?'<span class="s soft">Hele dag</span>':''}</b></div>`;
let getekend;
export function teken(){
  getekend=uur();
  const t=today(),d=eten(t),w=S.week[t]||{},m=moment(),avond=m=='avond',op=!!(d&&w.ok),kook=d&&!d.easy&&!op;
  const nodig=d?lijst(t):[],mis=teHalen(nodig).length,r=rondeVan(t),inRonde=r?teHalen(lijst(r)).length:0;
  let h,p='',a='';
  if(op){h=d.easy?'Klaar voor vandaag':'Dat was lekker';p='Morgen weer een nieuw bord.'}
  else if(nietThuis(t)){h='Vandaag eten we niet thuis';p=w.h=='out'?'':esc(busy(t)[0]?.n||'');if(!avond)a=`<button class="btn alt" data-a="tochthuis">Toch thuis eten</button>`}
  else if(!d&&avond){h='Er stond vandaag niets op het menu';a=`<button class="btn alt" data-a="dag:${t}">Toch iets kiezen</button>`}
  else if(!d)h='Wat eten we vandaag?';
  else{
    const n=nietVoor(d,meeEters(w));h=esc(d.n);
    p=d.easy?'Vanavond wordt er niet gekookt.':`${d.min} minuten, voor ${eters(w)}`+(n.length?`. Bevat ${esc(n[0].niet)}, niet voor ${esc(naam(n.filter(x=>x.niet==n[0].niet).map(x=>x.id)))}.`:'');
    const gegeten=c=>`<button class="btn ${c}" data-a="gegeten">Gegeten</button>`,anders=`<button class="btn alt" data-a="dag:${t}">Iets anders</button>`;
    if(d.easy)a=avond?gegeten('')+anders:anders;
    else if(avond)a=gegeten('')+`<button class="btn alt" data-a="nietgekookt">Toch niet gekookt</button>`;
    else if(m=='middag')a=(mis?'':`<button class="btn" data-a="kook:${t}">Begin met koken</button>`)+(uur()>=18?gegeten('alt'):'')}
  const wat=(l,g,ac)=>`<button class="row" data-a="${ac}"><span>${l}</span><span class="g">${g}</span>${ic('right')}</button>`,tafel=kook&&!avond;
  const rijen=tafel?wat('Nodig',mis?`Nog ${mis} van ${nodig.length} halen`:'Alles is in huis',mis?'vanavond':'kook:'+t)
    +(!solo()&&(mis||inRonde)?wat('Haalt',wieHet(haler(t))+(r&&inRonde>mis?`<span class="s soft">${mis?`${stuks(inRonde)} in totaal`:`Nog ${stuks(inRonde)} voor later`}</span>`:''),r?'ronde:'+r.d:'haalt'):'')
    +(solo()?'':wat('Kookt',wieHet(w.w),'dag:'+t)):'';

  // Wat er te doen is: eerst wat van jou is, dan wat nog van niemand is. Wat een ander doet, staat er in één regel onder.
  const huis=aan('huis'),nu=huis?S.chores.filter(c=>due(c)<=0).sort((x,y)=>due(x)/x.ev-due(y)/y.ev):[],vanMij=nu.filter(mijn),niemand=nu.filter(c=>!mijn(c)&&!wie(c.w).length);
  const taken=huis?whole(S).flatMap(q=>stand(q).open.filter(x=>mijn(x)&&wanneer(q,x)<=5).map(x=>[q,x])).sort((x,y)=>wanneer(...x)-wanneer(...y)):[];
  const doen=[...(!tafel&&inRonde&&r.w.length&&mijn(r)?[`<button class="row" data-a="ronde:${r.d}"><span class="g"><b>Boodschappen halen</b><span class="s soft">${stuks(inRonde)}</span></span>${ic('right')}</button>`]:[]),
    ...taken.map(([q,x])=>{const n=wanneer(q,x);return regel('taak:'+x.id,`taakopen:${q.id}:${x.id}`,0,x.n,(q.id==LOS?'':esc(q.n)+', ')+(n<0?'<span class="late">had al gemoeten</span>':q.id==LOS?cap(rel(n)):rel(n)),0,'')}),...[...vanMij,...niemand].map(klusRij)];
  const ander=doeners().filter(q=>q.id!=ik()).map(q=>[q,nu.filter(c=>!mijn(c)&&wie(c.w)[0]==q.id)]).filter(x=>x[1].length);
  const klok=`${String(uur()).padStart(2,'0')}:${String(new Date().getMinutes()).padStart(2,'0')}`,ag=evs(t).filter(e=>e.all||e.e>klok||e.f>klok);
  const mo=plus(t,1),dm=eten(mo),wm=S.week[mo]||{},em=evs(mo),v=vragen();
  return`<section class="top cloth table" style="${kleur(d)}"><div class="in">${bar(`<b>${cap(fmt(t,{weekday:'long',day:'numeric',month:'long'}))}</b>`)}</div>
   <button class="plate" data-a="${kook?'kook':'dag'}:${t}" aria-label="${kook?'Kook '+esc(d.n):d?'Wijzig vandaag':'Kies een gerecht'}">${vork}${plate(op?'':d?.art)}${mes}</button></section>
  <div class="in"><section class="meal"><h1>${h}</h1>${p?`<p class="soft">${p}</p>`:''}${!d&&!nietThuis(t)&&!avond?kies(t,ideeen(t).slice(0,2)):''}
  ${rijen?`<div class="wat rows">${rijen}</div>`:''}${a?`<div class="acts">${a}</div>`:''}</section>
  ${v.length?sec('Nog te regelen',v.length>3?`<span class="soft s">Nog ${v.length-3} hierna</span>`:'')+v.slice(0,3).join(''):''}
  ${ag.length?sec('Agenda')+`<div class="rows">${ag.map(afspraak).join('')}</div>`:''}
  ${huis||doen.length?sec(solo()||!ME?'Te doen':'Voor jou')+`<div class="rows">${doen.slice(0,5).join('')||'<p class="row soft">Niets meer te doen. Ga lekker zitten.</p>'}</div>${doen.length>5?link('ga:huis',`Nog ${doen.length-5} bekijken`):''}`:''}
  ${ander.map(([q,l])=>`<p class="soft s ander">${esc(q.n)} doet: ${esc(l.map(c=>c.n.toLowerCase()).join(', '))}</p>`).join('')}
  <button class="next tint" style="${kleur(dm)}" data-a="dag:${mo}"><span class="g"><span class="s">Morgen</span><b>${nietThuis(mo)?'Niet thuis':esc(dm?.n||'Nog niets gekozen')}</b>${dm&&!dm.easy&&!solo()&&wie(wm.w).length?`<span class="s">${samen(wm.w)?'Samen koken':`${wieHet(wm.w)} ${wie(wm.w).length>1?'koken':'kookt'}`}</span>`:''}${em.slice(0,2).map(e=>`<span class="s"><span class="num">${e.all?'':e.f+' '}</span>${esc(e.n)}</span>`).join('')}</span>${plate(dm?.art)}</button>
  ${conf||PROEF||solo()?'':`<button class="row delen" data-a="instellingen"><span class="g"><b>Deel dit met je huisgenoten</b><span class="s soft">Nu staat alles alleen op deze telefoon</span></span>${ic('right')}</button>`}</div>`}

// Het scherm hoort bij het moment van de dag, ook als de app open bleef staan of op de achtergrond stond.
const bijtijds=()=>{if(S&&!document.hidden&&getekend!==uur()&&document.querySelector('.table'))render()};
setInterval(bijtijds,30000);document.addEventListener('visibilitychange',bijtijds);

const wieIn=i=>i=='samen'?doeners().map(p=>p.id):[i], zin=(i,een,meer)=>i=='samen'?`Jullie ${meer} samen`:i==ik()?`Jij ${een}`:`${naam(i)} ${een}`;
export const acties={
  mijntelefoon(i){zetIk(i)},
  zetkok(k,i){act(`${zin(i,'kookt','koken')} ${k==today()?'vandaag':dag(k)}`,()=>S.week[k].w=wieIn(i))},
  zethaler(d,i){if(document.getElementById('sheet').open)dicht();act(`${zin(i,'haalt','halen')} de boodschappen`,()=>{const r=S.rondes[d];r&&!r.af?r.w=wieIn(i):zetRonde(d,wieIn(i))})},
  zettaak(id,i){act(`${zin(i,'doet','doen')} het`,()=>whole(S).flatMap(p=>p.tasks).find(x=>x.id==id).w=wieIn(i))},
  zeteten(k,id){act(`${dish(id).n} op ${dag(k)}`,()=>zetDag(k,{d:id}))},
  haalt(){paneel(`${kop('Wie haalt de boodschappen?')}${kiesWie('zethaler:'+today(),[])}`)},
  tochthuis(){act('Vandaag eten we thuis',()=>S.week[today()]={...S.week[today()],h:'in'})},
  gegeten(){act('Eet smakelijk',()=>S.week[today()].ok=1)},
  // Niet gekookt: het gerecht gaat met kok, eters en boodschappen naar de eerste vrije dag. Er wordt nooit iets overschreven.
  nietgekookt(){const t=today();let i=1;while(nietThuis(plus(t,i))||dish(S.week[plus(t,i)]?.d))i++;const k=plus(t,i);
    act(`${dish(S.week[t].d).n} staat nu op ${i<7?dag(k):short(k)}`,()=>{const{h,ok,by,...o}=S.week[t],hk=S.week[k]?.h;S.week[k]={...(hk?{h:hk}:{}),...o};zetDag(t,{d:EASY._haal.id,w:[],ok:1})})}};
