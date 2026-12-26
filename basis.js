// Bouwstenen die alle schermen delen: rijen, foto's, personen, paneel en formulier. Regels staan in BASIS.md.
import {$,S,ME,esc,cap,rel,due,state,mensen,wie,naam,doeners,solo,ik} from './gegevens.js';
import {ic} from './iconen.js';
export {ic};
// ---- soorten: een vierkant vlakje met een icoon zegt waar iets over gaat, altijd in dezelfde kleur ----
// k is eten, win (boodschappen), klus, plan (ook sparen), agenda of geld.
export const tegel=(i,k='',c='')=>`<span class="tegel ${k?'k-'+k:''} ${c}">${ic(i)}</span>`;
export const mini=(i,k='')=>`<span class="mi ${k?'k-'+k:''}">${ic(i)}</span>`;
// Een label is een status, nooit een knop. s is let (vraagt aandacht), goed of leeg.
export const label=(t,s='',i='')=>`<span class="lab ${s}">${i||s?ic(i||s):''}${t}</span>`;
const LIJKTI=[['bus',/verhui/i],['taart',/verjaar|feest|jubileum|kerst|sinterklaas/i],['hart',/bruiloft|trouw/i],['vlieg',/vakantie|reis|weekend|vlucht/i],['plant',/tuin|balkon/i],['kind',/baby|kind|opvang|school/i],['hamer',/verbouw|badkamer|keuken|klus|renov/i],['pand',/huur|hypotheek|woon|vve|\bhuis/i],['mand',/boodschap/i],['stroom',/energie|stroom|gas\b|elektr/i],['water',/water/i],['schild',/verzeker|zorg/i],['wifi',/internet|wifi/i],['auto',/auto|benzine|parkeer|\bov\b|trein/i],['mobiel',/telefoon|mobiel/i],['tv',/netflix|spotify|tv|stream|disney/i],['sport',/sport|gym|fitness/i],['dier',/hond|kat\b|dier/i],['bon',/belasting|gemeente/i]];
export const icoonBij=(n,anders)=>LIJKTI.find(x=>x[1].test(n))?.[0]||anders;
export const ava=w=>{w=wie(w);const l=w.map(i=>`<span class="ava p${Math.max(0,mensen().findIndex(p=>p.id==i))%6}">${esc(naam(i).slice(0,2))}</span>`);return w.length?`<span class="duo" role="img" aria-label="${esc(naam(w))}">${l.length>3?l.slice(0,2).join('')+`<span class="ava">+${l.length-2}</span>`:l.join('')}</span>`:`<span class="ava geen" role="img" aria-label="Nog niemand">${ic('erbij')}</span>`};

// ---- foto's bij gerechten ----
// d.foto is een naam uit FOTO, een eigen foto (data:) of 'geen'. Zonder keuze kijkt Thuis naar de naam van het gerecht.
export const FOTO=['pasta','curry','wok','nasi','bowl','salade','soep','taco','pizza','oven','burger','kip','vis','pan'];
const LIJKT=[['pizza',/pizza/i],['burger',/burger/i],['oven',/lasagn|ovenschotel|ovenpasta|cannelloni|moussaka/i],['taco',/taco|wrap|burrito|fajita|quesadilla|enchilada/i],['nasi',/nasi|gebakken rijst|fried rice/i],['soep',/soep/i],['wok',/wok|noedel|noodle|bami|pad thai|ramen/i],['pasta',/pasta|penne|spaghet|rigatoni|tagliatelle|macaroni|gnocchi|bolognese|carbonara/i],['curry',/curry|kerrie|butter chicken|tikka|korma/i],['bowl',/bowl|poke|poké/i],['pan',/shakshuka/i],['salade',/salade/i],['kip',/kip (uit|met)|hele kip|gebraden kip|kippen/i],['vis',/zalm|kabeljauw|gebakken vis/i]];
export const lijktOp=n=>LIJKT.find(x=>x[1].test(n))?.[0]||'';
const fotoVan=d=>d.foto?.startsWith('data:image/')?d.foto:FOTO.includes(d.foto)?d.foto:d.foto=='geen'?'':lijktOp(d.n);
export const heeftFoto=d=>!!d&&!d.easy&&!!fotoVan(d);
// Klein voor in een rij, groot voor boven een gerecht. Zonder foto een rustig vlak met een icoon.
export const foto=(d,klein=1)=>{const f=d&&!d.easy&&fotoVan(d);return f?`<img class="foto${klein?' mini':''}" src="${f.startsWith('data:')?esc(f):`foto/${f}${klein?'-k':''}.jpg`}" alt=""${klein?' loading="lazy" decoding="async"':''}>`:klein?`<span class="foto mini leeg">${ic(d?.id=='_haal'?'haal':d?.id=='_rest'?'rest':'vork')}</span>`:''};

