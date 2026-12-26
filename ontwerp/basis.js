// Gedeelde basis: datums, gegevens, bouwstenen, paneel en melding. Zie BASIS.md.
import {plate,CLOTH} from './borden.js';
import {voorbeeld,PRODUCT,HUISHOUDENS} from './voorbeeld.js';
export {plate,CLOTH,PRODUCT,HUISHOUDENS};
export const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let last=0;export const uid=()=>{last=Math.max(Date.now(),last+1);return last.toString(36)};
export const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

// ---- datums, altijd lokaal ----
export const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const dt=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
export const plus=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return key(d)};
export const today=()=>key(new Date()), diff=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
export const fmt=(k,o)=>dt(k).toLocaleDateString('nl-NL',o), dag=k=>fmt(k,{weekday:'long'});
export const rel=n=>n<-1?`${-n} dagen geleden`:n==-1?'gisteren':n==0?'vandaag':n==1?'morgen':n<14?`over ${n} dagen`:`over ${Math.round(n/7)} weken`;
export const eur=(n,c)=>'€ '+Number(n).toLocaleString('nl-NL',{minimumFractionDigits:c?2:0,maximumFractionDigits:c?2:0});
export const days=()=>Array.from({length:7},(_,i)=>plus(today(),i));

// ---- gegevens: in het prototype alleen op dit toestel ----
const KEY='thuis-proef-3';
export let S;
const load=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));if(o?.day==today()&&o.S.v==3)return o.S}catch{}return voorbeeld()};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({day:today(),S}))}catch{}};
S=load();
export const reset=soort=>{const{ik,mom}=S;S=voorbeeld(soort||S.soort);S.ik=S.people.some(p=>p.id==ik)?ik:'a';S.mom=mom;save()};
let teken=()=>{};export const onRender=f=>teken=f;export const render=()=>teken();
let back=null,tt;
// Elke wijziging loopt via act: bewaren, tekenen en een melding met Herstel.
export function act(msg,fn){const was=JSON.stringify(S);fn();save();render();if(msg)toast(msg,was)}
export function toast(msg,was){back=was||null;clearTimeout(tt);const t=$('toast');t.innerHTML=`<span>${esc(msg)}</span>${was?'<button data-a="herstel">Herstel</button>':''}`;t.hidden=false;tt=setTimeout(()=>t.hidden=true,was?5500:3000)}
export function herstel(){if(!back)return;S=JSON.parse(back);back=null;$('toast').hidden=true;save();render()}

// ---- personen: vrij aantal, w is altijd een lijst van id's ----
export const ik=()=>S.ik||'a', persoon=i=>S.people.find(p=>p.id==i), doeners=()=>S.people.filter(p=>p.doet), solo=()=>doeners().length<2;
const en=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l.at(-1);
export const naam=w=>en([w].flat().map(i=>persoon(i)?.n||''));
const kort=i=>{const n=naam(i),o=S.people.some(p=>p.id!=i&&p.n[0]==n[0]);return n.slice(0,o?2:1)};
export const ava=w=>{w=[w].flat();const h=w.map(i=>`<span class="ava p${S.people.findIndex(p=>p.id==i)%6}">${esc(kort(i))}</span>`).join('');return w.length?`<span class="duo" role="img" aria-label="${esc(naam(w))}">${h}</span>`:'<span class="ava geen" role="img" aria-label="Nog niemand">?</span>'};
export const samen=w=>w.length>1&&w.length==doeners().length;
export const doet=(w,v,s)=>!w.length?'nog niemand '+v:samen(w)?s:w.length==1?(w[0]==ik()?'jij '+v:`${naam(w)} ${v}`):`${naam(w)} ${s.split(' ').slice(1).join(' ')}`;
export const wissel=(w,i)=>w.includes(i)?w.filter(x=>x!=i):S.people.map(p=>p.id).filter(x=>x==i||w.includes(x));

