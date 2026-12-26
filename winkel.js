// Boodschappen: producten van Albert Heijn, ingrediënten lezen en de lijst afleiden uit het weekmenu.
import {S,act,render,geladen,today,days,plus,diff,dish,esc,nl,rondes,rondeDagen,porties,eten,whole} from './gegevens.js';
// ---- Albert Heijn: producten uit de open dataset van Checkjebon (MIT), peildatum hieronder ----
export let ahDate='', CM=new Map();
export const SEEDAH={"spitskool":[239451,"AH Spitskool","per stuk",1.65],"wortel":[221495,"AH Wortelen","500 g",1.09],"limoen":[231211,"AH Limoen","per stuk",0.69],"kipfilet":[589121,"AH Kipfiletreepjes","500 g",7.49],"kwark":[63453,"AH Magere kwark","500 g",1.49],"mini-tortilla’s":[164955,"AH Tortilla naturel wraps mini","232 g",1.19],"gochujang":[518431,"Sempio Gochujang korean chilli paste vegan","250 g",2.69],"komkommer":[54074,"AH Komkommer","per stuk",0.85],"avocado":[169797,"AH Avocado","per stuk",1.35],"mango":[93224,"AH Mango","per stuk",1.99],"zalm":[135757,"AH Zalmfilet","250 g",4.59],"edamame":[585659,"AH Terra Edamame","200 g",1.59],"sushirijst":[583715,"AH Sushi rijst","500 g",2.49],"ui":[525847,"AH Gele uien","3 stuks",0.89],"gember":[104818,"AH Biologisch Gember","150 g",2.19],"tomatenblokjes":[30851,"AH Tomatenblokjes","400 g",0.59],"basmatirijst":[80148,"AH Basmatirijst","400 g",1.49],"broccoli":[4177,"AH Broccoli","500 g",1.05],"paprika":[4117,"AH Paprika rood","per stuk",0.79],"garnalen":[523283,"AH Garnalen","200 g",5.49],"noedels":[597626,"AH Eiernoedels","250 g",2.79],"cherrytomaten":[4137,"AH Cherrytomaten","250 g",1.05],"basilicum":[41172,"AH Basilicum","15 g",1.19],"burrata":[560692,"AH Burrata 50+","250 g",1.99],"rigatoni":[173138,"Grand' Italia Rigatoni tradizionali","500 g",1.99],"citroen":[230708,"AH Citroen","per stuk",0.69],"rode linzen":[469879,"AH Terra Biologisch rode linzen","500 g",1.99],"kokosmelk":[317636,"Go-Tan Kokosmelk","400 ml",2.39],"eieren":[1521,"AH Scharreleieren M","6 stuks",2.49],"feta":[462469,"AH Griekse feta","200 g",2.35],"Koffiebonen":[161536,"Perla Huisblends Goud koffiebonen","500 g",8.99],"Vaatwastabletten":[479596,"AH Classic vaatwastablet","60 stuks",3.75]};
export let CAT=null, catWait=null;
export const getCat=()=>catWait||=(fetch('ah.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{ahDate=j.datum;CM=new Map(j.p.map(x=>[x[0],x]));CAT=j.p.map(x=>[...x,x[1].toLowerCase()]);matchAll();if(geladen())render();return CAT}).catch(()=>{catWait=null;return null}));
export const price=ah=>CM.get(ah.i)?.[3]??ah.p;
export const prod=x=>({i:x[0],n:x[1],s:x[2],p:x[3]});
export function rawAH(q,max=30){
  const w=q.toLowerCase().replace(/[^\p{L}\d ]/gu,' ').split(/\s+/).filter(Boolean);if(!CAT||!w.length)return[];
  const out=[];
  for(const x of CAT){let sc=0,ok=1;const words=x[4].split(/[^\p{L}\d]+/u);
    for(const t of w){const st=t.length>4?t.replace(/(en|s|e)$/,''):t;
      if(words.some(y=>y==t||y==t+'en'||y==t+'s'||y==st))sc+=0;else if(t.length>3&&words.some(y=>y.endsWith(t)||y.endsWith(st)))sc+=7;else if(words.some(y=>y.startsWith(st)))sc+=12;else if(t.length>3&&x[4].includes(st))sc+=34;else{ok=0;break}}
    if(ok){const rest=words.filter(y=>y&&!/^(ah|biologisch|terra|verse?|scharrel|per|stuks?)$/.test(y)).length-w.length;out.push([sc+Math.max(0,rest)*6+x[1].length*.15+(x[1].startsWith('AH ')?0:7)+(/biologisch|terra/i.test(x[1])?2.5:0),x])}}
  return out.sort((a,b)=>a[0]-b[0]).slice(0,max).map(o=>prod(o[1]));
}
// Wat jullie bedoelen met een gewoon boodschappenwoord.
export const MEAN={"melk":"halfvolle melk","brood":"vloerbrood volkoren heel","kaas":"jong belegen plakken","gehakt":"rundergehakt","koffie":"filterkoffie","wc papier":"toiletpapier 3-laags","wc-papier":"toiletpapier 3-laags","toiletpapier":"toiletpapier 3-laags","banaan":"bananen","bananen":"bananen","boter":"roomboter ongezouten","zout":"jozo zout","peper":"zwarte peper","suiker":"kristalsuiker","bloem":"tarwebloem","olie":"zonnebloemolie","rijst":"witte rijst","pasta":"penne","kip":"kipfilet","ei":"scharreleieren","eieren":"scharreleieren","eitjes":"scharreleieren","kwark":"magere kwark","yoghurt":"griekse yoghurt","appel":"elstar","appels":"elstar","aardappel":"aardappelen kruimig","sla":"ijsbergsla","bier":"pils","cola":"cola zero","thee":"thee english","keukenpapier":"keukenpapier","afwasmiddel":"afwasmiddel","wasmiddel":"wasmiddel","tandpasta":"tandpasta","mais":"mais","bouillon":"bouillonblokjes","sojasaus":"ketjap","pindakaas":"pindakaas","vuilniszakken":"vuilniszakken","shampoo":"shampoo","water":"mineraalwater","chips":"chips naturel","ham":"achterham","gloeilamp":"led lamp"};
export function findAH(q,max=30){const m=MEAN[q.toLowerCase().trim()],a=m?rawAH(m,8):[],on=new Set(a.map(x=>x.i));return[...a,...rawAH(q,max).filter(x=>!on.has(x.i))].slice(0,max)}
export function matchAll(){if(!S)return;const open=i=>i.ah===undefined;
  if(allIng().some(open))act('',()=>{for(const i of allIng())if(open(i))i.ah=SEEDAH[i.n]?prod(SEEDAH[i.n]):findAH(i.n,1)[0]||null})}
// inhoud van een verpakking, om het aantal te berekenen
export function size(t){t=t.toLowerCase().replace(/(\d),(\d)/g,'$1.$2');if(/^per (stuk|bos)/.test(t))return[1,'st'];
  let m=/(?:([\d.]+) x )?([\d.]+) ?(kg|gram|g|ml|cl|l|stuks?|st)\b/.exec(t);if(!m)return null;const k={kg:1000,l:1000,cl:10}[m[3]]||1;
  return[(+m[1]||1)*m[2]*k,/^(kg|g)/.test(m[3])?'g':/^(l|ml|cl)$/.test(m[3])?'ml':'st']}
export const need=(q,u)=>u=='kg'?[q*1000,'g']:u=='g'?[q,'g']:u=='l'?[q*1000,'ml']:u=='ml'?[q,'ml']:u?null:[q,'st'];
export function packs(ah,q,u){if(!q)return 1;if(/^(blik|pak|bos|zak|pot)$/.test(u))return Math.ceil(q);const z=size(ah.s),n=need(q,u);return z&&n&&z[1]==n[1]?Math.max(1,Math.ceil(n[0]/z[0]-.05)):1}
export const dishCost=d=>d.ing.reduce((t,i)=>{if(!i.ah)return t;const z=size(i.ah.s),n=i.q?need(i.q,i.u):null;return t+price(i.ah)*(z&&n&&z[1]==n[1]?n[0]/z[0]:/blik/.test(i.u)?i.q:1)},0);

export const AISLES=['Groente en fruit','Vlees, vis en vega','Zuivel en eieren','Voorraadkast','Overig'];
export const UNIT={gram:'g',gr:'g',g:'g',kilo:'kg',kg:'kg',ml:'ml',milliliter:'ml',liter:'l',l:'l',dl:'dl',blik:'blik',blikje:'blik',blikken:'blik',blikjes:'blik',bos:'bos',bosje:'bos',pak:'pak',pakje:'pak',pakken:'pak',pakjes:'pak',zak:'zak',zakje:'zak',pot:'pot',potje:'pot',el:'el',eetlepel:'el',eetlepels:'el',tl:'tl',theelepel:'tl',theelepels:'tl',teen:'teen',teentje:'teen',teentjes:'teen',tenen:'teen',snuf:'snuf',snufje:'snuf',handje:'handje',plak:'plak',plakken:'plak',plakjes:'plak',stuks:'',stuk:''};
export const parse=t=>String(t||'').split('\n').map(l=>l.replace(/^[\s•*\-–]+/,'').trim()).filter(Boolean).map(l=>{l=l.replace(/(\d?)\s*([½¼¾])/g,(_,n,f)=>(+n||0)+({'½':.5,'¼':.25,'¾':.75})[f]+'').replace(/(\d+)\s*[-–]\s*(\d+)(?=\s)/,'$2');
  const m=/^([\d.,]+)?\s*(.*)$/.exec(l);let q=m[1]?parseFloat(m[1].replace(',','.'))||0:0,n=m[2],u='';const w=/^([a-zA-Z]+)\.?\s+(.+)$/.exec(n);if(w&&w[1].toLowerCase()in UNIT&&(q||!/^(l|g|stuk|bos|pot)$/i.test(w[1]))){u=UNIT[w[1].toLowerCase()];n=w[2]}if(u=='dl'){u='ml';q*=100}return{n:n||l,q,u}});
export const G=(a,s)=>s.split(',').map(x=>{const i=parse(x)[0];return{...i,a,ah:SEEDAH[i.n]&&prod(SEEDAH[i.n])}});
export const gid=i=>(i.ah?'ah'+i.ah.i:i.n.toLowerCase())+'|'+i.u;
export const buyTasks=()=>whole(S).flatMap(p=>p.tasks.filter(t=>t.buy?.length&&!t.done&&!t.got&&diff(today(),plus(p.key,t.off))<=7));
export const allIng=()=>[...S.dishes.flatMap(d=>d.ing),...S.projects.flatMap(p=>p.tasks.flatMap(t=>t.buy||[]))];
export const toIng=t=>{const known=new Map(allIng().map(i=>[i.n.toLowerCase(),i]));return parse(t).map(i=>({...i,a:known.get(i.n.toLowerCase())?.a??aisle(i.n),ah:known.get(i.n.toLowerCase())?.ah}))};
export const ingText=l=>(l||[]).map(i=>[i.q?nl(i.q):'',i.u,i.n].filter(Boolean).join(' ')).join('\n');
export const sk=i=>gid(i).split('|')[0]; // voorraad: 1 = altijd in huis, 2 = op, nu kopen
// Een eetlepel olie of een snuf zout hoef je niet elke week te kopen.
export const inStock=i=>{const v=S.stock[sk(i)];return v==1||v==null&&(/^(el|tl|snuf)$/.test(i.u)||/^(zout|peper|water)$/i.test(i.n))};
export const weekBudget=()=>{const v=S.fix.filter(x=>/boodschap/i.test(x.n)).reduce((n,x)=>n+(+x.v||0),0);return v?v*12/52:0};
export const aisle=n=>/kip|gehakt|vis|zalm|tonijn|garna|spek|ham\b|worst|biefstuk|tofu|tempeh/i.test(n)?1:/melk|kaas|yoghurt|kwark|\bei|boter|room|feta|mozza/i.test(n)&&!/kokos/i.test(n)?2:/\bui|tomaat|tomaten$|sla\b|paprika|courgette|aubergine|champignon|spinazie|knoflook|aardappel|wortel|appel|banaan|citroen|limoen|komkommer|kool|broccoli|prei|peterselie|koriander|avocado/i.test(n)?0:/rijst|pasta|spaghetti|noedel|bonen|linzen|blik|olie|saus|kruiden|bloem|meel|wrap|brood/i.test(n)?3:4;
export const nm=x=>(x.ah?x.ah.n:x.n).replace(/^AH /,'');
// De lijst. Zonder f alles, met een datum alleen dat eten, met een ronde (uit rondes()) wat er in die ronde gehaald wordt.
// thuis=1 geeft juist wat al in huis is. Een regel: {id,n,q,u,a:pad,k:aantal verpakkingen,ah,for:Set(gerechten),x:1 als het los is toegevoegd}.
export function lijst(f,thuis){
  const m=new Map(),dag=typeof f=='string',eerste=!f||f==rondes()[0];
  const add=(l,label,n=1,shop)=>{for(const i of l){const id=gid(i),o=m.get(id)||{id,n:i.n,u:i.u,a:i.a??4,q:0,ah:i.ah,for:new Set()};if(shop&&!i.u)o.c=(o.c||0)+(i.q||1);else o.q+=i.q*n;o.for.add(label);m.set(id,o)}};
  for(const k of dag?[f]:f?rondeDagen(f):days()){const w=S.week[k],d=w&&!w.ok&&!w.in&&eten(k);if(d)add(d.ing,d.n,porties(w)/2)}
  if(!dag&&eerste)for(const t of buyTasks())add(t.buy,t.n,1,1); // '4 pizza' bij een taak betekent vier verpakkingen
  for(const[id,o]of m)if(inStock(o)!=!!thuis)m.delete(id);
  return[...m.values(),...(dag||thuis||!eerste?[]:S.extra).map(e=>({id:e.id,n:e.n,q:e.k||1,u:'',a:aisle(e.n),x:1,by:e.by,ah:e.ah,for:new Set()}))].map(o=>({...o,k:o.x?o.q:(o.c||0)+(o.q||!o.c?o.ah?packs(o.ah,o.q,o.u):1:0)}));
}
export const kosten=l=>l.reduce((t,x)=>t+(x.ah?price(x.ah)*x.k:0),0);

// ---- boodschappenbudget: een deel voor het avondeten, de rest voor ontbijt, lunch, drinken en huishouden ----
export const budgetPost=()=>S.fix.find(x=>/boodschap/i.test(x.n)), deelEten=()=>+budgetPost()?.eten||60;
// Wat het avondeten van deze zeven dagen kost, ook als het al gehaald is. plan={dag:gerecht-id} rekent met een andere keuze, '' laat een dag leeg.
export function etenKost(plan={}){const m=new Map();
  for(const k of days()){const d=k in plan?dish(plan[k]):eten(k);if(d)for(const i of d.ing){if(!i.ah||inStock(i))continue;const id=gid(i),o=m.get(id)||{i,q:0};o.q+=i.q*porties(S.week[k])/2;m.set(id,o)}}
  let t=0;for(const{i,q}of m.values())t+=price(i.ah)*packs(i.ah,q,i.u);return t}
// Losse boodschappen op de lijst, en wat er de afgelopen week los is gekocht.
const restKost=()=>S.extra.reduce((t,e)=>t+(e.ah?price(e.ah)*(+e.k||1):0),0)+Object.values(S.often).reduce((t,o)=>t+(o.l&&o.ah&&diff(o.l,today())<7?price(o.ah)*(o.k||1):0),0);
// Hele euro's, en eten + rest is altijd samen het totaal. Alle schermen gebruiken deze bedragen.
export function begroting(){const b=Math.round(weekBudget()),be=Math.round(b*deelEten()/100),e=Math.round(etenKost()),r=Math.round(restKost());return{b,be,br:b-be,e,r,t:e+r}}

// ---- in de kar, per dag ----
// Twee rondes kunnen allebei uien nodig hebben. S.got[id] houdt daarom bij voor welke dagen iets in de kar ligt: '2026-12-26,2026-12-28',
// met 'taak' voor spullen bij een plantaak. Een 1 (los product, of een vinkje van de vorige versie) geldt voor alles.
const vraagt=(id,f)=>{const dag=typeof f=='string',m=new Map();
  for(const k of dag?[f]:f?rondeDagen(f):days()){const w=S.week[k],d=w&&!w.ok&&!w.in&&eten(k),l=d?d.ing.filter(i=>gid(i)==id):[];if(l.length)m.set(k,{d:k,n:d.n,q:l.reduce((n,i)=>n+i.q,0)*porties(w)/2,c:0})}
  if(!dag&&(!f||f==rondes()[0]))for(const t of buyTasks())for(const i of t.buy)if(gid(i)==id){const o=m.get('taak')||{d:'taak',n:t.n,q:0,c:0};if(i.u)o.q+=i.q;else o.c+=i.q||1;m.set('taak',o)}
  return[...m.values()]};
export const ligt=(id,k)=>{const v=S.got[id];return typeof v=='string'?v.split(',').includes(k):!!v};
// Waar een regel voor is: [{d:datum of 'taak', n:gerecht of taak, q, c}].
export const waarvoor=(x,f)=>x.x?[]:vraagt(x.id,f);
// De lijst in tweeën: {open, kar}. Is een product voor een deel van de dagen gepakt, dan staat het in allebei, elk met zijn eigen aantal.
export function verdeel(f){const open=[],kar=[];
  for(const x of lijst(f)){if(x.x){(S.got[x.id]?kar:open).push(x);continue}
    const l=vraagt(x.id,f),a=l.filter(p=>ligt(x.id,p.d)),b=l.filter(p=>!a.includes(p));
    const deel=p=>{const q=p.reduce((n,o)=>n+o.q,0),c=p.reduce((n,o)=>n+o.c,0);return{...x,q,c,k:c+(q||!c?x.ah?packs(x.ah,q,x.u):1:0),for:new Set(p.map(o=>o.n))}};
    if(!a.length)open.push(x);else if(!b.length)kar.push(x);else{open.push(deel(b));kar.push(deel(a))}}
  return{open,kar}}
// In de kar leggen of eruit halen, voor de dagen van f. Alleen binnen act().
export function legInKar(id,f,erin){if(S.extra.some(e=>e.id==id)){if(erin)S.got[id]=1;else delete S.got[id];return}
  const nu=new Set(vraagt(id).map(p=>p.d).filter(k=>ligt(id,k)));for(const p of vraagt(id,f))erin?nu.add(p.d):nu.delete(p.d);
  if(nu.size)S.got[id]=[...nu].join(',');else delete S.got[id]}
// Klaar met winkelen: gerechten waar alles voor is worden 'in huis', losse producten gaan naar vaak gekocht. Alleen binnen act().
export function ruimOp(f){const{kar}=verdeel(f),dagen=typeof f=='string'?[f]:f?rondeDagen(f):days(),taken=typeof f!='string'&&(!f||f==rondes()[0])?buyTasks():[];
  const over=new Map(Object.keys(S.got).map(id=>[id,vraagt(id).map(p=>p.d).filter(k=>ligt(id,k))]));
  const compleet=dagen.filter(k=>{const w=S.week[k],d=w&&!w.ok&&!w.in&&eten(k);return d&&d.ing.length&&d.ing.every(i=>ligt(gid(i),k)||inStock(i))}),af=taken.filter(t=>t.buy.every(i=>ligt(gid(i),'taak')||inStock(i)));
  for(const k of compleet)S.week[k].in=1;for(const t of af)t.got=1;
  const weg=new Set();
  for(const x of kar){if(!x.x){if(S.stock[sk(x)]==2)S.stock[sk(x)]=1;continue}
    const q=x.ah?'ah'+x.ah.i:x.n.toLowerCase();const o=S.often[q];S.often[q]={n:x.n,ah:x.ah||null,c:(o?.c||0)+1,l:today(),k:(o?.l&&diff(o.l,today())<7?+o.k||0:0)+(+x.k||1)};weg.add(x.id);delete S.got[x.id]}
  for(let i=S.extra.length;i--;)if(weg.has(S.extra[i].id))S.extra.splice(i,1);
  // Vinkjes blijven alleen staan voor wat nog niet compleet is.
  for(const[id,l]of over){if(S.extra.some(e=>e.id==id)||weg.has(id))continue;const nog=new Set(vraagt(id).map(p=>p.d)),r=l.filter(k=>nog.has(k));if(r.length)S.got[id]=r.join(',');else delete S.got[id]}}
// Een ander product voor alles wat hetzelfde heet of hetzelfde product was. Vinkje en 'op' verhuizen mee. Alleen binnen act().
export function anderProduct(x,p){if(x.x){Object.assign(S.extra.find(e=>e.id==x.id),{ah:p,n:p.n});return}
  for(const i of allIng()){const id=gid(i),oud=sk(i);if(id!=x.id&&i.n.toLowerCase()!=x.n.toLowerCase())continue;i.ah=p;const nieuw=gid(i);if(nieuw==id)continue;
    if(S.got[id]){S.got[nieuw]??=S.got[id];delete S.got[id]}if(S.stock[oud]==2){S.stock[sk(i)]=2;delete S.stock[oud]}}}
