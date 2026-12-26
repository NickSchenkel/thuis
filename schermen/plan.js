// Grote plannen: aftellen, de volgende stap, wat nog niemand doet en de rest op volgorde of per fase.
import {S,LOS,aan,act,cap,diff,doeners,esc,eur,fmt,ik,nl,num,plans,plus,rel,render,solo,stand,today,uid,wanneer,whole,wie} from '../gegevens.js';
import {TICK,ava,doe,formulier,ic,kop,link,paneel,pr,sec,seg,wieKnop} from '../basis.js';
import {CAT,getCat,ingText,matchAll,toIng} from '../winkel.js';
import {moveTasks} from '../begin.js';

let nu='', beeld='volgorde', klaarOpen=false;
const zoek=id=>whole(S).find(p=>p.id==id), drop=(l,id)=>{const i=l.findIndex(x=>x.id==id);if(i>=0)l.splice(i,1)};
export const nz=n=>n?nl(n):'';
// Ingrediënten die net zijn ingevuld aan een product van Albert Heijn koppelen.
export const producten=()=>CAT?matchAll():getCat();

// ---- gedeeld met Huis ----
const KLEUR=['#cfe08a','#d5c6fa','#ffc4b0','#a9dcd3','#ffd98a','#f3bcd8'];
// Plannen uit de vorige versie hebben geen kleur; die krijgen er een op volgorde van aanmaken.
export const planKleur=p=>p.c||KLEUR[Math.max(0,S.projects.filter(x=>x.id!=LOS).indexOf(p))%KLEUR.length];
const vrijeKleur=()=>{const l=plans().map(planKleur);return KLEUR.find(c=>!l.includes(c))||KLEUR[l.length%KLEUR.length]};
export const nogDagen=n=>n>1?`${n} dagen`:cap(rel(n));
const datum=k=>fmt(k,{day:'numeric',month:'long',...(Math.abs(diff(today(),k))<300?{}:{year:'numeric'})});
// Rond vinkje om af te ronden, tekst om aan te passen, rondje rechts voor wie.
export const regel=(vink,open,af,t,s,laat,r)=>`<div class="row${af?' af':''}"><button class="vk" role="checkbox" aria-checked="${!!af}" aria-label="${esc(t)}" data-a="${vink}">${TICK}</button><button class="g" data-a="${open}"><b>${esc(t)}</b><span class="s ${laat?'late':'soft'}">${s}</span></button>${r}</div>`;
export const taakRij=(p,t)=>{const d=wanneer(p,t),k=plus(p.key,t.off),laat=!t.done&&d<0;
  return regel('taak:'+t.id,`taakopen:${p.id}:${t.id}`,t.done,t.n,[laat?`Stond voor ${datum(k)}`:t.done||d>13?datum(k):cap(rel(d)),t.cost?eur(t.cost).replace(' ','\u00a0'):'',t.buy?.length&&!t.done?t.got?'spullen in huis':`${t.buy.length} voor de lijst`:''].filter(Boolean).join(', '),laat,wieKnop('taak',t.id,t.w))};
// Een plan is geweest als de dag voorbij is en er niets meer openstaat.
export const geweest=p=>p.key<today()&&!p.tasks.some(t=>!t.done);
export const planKaart=p=>{const x=stand(p),e=x.eerst,v=[x.laat?`${x.laat} te laat`:'',x.niemand&&!solo()?`${x.niemand} zonder iemand`:''].filter(Boolean).join(', ');
  return`<button class="kaart tint" style="--c:${planKleur(p)}" data-a="plan:${p.id}"><span class="top2"><h3>${esc(p.n)}</h3><b class="num">${nogDagen(diff(today(),p.key))}</b></span>${e?`<span class="stap1">${solo()?'':ava(e.w)}<span class="g"><b>${esc(e.n)}</b><span class="s">${wanneer(p,e)<0?'Had al gemoeten':cap(rel(wanneer(p,e)))}</span></span></span>`:`<span class="stap1">${p.tasks.length?'Alles is klaar':'Nog geen taken'}</span>`}${p.tasks.length?`<span class="ruim">${pr(x.klaar/p.tasks.length)}</span>`:''}${v?`<span class="vlag">${v}</span>`:''}</button>`};
export const planKeuze=()=>`<div class="rows">${[['verhuizing','Verhuizing','Begint met vijftien taken'],['leeg','Iets anders','Een feest, vakantie of verbouwing']].map(([k,t,s])=>`<button class="row" data-a="maakplan:${k}"><span class="g"><b>${t}</b><span class="s soft">${s}</span></span>${ic('right')}</button>`).join('')}</div>`;