// ---- eten en boodschappen, afgeleid ----
export const EASY={rest:{id:'rest',n:'Restjes',art:'rest',min:10,ing:[],st:[],easy:1},haal:{id:'haal',n:'Afhalen',art:'haal',min:0,ing:[],st:[],easy:1}};
export const dish=id=>EASY[id]||S.dishes.find(d=>d.id==id);
export const evs=k=>S.agenda.filter(e=>e.d==k);
// Gerechten staan genoteerd voor twee porties. Een kind telt voor een halve of driekwart portie.
export const iedereen=()=>({mee:S.people.map(p=>p.id),gast:0});
export const eters=w=>w.mee.length+w.gast, porties=w=>w.mee.reduce((n,i)=>n+(persoon(i)?.portie||1),0)+w.gast;
export const uit=k=>S.week[k]?.uit??(!S.week[k]?.d&&evs(k).some(e=>e.uit));
export const eten=k=>uit(k)?undefined:dish(S.week[k]?.d);
export const kleur=d=>`--c:${CLOTH[d?.art]||'#e3dfee'}`;
export const PADEN=['Groente en fruit','Vlees, vis en vega','Zuivel en eieren','Houdbaar en brood','Huishouden'];
// ---- wie haalt: een ronde geldt vanaf zijn dag tot de volgende ronde ----
export const rondes=()=>S.rondes.slice().sort((a,b)=>a.d<b.d?-1:1), rondeVan=k=>rondes().filter(r=>r.d<=k).pop();
export const rondeDagen=r=>days().filter(k=>rondeVan(k)==r), haler=k=>rondeVan(k)?.w||[];
// Zonder argument de hele lijst, met een dag alleen dat eten, met een ronde wat die persoon moet halen.
export function lijst(f){const m=new Map(),r=f?.id&&f,k0=typeof f=='string'&&f;
  for(const k of k0?[k0]:r?rondeDagen(r):days()){const w=S.week[k],d=eten(k);if(!d||w.ok)continue;for(const i of d.ing){if(S.huis[i.n])continue;const o=m.get(i.n)||{id:i.n,n:i.n,q:0,u:i.u,voor:[]};o.q+=i.q*porties(w)/2;o.voor.push([k,d.n]);m.set(i.n,o)}}
  if(!k0&&(!r||r==rondes()[0]))for(const e of S.extra)m.set(e.id,{id:e.id,n:e.n,q:e.k,u:'',los:e,voor:[]});
  return[...m.values()].map(o=>{const p=PRODUCT[o.n.toLowerCase()]||[cap(o.n),1,'',0,4],k=o.los?o.q:Math.max(1,Math.ceil(o.q/p[1]-.001));return{...o,naam:p[0],pad:p[4],k,prijs:p[3]*k,pak:p[2]?p[1]+' '+p[2]:p[1]>1?p[1]+' stuks':''}})}
export const nietVoor=(d,mee)=>S.people.filter(p=>(!mee||mee.includes(p.id))&&p.niet&&d.bevat?.includes(p.niet));
export const open=l=>l.filter(x=>!S.got[x.id]), som=l=>l.reduce((n,x)=>n+x.prijs,0);
// ---- plannen ----
export const wanneer=(p,t)=>diff(today(),plus(p.key,t.off));
export const stand=p=>{const o=p.taken.filter(t=>!t.done).sort((a,b)=>a.off-b.off);return{open:o,eerst:o[0],laat:o.filter(t=>wanneer(p,t)<0).length,niemand:o.filter(t=>!t.w.length).length,klaar:p.taken.length-o.length}};
export const due=c=>c.ev-diff(c.last,today());
export const moment=()=>S.mom||(h=>h<15?'dag':h<20?'middag':'avond')(new Date().getHours());

// ---- bouwstenen ----
const IC={plus:'<path d="M12 5v14M5 12h14"/>',min:'<path d="M5 12h14"/>',check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',right:'<path d="M9 5l7 7-7 7"/>',left:'<path d="M15 5l-7 7 7 7"/>',down:'<path d="M5 9l7 7 7-7"/>',wissel:'<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',klok:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
 vandaag:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4" fill="none"/>',week:'<path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4"/>',lijst:'<path d="M4 9h16l-2 11H6zM8.500 9L12 3l3.500 6"/>',geld:'<circle cx="12" cy="12" r="8.500"/><path d="M15 9a4 4 0 1 0 0 6M7.500 11h5M7.500 13.500h5" fill="none"/>',huis:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6" fill="none"/>'};