// ---- bouwstenen ----
export const TICK=`<span class="tick">${ic('check')}</span>`;
export const sec=(t,r='',i='',k='')=>`<div class="sec"><h2>${i?mini(i,k):''}${t}</h2>${r}</div>`;
// Een kleine knop is altijd een grijze pil, het liefst met een icoon.
export const link=(a,t,i='',c='')=>`<button class="pil ${c}" data-a="${a}">${i?ic(i):''}${t}</button>`;
export const vink=(a,on,t,s='',r='')=>`<button class="row" role="checkbox" aria-checked="${!!on}" data-a="${a}">${TICK}<span class="g"><b>${esc(t)}</b>${s?`<span class="s soft">${s}</span>`:''}</span>${r}</button>`;
// Aan of uit zetten is een schakelaar; het ronde vinkje is alleen voor iets wat klaar is.
export const schakel=(a,on,t,s,voor='')=>`<button class="row ja" role="switch" aria-checked="${!!on}" data-a="${a}">${voor}<span class="g"><b>${esc(t)}</b><span class="s soft">${s}</span></span><span class="sw"></span></button>`;
const knoppen=(c,a,on,l)=>`<div class="${c}" role="group">${l.map(([k,t])=>`<button type="button" data-a="${a}:${k}" aria-pressed="${k==on}">${t}</button>`).join('')}</div>`;
export const seg=(a,on,l)=>knoppen('seg',a,on,l), tabs=(a,on,l)=>knoppen('tabs',a,on,l);
export const step=(a,n,l)=>`<div class="step" role="group" aria-label="${l}"><button class="round" data-a="${a}:-1" aria-label="Minder">${ic('min','k')}</button><b class="num">${n}</b><button class="round" data-a="${a}:1" aria-label="Meer">${ic('plus','k')}</button></div>`;
// De kop van een scherm: titel, eigen acties, en als je wilt toevoegen en instellingen.
export const knop=(a,i,l)=>`<button class="round" data-a="${a}" aria-label="${l}">${ic(i)}</button>`;
const zelf=()=>`<button class="round" data-a="instellingen" aria-label="Instellingen">${ME||solo()?ava(ik()):ic('personen')}</button>`;
export const top=(t,{r='',plus=0,ik=0,onder=''}={})=>`<header class="top"><div class="bar"><h1>${t}</h1>${r}${plus?knop('nieuw','plus','Toevoegen'):''}${ik?zelf():''}</div>${onder}${state?`<p class="melding" role="status">${esc(state)}</p>`:''}</header>`;
export const pr=(v,c='')=>`<span class="pr"><i style="width:${Math.max(0,Math.min(100,v*100))}%;${c}"></i></span>`;
// Wie doet het: kiezers verdwijnen vanzelf als er maar één iemand is.
export const wieKnop=(soort,id,w)=>solo()?'':`<button class="round" data-a="wie:${soort}:${id}" aria-label="Wie doet dit? Nu ${wie(w).length?esc(naam(w)):'niemand'}">${ava(w)}</button>`;
// Een persoon is altijd rond, ook in een knop.
export const wieIn=(p,ik_)=>`<span aria-hidden="true">${ava(p.id)}</span>${esc(ik_&&p.id==ik()?'Ik':p.n)}`;
export const kiesWie=(a,w)=>`<div class="wie" role="group">${doeners().map(p=>`<button data-a="${a}:${p.id}" aria-pressed="${wie(w).includes(p.id)}">${wieIn(p,1)}</button>`).join('')}</div>`;
// Rond vinkje om af te ronden, tekst om aan te passen, rondje rechts voor wie.
export const regel=(vink,open,af,t,s,laat,r)=>`<div class="row${af?' af':''}"><button class="vk" role="checkbox" aria-checked="${!!af}" aria-label="${esc(t)}" data-a="${vink}">${TICK}</button><button class="g" data-a="${open}"><b>${esc(t)}</b><span class="s ${laat?'late':'soft'}">${s}</span></button>${r}</div>`;
export const klusRij=c=>{const n=due(c);return regel('klus:'+c.id,'klusopen:'+c.id,0,c.n,n<0?label(`${-n} ${n==-1?'dag':'dagen'} over tijd`,'let'):ic('herhaal')+cap(rel(n)),0,wieKnop('klus',c.id,c.w))};