// ---- het scherm ----
const balk=r=>`<div class="bar"><button class="back" data-a="ga:huis">${ic('left')}Huis</button>${r}</div>`;
function sparen(p){const g=S.goals.find(g=>g.pid==p.id);
  return`<div class="rows plansp"><button class="row" data-a="spaarplan:${p.id}"><span class="g"><b class="num">${g?`${eur(+g.have||0)} gespaard`:'Spaar voor dit plan'}</b><span class="s soft num">${g?+g.m?`${eur(+g.m)} per maand`:'Nog geen inleg per maand':'Reken uit wat er per maand opzij moet'}</span></span>${ic('right')}</button></div>`}
export function teken(){const p=zoek(nu);
  if(!p)return`<header class="top in">${balk('')}<h1>Dit plan is er niet meer</h1></header>`;
  const n=diff(today(),p.key),l=p.tasks.slice().sort((a,b)=>a.off-b.off),k=l.filter(t=>t.done),o=l.filter(t=>!t.done),kosten=l.reduce((m,t)=>m+(+t.cost||0),0),rij=t=>taakRij(p,t),rijen=l=>`<div class="rows">${l.map(rij).join('')}</div>`;
  // Eerst dit: alles wat te laat is, en minstens de eerste drie stappen. Zo is de stap van de kaart altijd de bovenste.
  const eerst=o.slice(0,Math.max(3,o.filter(t=>wanneer(p,t)<0).length)),rest=o.slice(eerst.length),geen=solo()?[]:rest.filter(t=>!wie(t.w).length),later=rest.filter(t=>!geen.includes(t));
  const erbij=(i='')=>link(`nieuwetaak:${p.id}:${i}`,'Taak erbij'),fases=p.phases.length>1&&l.length;
  const volgorde=()=>`${sec(o.length?'Eerst dit':l.length?'Alles is klaar':'Nog geen taken',erbij())}${o.length?rijen(eerst):l.length?'':'<p class="soft">Zet erin wat er moet gebeuren, dan zie je steeds de volgende stap.</p>'}${geen.length?sec('Nog niemand voor')+rijen(geen):''}${later.length?sec('Later')+rijen(later):''}${k.length?sec(`${k.length} klaar`,link('toonklaar',klaarOpen?'Verberg':'Bekijk'))+(klaarOpen?rijen(k):''):''}`;
  const perFase=()=>p.phases.map((f,i)=>{const t=[...o,...k].filter(t=>Math.min(t.ph||0,p.phases.length-1)==i),d=t.filter(x=>x.done).length;return`${sec(esc(f),erbij(i))}<p class="s soft num">${t.length?d==t.length?'Klaar':`${d} van ${t.length} klaar`:'Nog geen taken'}</p>${rijen(t)}`}).join('');
  return`<header class="top tint plankop" style="--c:${planKleur(p)}"><div class="in">${balk(link('planopen:'+p.id,'Wijzig'))}<h1>${esc(p.n)}</h1><p class="big num${n>1?' ver':''}">${nogDagen(n)}</p><p>${p.kn?`${esc(p.kn)}, ${fmt(p.key,{weekday:'long'})}`:cap(fmt(p.key,{weekday:'long'}))} ${datum(p.key)}</p>${l.length?`<div class="ruim">${pr(k.length/l.length)}</div><p class="s tel num"><span>${k.length} van ${l.length} klaar</span>${kosten?`<span>${eur(kosten)} begroot</span>`:''}</p>`:''}</div></header>
  <div class="in">${fases?`<div style="margin-top:20px">${seg('planbeeld',beeld,[['volgorde','Op volgorde'],['fase','Per fase']])}</div>`:''}${fases&&beeld=='fase'?perFase():volgorde()}${aan('geld')?sparen(p):''}</div>`}

