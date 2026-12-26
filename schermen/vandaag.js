// Vandaag beantwoordt: wat eten we, wat is er nodig, wie haalt, wie kookt. Daarna: wat ligt nog open, met één tik te regelen.
import {EASY,ME,PROEF,S,aan,act,busy,cap,conf,dag,days,diff,dish,doeners,due,esc,eten,eters,evs,fmt,haler,ik,LOS,meeEters,moment,naam,nietThuis,nietLijst,plus,rel,render,rondes,rondeVan,samen,short,solo,stand,today,wanneer,werkt,whole,wie,zetDag,zetIk,zetRonde} from '../gegevens.js';
import {ava,dicht,foto,heeftFoto,ic,kiesWie,klusRij,kop,label,link,mini,paneel,regel,sec,tegel,top,wieIn as persoon} from '../basis.js';
import {lijst,verdeel} from '../winkel.js';
import {bevatVan} from './koken.js';
import {nietDoor,rang} from './week.js';
const stuks=n=>`${n} ${n==1?'product':'producten'}`;
// Zolang niemand heeft gezegd van wie deze telefoon is, staat er een naam in plaats van jij.
const wieHet=w=>!wie(w).length?'<span class="late">Nog niemand</span>':samen(w)?'Samen':ME&&wie(w).length==1&&wie(w)[0]==ME?'Jij':esc(naam(w));
const wieMet=w=>!wie(w).length?label('Nog niemand','let','erbij'):`<span class="wm">${ava(w)}<b>${wieHet(w)}</b></span>`;
const mijn=x=>solo()||!ME||wie(x.w).includes(ik());
const uur=()=>new Date().getHours();

// ---- ideeën voor een lege dag: wat iedereen eet, nog niet in de week staat en lang niet is gegeten; snel als het druk is ----
function ideeen(k){const op=new Set(days().filter(eten).map(x=>S.week[x].d));return rang(k).filter(d=>!op.has(d.id)&&!nietDoor(d,meeEters(S.week[k])).length)}
// Drie gerechten die passen, meteen te kiezen.
const keuze=(k,l)=>`<div class="rows">${l.map(d=>`<button class="row gr" data-a="zeteten:${k}:${d.id}">${foto(d)}<span class="g"><b>${esc(d.n)}</b><span class="s soft">${d.min} min</span></span>${ic('plus','k')}</button>`).join('')}<button class="row" data-a="dag:${k}"><b class="g">${l.length?'Alle gerechten':'Kies een gerecht'}</b>${ic('right','kk')}</button></div>`;

// ---- open vragen: het dringendste eerst ----
const vraag=(t,s,h,i)=>`<div class="vraag">${i}<span class="g"><b>${t}</b>${s?`<span class="s soft">${s}</span>`:''}</span>${h}</div>`;
const open=(t,s,a)=>`<button class="row" data-a="${a}">${tegel('vork','eten')}<span class="g"><b>${t}</b><span class="s soft">${s}</span></span>${ic('right','kk')}</button>`;
// Dagen met boodschappen waar nog geen ronde voor is. Een nieuwe ronde begint op de eerste daarvan.
function zonderRonde(){
  const per=days().map(k=>[k,verdeel(k).open.map(x=>x.id)]),los=per.filter(([k,l])=>l.length&&!rondeVan(k)&&(k!=today()||moment()!='avond'));
  if(!los.length)return;const eten=new Set(per.flatMap(x=>x[1])),hier=new Set(los.flatMap(x=>x[1]));
  return{d:los[0][0],n:verdeel().open.filter(x=>hier.has(x.id)||!eten.has(x.id)).length}}
