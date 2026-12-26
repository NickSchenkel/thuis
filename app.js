// Opstarten, onderbalk, acties en schermranden. Een scherm levert {teken, acties}; zie BASIS.md.
import {$,S,PROEF,act,agendaHaal,aan,begin,herstel,laad,onRender,proefAgenda,render,sync,today,toast,wissel,zetIk} from './gegevens.js';
import {dicht,ic,kiesWie,kop,paneel,verwijder} from './basis.js';
import {getCat,matchAll,verdeel,CAT} from './winkel.js';
import * as vandaag from './schermen/vandaag.js';
import * as week from './schermen/week.js';
import * as koken from './schermen/koken.js';
import * as boodschappen from './schermen/boodschappen.js';
import * as toevoegen from './schermen/toevoegen.js';
import * as huis from './schermen/huis.js';
import * as plan from './schermen/plan.js';
import * as geld from './schermen/geld.js';
import * as instellingen from './schermen/instellingen.js';
const SCHERM={vandaag,week,boodschappen,huis,plan,geld}, ONDER={plan:'huis'};
// Huis en Geld kunnen uit. Vandaag, Week en Lijst zijn de kern.
const TABS=[['vandaag','Vandaag','vandaag'],['week','Week','week'],['boodschappen','Lijst','lijst'],['huis','Huis','huis'],['geld','Geld','geld']];
let nu='vandaag',shown=today();
const bezig=new Set(); // per knop, zodat je snel achter elkaar kunt afvinken
onRender(()=>{
  if(!S)return;if(!aan(ONDER[nu]||nu))nu='vandaag';
  const f=document.activeElement?.dataset?.a,n=verdeel().open.length,t=ONDER[nu]||nu;
  $('app').innerHTML=SCHERM[nu].teken();$('nav').hidden=$('plus').hidden=false;
  $('nav').innerHTML=`<div>${TABS.filter(x=>aan(x[0])).map(x=>`<button data-a="ga:${x[0]}" ${x[0]==t?'aria-current="page"':''}>${ic(x[2])}${x[1]}${x[0]=='boodschappen'&&n?`<small class="num" aria-label="${n} te halen">${n}</small>`:''}</button>`).join('')}</div>`;
  if(f&&!$('sheet').open)[...document.querySelectorAll('[data-a]')].find(e=>e.dataset.a==f)?.focus({preventScroll:true});
  for(const a of bezig)document.querySelector(`#app [data-a="${CSS.escape(a)}"]`)?.classList.add('pop');
  rand()});
const ga=k=>{if(k==nu)return scrollTo({top:0,behavior:'smooth'});nu=k;$('toast').hidden=true;history.replaceState(null,'','#'+k);render();scrollTo(0,0)};
// Eén paneel voor elke 'wie doet dit?'.
const zoek=(s,id)=>s=='klus'?S.chores.find(x=>x.id==id):S.projects.flatMap(p=>p.tasks).find(x=>x.id==id);
const wieDoet=(s,id)=>{const x=zoek(s,id);if(x)paneel(`${kop(x.n)}<p class="soft" style="margin-bottom:14px">Wie doet dit? Meer mensen mag ook.</p>${kiesWie(`zetwie:${s}:${id}`,x.w)}<button class="btn wide" style="margin-top:24px" data-a="dicht">Klaar</button>`)};
const A={};
for(const m of[{ga,dicht,verwijder,undo:herstel,wie:wieDoet,start(){render();sync().then(()=>agendaHaal());producten()},reload(){location.reload()},
  zetwie(s,id,i){act('',()=>{const x=zoek(s,id);x.w=wissel(x.w,i)});wieDoet(s,id)}},...[vandaag,week,koken,boodschappen,toevoegen,huis,plan,geld,instellingen].map(m=>m.acties)])
  for(const k in m){if(A[k])console.error('Actie bestaat al: '+k);A[k]=m[k]}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,[f,...r]=a.split(':');
  // Afvinken laat eerst kort zien dat het gelukt is.
  if(b.getAttribute('aria-checked')=='false'){if(bezig.has(a))return;bezig.add(a);b.classList.add('pop');setTimeout(()=>{bezig.delete(a);A[f]?.(...r)},260)}else A[f]?.(...r)});
document.addEventListener('doe',e=>{const[f,...r]=e.detail;A[f]?.(...r)});
$('sheet').addEventListener('close',()=>{koken.stop?.();if(!$('sheet').open)$('sheet').innerHTML='';rand()});

// ---- schermranden: de statusbalk krijgt de kleur van wat er direct onder staat ----
const kleurVan=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
const rgb=(c,over)=>{kleurVan.clearRect(0,0,1,1);kleurVan.fillStyle=c;kleurVan.fillRect(0,0,1,1);if(over){kleurVan.fillStyle=over;kleurVan.fillRect(0,0,1,1)}const[r,g,b]=kleurVan.getImageData(0,0,1,1).data;return`rgb(${r},${g},${b})`};
let randNu='';
function rand(){const d=$('sheet'),t=document.querySelector('.top'),vol=d.open&&d.className=='full'&&d.firstElementChild,el=vol||(t&&t.getBoundingClientRect().bottom>12?t:document.body);
  let c=getComputedStyle(el).backgroundColor;if(c=='rgba(0, 0, 0, 0)')c=getComputedStyle(document.body).backgroundColor;
  document.body.style.setProperty('--edge',rgb(c));c=rgb(c,d.open&&!vol?'#1b183080':'');if(c==randNu)return;randNu=c;document.querySelector('meta[name=theme-color]').content=c}
addEventListener('scroll',rand,{passive:true});addEventListener('resize',rand);document.addEventListener('rand',rand);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',rand);
if(window.visualViewport){const kb=()=>{const v=visualViewport,h=Math.max(0,innerHeight-v.height-v.offsetTop);document.documentElement.style.setProperty('--kb',h>80?h+'px':'0px')};visualViewport.addEventListener('resize',kb);visualViewport.addEventListener('scroll',kb)}

// ---- starten ----
const producten=()=>getCat().then(()=>CAT&&matchAll());
const h=location.hash.slice(1);if(SCHERM[h]&&h!='plan')nu=h;
if(PROEF){const p=await import('./proef.js');if(!laad()){begin(p.proef());zetIk('a')}proefAgenda(p.agenda());A.start()}
else if(laad())A.start();else instellingen.welkom();
document.addEventListener('visibilitychange',()=>{if(document.hidden||!S)return;if(shown!=today()){shown=today();render()}sync();agendaHaal()});
addEventListener('online',()=>sync());
setInterval(()=>{if(!document.hidden&&S){sync();agendaHaal()}},5000);
if(!PROEF){navigator.storage?.persist?.();
  if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;let seen=Date.now();
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-seen>36e5){seen=Date.now();g.update().catch(()=>{})}})).catch(()=>{});
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){toast('Er is een nieuwe versie');$('toast').insertAdjacentHTML('beforeend','<button data-a="reload">Vernieuw</button>')}})}}