// ---- paneel ----
export const kop=t=>`<div class="sh"><h2 tabindex="-1">${esc(t)}</h2><button class="round" data-a="dicht" aria-label="Sluit">${ic('x')}</button></div>`;
export function paneel(html,full=''){const d=$('sheet'),y=d.open?d.scrollTop:0;clearTimeout(sluit);d.className=full;d.style.transform='';d.innerHTML=full?html:`<div class="body">${html}</div>`;if(!d.open){d.showModal();(d.querySelector('[tabindex="-1"]')||d).focus({preventScroll:true})}d.scrollTop=y;document.dispatchEvent(new Event('rand'))}
export const dicht=()=>$('sheet').close();
// Na het sluiten glijdt het paneel nog weg; pas daarna gaat de inhoud eruit.
let sluit;$('sheet').addEventListener('close',()=>{clearTimeout(sluit);sluit=setTimeout(()=>{if(!$('sheet').open)$('sheet').innerHTML=''},280)});
{let y=null,d=$('sheet');d.addEventListener('touchstart',e=>{y=e.target.closest('.sh')&&!e.target.closest('button')?e.touches[0].clientY:null},{passive:true});
 d.addEventListener('touchmove',e=>{if(y!=null){d.style.transition='none';d.style.transform=`translateY(${Math.max(0,e.touches[0].clientY-y)}px)`}},{passive:true});
 d.addEventListener('touchend',e=>{if(y==null)return;const m=e.changedTouches[0].clientY-y;y=null;d.style.transition=d.style.transform='';if(m>80)d.close()});
 d.addEventListener('click',e=>{if(e.target==d&&!d.className)d.close()})}

// ---- formulier: één vorm voor alles wat je invult ----
// velden: [naam, label, waarde, soort, extra]. soort: '' tekst, opt (mag leeg), num, date, month, url, area, sel (extra=[[waarde,tekst]]), wie (waarde=lijst), vast (extra=html).
let klaar,weg;
const veld=([id,l,v,t,x])=>t=='vast'?x:t=='wie'?`<fieldset class="f"><legend>${esc(l)}</legend><div class="opts">${doeners().map(p=>`<label><input type="checkbox" name="${id}" value="${esc(p.id)}" ${wie(v).includes(p.id)?'checked':''}>${wieIn(p,1)}</label>`).join('')}</div></fieldset>`
  :t=='sel'?`<fieldset class="f"><legend>${esc(l)}</legend><div class="opts">${x.map(([k,h])=>`<label><input type="radio" name="${id}" value="${esc(k)}" ${k==v?'checked':''}>${h}</label>`).join('')}</div></fieldset>`
  :`<label class="f"><span>${esc(l)}</span>${t=='area'?`<textarea class="fld" name="${id}" rows="6" placeholder="${esc(x||'')}">${esc(v)}</textarea>`:`<input class="fld" name="${id}" value="${esc(v)}" autocomplete="off" ${t=='num'?'inputmode="decimal" placeholder="0"':t=='date'||t=='month'?`type="${t}" required`:t=='url'?'type="url" autocapitalize="off" placeholder="https://"':(t=='opt'?'':'required')+` placeholder="${esc(x||'')}"`}>`}</label>`;
// bewaar(waarden) krijgt alles als tekst; wie-velden zijn een lijst. verwijder is optioneel.
export function formulier(titel,velden,bewaar,verwijder,knop='Bewaar'){klaar=[bewaar,velden];weg=verwijder;
  paneel(`<form data-formulier>${kop(titel)}${velden.filter(v=>v[3]!='wie'||!solo()).map(veld).join('')}<p class="late s klein" id="ferr" role="alert"></p><button class="btn wide" style="margin-top:24px">${knop}</button>${verwijder?`<button type="button" class="link mid weg" data-a="verwijder">${ic('prullen','k')}Verwijder</button>`:''}</form>`);$('sheet').scrollTop=0}
export const verwijder=()=>{const f=weg;dicht();f?.()};
document.addEventListener('submit',async e=>{e.preventDefault();if(!('formulier'in e.target.dataset))return;const d=new FormData(e.target),[ok,l]=klaar,v={};
  for(const[k,x]of d)v[k]=String(x).trim();for(const[id,,w,t]of l)if(t=='wie')v[id]=solo()?wie(w).length?wie(w):[ik()]:d.getAll(id);
  const b=e.target.querySelector('.btn.wide');b.disabled=true;try{await ok(v);if(e.target.isConnected)dicht()}catch(x){if($('ferr'))$('ferr').textContent=x.message}b.disabled=false});
// Eén actie van een ander scherm aanroepen, bijvoorbeeld doe('ga','boodschappen') of doe('dag','2026-12-28').
export const doe=(naam,...r)=>document.dispatchEvent(new CustomEvent('doe',{detail:[naam,...r]}));