function vragen(){
  if(!ME&&!solo())return[vraag('Van wie is deze telefoon?','Dan zie je hier wat jij gaat doen',`<div class="wie">${doeners().map(p=>`<button data-a="mijntelefoon:${p.id}">${persoon(p)}</button>`).join('')}</div>`,tegel('mobiel'))];
  const l=[],t=today(),avond=moment()=='avond',wanneerDag=k=>k<=t?'vandaag':dag(k);
  if(!solo()){
    const haal=(d,n)=>{const i=Math.max(0,diff(t,d));if(n&&i<4)l.push([i*10+1,vraag(`${cap(wanneerDag(d))} halen`,stuks(n),kiesWie('zethaler:'+d,[]),tegel('mand','win'))])};
    for(const r of rondes())if(!r.w.length)haal(r.d,verdeel(r).open.length);
    const z=zonderRonde();if(z)haal(z.d,z.n);
    days().slice(0,4).forEach((k,i)=>{const d=eten(k),w=S.week[k];if(!d||d.easy||w.ok||wie(w.w).length||(!i&&avond))return;
      const b=werkt(k);l.push([i*10+2,vraag(`${cap(wanneerDag(k))} koken`,esc(d.n)+(b&&b!='?'?`, ${esc(naam(b))} werkt dan`:''),kiesWie('zetkok:'+k,[]),tegel('kook','eten'))])});
    if(aan('huis'))for(const p of whole(S)){const x=stand(p).open.find(x=>!wie(x.w).length&&wanneer(p,x)<=45);
      if(x){const n=wanneer(p,x);l.push([30+Math.max(-1,n),vraag(esc(x.n),(p.id==LOS?'':esc(p.n)+(n<0?' ':', '))+(n<0?label('Te laat','let'):rel(n)),kiesWie('zettaak:'+x.id,[]),p.id==LOS?tegel('bezem','klus'):tegel('vlag','plan'))])}}}
  const leeg=days().slice(1,4).find(k=>!eten(k)&&!nietThuis(k));
  if(leeg)l.push([diff(t,leeg)*10+3,open(`${cap(dag(leeg))} eten`,'Nog geen gerecht','dag:'+leeg)]);
  return l.sort((a,b)=>a[0]-b[0]).map(x=>x[1])}

