// Bouwstenen die alle schermen delen: iconen, rijen, personen, paneel en formulier. Regels staan in BASIS.md.
import {plate} from './borden.js';
import {$,S,esc,cap,rel,due,state,mensen,wie,naam,doeners,solo,ik} from './gegevens.js';
import {CLOTH} from './borden.js';
export {plate};
// De kleur van het gerecht, voor .cloth en .tint: style="${kleur(gerecht)}".
export const kleur=d=>`--c:${CLOTH[d?.art]||'#e3dfee'}`;
const kort=i=>{const n=naam(i),o=mensen().some(p=>p.id!=i&&p.n[0]==n[0]);return n.slice(0,o?2:1)};
export const ava=w=>{w=wie(w);const h=w.map(i=>`<span class="ava p${mensen().findIndex(p=>p.id==i)%6}">${esc(kort(i))}</span>`).join('');return w.length?`<span class="duo" role="img" aria-label="${esc(naam(w))}">${h}</span>`:'<span class="ava geen" role="img" aria-label="Nog niemand">?</span>'};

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
export const bar=(t,extra='')=>`${state?`<p class="s" role="status"><b>${esc(state)}</b></p>`:''}<div class="bar">${t}<span style="display:flex;align-items:center;gap:6px">${extra}<button class="duo" data-a="instellingen" aria-label="Instellingen">${mensen().length>3?ava(mensen().slice(0,2).map(p=>p.id)).replace(/<\/span>$/,`<span class="ava rest num">+${mensen().length-2}</span></span>`):ava(mensen().map(p=>p.id))}</button></span></div>`;
export const terug=t=>`<div class="bar"><button class="back" data-a="ga:huis">${ic('left')}${t}</button></div>`;
export const pr=(v,c='')=>`<span class="pr"><i style="width:${Math.max(0,Math.min(100,v*100))}%;${c}"></i></span>`;
// Wie doet het: kiezers verdwijnen vanzelf als er maar één iemand is.
export const wieKnop=(soort,id,w)=>solo()?'':`<button class="round" data-a="wie:${soort}:${id}" aria-label="Wie doet dit? Nu ${wie(w).length?esc(naam(w)):'niemand'}">${ava(w)}</button>`;
export const kiesWie=(a,w)=>`<div class="wie" role="group">${doeners().map(p=>`<button data-a="${a}:${p.id}" aria-pressed="${wie(w).includes(p.id)}">${ava(p.id)}${esc(p.id==ik()?'Ik':p.n)}</button>`).join('')}</div>`;
// Rond vinkje om af te ronden, tekst om aan te passen, rondje rechts voor wie.
export const regel=(vink,open,af,t,s,laat,r)=>`<div class="row${af?' af':''}"><button class="vk" role="checkbox" aria-checked="${!!af}" aria-label="${esc(t)}" data-a="${vink}">${TICK}</button><button class="g" data-a="${open}"><b>${esc(t)}</b><span class="s ${laat?'late':'soft'}">${s}</span></button>${r}</div>`;
export const klusRij=c=>{const n=due(c);return regel('klus:'+c.id,'klusopen:'+c.id,0,c.n,n<0?`${-n} ${n==-1?'dag':'dagen'} over tijd`:cap(rel(n)),n<0,wieKnop('klus',c.id,c.w))};

// ---- paneel ----
export const kop=t=>`<div class="sh"><h2 tabindex="-1">${esc(t)}</h2><button class="round" data-a="dicht" aria-label="Sluit">${ic('x')}</button></div>`;
export function paneel(html,full=''){const d=$('sheet'),y=d.open?d.scrollTop:0;d.className=full;d.style.transform='';d.innerHTML=full?html:`<div class="body">${html}</div>`;if(!d.open)d.showModal();d.scrollTop=y;document.dispatchEvent(new Event('rand'))}
export const dicht=()=>$('sheet').close();
{let y=null,d=$('sheet');d.addEventListener('touchstart',e=>{y=e.target.closest('.sh')&&!e.target.closest('button')?e.touches[0].clientY:null},{passive:true});
 d.addEventListener('touchmove',e=>{if(y!=null)d.style.transform=`translateY(${Math.max(0,e.touches[0].clientY-y)}px)`},{passive:true});
 d.addEventListener('touchend',e=>{if(y==null)return;const m=e.changedTouches[0].clientY-y;y=null;d.style.transform='';if(m>80)d.close()});
 d.addEventListener('click',e=>{if(e.target==d&&!d.className)d.close()})}

// ---- formulier: één vorm voor alles wat je invult ----
// velden: [naam, label, waarde, soort, extra]. soort: '' tekst, opt (mag leeg), num, date, month, url, area, sel (extra=[[waarde,tekst]]), wie (waarde=lijst), vast (extra=html).
let klaar,weg;
const veld=([id,l,v,t,x])=>t=='vast'?x:t=='wie'?`<fieldset class="f"><legend>${esc(l)}</legend><div class="opts">${doeners().map(p=>`<label><input type="checkbox" name="${id}" value="${esc(p.id)}" ${wie(v).includes(p.id)?'checked':''}>${ava(p.id)}${esc(p.id==ik()?'Ik':p.n)}</label>`).join('')}</div></fieldset>`
  :t=='sel'?`<fieldset class="f"><legend>${esc(l)}</legend><div class="opts">${x.map(([k,h])=>`<label><input type="radio" name="${id}" value="${esc(k)}" ${k==v?'checked':''}>${h}</label>`).join('')}</div></fieldset>`
  :`<label class="f"><span>${esc(l)}</span>${t=='area'?`<textarea class="fld" name="${id}" rows="6" placeholder="${esc(x||'')}">${esc(v)}</textarea>`:`<input class="fld" name="${id}" value="${esc(v)}" autocomplete="off" ${t=='num'?'inputmode="decimal" placeholder="0"':t=='date'||t=='month'?`type="${t}" required`:t=='url'?'type="url" autocapitalize="off" placeholder="https://"':(t=='opt'?'':'required')+` placeholder="${esc(x||'')}"`}>`}</label>`;
// bewaar(waarden) krijgt alles als tekst; wie-velden zijn een lijst. verwijder is optioneel.
export function formulier(titel,velden,bewaar,verwijder,knop='Bewaar'){klaar=[bewaar,velden];weg=verwijder;
  paneel(`<form data-formulier>${kop(titel)}${velden.filter(v=>v[3]!='wie'||!solo()).map(veld).join('')}<p class="late" id="ferr" role="alert"></p><button class="btn wide" style="margin-top:24px">${knop}</button>${verwijder?'<button type="button" class="link" style="display:block;margin:10px auto 0" data-a="verwijder">Verwijder</button>':''}</form>`);$('sheet').scrollTop=0}
export const verwijder=()=>{const f=weg;dicht();f?.()};
document.addEventListener('submit',async e=>{e.preventDefault();if(!('formulier'in e.target.dataset))return;const d=new FormData(e.target),[ok,l]=klaar,v={};
  for(const[k,x]of d)v[k]=String(x).trim();for(const[id,,w,t]of l)if(t=='wie')v[id]=solo()?wie(w).length?wie(w):[ik()]:d.getAll(id);
  const b=e.target.querySelector('.btn.wide');b.disabled=true;try{await ok(v);if(e.target.isConnected)dicht()}catch(x){if($('ferr'))$('ferr').textContent=x.message}b.disabled=false});
// Eén actie van een ander scherm aanroepen, bijvoorbeeld doe('ga','boodschappen') of doe('dag','2026-12-28').
export const doe=(naam,...r)=>document.dispatchEvent(new CustomEvent('doe',{detail:[naam,...r]}));