// ---- formulieren ----
function taakForm(p,t,fase){
  const week=Math.min(0,diff(p.key,plus(today(),7)));
  formulier(t?t.n:'Nieuwe taak',[['n','Wat',t?.n,'','Bijvoorbeeld taart bestellen'],['d','Wanneer',plus(p.key,t?t.off:week),'date'],['w','Wie',t?.w||[],'wie'],['cost','Kosten',nz(t?.cost),'num'],['buy','Nodig uit de winkel',ingText(t?.buy),'area','2 pizza\n1 frisdrank'],
    ...(p.phases.length>1?[['ph','Fase',t?t.ph:fase,'sel',p.phases.map((f,i)=>[i,esc(f)])]]:[])],
   f=>{act(t?'Bewaard':'Taak toegevoegd',()=>{const q=zoek(p.id),v={n:f.n,off:diff(q.key,f.d),ph:+(f.ph??t?.ph??0),w:f.w,cost:num(f.cost),buy:toIng(f.buy),got:t&&ingText(t.buy)==f.buy.replace(/\r/g,'')?t.got||0:0};
     t?Object.assign(q.tasks.find(x=>x.id==t.id),v):q.tasks.push({id:uid(),done:false,...v})});producten()},
   t&&(()=>act('Taak verwijderd',()=>drop(zoek(p.id).tasks,t.id))))}
// Een taak hoort bij dezelfde fase als die nog bestaat, ook als er een fase tussenuit gaat.
function zetFases(q,l){if(!l.length)return;const oud=q.phases;for(const t of q.tasks){const i=l.indexOf(oud[t.ph]);t.ph=i>=0?i:Math.min(t.ph||0,l.length-1)}q.phases=l}
// Is er minder tijd dan het schema nodig heeft, verdeel de achterstand dan tussen morgen en de dag zelf.
function inhalen(q){const n=diff(today(),q.key),l=q.tasks.filter(t=>n+t.off<=0).sort((a,b)=>a.off-b.off);if(n<1)return;const stap=Math.min(3,(n-1)/Math.max(1,l.length));l.forEach((t,i)=>t.off=Math.floor(1+i*stap)-n)}
function planForm(p,soort){const v=soort=='verhuizing';
  formulier(p?p.n:v?'Verhuizing plannen':'Nieuw plan',[['n','Naam',p?p.n:v?'Verhuizing':'','','Bijvoorbeeld bruiloft of tuin'],['kn','Wat is er op die dag',p?p.kn:v?'Sleuteldag':'','opt','Bijvoorbeeld het feest'],['key',p?'Datum, alle taken schuiven mee':'Datum',p?p.key:plus(today(),90),'date'],...(p?[['ph','Fases, één per regel',p.phases.join('\n'),'area','Voorbereiden']]:[])],
   f=>{if(p)return act(f.key==p.key?'Bewaard':'Alle taken zijn meegeschoven',()=>{const q=zoek(p.id);Object.assign(q,{n:f.n,kn:f.kn,key:f.key});zetFases(q,[...new Set(f.ph.split('\n').map(x=>x.trim()).filter(Boolean))])});
     const q={id:uid(),n:f.n,kn:f.kn,key:f.key,c:vrijeKleur(),phases:v?['Regelen','Opruimen en inpakken','Rond de sleutel','Daarna']:['Voorbereiden','Op de dag','Daarna'],
       tasks:v?moveTasks().map(t=>({...t,w:solo()?[ik()]:wie(t.w).filter(i=>doeners().some(d=>d.id==i))})):[]};
     inhalen(q);open(q.id);act('Plan gemaakt',()=>S.projects.push(q))},
   p&&(()=>{doe('ga','huis');act('Plan verwijderd',()=>drop(S.projects,p.id))}),p?'Bewaar':'Maak plan')}
const open=id=>{if(id!=nu){beeld='volgorde';klaarOpen=false}nu=id;render();doe('ga','plan')};
export const acties={plan:open,
  taak(id){const vind=()=>whole(S).flatMap(p=>p.tasks).find(x=>x.id==id),t=vind();if(t)act(t.done?'':t.n+' klaar',()=>{const x=vind();x.done=x.done?false:today()})},
  taakopen(p,id){if(p==LOS)return doe('losopen',id);const q=zoek(p),t=q?.tasks.find(x=>x.id==id);if(t)taakForm(q,t)},
  nieuwetaak(p,fase){const q=zoek(p);if(q)taakForm(q,null,+fase||0)},
  planopen(id){const p=zoek(id);if(p)planForm(p)}, maakplan(soort){planForm(null,soort)},
  nieuwplan(){paneel(`${kop('Nieuw plan')}<p class="soft">Kies een datum en verdeel de taken. Schuift de datum, dan schuift alles mee.</p>${planKeuze()}`)},
  planbeeld(k){beeld=k;render()}, toonklaar(){klaarOpen=!klaarOpen;render()}};
