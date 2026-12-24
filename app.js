import {flat,put,whole,open,pack,unpack,cleanUrl,newCode} from './sync.js';
import {calLink,readCalendar} from './agenda.js';
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let last=0;const uid=()=>{last=Math.max(Date.now(),last+1);return last.toString(36)+Math.random().toString(36).slice(2,6)}; // loopt op, zodat lijsten hun volgorde houden
// ---- datums, altijd lokaal ----
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dt=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const plus=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return key(d)};
const today=()=>key(new Date()), diff=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const fmt=(k,o)=>dt(k).toLocaleDateString('nl-NL',o), short=k=>fmt(k,{day:'numeric',month:'short'});
const eur=n=>'€ '+Number(n).toLocaleString('nl-NL',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const rel=n=>n<-1?`${-n} dagen geleden`:n==-1?'gisteren':n==0?'vandaag':n==1?'morgen':n<14?`over ${n} dagen`:`over ${Math.round(n/7)} weken`;

// ---- Albert Heijn: producten uit de open dataset van Checkjebon (MIT), peildatum hieronder ----
let ahDate='', CM=new Map();
const SEEDAH={"spitskool":[239451,"AH Spitskool","per stuk",1.65],"wortel":[221495,"AH Wortelen","500 g",1.09],"limoen":[231211,"AH Limoen","per stuk",0.69],"kipfilet":[589121,"AH Kipfiletreepjes","500 g",7.49],"kwark":[63453,"AH Magere kwark","500 g",1.49],"mini-tortilla’s":[164955,"AH Tortilla naturel wraps mini","232 g",1.19],"gochujang":[518431,"Sempio Gochujang korean chilli paste vegan","250 g",2.69],"komkommer":[54074,"AH Komkommer","per stuk",0.85],"avocado":[169797,"AH Avocado","per stuk",1.35],"mango":[93224,"AH Mango","per stuk",1.99],"zalm":[135757,"AH Zalmfilet","250 g",4.59],"edamame":[585659,"AH Terra Edamame","200 g",1.59],"sushirijst":[583715,"AH Sushi rijst","500 g",2.49],"ui":[525847,"AH Gele uien","3 stuks",0.89],"gember":[104818,"AH Biologisch Gember","150 g",2.19],"tomatenblokjes":[30851,"AH Tomatenblokjes","400 g",0.59],"basmatirijst":[80148,"AH Basmatirijst","400 g",1.49],"broccoli":[4177,"AH Broccoli","500 g",1.05],"paprika":[4117,"AH Paprika rood","per stuk",0.79],"garnalen":[523283,"AH Garnalen","200 g",5.49],"noedels":[597626,"AH Eiernoedels","250 g",2.79],"cherrytomaten":[4137,"AH Cherrytomaten","250 g",1.05],"basilicum":[41172,"AH Basilicum","15 g",1.19],"burrata":[560692,"AH Burrata 50+","250 g",1.99],"rigatoni":[173138,"Grand' Italia Rigatoni tradizionali","500 g",1.99],"citroen":[230708,"AH Citroen","per stuk",0.69],"rode linzen":[469879,"AH Terra Biologisch rode linzen","500 g",1.99],"kokosmelk":[317636,"Go-Tan Kokosmelk","400 ml",2.39],"eieren":[1521,"AH Scharreleieren M","6 stuks",2.49],"feta":[462469,"AH Griekse feta","200 g",2.35],"Koffiebonen":[161536,"Perla Huisblends Goud koffiebonen","500 g",8.99],"Vaatwastabletten":[479596,"AH Classic vaatwastablet","60 stuks",3.75]};
let CAT=null, catWait=null;
const getCat=()=>catWait||=(fetch('ah.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{ahDate=j.datum;CM=new Map(j.p.map(x=>[x[0],x]));CAT=j.p.map(x=>[...x,x[1].toLowerCase()]);matchAll();if(S&&!$('sheet').open)render();return CAT}).catch(()=>{catWait=null;return null}));
const price=ah=>CM.get(ah.i)?.[3]??ah.p;
const prod=x=>({i:x[0],n:x[1],s:x[2],p:x[3]});
function findAH(q,max=30){
  const w=q.toLowerCase().replace(/[^\p{L}\d ]/gu,' ').split(/\s+/).filter(Boolean);if(!CAT||!w.length)return[];
  const out=[];
  for(const x of CAT){let sc=0,ok=1;const words=x[4].split(/[^\p{L}\d]+/u);
    for(const t of w){const st=t.length>4?t.replace(/(en|s|e)$/,''):t;
      if(words.some(y=>y==t||y==t+'en'||y==t+'s'||y==st))sc+=0;else if(words.some(y=>y.startsWith(st)))sc+=14;else if(t.length>3&&x[4].includes(st))sc+=34;else{ok=0;break}}
    if(ok)out.push([sc+x[1].length*.7+(x[1].startsWith('AH ')?0:10)+(/biologisch/i.test(x[1])?6:0),x])}
  return out.sort((a,b)=>a[0]-b[0]).slice(0,max).map(o=>prod(o[1]));
}
function matchAll(){if(!S)return;const open=i=>i.ah===undefined;
  if(S.dishes.some(d=>d.ing.some(open)))act('',()=>{for(const d of S.dishes)for(const i of d.ing)if(open(i))i.ah=SEEDAH[i.n]?prod(SEEDAH[i.n]):findAH(i.n,1)[0]||null})}
// inhoud van een verpakking, om het aantal te berekenen
function size(t){t=t.toLowerCase().replace(/(\d),(\d)/g,'$1.$2');if(/^per (stuk|bos)/.test(t))return[1,'st'];
  let m=/(?:([\d.]+) x )?([\d.]+) ?(kg|gram|g|ml|cl|l|stuks?|st)\b/.exec(t);if(!m)return null;const k={kg:1000,l:1000,cl:10}[m[3]]||1;
  return[(+m[1]||1)*m[2]*k,/^(kg|g)/.test(m[3])?'g':/^(l|ml|cl)$/.test(m[3])?'ml':'st']}
const need=(q,u)=>u=='kg'?[q*1000,'g']:u=='g'?[q,'g']:u=='l'?[q*1000,'ml']:u=='ml'?[q,'ml']:u?null:[q,'st'];
function packs(ah,q,u){if(!q)return 1;if(/blik|pak|bos/.test(u))return Math.ceil(q);const z=size(ah.s),n=need(q,u);return z&&n&&z[1]==n[1]?Math.max(1,Math.ceil(n[0]/z[0]-.05)):1}
const dishCost=d=>d.ing.reduce((t,i)=>{if(!i.ah)return t;const z=size(i.ah.s),n=i.q?need(i.q,i.u):null;return t+price(i.ah)*(z&&n&&z[1]==n[1]?n[0]/z[0]:/blik/.test(i.u)?i.q:1)},0);

// ---- voorbeelddata ----
const AISLES=['Groente en fruit','Vlees, vis en vega','Zuivel en eieren','Voorraadkast','Overig'];
const parse=t=>t.trim().split('\n').filter(Boolean).map(l=>{const m=/^\s*([\d.,]+)?\s*(g|kg|ml|l|blik|bos|pak)?\s+?(.+)$/i.exec(' '+l.trim())||[];return{n:(m[3]||l).trim(),q:m[1]?+m[1].replace(',','.'):0,u:(m[2]||'').toLowerCase()}});
const G=(a,s)=>s.split(',').map(x=>{const i=parse(x)[0];return{...i,a,ah:SEEDAH[i.n]&&prod(SEEDAH[i.n])}});
function seed(){
  const t=today(), D=(n,art,min,p,e,...i)=>({id:uid(),n,art,min,p,e,ing:i.flat()});
  const dishes=[
    D('Koreaanse kiptaco’s','taco',40,8.5,46,G(0,'1 spitskool,2 wortel,1 limoen'),G(1,'400 g kipfilet'),G(2,'100 g kwark'),G(3,'8 mini-tortilla’s,40 g gochujang')),
    D('Poké bowl met zalm','bowl',25,12,38,G(0,'1 komkommer,1 avocado,1 mango'),G(1,'250 g zalm,150 g edamame'),G(3,'200 g sushirijst')),
    D('Butter chicken','curry',35,8,48,G(0,'2 ui,1 gember'),G(1,'400 g kipfilet'),G(2,'150 g kwark'),G(3,'1 blik tomatenblokjes,200 g basmatirijst')),
    D('Garnalen uit de wok','wok',20,9.5,41,G(0,'1 broccoli,1 paprika,1 gember'),G(1,'300 g garnalen,150 g edamame'),G(3,'200 g noedels')),
    D('Pasta met geroosterde tomaat','pasta',30,6,24,G(0,'500 g cherrytomaten,1 bos basilicum'),G(2,'1 burrata'),G(3,'250 g rigatoni')),
    D('Linzensoep met citroen','soep',35,4.5,22,G(0,'2 wortel,2 ui,1 citroen'),G(3,'250 g rode linzen,1 blik kokosmelk')),
    D('Shakshuka met feta','pan',30,6.5,30,G(0,'2 paprika,2 ui'),G(2,'6 eieren,100 g feta'),G(3,'2 blik tomatenblokjes'))];
  const C=(n,k,ev,ago,w)=>({id:uid(),n,k,ev,last:plus(t,-ago),w});
  return{...blank(),dishes,chores:[C('Badkamer schoonmaken','Schoonmaak',7,0,'a'),C('Stofzuigen','Schoonmaak',4,0,'b'),C('Bed verschonen','Schoonmaak',10,0,'s'),C('Keuken uitsoppen','Schoonmaak',7,0,'a'),C('Koelkast uitruimen','Schoonmaak',30,0,'b'),
      C('Afzuigkapfilter reinigen','Onderhoud',90,0,'a'),C('Rookmelders testen','Onderhoud',30,0,'a'),C('Wasmachine op 90 graden','Onderhoud',60,0,'b'),C('Ramen lappen','Onderhoud',60,0,'s')]};
}
const moveTasks=()=>{const P=(ph,n,off,w)=>({id:uid(),ph,n,off,w,cost:0,done:false});return[
      P(0,'Budget samen doorrekenen',-133,'s'),P(0,'Kluslijst per kamer maken',-119,'s'),P(0,'Verhuisbus reserveren',-70,'a'),P(0,'Internet laten overzetten',-42,'a'),P(0,'Verzekeringen aanpassen',-28,'b'),
      P(1,'Berging uitzoeken',-84,'s'),P(1,'Verhuisdozen halen',-35,'b'),P(1,'Spullen verkopen of weggeven',-49,'b'),P(1,'Alles inpakken behalve de keuken',-7,'s'),
      P(2,'Meterstanden opnemen',0,'a'),P(2,'Verf en gereedschap kopen',-5,'a'),P(2,'Muren schilderen',4,'s'),P(2,'Verhuisdag met hulp en pizza',9,'s'),
      P(3,'Adres doorgeven bij de gemeente',11,'s'),P(3,'Lampen en gordijnen ophangen',18,'a')]};
function blank(){return{v:3,names:{a:'Nick',b:'Partner'},dishes:[],week:{},got:{},extra:[],chores:[],projects:[],joint:{a:0,b:0,m:0},paid:{},fix:[],goals:[],cal:''}}

// ---- opslag op dit toestel, en versleuteld delen ----
const KEY='thuis-1', CONF='thuis-koppeling', AGENDA='thuis-agenda';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const write=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let S=null, out=new Map(), rev=0, conf=null, link=null, state='', busySync=false, again=false, tick=0;
let sub='week', tab='vandaag', undo=null, tt, cur=null;
const save=()=>{if(!write(KEY,{S,out:[...out.keys()],rev}))state='Bewaren op deze telefoon lukt niet. De opslag is misschien vol.'};
const mark=p=>out.set(p,++tick);
function changes(a,b){const l=[];for(const[p,v]of b)if(a.get(p)!==v)l.push([p,a.get(p)]);for(const p of a.keys())if(!b.has(p))l.push([p,a.get(p)]);return l}
// Alleen wat echt verandert gaat naar de ander, en Herstel draait alleen jouw eigen stap terug.
function act(msg,fn){const a=flat(S);try{fn()}catch(e){console.warn(e);for(const[p,v]of changes(a,flat(S)))put(S,p,v&&JSON.parse(v));toast('Dit is net al verwijderd');render();return}
  const l=changes(a,flat(S));l.forEach(([p])=>mark(p));save();render();if(msg)toast(msg,l);if(l.length)sync()}
function toast(msg,old){undo=old&&old.length?old:null;$('toast').innerHTML=`<span>${esc(msg)}</span>`+(undo?'<button data-a="undo">Herstel</button>':'');$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5000)}
async function sync(){
  if(!conf||!S)return;if(busySync){again=true;return}busySync=true;const was=state;
  try{
    link||=await open(conf);
    if(out.size){const sent=new Map(out),f=flat(S);await link.push([...sent.keys()].map(p=>[p,f.has(p)?JSON.parse(f.get(p)):null]));for(const[p,n]of sent)if(out.get(p)===n)out.delete(p);save()}
    const r=await link.pull(rev),a=JSON.stringify(S);
    for(const[p,v]of r.got)if(!out.has(p))put(S,p,v);
    if(r.rev!==rev){rev=r.rev;save()}
    state='';if(a!==JSON.stringify(S)||was)render();
  }catch(e){state=e.message==='onbekende code'?'Deze koppelcode hoort niet bij deze database.':e.status?'Delen lukt nu niet. De database geeft een fout.':'Geen verbinding. Wijzigingen worden later gedeeld.';if(state!==was)render()}
  busySync=false;if(again){again=false;sync()}
}
let EV=[], evState='', evAt=0;
async function agendaHaal(force){
  if(!S?.cal||!conf){EV=[];return}
  if(!force&&Date.now()-evAt<9e5)return;evAt=Date.now();
  try{link||=await open(conf);const t=new Date(),f=new Date(t.getFullYear(),t.getMonth()-1,1),e=new Date(t.getFullYear()+1,t.getMonth()+1,1);
    EV=readCalendar(await link.agenda(S.cal),f,e);write(AGENDA,{cal:S.cal,EV,at:Date.now()});evState=`${EV.length} afspraken gelezen`}
  catch(e){evAt=Date.now()-84e4;evState=/status|iCloud/.test(e.message)?'De agenda is niet te lezen. Staat Openbare agenda nog aan?':'De agenda kon nu niet worden opgehaald.'}
  render();
}

// ---- borden ----
const ring=(n,r,f)=>Array.from({length:n},(_,i)=>{const a=i/n*6.283+.4;return f(100+Math.cos(a)*r,100+Math.sin(a)*r,i,a*57.3)}).join('');
const base=(c,r=62)=>`<circle cx="100" cy="100" r="${r}" fill="${c}"/>`;
const leaf=(x,y,a)=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="4.5" fill="#3f8f4f" transform="rotate(${a} ${x} ${y})"/>`;
const FOOD={
 taco:()=>[62,100,138].map((x,i)=>`<g transform="rotate(${(i-1)*9} 100 100)"><rect x="${x-17}" y="50" width="34" height="100" rx="17" fill="#f2c879"/><rect x="${x-10}" y="56" width="20" height="88" rx="10" fill="#8f3f86"/>${[66,84,102,120].map((y,j)=>`<rect x="${x-9+j%2*4}" y="${y}" width="15" height="13" rx="5" fill="#d9572b"/>`).join('')}${leaf(x+3,80,30)}${leaf(x-3,116,-40)}</g>`).join(''),
 bowl:()=>base('#fbf7ec')+`<path d="M100 100V38A62 62 0 0 1 159 81Z" fill="#ff8d6b"/><path d="M100 100L159 81A62 62 0 0 1 136 150Z" fill="#7cb85a"/><path d="M100 100L136 150A62 62 0 0 1 64 150Z" fill="#ffc23d"/>`+[52,64,76].map(y=>`<path d="M106 ${y+22}L${128+y/6} ${y-2}" stroke="#ffd0bd" stroke-width="4"/>`).join('')+[[60,80],[76,64],[54,104],[80,92],[70,120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#a9d468"/>`).join('')+[[100,96],[92,104],[106,108]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#1b1830"/>`).join(''),
 curry:()=>base('#e8762c')+`<path d="M100 38A62 62 0 0 0 58 146Q92 112 100 38Z" fill="#fffaf0"/>`+[[112,72],[138,92],[108,112],[132,126],[92,140]].map(([x,y])=>`<rect x="${x-12}" y="${y-9}" width="24" height="19" rx="8" fill="#b84a18"/>`).join('')+'<path d="M96 88Q124 74 146 110" fill="none" stroke="#ffe3bd" stroke-width="5" stroke-linecap="round"/>'+leaf(118,96,20)+leaf(126,103,-50),
 wok:()=>base('#e9b45c')+ring(7,34,(x,y,i,a)=>`<path d="M${x-15} ${y}Q${x} ${y-22} ${x+15} ${y}" fill="none" stroke="#f8dc9b" stroke-width="5" transform="rotate(${a} ${x} ${y})"/>`)+ring(5,38,(x,y,i,a)=>`<path d="M${x-10} ${y+6}A12 12 0 1 1 ${x+11} ${y+4}" fill="none" stroke="#ff7a5c" stroke-width="9" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`)+ring(4,17,(x,y)=>`<circle cx="${x}" cy="${y}" r="10" fill="#3f8f4f"/><circle cx="${x-3}" cy="${y-3}" r="5" fill="#5fb06b"/>`),
 pasta:()=>base('#e2492f')+ring(11,42,(x,y,i,a)=>`<rect x="${x-15}" y="${y-6}" width="30" height="12" rx="4" fill="${i%2?'#f6cf73':'#ffdf94'}" transform="rotate(${a+i*37} ${x} ${y})"/>`)+'<circle cx="100" cy="100" r="22" fill="#fffdf6"/><circle cx="95" cy="95" r="10" fill="#f1ecdd"/>'+leaf(110,92,-30)+leaf(102,84,30)+ring(5,56,(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#b72a17"/>`),
 soep:()=>base('#f0a02c')+'<path d="M66 96Q84 66 116 80T138 116Q112 142 82 126" fill="none" stroke="#fff3d6" stroke-width="7" stroke-linecap="round"/><circle cx="118" cy="112" r="17" fill="#ffe25a"/><circle cx="118" cy="112" r="12" fill="#fff2a6"/><path d="M118 100V124M107 106L129 118M107 118L129 106" stroke="#ffe25a" stroke-width="2.5"/>'+leaf(84,92,30)+leaf(94,84,-30),
 pan:()=>base('#d2401f')+[[76,78],[126,82],[100,130]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="24" ry="20" fill="#fffdf6"/><circle cx="${x+2}" cy="${y}" r="9.5" fill="#ffb21f"/>`).join('')+[[100,100],[62,114],[140,116],[102,58],[130,140]].map(([x,y])=>`<rect x="${x-5}" y="${y-5}" width="10" height="9" rx="2" fill="#fff"/>`).join('')+leaf(112,106,40)+leaf(58,96,-30)};
const plate=(k,big)=>`<svg viewBox="${big?'0 0 200 200':'10 10 180 180'}" aria-hidden="true">${big?'<g transform="rotate(-7 100 100)"><rect x="14" y="14" width="172" height="172" rx="5" fill="#fff"/>'+[30,46,154,170].map(p=>`<path d="M${p} 14V186M14 ${p}H186" stroke="#2546c8" stroke-width="7" opacity=".62"/>`).join('')+'</g><circle cx="104" cy="107" r="80" fill="#1b1830" opacity=".2"/>':''}<circle cx="100" cy="100" r="80" fill="#fff"/><circle cx="100" cy="100" r="79" fill="none" stroke="#d9d6e2" stroke-width="2"/><circle cx="100" cy="100" r="66" fill="#eceaf2"/>${(FOOD[k]||FOOD.bowl)()}</svg>`;

// ---- afgeleide gegevens ----
const dish=id=>S.dishes.find(d=>d.id===id);
const ava=w=>`<span class="ava ${w}" title="${w=='s'?'Samen':esc(S.names[w])}">${w=='s'?'S':esc((S.names[w]||'?')[0].toUpperCase())}</span>`;
const whoName=w=>w=='s'?'samen':S.names[w];
const days=()=>Array.from({length:7},(_,i)=>plus(today(),i));
const due=c=>c.ev-diff(c.last,today());
const planCost=()=>whole(S).reduce((n,p)=>n+p.tasks.reduce((m,t)=>m+(+t.cost||0),0),0);
const sum=a=>a.reduce((n,x)=>n+(+x.v||0),0);
const busy=k=>EV.filter(e=>e.d==k&&(e.all?/vakantie|weekend|\bweg\b|hotel/i.test(e.n):e.f<'19:30'&&e.e>'18:00'&&!/dienst|werk/i.test(e.n)));
const late=k=>EV.some(e=>e.d==k&&/dienst|werk/i.test(e.n)&&e.f<'19:00'&&e.e>'18:00')?EV.some(e=>e.d==k&&/dienst|werk/i.test(e.n)&&e.n.includes(S.names.a))?'a':'b':'';
const evs=k=>EV.filter(e=>e.d==k).sort((a,b)=>a.f<b.f?-1:1);
const gid=i=>(i.ah?'ah'+i.ah.i:i.n.toLowerCase())+'|'+i.u;
function groceries(){
  const m=new Map();
  for(const k of days()){const d=S.week[k]&&!S.week[k].ok&&!S.week[k].in&&dish(S.week[k].d);if(d)for(const i of d.ing){const id=gid(i),o=m.get(id)||{id,n:i.n,u:i.u,a:i.a??4,q:0,ah:i.ah,for:new Set()};o.q+=i.q;o.for.add(d.n);m.set(id,o)}}
  return[...m.values(),...S.extra.map(e=>({id:e.id,n:e.n,q:e.k||1,u:'',a:4,x:1,ah:e.ah,for:new Set()}))].map(o=>({...o,k:o.x?o.q:o.ah?packs(o.ah,o.q,o.u):1}));
}
const listCost=g=>g.reduce((t,x)=>t+(x.ah?price(x.ah)*x.k:0),0);
const cash=n=>'€ '+n.toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
const chk=(on,a,l)=>`<button class="chk" role="checkbox" aria-checked="${!!on}" aria-label="${esc(l)}" data-a="${a}"><i></i></button>`;
const head=(l,h,more='')=>`<header class="top"><div class="in"><div class="bar"><span>${l}${state?`<span class="soft" style="display:block;font-weight:400">${esc(state)}</span>`:''}</span><button class="who" data-a="set" aria-label="Namen en instellingen">${ava('a')}${ava('b')}</button></div>${h}</div>${more}</header>`;
const hd=(t,a,l)=>`<div class="hd"><h2>${t}</h2>${a?`<button class="link" data-a="${a}">${l}</button>`:''}</div>`;

// ---- schermen ----
const evRow=(e,l)=>`<div class="row"><span class="day now" style="font-weight:600;font-size:15px">${e.f||'dag'}</span><span class="g"><b>${esc(e.n)}</b><span class="soft">${[l,e.all?'hele dag':e.e=='24:00'?'tot middernacht':'tot '+e.e].filter(Boolean).join(', ')}</span></span></div>`;
let ptab='taken', mon=null, sel=null;
function agenda(p){
  mon=mon||today().slice(0,7);sel=sel||today();const first=mon+'-01',pad=(dt(first).getDay()+6)%7,n=new Date(+mon.slice(0,4),+mon.slice(5),0).getDate();
  const tasks=k=>whole(S).flatMap(q=>q.tasks.filter(t=>plus(q.key,t.off)==k).map(t=>[q,t])),big=k=>whole(S).filter(q=>q.key==k);
  let c='';for(let i=0;i<pad;i++)c+='<span></span>';
  for(let i=0;i<n;i++){const k=plus(first,i),e=evs(k).length,t=tasks(k).length,b=big(k).length;c+=`<button data-a="pday:${k}" aria-pressed="${k==sel}" class="${k==today()?'now':''} ${b?'kd':''}" aria-label="${fmt(k,{day:'numeric',month:'long'})}, ${e} afspraken, ${t+b} taken">${i+1}<i>${e?'<u></u>':''}${t||b?'<u class="t"></u>':''}</i></button>`}
  const e=evs(sel),t=tasks(sel);
  return`<div class="hd"><button class="link" data-a="mon:-1" aria-label="Vorige maand">Vorige</button><h2>${fmt(first,{month:'long',year:'numeric'})}</h2><button class="link" data-a="mon:1" aria-label="Volgende maand">Volgende</button></div>
  <div class="cal"><b>ma</b><b>di</b><b>wo</b><b>do</b><b>vr</b><b>za</b><b>zo</b>${c}</div><p class="soft leg"><u></u>Gedeelde agenda <u class="t"></u>Taak uit een plan</p>
  <h2>${fmt(sel,{weekday:'long',day:'numeric',month:'long'})}</h2>${big(sel).map(q=>`<p style="padding:6px 0"><b>${esc(q.kn)}, ${esc(q.n)}</b></p>`).join('')}${e.map(x=>evRow(x)).join('')}${t.map(([q,x])=>taskRow(q,x)).join('')}${e.length+t.length+big(sel).length?'':'<p class="soft">Niets gepland.</p>'}
  <p class="soft" style="margin-top:22px">${S.cal?esc(evState||'Afspraken komen uit jullie gedeelde agenda.'):'Koppel jullie gedeelde iOS-agenda bij de instellingen, rechtsboven.'}</p>`}
const choreRow=c=>{const n=due(c),r=Math.max(.04,Math.min(1,1-n/c.ev));return`<div class="row">${chk(0,'chore:'+c.id,c.n+' gedaan')}<button class="g" data-a="editchore:${c.id}"><b>${esc(c.n)}</b><span class="soft">${n>0?'Weer '+rel(n):n==0?'Vandaag aan de beurt':'Toe aan een beurt'}, elke ${c.ev==7?'week':c.ev+' dagen'}</span><span class="rh" style="display:block"><i style="width:${r*100}%;background:var(--${n<=0?'late':r>.7?'mid':'ok'})"></i></span></button>${ava(c.w)}</div>`};
const taskRow=(p,t,date=1)=>{const k=plus(p.key,t.off),n=diff(today(),k);return`<div class="row ${t.done?'off':''}">${chk(t.done,`task:${p.id}:${t.id}`,t.n)}<button class="g" data-a="edittask:${p.id}:${t.id}"><b>${esc(t.n)}</b><span class="soft"${!t.done&&n<0?' style="color:var(--red)"':''}>${t.done?short(k):n<0?'Had '+short(k)+' gemoeten':short(k)+(n<14?', '+rel(n):'')}${t.cost?', '+eur(t.cost):''}</span></button>${ava(t.w)}</div>`};
const V={
 vandaag(){
  const t=today(),w=S.week[t],d=w&&dish(w.d),
   ch=S.chores.filter(c=>due(c)<=0).sort((a,b)=>due(a)-due(b)),
   ts=whole(S).flatMap(p=>p.tasks.filter(x=>!x.done&&diff(t,plus(p.key,x.off))<=10).map(x=>[p,x])),
   tm=S.week[plus(t,1)],td=tm&&dish(tm.d),left=groceries().filter(g=>!S.got[g.id]).length;
  return head(fmt(t,{weekday:'long',day:'numeric',month:'long'}),`<div class="dish">${d?plate(d.art,1)+`<h1>${esc(d.n)}</h1><p class="soft">${w.ok?'Gekookt, eet smakelijk':`${d.min} minuten, ${w.w=='s'?'jullie koken samen':esc(S.names[w.w])+' kookt'}`}</p><div class="acts">${w.ok?'':'<button class="btn" data-a="cooked">Gekookt</button>'}<button class="btn alt" data-a="day:${t}">Iets anders</button></div>`:`<h1>Wat eten we vandaag?</h1><div class="acts"><button class="btn" data-a="day:${t}">Kies een gerecht</button></div>`}</div>`)
  +`<div class="in">${conf?'':'<div class="note"><b>Nog alleen op deze telefoon</b><p class="soft" style="color:var(--soft)">Koppel de database om samen te delen.</p><div class="acts"><button class="btn" data-a="share">Samen delen</button></div></div>'}${hd('Aan de beurt')}${ch.map(choreRow).join('')+ts.map(([p,x])=>taskRow(p,x)).join('')||'<p class="soft">Niets. Ga lekker zitten.</p>'}
  ${[0,1].flatMap(i=>evs(plus(t,i)).map(e=>[i,e])).length?hd('Agenda')+[0,1].flatMap(i=>evs(plus(t,i)).map(e=>evRow(e,i?'Morgen':'Vandaag'))).join(''):''}
  ${hd('Straks')}<button class="row" data-a="go:eten:lijst"><span class="g"><b>Boodschappen</b><span class="soft">${left?`Nog ${left} dingen op de lijst`:'Alles is in huis'}</span></span></button>
  <button class="row" data-a="day:${plus(t,1)}"><span class="g"><b>Morgen: ${td?esc(td.n):busy(plus(t,1)).length?'avond is bezet':'nog niets gekozen'}</b><span class="soft">${td?(tm.w=='s'?'Samen koken':esc(S.names[tm.w])+' kookt'):'Tik om te kiezen'}</span></span></button></div>`},
 eten(){
  const seg=`<div class="seg" role="group" aria-label="Onderdeel">${[['week','Week'],['lijst','Boodschappen'],['gerecht','Gerechten']].map(([k,l])=>`<button data-a="sub:${k}" aria-pressed="${sub==k}">${l}</button>`).join('')}</div>`;
  let h,b;
  if(sub=='week'){const ds=days().map(k=>S.week[k]&&dish(S.week[k].d)).filter(Boolean);
   h=`<h1>Weekmenu</h1><p class="soft">${ds.length} avonden gepland, ${eur(Math.round(listCost(groceries())))} aan boodschappen</p>`;
   b=days().map((k,i)=>{const w=S.week[k],d=w&&dish(w.d);return`<button class="row" data-a="day:${k}"><span class="day ${i?'':'now'}">${fmt(k,{weekday:'short'})}<b>${dt(k).getDate()}</b></span>${d?`<span class="mini">${plate(d.art)}</span>`:''}<span class="g"><b>${d?esc(d.n):busy(k).length?'Avond is bezet':'Nog niets gepland'}</b><span class="soft">${d?`${d.min} min, ${+d.e} g eiwit p.p.`:busy(k).length?'Niet koken':'Tik om te kiezen'}</span>${evs(k).map(e=>`<span class="ev">${e.f} ${esc(e.n)}</span>`).join('')}${w&&w.in?'<span class="soft" style="display:block">Alles in huis</span>':''}</span>${d?ava(w.w):''}</button>`}).join('')+'<div class="acts"><button class="btn" data-a="fill">Vul de week voor ons</button></div>'}
  if(sub=='lijst'){const g=groceries(),open=g.filter(x=>!S.got[x.id]),l=open.length,ah=open.filter(x=>x.ah);
   h=`<h1>Boodschappen</h1><p class="soft">${l?`Nog ${l} van de ${g.length} producten, ongeveer ${cash(listCost(open))}`:'Alles afgevinkt'}</p>`;
   b=`<div class="acts" style="justify-content:start;margin-top:18px"><button class="btn" data-a="pick:add">Product toevoegen</button>${ah.length?`<a class="btn alt" target="_blank" rel="noopener" href="https://www.ah.nl/mijnlijst/add-multiple?${ah.map(x=>`p=${+x.ah.i}:${+x.k}`).join('&amp;')}">Zet op Mijn lijst bij AH</a>`:''}</div>`+AISLES.map((a,i)=>{const r=g.filter(x=>x.a==i).sort((x,y)=>!!S.got[x.id]-!!S.got[y.id]);return r.length?`<h2>${a}</h2>`+r.map(x=>`<div class="row ${S.got[x.id]?'off':''}">${chk(S.got[x.id],'got:'+x.id,x.n)}<button class="g" data-a="pick:${x.x?'x':'r'}:${esc(x.x?x.id:x.n)}"><b>${x.k>1?`<span class="num">${x.k}×</span> `:''}${esc(x.ah?x.ah.n:x.n)}</b><span class="soft">${x.ah?esc(x.ah.s):x.q&&!x.x?`${nl(+x.q.toFixed(1))} ${esc(x.u)}`:'Kies een product'}${x.for.size?', voor '+esc([...x.for].join(' en ')):''}</span></button>${x.ah?`<b class="num">${cash(price(x.ah)*x.k)}</b>`:''}</div>`).join(''):''}).join('')+`<div class="acts">${l<g.length?'<button class="btn" data-a="bought">Klaar met boodschappen</button><button class="btn alt" data-a="uncheck">Vinkjes weghalen</button>':''}</div><p class="soft" style="margin-top:22px">${ahDate?`Prijzen van ${fmt(ahDate,{day:'numeric',month:'long'})}, zonder bonus. `:''} Tik op een product om een ander te kiezen.</p>`}
  if(sub=='gerecht'){h=`<h1>Onze gerechten</h1><p class="soft">Hieruit wordt de week gevuld</p>`;
   b=hd(S.dishes.length+' gerechten','newdish','Nieuw gerecht')+S.dishes.map(d=>`<button class="row" data-a="editdish:${d.id}"><span class="mini">${plate(d.art)}</span><span class="g"><b>${esc(d.n)}</b><span class="soft">${d.min} min, ongeveer ${cash(dishCost(d))}, ${+d.e} g eiwit p.p.</span></span></button>`).join('')}
  return head('Eten',h+seg)+`<div class="in">${b}</div>`},
 huis(){
  const n=S.chores.filter(c=>due(c)<=0).length;
  return head('Huis',`<h1>${n==0?'Het huis is bij':n==1?'Eén klus is aan de beurt':n+' klussen aan de beurt'}</h1><p class="soft">Vink af en het ritme begint opnieuw</p>`)+
  `<div class="in">${['Schoonmaak','Onderhoud'].map((k,i)=>hd(k,'newchore:'+k,'Toevoegen')+S.chores.filter(c=>c.k==k).sort((a,b)=>due(a)/a.ev-due(b)/b.ev).map(choreRow).join('')).join('')}</div>`},
 plannen(){
  const p=whole(S).find(x=>x.id==cur)||whole(S)[0];
  if(!p)return head('Plannen','<h1>Nog geen plan</h1><div class="acts" style="justify-content:start"><button class="btn" data-a="newproj">Nieuw plan</button></div>')+`<div class="in"></div>`;
  const n=diff(today(),p.key),dn=p.tasks.filter(t=>t.done).length,cost=p.tasks.reduce((m,t)=>m+(+t.cost||0),0);
  return head('Plannen',(whole(S).length>1?`<div class="seg" style="margin:0 0 16px">${whole(S).map(x=>`<button data-a="proj:${x.id}" aria-pressed="${x==p}">${esc(x.n)}</button>`).join('')}</div>`:'')+
   `<h1>${esc(p.n)}</h1><p class="big num">${n>0?n+' dagen':n==0?'Vandaag':-n+' dagen na'}</p><p class="soft">${n>0?'tot '+esc(p.kn.toLowerCase()):esc(p.kn)}, ${fmt(p.key,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
   <div class="rh" style="height:14px;border-radius:7px;background:light-dark(#fff,#2c2208);margin:16px 0 8px"><i style="width:${p.tasks.length?dn/p.tasks.length*100:0}%;background:var(--blue)"></i></div><div class="sp"><span>${dn} van ${p.tasks.length} klaar</span><b>${eur(cost)} begroot</b></div>
   <div class="acts" style="justify-content:start"><button class="btn" data-a="editproj:${p.id}">Datum verschuiven</button><button class="btn alt" data-a="newproj">Nieuw plan</button></div><div class="seg" role="group" aria-label="Weergave"><button data-a="ptab:taken" aria-pressed="${ptab=='taken'}">Taken</button><button data-a="ptab:agenda" aria-pressed="${ptab=='agenda'}">Agenda</button></div>`)+
  `<div class="in">${ptab=='agenda'?agenda(p):p.phases.map((f,i)=>hd(esc(f),`newtask:${p.id}:${i}`,'Taak erbij')+(p.tasks.filter(t=>t.ph==i).sort((a,b)=>a.off-b.off).map(t=>taskRow(p,t)).join('')||'<p class="soft">Nog geen taken.</p>')).join('')}</div>`},
 geld(){
  const J=S.joint,inc=J.a+J.b,fix=sum(S.fix),sv=S.goals.reduce((n,g)=>n+(+g.m||0),0),free=inc-fix-sv,tot=Math.max(inc,fix+sv)||1,mk=today().slice(0,7),pd=S.paid[mk]||{};
  const parts=[['Vaste lasten',fix,'--ink'],['Sparen',sv,'--blue'],['Speling',Math.max(0,free),'--ok']];
  return head('Geld',`<p class="soft">Gezamenlijke rekening, per maand</p><p class="big num">${eur(inc)}</p>
   <div class="put num" style="grid-template-columns:${inc?`minmax(118px,${J.a}fr) minmax(118px,${J.b}fr)`:'1fr 1fr'}">${['a','b'].map(w=>`<span class="${w}">${esc(S.names[w])}<b>${eur(J[w])}</b></span>`).join('')}</div>
   <div class="split" style="margin-top:3px">${parts.map(([,v,c])=>`<i style="width:${v/tot*100}%;background:var(${c})"></i>`).join('')}</div>
   <div class="key num">${parts.map(([l,v,c])=>`<span><i style="background:var(${c})"></i>${l}<b>${eur(v)}</b></span>`).join('')}</div>
   ${free<0?`<p style="margin-top:12px"><b>Jullie komen ${eur(-free)} per maand tekort. Leg meer in of spaar minder.</b></p>`:''}
   <div class="acts" style="justify-content:start"><button class="btn" data-a="joint">Inleg afspreken</button></div>`)+
  `<div class="in">${hd('Inleg van '+fmt(today(),{month:'long'}))}${['a','b'].map(w=>`<div class="row">${chk(pd[w],'paid:'+w,S.names[w]+' heeft gestort')}<span class="g"><b>${esc(S.names[w])}</b><span class="soft">${pd[w]?'Gestort':'Nog overmaken'}</span></span><b class="num">${eur(J[w])}</b></div>`).join('')}</div>`+
  `<div class="in">${hd('Spaardoelen','newgoal','Nieuw doel')}${S.goals.map(g=>{const w=g.plan?planCost():+g.want,l=Math.max(0,w-g.have),m=g.m>0?Math.ceil(l/g.m):null,e=new Date();e.setDate(1);e.setMonth(e.getMonth()+(m||0));
   return`<button class="goal" data-a="editgoal:${g.id}"><span class="sp"><h3>${esc(g.n)}</h3><b class="num">${eur(+g.have)} van ${eur(w)}</b></span><span class="rh" style="display:block;margin:10px 0"><i style="width:${Math.min(100,w?g.have/w*100:100)}%"></i></span><span class="soft">${l==0?'Gehaald':m==null?'Nog geen maandelijkse inleg':`${eur(+g.m)} per maand, klaar in ${e.toLocaleDateString('nl-NL',{month:'long',year:'numeric'})}`}${g.plan?'. Bedrag volgt uit jullie plannen':''}</span></button>`}).join('')}
  ${[['fix','Vaste lasten',fix]].map(([k,l,t])=>hd(l,'newmoney:'+k,'Toevoegen')+'<p class="soft">Gaan van de gezamenlijke rekening af</p>'+S[k].slice().sort((a,b)=>b.v-a.v).map(x=>`<button class="row" style="min-height:52px" data-a="editmoney:${k}:${x.id}"><span class="g">${esc(x.n)}</span><b class="num">${eur(+x.v)}</b></button>`).join('')+`<div class="sp" style="padding:14px 0"><b>Totaal per maand</b><b class="num">${eur(t)}</b></div>`).join('')}</div>`}
};
const TABS=[['vandaag','Vandaag','<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>'],['eten','Eten','<path d="M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-3 2-4 5-4 10h4"/>'],['huis','Huis','<path d="M14 3l-3 9M7 12h9l2 9H5zM10 17v4M14 17v4"/>'],['plannen','Plannen','<path d="M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>'],['geld','Geld','<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500a4.500 4.500 0 100 7M7 11h6M7 13.500h6"/>']];
function render(){
  const f=document.activeElement?.dataset?.a;
  $('app').innerHTML=V[tab]();
  $('tabs').innerHTML=TABS.map(([k,l,i])=>`<a href="#${k}" ${k==tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${l}</a>`).join('');
  if(f)[...document.querySelectorAll('[data-a]')].find(e=>e.dataset.a==f)?.focus({preventScroll:true});
}
function route(){if(!S)return;const h=location.hash.slice(1),n=V[h]?h:'vandaag';if(n!=tab)scrollTo(0,0);tab=n;render()}

// ---- formulieren ----
let done,remove,calc;
const WHO=()=>[['a',S.names.a],['b',S.names.b],['s','Samen']];
function sheet(title,fields,ok,del){
  done=ok;remove=del;
  $('sheet').innerHTML=`<form data-f="sheet"><h2 style="margin:0">${esc(title)}</h2>${fields.map(([id,l,v,t,o])=>`<label>${esc(l)}${t=='sel'?`<select name="${id}">${o.map(([k,n])=>`<option value="${esc(k)}" ${k==v?'selected':''}>${esc(n)}</option>`).join('')}</select>`:t=='area'?`<textarea name="${id}" rows="6">${esc(v)}</textarea>`:`<input name="${id}" value="${esc(v)}" autocomplete="off" ${t=='num'?'type="text" inputmode="decimal"':t=='date'?'type="date" required':t=='opt'?'':'required'}>`}</label>`).join('')}<div class="acts"><button class="btn">Bewaar</button><button type="button" class="btn alt" data-a="close">Annuleer</button>${del?'<button type="button" class="del" data-a="remove">Verwijder</button>':''}</div></form>`;
  $('sheet').showModal();
}
const num=s=>{s=String(s).replace(/[^\d.,-]/g,'');if(/^\d{1,3}(\.\d{3})+$/.test(s)||s.includes(','))s=s.replace(/\./g,'').replace(',','.');return Math.max(0,parseFloat(s)||0)};
const drop=(a,id)=>{const i=a.findIndex(x=>x.id==id);if(i>=0)a.splice(i,1)};
const nl=n=>String(n??0).replace('.',',');
function choreForm(c,k){sheet(c?c.n:'Nieuwe klus',[['n','Wat',c?.n],['ev','Om de hoeveel dagen',c?.ev||7,'num'],['k','Soort',c?.k||k,'sel',[['Schoonmaak','Schoonmaak'],['Onderhoud','Onderhoud']]],['w','Wie',c?.w||'s','sel',WHO()]],
  f=>act('Bewaard',()=>{const v={n:f.n,ev:Math.max(1,Math.round(num(f.ev))),k:f.k,w:f.w};c?Object.assign(S.chores.find(x=>x.id==c.id),v):S.chores.push({id:uid(),last:today(),...v})}),c&&(()=>act('Klus verwijderd',()=>drop(S.chores,c.id))))}
function taskForm(p,t,ph){sheet(t?t.n:'Nieuwe taak',[['n','Wat',t?.n],['d','Wanneer',plus(p.key,t?t.off:Math.min(0,diff(p.key,plus(today(),7)))),'date'],['ph','Fase',t?t.ph:ph,'sel',p.phases.map((x,i)=>[i,x])],['w','Wie',t?.w||'s','sel',WHO()],['cost','Kosten',nl(t?.cost),'num']],
  f=>act('Bewaard',()=>{const v={n:f.n,off:diff(p.key,f.d),ph:+f.ph,w:f.w,cost:num(f.cost)},q=whole(S).find(x=>x.id==p.id);t?Object.assign(q.tasks.find(x=>x.id==t.id),v):q.tasks.push({id:uid(),done:false,...v})}),t&&(()=>act('Taak verwijderd',()=>drop(whole(S).find(x=>x.id==p.id).tasks,t.id))))}
function projForm(p){sheet(p?p.n:'Nieuw plan',[['n','Naam',p?.n],['kn','Waar werk je naartoe',p?.kn||'De grote dag'],['key',p?'Datum, alle taken schuiven mee':'Datum',p?.key||plus(today(),60),'date'],...(p?[]:[['tpl','Begin met','leeg','sel',[['leeg','Een leeg plan'],['move','Taken voor een verhuizing']]]])],
  f=>act(p?'Alle taken zijn meegeschoven':'Plan gemaakt',()=>{if(p)Object.assign(whole(S).find(x=>x.id==p.id),f);else{const mv=f.tpl=='move',q={id:uid(),n:f.n,kn:f.kn,key:f.key,phases:mv?['Regelen','Opruimen en inpakken','Rond de sleutel','Daarna']:['Voorbereiden','Op de dag','Daarna'],tasks:mv?moveTasks():[]};S.projects.push(q);cur=q.id}}),p&&(()=>act('Plan verwijderd',()=>drop(S.projects,p.id))))}
const aisle=n=>/kip|gehakt|vis|zalm|tonijn|garna|spek|ham\b|worst|biefstuk|tofu|tempeh/i.test(n)?1:/melk|kaas|yoghurt|kwark|\bei|boter|room|feta|mozza/i.test(n)&&!/kokos/i.test(n)?2:/\bui|tomaat|tomaten$|sla\b|paprika|courgette|aubergine|champignon|spinazie|knoflook|aardappel|wortel|appel|banaan|citroen|limoen|komkommer|kool|broccoli|prei|peterselie|koriander|avocado/i.test(n)?0:/rijst|pasta|spaghetti|noedel|bonen|linzen|blik|olie|saus|kruiden|bloem|meel|wrap|brood/i.test(n)?3:4;
// ---- product kiezen ----
let pickFor=null;
function pickSheet(m,id){pickFor=[m,id];const e=m=='x'&&S.extra.find(x=>x.id==id);
  $('sheet').innerHTML=`<form data-f="pick"><h2 style="margin:0">${m=='add'?'Product toevoegen':esc(e?e.ah?.n||e.n:'Product voor '+id)}</h2>${e?`<label>Aantal<input name="k" id="pk" inputmode="numeric" value="${+e.k||1}"></label><div class="acts"><button class="btn">Bewaar</button><button type="button" class="btn alt" data-a="close">Annuleer</button><button type="button" class="del" data-a="rmextra:${id}">Verwijder</button></div>`:''}
  <label>${m=='add'?'Zoek bij Albert Heijn':'Kies een ander product'}<input id="pq" type="search" autocomplete="off" placeholder="Bijvoorbeeld halfvolle melk" value="${m=='r'?esc(id):''}"></label><p class="soft" id="pmsg" role="status" style="margin-top:8px"></p><div id="pres"></div>${e?'':'<div class="acts"><button type="button" class="btn alt" data-a="close">Klaar</button></div>'}</form>`;
  $('sheet').showModal();$('pmsg').textContent=CAT?'':'Producten laden';getCat().then(c=>{if($('pmsg')&&!c)$('pmsg').textContent='De productlijst kon niet laden. Je kunt wel iets los toevoegen.';else if($('pmsg'))$('pmsg').textContent='';results()});if(m=='add')$('pq').focus()}
function results(){if(!$('pq'))return;const q=$('pq').value.trim(),l=findAH(q,25);
  $('pres').innerHTML=l.map(p=>`<button type="button" class="row" data-a="take:${p.i}"><span class="g"><b>${esc(p.n)}</b><span class="soft">${esc(p.s)}</span></span><b class="num">${cash(p.p)}</b></button>`).join('')+(q&&pickFor[0]=='add'?`<button type="button" class="row" data-a="loose"><span class="g"><b>${esc(q)}</b><span class="soft">Los op de lijst zetten, zonder product</span></span></button>`:'')}
document.addEventListener('input',e=>{if(e.target.id=='pq')results()});
function dishForm(d){sheet(d?d.n:'Nieuw gerecht',[['n','Naam',d?.n],['ing','Ingrediënten, één per regel',d?d.ing.map(i=>[i.q?nl(i.q):'',i.u,i.n].filter(Boolean).join(' ')).join('\n'):'400 g kipfilet\n1 paprika','area'],['min','Minuten',d?.min||30,'num'],['e','Eiwit per persoon in gram',nl(d?.e||30),'num'],['art','Bord',d?.art||'bowl','sel',[['taco','Taco’s'],['bowl','Bowl'],['curry','Curry'],['wok','Wok'],['pasta','Pasta'],['soep','Soep'],['pan','Eieren uit de pan']]]],
  f=>act('Bewaard',()=>{const known=new Map(S.dishes.flatMap(x=>x.ing.map(i=>[i.n.toLowerCase(),i])));const v={n:f.n,art:f.art,min:Math.round(num(f.min)),e:num(f.e),ing:parse(f.ing).map(i=>({...i,a:known.get(i.n.toLowerCase())?.a??aisle(i.n),ah:known.get(i.n.toLowerCase())?.ah}))};d?Object.assign(S.dishes.find(x=>x.id==d.id),v):S.dishes.push({id:uid(),...v});CAT?matchAll():getCat()}),d&&(()=>act('Gerecht verwijderd',()=>{drop(S.dishes,d.id);for(const k in S.week)if(S.week[k].d==d.id)delete S.week[k]})))}
function goalForm(g){sheet(g?g.n:'Nieuw spaardoel',[['n','Waarvoor',g?.n],...(g?.plan?[]:[['want','Doelbedrag',nl(g?.want||1000),'num']]),['have','Al gespaard',nl(g?.have),'num'],['m','Inleg per maand',nl(g?.m||50),'num']],
  f=>act('Bewaard',()=>{const v={n:f.n,have:num(f.have),m:num(f.m)};if(!g?.plan)v.want=num(f.want);g?Object.assign(S.goals.find(x=>x.id==g.id),v):S.goals.push({id:uid(),...v})}),g&&(()=>act('Doel verwijderd',()=>drop(S.goals,g.id))))}
function moneyForm(k,x){sheet(x?x.n:'Nieuwe vaste last',[['n','Naam',x?.n],['v','Bedrag per maand',nl(x?.v),'num']],
  f=>act('Bewaard',()=>{const v={n:f.n,v:num(f.v)};x?Object.assign(S[k].find(y=>y.id==x.id),v):S[k].push({id:uid(),...v})}),x&&(()=>act('Verwijderd',()=>drop(S[k],x.id))))}

// ---- acties ----
const A={
 ptab(k){ptab=k;render()}, pday(k){sel=k;render()}, mon(n){const d=dt(mon+'-01');d.setMonth(d.getMonth()+ +n);mon=key(d).slice(0,7);sel=mon==today().slice(0,7)?today():mon+'-01';render()},
 undo(){const l=undo;undo=null;$('toast').hidden=true;if(l)act('',()=>l.forEach(([p,v])=>put(S,p,v&&JSON.parse(v))))},
 close(){$('sheet').close()}, remove(){$('sheet').close();remove()},
 go(t,s){if(s)sub=s;location.hash=t}, sub(s){sub=s;render()},
 cooked(){act('Eet smakelijk',()=>S.week[today()].ok=1)},
 day(k){const w=S.week[k];sheet(fmt(k,{weekday:'long',day:'numeric',month:'long'}),[['d','Wat eten we',w?.d||'','sel',[['','Niets gepland'],...S.dishes.map(d=>[d.id,`${d.n}, ${d.min} min`])]],['w','Wie kookt',w?.w||'s','sel',WHO()]],f=>act('Weekmenu en boodschappen bijgewerkt',()=>{f.d?S.week[k]={d:f.d,w:f.w}:delete S.week[k]}))},
 fill(){if(!S.dishes.length)return toast('Voeg eerst een gerecht toe');act('De week is gevuld',()=>{let b=[];days().forEach((k,i)=>{if(!i&&S.week[k])return;if(busy(k).length)return delete S.week[k];const now=S.week[today()]?.d;if(!b.length)b=S.dishes.filter(d=>d.id!=now||S.dishes.length==1).sort(()=>Math.random()-.5);S.week[k]={d:b.pop().id,w:late(k)=='a'?'b':late(k)=='b'?'a':i%2?'b':'a'}})})},
 got(...id){id=id.join(':');act('',()=>{S.got[id]?delete S.got[id]:S.got[id]=1})},
 pick(m,...id){pickSheet(m,id.join(':'))},
 take(i){const x=CAT.find(y=>y[0]==i),p=prod(x),[m,id]=pickFor;if(m=='add'){const o=S.extra.find(e=>e.ah?.i==p.i);act('',()=>o?o.k=(o.k||1)+1:S.extra.push({id:uid(),n:p.n,k:1,ah:p}));$('pmsg').textContent=`${p.n} staat op de lijst${o?`, nu ${o.k} keer`:''}`;$('pq').value='';results();$('pq').focus()}
  else{$('sheet').close();act('Product gewijzigd',()=>{if(m=='x')Object.assign(S.extra.find(e=>e.id==id),{ah:p,n:p.n});else for(const d of S.dishes)for(const g of d.ing)if(g.n.toLowerCase()==id.toLowerCase())g.ah=p})}},
 loose(){const n=$('pq').value.trim();act('',()=>S.extra.push({id:uid(),n,k:1,ah:null}));$('pmsg').textContent=n+' staat op de lijst';$('pq').value='';results();$('pq').focus()},
 bought(){act('Boodschappen opgeruimd',()=>{for(const k of days()){const w=S.week[k],d=w&&!w.ok&&dish(w.d);if(d&&d.ing.length&&d.ing.every(i=>S.got[gid(i)]))w.in=1}
  S.extra=S.extra.filter(e=>!S.got[e.id]);const left=new Set(groceries().map(g=>g.id));for(const k in S.got)if(!left.has(k))delete S.got[k]})},
 uncheck(){act('Vinkjes weggehaald',()=>S.got={})}, rmextra(id){if($('sheet').open)$('sheet').close();act('Verwijderd',()=>drop(S.extra,id))},
 newdish(){dishForm()}, editdish(id){dishForm(dish(id))},
 chore(id){const c=S.chores.find(x=>x.id==id);act(c.n+' gedaan',()=>c.last=today())},
 newchore(k){choreForm(null,k)}, editchore(id){choreForm(S.chores.find(x=>x.id==id))},
 task(p,t){const x=whole(S).find(q=>q.id==p).tasks.find(q=>q.id==t);act(x.done?'':x.n+' klaar',()=>x.done=!x.done)},
 newtask(p,i){taskForm(whole(S).find(q=>q.id==p),null,+i)}, edittask(p,t){p=whole(S).find(q=>q.id==p);taskForm(p,p.tasks.find(q=>q.id==t))},
 newproj(){projForm()}, editproj(id){projForm(whole(S).find(x=>x.id==id))}, proj(id){cur=id;render()},
 paid(w){const k=today().slice(0,7);act('',()=>{const o=S.paid[k]||={};o[w]?delete o[w]:o[w]=1})},
 joint(){const J=S.joint,base=sum(S.fix)+S.goals.reduce((n,g)=>n+(+g.m||0),0);
  sheet('Inleg afspreken',[['m','Speling per maand',nl(J.m),'num'],['a','Inleg '+S.names.a,nl(J.a),'num'],['b','Inleg '+S.names.b,nl(J.b),'num']],f=>act('Inleg bewaard',()=>S.joint={a:num(f.a),b:num(f.b),m:num(f.m)}));
  const F=$('sheet').querySelector('form'),L=F.querySelectorAll('label');
  F.querySelector('h2').insertAdjacentHTML('afterend',`<p class="soft" style="margin-top:6px">Vaste lasten en sparen samen: ${eur(base)}</p>`);
  L[0].insertAdjacentHTML('afterend',`<p id="jt" style="margin-top:14px;font-weight:600" role="status"></p><div class="acts" style="margin-top:8px"><button type="button" class="btn alt" data-a="half">Ieder de helft</button><button type="button" class="btn alt" data-a="ratio">Naar salaris</button></div><div id="sal" hidden><label>Netto salaris ${esc(S.names.a)}<input id="sa" inputmode="decimal" autocomplete="off"></label><label>Netto salaris ${esc(S.names.b)}<input id="sb" inputmode="decimal" autocomplete="off"></label><p class="soft" style="margin-top:8px">Alleen om te rekenen. Jullie salarissen worden niet bewaard.</p></div>`);
  const want=()=>base+num(F.elements.m.value),say=()=>{const d=num(F.elements.a.value)+num(F.elements.b.value)-want();$('jt').textContent=`Samen nodig: ${eur(want())}. `+(Math.abs(d)<.5?'Dat klopt precies.':d<0?`Nog ${eur(-d)} te verdelen.`:`${eur(d)} meer dan nodig.`)};
  calc={half(){split(.5)},ratio(){$('sal').hidden=false;$('sa').focus()}};
  const split=q=>{const w=want(),x=Math.round(w*q*100)/100;F.elements.a.value=nl(x);F.elements.b.value=nl(Math.round((w-x)*100)/100);say()};
  F.addEventListener('input',e=>{const x=num($('sa').value),y=num($('sb').value);if((e.target.id=='sa'||e.target.id=='sb'||e.target.name=='m')&&x&&y)split(x/(x+y));else say()});say()},
 half(){calc.half()}, ratio(){calc.ratio()},
 newgoal(){goalForm()}, editgoal(id){goalForm(S.goals.find(x=>x.id==id))},
 newmoney(k){moneyForm(k)}, editmoney(k,id){moneyForm(k,S[k].find(x=>x.id==id))},
 set(){settings()}, share(){shareSheet()}, sql(){copy(SQL,'De SQL is gekopieerd')}, copycode(){copy(pack(conf),'Koppelcode gekopieerd')},
 calnow(){$('sheet').close();evAt=0;agendaHaal(1)},
 backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'thuis',S})],{type:'application/json'}));a.download=`thuis-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)},
 restore(){$('file').click()},
 leave(){sheet('Deze telefoon loskoppelen?',[],()=>{},null);$('sheet').querySelector('h2').insertAdjacentHTML('afterend',`<p style="margin-top:8px">Alles verdwijnt van deze telefoon. Je partner en de database houden het. Zonder koppelcode kom je er niet meer in.</p>${out.size&&conf?'<p class="err">Er zijn wijzigingen die nog niet gedeeld zijn. Die gaan verloren.</p>':''}`);$('sheet').querySelector('.btn').outerHTML='<button type="button" class="btn" data-a="wipe">Loskoppelen</button>'},
 wipe(){for(const k of[KEY,CONF,AGENDA])write(k,null);location.hash='';location.reload()},
 fresh(){S=seed();flat(S).forEach((_,p)=>mark(p));save();begin()}, code(){joinSheet()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){const[n,...r]=b.dataset.a.split(':');A[n](...r)}else if(e.target==$('sheet')&&!/share|join/.test($('sheet').firstElementChild?.dataset.f))$('sheet').close()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(FORMS[f.dataset.f])return;
  if(f.dataset.f=='pick'){if(pickFor[0]=='x'){const k=Math.max(1,Math.round(num($('pk').value)));$('sheet').close();act('Aantal bewaard',()=>S.extra.find(e=>e.id==pickFor[1]).k=k)}}
  else{const v=Object.fromEntries([...new FormData(f)].map(([k,x])=>[k,x.trim()]));if('n'in v&&!v.n)return;$('sheet').close();done(v)}});
addEventListener('hashchange',route);
// ---- instellingen en koppelen ----
let SQL='';
const getSQL=()=>fetch('database.sql').then(r=>r.text()).then(t=>SQL=t).catch(()=>{});
const copy=async(t,m)=>{try{await navigator.clipboard.writeText(t);toastIn(m)}catch{toastIn('Kopiëren lukt niet')}};
const toastIn=m=>{const e=$('smsg');if(e){e.textContent=m}else toast(m)};
function custom(html){$('sheet').innerHTML=html;if(!$('sheet').open)$('sheet').showModal()}
function settings(){custom(`<form data-f="settings"><h2 style="margin:0">Instellingen</h2>
  <label>Eerste naam<input name="a" value="${esc(S.names.a)}" required></label><label>Tweede naam<input name="b" value="${esc(S.names.b)}" required></label>
  ${conf?`<label>Link van jullie gedeelde agenda<input name="cal" value="${esc(S.cal)}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="webcal://"></label><p class="soft" style="margin-top:6px">In Agenda: tik op Agenda’s, dan op de i naast jullie agenda, zet Openbare agenda aan en kies Deel link.${evState?' '+esc(evState)+'.':''}</p>`:''}
  <p class="err" id="serr" role="alert"></p><div class="acts"><button class="btn">Bewaar</button><button type="button" class="btn alt" data-a="close">Annuleer</button></div>
  <h2>Samen delen</h2>${conf?`<p class="soft">${state?esc(state):out.size?'Bezig met delen':'Alles is gedeeld'}</p><div class="acts"><button type="button" class="btn alt" data-a="copycode">Kopieer koppelcode</button></div><p class="soft" style="margin-top:8px">Hiermee kan je partner meedoen. Behandel hem als een wachtwoord en bewaar hem ook in Wachtwoorden. Raken jullie hem allebei kwijt, dan is de inhoud niet meer te openen.</p>`:'<p class="soft">Nog alleen op deze telefoon.</p><div class="acts"><button type="button" class="btn alt" data-a="share">Samen delen</button></div>'}
  <p id="smsg" role="status" style="font-weight:600;margin-top:8px"></p>
  <h2>Back-up</h2><p class="soft">Een leesbaar bestand met alles erin, ook jullie bedragen.</p><div class="acts"><button type="button" class="btn alt" data-a="backup">Bewaar back-up</button><button type="button" class="btn alt" data-a="restore">Zet terug</button></div><input type="file" id="file" accept="application/json,.json" hidden>
  <div class="acts"><button type="button" class="del" style="margin:0" data-a="leave">Deze telefoon loskoppelen</button></div></form>`)}
function shareSheet(){getSQL();custom(`<form data-f="share"><h2 style="margin:0">Samen delen</h2><p class="soft" style="margin-top:6px">Eén keer instellen, door één van jullie.</p>
  <div class="step"><b>Maak een gratis project op supabase.com</b><p class="soft">Kies een regio in Europa. Een betaalkaart is niet nodig.</p></div>
  <div class="step"><b>Open daar SQL Editor, plak dit en kies Run</b><div class="acts" style="margin-top:8px"><button type="button" class="btn alt" data-a="sql">Kopieer de SQL</button></div></div>
  <div class="step"><b>Vul de twee gegevens van het project in</b><p class="soft">Ze staan bij Project Settings, onder API Keys en Data API. Neem de publishable key, nooit de secret key.</p>
  <label>Project-URL<input name="url" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://abc.supabase.co"></label><label>Publishable key<input name="key" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sb_publishable_"></label></div>
  <p id="smsg" role="status" style="font-weight:600;margin-top:12px"></p><p class="err" id="serr" role="alert"></p><div class="acts"><button class="btn">Verbind</button><button type="button" class="btn alt" data-a="close">Later</button></div></form>`)}
function joinSheet(){custom(`<form data-f="join"><h2 style="margin:0">Meedoen met je partner</h2><p class="soft" style="margin-top:6px">Je partner vindt de code bij Instellingen, onder Samen delen.</p><label>Koppelcode<textarea class="code" name="code" rows="6" required autocapitalize="off" spellcheck="false"></textarea></label><p class="err" id="serr" role="alert"></p><div class="acts"><button class="btn">Doe mee</button><button type="button" class="btn alt" data-a="close">Annuleer</button></div></form>`)}
const FORMS={
  settings(v){let cal=S.cal;if('cal'in v){cal=calLink(v.cal);if(v.cal&&!cal)throw new Error('Dit is geen openbare iCloud-agendalink. Hij begint met webcal://p.')}
    const nw=cal!==S.cal;$('sheet').close();act('Bewaard',()=>{S.names={a:v.a,b:v.b};S.cal=cal});if(nw){EV=[];evState='';agendaHaal(1)}},
  async share(v){const url=cleanUrl(v.url);if(!url)throw new Error('De project-URL klopt niet. Hij eindigt op .supabase.co.');
    let role='';try{role=JSON.parse(atob(v.key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role}catch{}
    if(/^sb_secret_/.test(v.key)||role==='service_role')throw new Error('Dit is de geheime sleutel. Gebruik de publishable key.');
    const c={url,key:v.key,code:newCode()},l=await open(c);
    try{await l.begin()}catch(e){throw new Error(/al in gebruik/.test(e.message)?'Deze database hoort al bij een huishouden. Gebruik de koppelcode.':e.status===404?'De SQL is nog niet uitgevoerd in dit project.':e.status===401?'De sleutel klopt niet.':'Verbinden lukt niet. Controleer de URL en je internet.')}
    conf=c;link=l;rev=0;write(CONF,c);flat(S).forEach((_,p)=>mark(p));save();await sync();render();settings()},
  async join(v){const c=unpack(v.code),l=await open(c);let r;try{r=await l.pull(0)}catch(e){throw new Error(e.status?'Deze koppelcode hoort niet bij deze database.':'Geen verbinding. Probeer het zo nog eens.')}
    const n=blank();r.got.forEach(([p,x])=>put(n,p,x));conf=c;link=l;S=n;rev=r.rev;out.clear();write(CONF,c);save();$('sheet').close();begin()}
};
document.addEventListener('submit',async e=>{const f=e.target,n=f.dataset.f;if(!FORMS[n])return;const b=f.querySelector('.btn:not([type=button])');b.disabled=true;$('serr').textContent='';
  try{await FORMS[n](Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,String(v).trim()])))}catch(x){if($('serr'))$('serr').textContent=x.message}b.disabled=false});
document.addEventListener('change',async e=>{if(e.target.id!='file'||!e.target.files[0])return;
  try{const j=JSON.parse(await e.target.files[0].text());if(j.app!='thuis'||!Array.isArray(j.S?.dishes))throw 0;$('sheet').close();act('Back-up teruggezet',()=>{S={...blank(),...j.S}})}catch{toastIn('Dit is geen back-up van Thuis')}});

// ---- starten ----
function hello(){const ios=/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone;
  document.querySelector('nav').hidden=true;$('app').innerHTML=`<div class="hello"><div class="in" style="text-align:center">${plate('taco',1)}<h1>Thuis</h1><p style="margin-top:8px">Eten, huis, plannen en geld. Samen bijgehouden.</p>
  ${ios?'<p style="margin-top:18px"><b>Zet Thuis eerst op je beginscherm</b><br>Tik op Deel en kies Zet op beginscherm. Open hem daarna vanaf daar, anders begin je opnieuw.</p>':''}
  <div class="acts"><button class="btn" data-a="fresh">Nieuw begin</button><button class="btn alt" data-a="code">Ik heb een koppelcode</button></div></div></div>`}
function begin(){document.querySelector('nav').hidden=false;route();getCat();const c=read(AGENDA);if(c&&c.cal===S.cal)EV=c.EV;sync().then(()=>agendaHaal())}
let shown=today();
document.addEventListener('visibilitychange',()=>{if(document.hidden||!S)return;if(shown!=today()){shown=today();mon=sel=null;render()}sync();agendaHaal()});
addEventListener('online',()=>sync());
setInterval(()=>{if(!document.hidden&&S){sync();agendaHaal()}},5000);
const kept=read(KEY);conf=read(CONF);
if(kept?.S){S={...blank(),...kept.S};rev=kept.rev||0;(kept.out||[]).forEach(mark);begin()}else hello();
navigator.storage?.persist?.();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