export const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
export const TICK=`<span class="tick">${ic('check')}</span>`;
export const sec=(t,r='')=>`<div class="sec"><h2>${t}</h2>${r}</div>`;
export const link=(a,t)=>`<button class="link" data-a="${a}">${t}</button>`;
export const vink=(a,on,t,s='',r='')=>`<button class="row" role="checkbox" aria-checked="${!!on}" data-a="${a}">${TICK}<span class="g"><b>${esc(t)}</b>${s?`<span class="s soft">${s}</span>`:''}</span>${r}</button>`;
export const seg=(a,on,l)=>`<div class="seg" role="group">${l.map(([k,t])=>`<button type="button" data-a="${a}:${k}" aria-pressed="${k==on}">${t}</button>`).join('')}</div>`;
export const step=(a,n,l)=>`<div class="step" role="group" aria-label="${l}"><button class="round f" data-a="${a}:-1" aria-label="Minder">${ic('min')}</button><b class="num">${n}</b><button class="round f" data-a="${a}:1" aria-label="Meer">${ic('plus')}</button></div>`;
export const bar=(t,extra='')=>`<div class="bar">${t}<span style="display:flex;align-items:center;gap:6px">${extra}<button class="duo" data-a="profiel" aria-label="Instellingen">${ava(S.people.map(p=>p.id))}</button></span></div>`;
export const terug=t=>`<div class="bar"><button class="back" data-a="ga:huis">${ic('left')}${t}</button></div>`;
export const pr=(v,c='')=>`<span class="pr"><i style="width:${Math.max(0,Math.min(100,v*100))}%;${c}"></i></span>`;
// Wie doet het: kiezers verdwijnen vanzelf als er maar één iemand is.
export const wieKnop=(soort,id,w)=>solo()?'':`<button class="round" data-a="wie:${soort}:${id}" aria-label="Wie doet dit? Nu ${w.length?esc(naam(w)):'niemand'}">${ava(w)}</button>`;
export const kiesWie=(a,w)=>`<div class="wie" role="group">${doeners().map(p=>`<button data-a="${a}:${p.id}" aria-pressed="${w.includes(p.id)}">${ava(p.id)}${esc(p.id==ik()?'Ik':p.n)}</button>`).join('')}</div>`;
export const klusRij=c=>{const n=due(c);return`<div class="row"><button class="t" role="checkbox" aria-checked="false" data-a="klus:${c.id}">${TICK}<span class="g"><b>${esc(c.n)}</b><span class="s ${n<0?'late':'soft'}">${n<0?`${-n} ${n==-1?'dag':'dagen'} over tijd`:cap(rel(n))}</span></span></button>${wieKnop('klus',c.id,c.w)}</div>`};

// ---- paneel ----
export const kop=t=>`<div class="sh"><h2 tabindex="-1">${esc(t)}</h2><button class="round" data-a="dicht" aria-label="Sluit">${ic('x')}</button></div>`;
export function paneel(html,full=''){const d=$('sheet'),y=d.open?d.scrollTop:0;d.className=full;d.style.cssText='';d.innerHTML=full?html:`<div class="body">${html}</div>`;if(!d.open)d.showModal();d.scrollTop=y;document.dispatchEvent(new Event('rand'))}
export const dicht=()=>$('sheet').close();
{let y=null,d=$('sheet');d.addEventListener('touchstart',e=>{y=e.target.closest('.sh')&&!e.target.closest('button')?e.touches[0].clientY:null},{passive:true});
 d.addEventListener('touchmove',e=>{if(y!=null)d.style.transform=`translateY(${Math.max(0,e.touches[0].clientY-y)}px)`},{passive:true});
 d.addEventListener('touchend',e=>{if(y==null)return;const m=e.changedTouches[0].clientY-y;y=null;d.style.transform='';if(m>80)d.close()});
 d.addEventListener('click',e=>{if(e.target==d&&!d.className)d.close()})}