// ---- het scherm ----
const afspraak=e=>`<div class="row">${tegel('agenda','agenda','kl_')}<span class="g"><b>${esc(e.n)}</b><span class="s soft num">${e.all?'Hele dag':e.f+(e.e&&e.e!='24:00'?` tot ${e.e}`:'')}</span></span></div>`;
let getekend;
export function teken(){
  getekend=uur();
  const t=today(),d=eten(t),w=S.week[t]||{},m=moment(),avond=m=='avond',op=!!(d&&w.ok),kook=d&&!d.easy&&!op;
  const nodig=d?lijst(t):[],mis=d?verdeel(t).open.length:0,r=rondeVan(t),inRonde=r?verdeel(r).open.length:0;
  let h,p='',a='';
  if(op){h=esc(d.n);p=d.easy?'Klaar voor vandaag':'Gegeten'}
  else if(nietThuis(t)){h='Vandaag eten we niet thuis';p=w.h=='out'?'':esc(busy(t)[0]?.n||'');if(!avond)a=`<button class="btn alt" data-a="tochthuis">Toch thuis eten</button>`}
  else if(!d&&avond){h='Vandaag stond er niets op het menu';a=`<button class="btn alt" data-a="dag:${t}">Toch iets kiezen</button>`}
  else if(!d)h='Wat eten we vandaag?';
  else{
    const n=nietDoor(d,meeEters(w)),wat=bevatVan(d).filter(x=>n.some(q=>nietLijst(q).includes(x)));h=esc(d.n);
    p=d.easy?'Vanavond wordt er niet gekookt':`<span class="met">${ic('klok')}${d.min} minuten</span><span class="met">${ic('personen')}${eters(w)} ${eters(w)==1?'persoon':'personen'}</span>`+(n.length?`<br>${label(`Bevat ${wat.join(' en ')}, niet voor ${esc(naam(n.map(x=>x.id)))}`,'let')}`:'');
    const gegeten=c=>`<button class="btn ${c}" data-a="gegeten">${ic('check','k')}Gegeten</button>`,anders=`<button class="btn alt" data-a="dag:${t}">Iets anders</button>`;
    if(d.easy)a=avond?anders+gegeten(''):anders;
    else if(avond)a=`<button class="btn alt" data-a="nietgekookt">Niet gekookt</button>`+gegeten('');
    else if(!mis)a=(uur()>=18?gegeten('alt'):'')+`<button class="btn" data-a="kook:${t}">${ic('kook','k')}${m=='middag'?'Begin met koken':'Bekijk het recept'}</button>`}
  const tafel=kook&&!avond,meer=(i,kl,l,rechts,ac)=>`<button class="row" data-a="${ac}">${tegel(i,kl)}<span class="g">${l}</span>${rechts}${ic('right','kk')}</button>`;
  const rijen=tafel?(nodig.length?meer('mand','win',(mis?`${stuks(mis)} halen`:'Alles is in huis')+(r&&inRonde>mis?`<span class="s soft">${mis?`${inRonde} in deze ronde`:`Nog ${stuks(inRonde)} voor later`}</span>`:''),!solo()&&(mis||inRonde)?wieMet(haler(t)):'',mis?!solo()&&!haler(t).length?r?'ronde:'+r.d:'haalt':'vanavond':r&&inRonde?'ronde:'+r.d:'vanavond'):'')
    +(solo()?'':meer('kook','eten','Koken',wieMet(w.w),'dag:'+t)):'';

  // Wat er te doen is: eerst wat van jou is, dan wat nog van niemand is. Wat een ander doet, staat er in één regel onder.
  const huis=aan('huis'),nu=huis?S.chores.filter(c=>due(c)<=0).sort((x,y)=>due(x)/x.ev-due(y)/y.ev):[],vanMij=nu.filter(mijn),niemand=nu.filter(c=>!mijn(c)&&!wie(c.w).length);
  const taken=huis?whole(S).flatMap(q=>stand(q).open.filter(x=>mijn(x)&&wanneer(q,x)<=5).map(x=>[q,x])).sort((x,y)=>wanneer(...x)-wanneer(...y)):[];
  const doen=[...(!tafel&&inRonde&&r.w.length&&mijn(r)?[`<button class="row" data-a="ronde:${r.d}">${tegel('mand','win')}<span class="g"><b>Boodschappen halen</b><span class="s soft">${stuks(inRonde)}</span></span>${ic('right','kk')}</button>`]:[]),
    ...taken.map(([q,x])=>{const n=wanneer(q,x);return regel('taak:'+x.id,`taakopen:${q.id}:${x.id}`,0,x.n,(q.id==LOS?ic('bezem'):mini('vlag','plan')+esc(q.n)+(n<0?' ':', '))+(n<0?label('Te laat','let'):q.id==LOS?cap(rel(n)):rel(n)),0,'')}),...[...vanMij,...niemand].map(klusRij)];
  const ander=doeners().filter(q=>q.id!=ik()).map(q=>[q,nu.filter(c=>!mijn(c)&&wie(c.w)[0]==q.id)]).filter(x=>x[1].length);
  const klok=`${String(uur()).padStart(2,'0')}:${String(new Date().getMinutes()).padStart(2,'0')}`,ag=evs(t).filter(e=>e.all||e.e>klok||e.f>klok);
  const mo=plus(t,1),dm=eten(mo),wm=S.week[mo]||{},em=evs(mo),v=vragen();
  const kopje=`<h2>${h}</h2>${p?`<p class="soft">${p}</p>`:''}`,beeld=heeftFoto(d)&&!nietThuis(t),plan=[...ag.map(afspraak),...doen.slice(0,5)];
  return`${top('Vandaag',{plus:1,ik:1})}
  <section class="held in ${beeld?'':'zonder'}">${d&&!d.easy?`<button data-a="kook:${t}">${beeld?foto(d,0):''}${kopje}</button>`:kopje}
  ${!d&&!nietThuis(t)&&!avond?keuze(t,ideeen(t).slice(0,3)):''}${rijen?`<div class="rows">${rijen}</div>`:''}${a?`<div class="acts">${a}</div>`:''}</section>
  <div class="in">${v.length?sec('Nog te regelen','','erbij')+`<div class="rows">${v.slice(0,3).join('')}</div>`:''}
  ${huis||plan.length?sec('Op de planning','','lijstje')+`<div class="rows">${plan.join('')||'<p class="row soft">Niets meer te doen</p>'}</div>${doen.length>5?link('ga:huis',`Nog ${doen.length-5} bekijken`,'pijl'):''}`:''}
  ${ander.map(([q,l])=>`<p class="soft s ander">${ava(q.id)}<span>${esc(q.n)} doet ${esc(l.map(c=>c.n.toLowerCase()).join(', '))}</span></p>`).join('')}
  ${sec('Morgen','','pijl')}<div class="rows"><button class="row gr" data-a="dag:${mo}">${dm?foto(dm):`<span class="gat">${ic(nietThuis(mo)?'uit':'plus')}</span>`}<span class="g"><b>${nietThuis(mo)?'Niet thuis':esc(dm?.n||'Nog niets gepland')}</b>${dm&&!dm.easy?`<span class="s soft">${dm.min} min${solo()?'':`, ${!wie(wm.w).length?'nog geen kok':samen(wm.w)?'samen koken':`${wieHet(wm.w)} ${wie(wm.w).length>1?'koken':'kookt'}`}`}</span>`:''}</span>${ic('right','kk')}</button>${em.slice(0,3).map(afspraak).join('')}</div>
  ${conf||PROEF||solo()?'':`<div class="rows" style="margin-top:20px"><button class="row" data-a="instellingen">${tegel('deel')}<span class="g"><b>Deel Thuis met je huisgenoten</b><span class="s soft">Nu staat alles alleen op deze telefoon</span></span>${ic('right','kk')}</button></div>`}</div>`}

// Het scherm hoort bij het moment van de dag, ook als de app open bleef staan of op de achtergrond stond.
const bijtijds=()=>{if(S&&!document.hidden&&getekend!==uur()&&document.querySelector('.held'))render()};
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
