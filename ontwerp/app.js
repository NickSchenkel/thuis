// Routeren, onderbalk en acties. Een scherm levert {teken, acties}; zie BASIS.md.
import {$,S,render,onRender,act,herstel,reset,dicht,paneel,kop,seg,ic,ava,esc,ik,lijst,open,moment,doeners,solo,kiesWie,wissel,vink,HUISHOUDENS} from './basis.js';
import * as vandaag from './schermen/vandaag.js';
import * as week from './schermen/week.js';
import * as boodschappen from './schermen/boodschappen.js';
import * as huis from './schermen/huis.js';
import * as plan from './schermen/plan.js';
import * as geld from './schermen/geld.js';
import * as toevoegen from './schermen/toevoegen.js';
import * as koken from './schermen/koken.js';
const SCHERM={vandaag,week,boodschappen,huis,plan,geld}, ONDER={plan:'huis'};
// Huis en Geld kunnen uit. Vandaag, Week en Lijst zijn de kern.
const TABS=[['vandaag','Vandaag','vandaag'],['week','Week','week'],['boodschappen','Lijst','lijst'],['huis','Huis','huis'],['geld','Geld','geld']];
let nu='vandaag';
onRender(()=>{
  if(S.uit[ONDER[nu]||nu])nu='vandaag';
  const f=document.activeElement?.dataset?.a,n=open(lijst()).length,t=ONDER[nu]||nu;
  $('app').innerHTML=SCHERM[nu].teken();
  $('nav').innerHTML=`<div>${TABS.filter(x=>!S.uit[x[0]]).map(x=>`<button data-a="ga:${x[0]}" ${x[0]==t?'aria-current="page"':''}>${ic(x[2])}${x[1]}${x[0]=='boodschappen'&&n?`<small class="num" aria-label="${n} te halen">${n}</small>`:''}</button>`).join('')}</div>`;
  if(f&&!$('sheet').open)[...document.querySelectorAll('[data-a]')].find(e=>e.dataset.a==f)?.focus({preventScroll:true});
  rand()});
// De rand achter de statusbalk: het kleurvlak zolang dat bovenaan staat, daarna de achtergrond.
function rand(){const t=document.querySelector('.top');document.body.style.setProperty('--edge',t&&t.getBoundingClientRect().bottom>8?'transparent':'var(--bg)')}
addEventListener('scroll',rand,{passive:true});document.addEventListener('rand',rand);
const ga=k=>{if(k==nu)return scrollTo({top:0,behavior:'smooth'});nu=k;$('toast').hidden=true;try{history.replaceState(null,'','#'+k)}catch{}render();scrollTo(0,0)};
document.addEventListener('ga',e=>ga(e.detail));
const h3=t=>`<h3 style="margin:24px 0 8px">${t}</h3>`;
const profiel=()=>paneel(`${kop('Proefversie')}<p class="soft">Alles hier is verzonnen en blijft op deze telefoon.</p>
 ${solo()?'':h3('Van wie is deze telefoon?')+seg('ben',ik(),doeners().map(p=>[p.id,ava(p.id)+esc(p.n)]))}
 ${h3('Welk moment wil je zien?')}${seg('moment',moment(),[['dag','Overdag'],['middag','Vijf uur'],['avond','Na het eten']])}
 ${h3('Bij wie past de app?')}${seg('soort',S.soort,Object.entries(HUISHOUDENS).map(([k,v])=>[k,k=='twee'?'Met twee':v[0]]))}<p class="soft s" style="margin-top:8px">Zo zien vrienden of familie hem. Je begint dan opnieuw met voorbeelden.</p>
 ${h3('Wat gebruiken jullie?')}<div class="rows">${[['huis','Huis','Plannen en klussen'],['geld','Geld','Inleg, budget en sparen']].map(([k,t,s])=>vink('module:'+k,!S.uit[k],t,s).replace('class="row"','class="row ja"')).join('')}</div>
 <button class="btn alt wide" style="margin-top:20px" data-a="opnieuw">Begin opnieuw</button>`);
// Eén paneel voor elke 'wie doet dit?', bij klussen en plantaken.
const zoek=(s,id)=>s=='klus'?S.klussen.find(x=>x.id==id):S.plannen.flatMap(p=>p.taken).find(x=>x.id==id);
const wie=(s,id)=>{const x=zoek(s,id);paneel(`${kop(x.n)}<p class="soft" style="margin-bottom:14px">Wie doet dit? Meer mensen mag ook.</p>${kiesWie(`zetwie:${s}:${id}`,x.w)}<button class="btn wide" style="margin-top:24px" data-a="dicht">Klaar</button>`)};
const A={ga,nieuw:()=>toevoegen.start(),dicht,herstel,profiel,wie,
  zetwie(s,id,i){act('',()=>{const x=zoek(s,id);x.w=wissel(x.w,i)});wie(s,id)},
  ben(w){act('',()=>S.ik=w);profiel()},moment(m){act('',()=>S.mom=m);profiel()},
  soort(k){reset(k);render();profiel()},module(k){act('',()=>S.uit[k]=S.uit[k]?0:1);profiel()},
  opnieuw(){reset();dicht();render()},
  ...vandaag.acties,...week.acties,...boodschappen.acties,...huis.acties,...plan.acties,...geld.acties,...toevoegen.acties,...koken.acties};
let bezig=false;
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||bezig)return;const[f,...r]=b.dataset.a.split(':');
  // Afvinken laat eerst kort zien dat het gelukt is.
  if(b.getAttribute('aria-checked')=='false'){bezig=true;b.classList.add('pop');setTimeout(()=>{bezig=false;A[f](...r)},260)}else A[f]?.(...r)});
$('sheet').addEventListener('close',()=>{koken.stop();$('sheet').innerHTML=''});
const h=location.hash.slice(1);if(SCHERM[h]&&h!='plan')nu=h;render();
