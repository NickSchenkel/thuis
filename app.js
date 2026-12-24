import {flat,put,whole,open,pack,unpack,cleanUrl,newCode} from './sync.js?v=5';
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
const rel=n=>n<-13?`${Math.round(-n/7)} weken geleden`:n<-1?`${-n} dagen geleden`:n==-1?'gisteren':n==0?'vandaag':n==1?'morgen':n<14?`over ${n} dagen`:`over ${Math.round(n/7)} weken`;

// ---- Albert Heijn: producten uit de open dataset van Checkjebon (MIT), peildatum hieronder ----
let ahDate='', CM=new Map();
const SEEDAH={"spitskool":[239451,"AH Spitskool","per stuk",1.65],"wortel":[221495,"AH Wortelen","500 g",1.09],"limoen":[231211,"AH Limoen","per stuk",0.69],"kipfilet":[589121,"AH Kipfiletreepjes","500 g",7.49],"kwark":[63453,"AH Magere kwark","500 g",1.49],"mini-tortilla’s":[164955,"AH Tortilla naturel wraps mini","232 g",1.19],"gochujang":[518431,"Sempio Gochujang korean chilli paste vegan","250 g",2.69],"komkommer":[54074,"AH Komkommer","per stuk",0.85],"avocado":[169797,"AH Avocado","per stuk",1.35],"mango":[93224,"AH Mango","per stuk",1.99],"zalm":[135757,"AH Zalmfilet","250 g",4.59],"edamame":[585659,"AH Terra Edamame","200 g",1.59],"sushirijst":[583715,"AH Sushi rijst","500 g",2.49],"ui":[525847,"AH Gele uien","3 stuks",0.89],"gember":[104818,"AH Biologisch Gember","150 g",2.19],"tomatenblokjes":[30851,"AH Tomatenblokjes","400 g",0.59],"basmatirijst":[80148,"AH Basmatirijst","400 g",1.49],"broccoli":[4177,"AH Broccoli","500 g",1.05],"paprika":[4117,"AH Paprika rood","per stuk",0.79],"garnalen":[523283,"AH Garnalen","200 g",5.49],"noedels":[597626,"AH Eiernoedels","250 g",2.79],"cherrytomaten":[4137,"AH Cherrytomaten","250 g",1.05],"basilicum":[41172,"AH Basilicum","15 g",1.19],"burrata":[560692,"AH Burrata 50+","250 g",1.99],"rigatoni":[173138,"Grand' Italia Rigatoni tradizionali","500 g",1.99],"citroen":[230708,"AH Citroen","per stuk",0.69],"rode linzen":[469879,"AH Terra Biologisch rode linzen","500 g",1.99],"kokosmelk":[317636,"Go-Tan Kokosmelk","400 ml",2.39],"eieren":[1521,"AH Scharreleieren M","6 stuks",2.49],"feta":[462469,"AH Griekse feta","200 g",2.35],"Koffiebonen":[161536,"Perla Huisblends Goud koffiebonen","500 g",8.99],"Vaatwastabletten":[479596,"AH Classic vaatwastablet","60 stuks",3.75]};
let CAT=null, catWait=null;
const getCat=()=>catWait||=(fetch('ah.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{ahDate=j.datum;CM=new Map(j.p.map(x=>[x[0],x]));CAT=j.p.map(x=>[...x,x[1].toLowerCase()]);matchAll();if(S&&!$('sheet').open)render();return CAT}).catch(()=>{catWait=null;return null}));
// Eigen korte bereidingen voor de gerechten waarmee je begint.
const STEPS={
'Koreaanse kiptaco’s':'Snijd de spitskool en wortel in dunne reepjes. Meng ze met het sap van een halve limoen en een snuf zout.\nBak de kip in 8 tot 10 minuten goudbruin en gaar.\nRoer de gochujang met een scheutje water door de kip en laat 1 minuut pruttelen.\nMeng de kwark met wat limoensap en zout.\nWarm de tortilla’s kort op in een droge pan en vul ze met kool, kip en saus.',
'Poké bowl met zalm':'Spoel de rijst tot het water helder is en kook hem volgens het pak. Laat iets afkoelen.\nKook de edamame volgens het pak.\nBak de zalm rondom gaar en trek hem in stukken.\nSnijd komkommer, avocado en mango in blokjes.\nVerdeel de rijst over twee kommen en leg alles erop.',
'Butter chicken':'Fruit de ui met geraspte gember in 5 minuten zacht.\nBak de kip in 5 minuten rondom bruin.\nVoeg de tomatenblokjes en kerriekruiden naar smaak toe. Laat 15 minuten zacht pruttelen tot de kip gaar is.\nKook intussen de rijst.\nHaal de pan van het vuur en roer de kwark erdoor, zodat hij niet schift.',
'Garnalen uit de wok':'Kook de noedels volgens het pak en spoel ze koud af.\nRoerbak de broccoli 4 minuten met een scheutje water.\nVoeg paprika, gember en edamame toe en bak 3 minuten mee.\nBak de garnalen 2 tot 3 minuten mee, tot ze roze en gaar zijn.\nSchep de noedels erdoor en maak op smaak met sojasaus.',
'Pasta met geroosterde tomaat':'Verwarm de oven op 200 graden.\nRooster de tomaten 20 minuten met olijfolie, zout en peper.\nKook de pasta volgens het pak en bewaar een kop kookvocht.\nMeng pasta en tomaten met een scheut kookvocht.\nScheur de burrata erover en maak af met basilicum.',
'Linzensoep met citroen':'Fruit de ui en wortel 5 minuten.\nSpoel de linzen af en voeg ze toe met 800 ml bouillon.\nLaat 20 minuten zacht koken tot de linzen gaar zijn.\nRoer de kokosmelk erdoor en pureer de soep als je dat lekker vindt.\nMaak op smaak met citroensap en zout.',
'Shakshuka met feta':'Bak ui en paprika in 10 minuten zacht.\nVoeg de tomatenblokjes met komijn en paprikapoeder toe en laat 10 minuten inkoken.\nMaak kuiltjes en breek de eieren erin.\nLeg een deksel op de pan en gaar 6 tot 8 minuten.\nVerkruimel de feta erover.'};
const stepsOf=d=>(d.steps??STEPS[d.n]??'').split('\n').map(x=>x.trim()).filter(Boolean);
const price=ah=>CM.get(ah.i)?.[3]??ah.p;
const prod=x=>({i:x[0],n:x[1],s:x[2],p:x[3]});
function rawAH(q,max=30){
  const w=q.toLowerCase().replace(/[^\p{L}\d ]/gu,' ').split(/\s+/).filter(Boolean);if(!CAT||!w.length)return[];
  const out=[];
  for(const x of CAT){let sc=0,ok=1;const words=x[4].split(/[^\p{L}\d]+/u);
    for(const t of w){const st=t.length>4?t.replace(/(en|s|e)$/,''):t;
      if(words.some(y=>y==t||y==t+'en'||y==t+'s'||y==st))sc+=0;else if(t.length>3&&words.some(y=>y.endsWith(t)||y.endsWith(st)))sc+=7;else if(words.some(y=>y.startsWith(st)))sc+=12;else if(t.length>3&&x[4].includes(st))sc+=34;else{ok=0;break}}
    if(ok){const rest=words.filter(y=>y&&!/^(ah|biologisch|terra|verse?|scharrel|per|stuks?)$/.test(y)).length-w.length;out.push([sc+Math.max(0,rest)*6+x[1].length*.15+(x[1].startsWith('AH ')?0:7)+(/biologisch|terra/i.test(x[1])?2.5:0),x])}}
  return out.sort((a,b)=>a[0]-b[0]).slice(0,max).map(o=>prod(o[1]));
}
// Wat jullie bedoelen met een gewoon boodschappenwoord.
const MEAN={"melk":"halfvolle melk","brood":"vloerbrood volkoren heel","kaas":"jong belegen plakken","gehakt":"rundergehakt","koffie":"filterkoffie","wc papier":"toiletpapier 3-laags","wc-papier":"toiletpapier 3-laags","toiletpapier":"toiletpapier 3-laags","banaan":"bananen","bananen":"bananen","boter":"roomboter ongezouten","zout":"jozo zout","peper":"zwarte peper","suiker":"kristalsuiker","bloem":"tarwebloem","olie":"zonnebloemolie","rijst":"witte rijst","pasta":"penne","kip":"kipfilet","ei":"scharreleieren","eieren":"scharreleieren","eitjes":"scharreleieren","kwark":"magere kwark","yoghurt":"griekse yoghurt","appel":"elstar","appels":"elstar","aardappel":"aardappelen kruimig","sla":"ijsbergsla","bier":"pils","cola":"cola zero","thee":"thee english","keukenpapier":"keukenpapier","afwasmiddel":"afwasmiddel","wasmiddel":"wasmiddel","tandpasta":"tandpasta","mais":"mais","bouillon":"bouillonblokjes","sojasaus":"ketjap","pindakaas":"pindakaas","vuilniszakken":"vuilniszakken","shampoo":"shampoo","water":"mineraalwater","chips":"chips naturel","ham":"achterham","gloeilamp":"led lamp"};
function findAH(q,max=30){const m=MEAN[q.toLowerCase().trim()],a=m?rawAH(m,8):[],on=new Set(a.map(x=>x.i));return[...a,...rawAH(q,max).filter(x=>!on.has(x.i))].slice(0,max)}
function matchAll(){if(!S)return;const open=i=>i.ah===undefined;
  if(allIng().some(open))act('',()=>{for(const i of allIng())if(open(i))i.ah=SEEDAH[i.n]?prod(SEEDAH[i.n]):findAH(i.n,1)[0]||null})}
// inhoud van een verpakking, om het aantal te berekenen
function size(t){t=t.toLowerCase().replace(/(\d),(\d)/g,'$1.$2');if(/^per (stuk|bos)/.test(t))return[1,'st'];
  let m=/(?:([\d.]+) x )?([\d.]+) ?(kg|gram|g|ml|cl|l|stuks?|st)\b/.exec(t);if(!m)return null;const k={kg:1000,l:1000,cl:10}[m[3]]||1;
  return[(+m[1]||1)*m[2]*k,/^(kg|g)/.test(m[3])?'g':/^(l|ml|cl)$/.test(m[3])?'ml':'st']}
const need=(q,u)=>u=='kg'?[q*1000,'g']:u=='g'?[q,'g']:u=='l'?[q*1000,'ml']:u=='ml'?[q,'ml']:u?null:[q,'st'];
function packs(ah,q,u){if(!q)return 1;if(/^(blik|pak|bos|zak|pot)$/.test(u))return Math.ceil(q);const z=size(ah.s),n=need(q,u);return z&&n&&z[1]==n[1]?Math.max(1,Math.ceil(n[0]/z[0]-.05)):1}
const dishCost=d=>d.ing.reduce((t,i)=>{if(!i.ah)return t;const z=size(i.ah.s),n=i.q?need(i.q,i.u):null;return t+price(i.ah)*(z&&n&&z[1]==n[1]?n[0]/z[0]:/blik/.test(i.u)?i.q:1)},0);

// ---- voorbeelddata ----
const AISLES=['Groente en fruit','Vlees, vis en vega','Zuivel en eieren','Voorraadkast','Overig'];
const UNIT={gram:'g',gr:'g',g:'g',kilo:'kg',kg:'kg',ml:'ml',milliliter:'ml',liter:'l',l:'l',dl:'dl',blik:'blik',blikje:'blik',blikken:'blik',blikjes:'blik',bos:'bos',bosje:'bos',pak:'pak',pakje:'pak',pakken:'pak',pakjes:'pak',zak:'zak',zakje:'zak',pot:'pot',potje:'pot',el:'el',eetlepel:'el',eetlepels:'el',tl:'tl',theelepel:'tl',theelepels:'tl',teen:'teen',teentje:'teen',teentjes:'teen',tenen:'teen',snuf:'snuf',snufje:'snuf',handje:'handje',plak:'plak',plakken:'plak',plakjes:'plak',stuks:'',stuk:''};
const parse=t=>String(t||'').split('\n').map(l=>l.replace(/^[\s•*\-–]+/,'').trim()).filter(Boolean).map(l=>{l=l.replace(/(\d?)\s*([½¼¾])/g,(_,n,f)=>(+n||0)+({'½':.5,'¼':.25,'¾':.75})[f]+'').replace(/(\d+)\s*[-–]\s*(\d+)(?=\s)/,'$2');
  const m=/^([\d.,]+)?\s*(.*)$/.exec(l);let q=m[1]?parseFloat(m[1].replace(',','.'))||0:0,n=m[2],u='';const w=/^([a-zA-Z]+)\.?\s+(.+)$/.exec(n);if(w&&w[1].toLowerCase()in UNIT&&(q||!/^(l|g|stuk|bos|pot)$/i.test(w[1]))){u=UNIT[w[1].toLowerCase()];n=w[2]}if(u=='dl'){u='ml';q*=100}return{n:n||l,q,u}});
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
function blank(){return{v:3,names:{a:'Nick',b:'Partner'},dishes:[],week:{},got:{},stock:{},often:{},extra:[],chores:[],projects:[],joint:{a:0,b:0,m:0},paid:{},fix:[],goals:[],cal:''}}

// ---- opslag op dit toestel, en versleuteld delen ----
const KEY='thuis-1', CONF='thuis-koppeling', AGENDA='thuis-agenda';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const write=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let S=null, out=new Map(), rev=0, conf=null, link=null, state='', busySync=false, again=false, tick=0;
let ME=read('thuis-ik')||'';
const you=(w,verb,both)=>w=='s'?both:w==ME?'jij '+verb:`${esc(S.names[w])} ${verb}`;
let sub='week', tab='vandaag', undo=null, tt, cur=null;
const save=()=>{if(!write(KEY,{S,out:[...out.keys()],rev}))state='Bewaren op deze telefoon lukt niet. De opslag is misschien vol.'};
const mark=p=>out.set(p,++tick);
function changes(a,b){const l=[];for(const[p,v]of b)if(a.get(p)!==v)l.push([p,a.get(p)]);for(const p of a.keys())if(!b.has(p))l.push([p,a.get(p)]);return l}
// Alleen wat echt verandert gaat naar de ander, en Herstel draait alleen jouw eigen stap terug.
function act(msg,fn){const a=flat(S);try{fn()}catch(e){console.warn(e);for(const[p,v]of changes(a,flat(S)))put(S,p,v&&JSON.parse(v));toast('Dit is net al verwijderd');render();return}
  const l=changes(a,flat(S));l.forEach(([p])=>mark(p));save();render();if(msg&&(l.length||$('toast').hidden))toast(msg,l);if(l.length)sync()}
function toast(msg,old){undo=old&&old.length?old:null;$('toast').innerHTML=`<span>${esc(msg)}</span>`+(undo?'<button data-a="undo">Herstel</button>':'');$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5000)}
async function sync(){
  if(!conf||!S)return;if(busySync){again=true;return}busySync=true;const was=state;
  try{
    link||=await open(conf);
    if(out.size){const sent=new Map(out),f=flat(S);await link.push([...sent.keys()].map(p=>[p,f.has(p)?JSON.parse(f.get(p)):null]));for(const[p,n]of sent)if(out.get(p)===n)out.delete(p);save()}
    const r=await link.pull(rev),a=JSON.stringify(S),old=flat(S);
    for(const[p,v]of r.got)if(!out.has(p))put(S,p,v);
    if(r.rev!==rev){rev=r.rev;save()}
    state='';if(a!==JSON.stringify(S)||was){render();news(old)}
  }catch(e){state=e.message==='onbekende code'?'Deze koppelcode hoort niet bij deze database.':e.status?'Delen lukt nu niet. De database geeft een fout.':'Geen verbinding. Wijzigingen worden later gedeeld.';if(state!==was)render()}
  busySync=false;if(again){again=false;sync()}
}
// Vertel kort wat de ander net deed, alleen als dat zeker is.
function news(old){if(!ME||!$('toast').hidden||$('sheet').open)return;const l=[],o=S.names[ME=='a'?'b':'a'];
  for(const[p,v]of flat(S)){if(old.get(p)===v)continue;const x=JSON.parse(v);if(!x||!x.by||x.by==ME)continue;const k=p.slice(2),was=old.has(p)?JSON.parse(old.get(p)):null;
    if(p[0]=='x'&&!was)l.push(`${o} zette ${nm(x)} op de lijst`);else if(p[0]=='w'&&k>=today()&&was?.d!=x.d&&dish(x.d))l.push(`${o} koos ${dish(x.d).n} voor ${rel(diff(today(),k))}`);else if(p[0]=='c'&&was&&was.last!=x.last)l.push(`${o} deed: ${x.n.toLowerCase()}`)}
  if(l.length)toast(l.length==1?l[0]:`${l[0]} en deed nog ${l.length-1} ${l.length==2?'ding':'dingen'}`)}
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
const EASYART={rest:()=>'<rect x="56" y="66" width="88" height="68" rx="12" fill="#9fc6ee"/><rect x="50" y="56" width="100" height="18" rx="9" fill="#2546c8"/><path d="M68 90h64v22a10 10 0 0 1-10 10H78a10 10 0 0 1-10-10Z" fill="#e8762c"/><circle cx="84" cy="100" r="6" fill="#ffe3bd"/><circle cx="112" cy="106" r="6" fill="#3f8f4f"/>',
 haal:()=>'<path d="M58 72h84l-8 66H66Z" fill="#d59a55"/><path d="M58 72h84l-3 24H61Z" fill="#b97d3c"/><path d="M82 72V60a18 18 0 0 1 36 0v12" fill="none" stroke="#8a5a28" stroke-width="6"/><circle cx="100" cy="114" r="12" fill="#d1361f"/>'};
const plate=(k,big)=>`<svg viewBox="${big?'0 0 200 200':'10 10 180 180'}" aria-hidden="true">${big?'<g transform="rotate(-7 100 100)"><rect x="14" y="14" width="172" height="172" rx="5" fill="#fff"/>'+[30,46,154,170].map(p=>`<path d="M${p} 14V186M14 ${p}H186" stroke="#2546c8" stroke-width="7" opacity=".62"/>`).join('')+'</g><circle cx="104" cy="107" r="80" fill="#1b1830" opacity=".2"/>':''}<circle cx="100" cy="100" r="80" fill="#fff"/><circle cx="100" cy="100" r="79" fill="none" stroke="#d9d6e2" stroke-width="2"/><circle cx="100" cy="100" r="66" fill="#eceaf2"/>${(FOOD[k]||EASYART[k]||FOOD.bowl)()}</svg>`;

// ---- afgeleide gegevens ----
// Niet elke avond wordt er gekookt. Deze twee kosten geen boodschappen.
const EASY={_rest:{id:'_rest',n:'Restjes',art:'rest',min:10,e:0,ing:[],easy:1},_haal:{id:'_haal',n:'Afhalen of bestellen',art:'haal',min:0,e:0,ing:[],easy:1}};
const dish=id=>EASY[id]||S.dishes.find(d=>d.id===id);
// Beginnen beide namen met dezelfde letter, dan twee letters: Ni en No.
const ini=w=>{const a=(S.names[w]||'?').trim(),b=(S.names[w=='a'?'b':'a']||'').trim();return a[0]?.toUpperCase()!==b[0]?.toUpperCase()?a[0].toUpperCase():a[0].toUpperCase()+(a[1]||'').toLowerCase()};
const ava=w=>`<span class="ava ${w}" title="${w=='s'?'Samen':esc(S.names[w])}">${w=='s'?'S':esc(ini(w))}</span>`;
const whoName=w=>w=='s'?'samen':S.names[w];
const days=()=>Array.from({length:7},(_,i)=>plus(today(),i));
const due=c=>c.ev-diff(c.last,today());
const planCost=()=>plans().reduce((n,p)=>n+p.tasks.reduce((m,t)=>m+(+t.cost||0),0),0);
const sum=a=>a.reduce((n,x)=>n+(+x.v||0),0);
const busy=k=>EV.filter(e=>e.d==k&&(e.all?/vakantie|weekend|\bweg\b|hotel/i.test(e.n):e.f<'19:30'&&e.e>'18:00'&&!/dienst|werk/i.test(e.n)));
const late=k=>EV.some(e=>e.d==k&&/dienst|werk/i.test(e.n)&&e.f<'19:00'&&e.e>'18:00')?EV.some(e=>e.d==k&&/dienst|werk/i.test(e.n)&&e.n.includes(S.names.a))?'a':'b':'';
const evs=k=>EV.filter(e=>e.d==k).sort((a,b)=>a.f<b.f?-1:1);
// Thuis eten: jullie eigen keuze (h) gaat voor, dan een gekozen gerecht, en pas daarna de agenda.
const away=k=>{const w=S.week[k];return w?.h=='out'||(w?.h!='in'&&!(w&&dish(w.d))&&busy(k).length>0)};
const dayDish=k=>away(k)?undefined:dish(S.week[k]?.d);
const setDay=(k,o)=>{const h=S.week[k]?.h;S.week[k]={...(h?{h}:{}),...o,by:ME||undefined}}, clearDay=k=>{const h=S.week[k]?.h;if(h)S.week[k]={h};else delete S.week[k]};
const gid=i=>(i.ah?'ah'+i.ah.i:i.n.toLowerCase())+'|'+i.u;
// Wat er op een dag speelt, uit alle onderdelen samen.
const dayTasks=k=>whole(S).flatMap(p=>p.tasks.filter(t=>!t.done&&plus(p.key,t.off)==k).map(t=>[p,t])), dayKeys=k=>plans().filter(p=>p.key==k);
const LOS='los', plans=()=>whole(S).filter(p=>p.id!=LOS).sort((a,b)=>a.key<b.key?-1:1), loose=()=>whole(S).find(p=>p.id==LOS)?.tasks||[];
const dayChores=k=>S.chores.filter(c=>{const n=due(c);return k==today()?n<=0:plus(today(),n)==k});
const full=k=>dayKeys(k).length>0||dayTasks(k).length>1||!!late(k);
const eaters=w=>+w?.p||2, costOf=p=>p.tasks.reduce((m,t)=>m+(+t.cost||0),0), planOf=g=>g?.pid&&whole(S).find(p=>p.id==g.pid);
const wantOf=g=>{const p=planOf(g);return p&&costOf(p)?costOf(p):g.plan?planCost():+g.want||0}, byOf=g=>g.by&&planOf(g)?planOf(g).key.slice(0,7):g.by;
const buyTasks=()=>whole(S).flatMap(p=>p.tasks.filter(t=>t.buy?.length&&!t.done&&!t.got&&diff(today(),plus(p.key,t.off))<=7));
const allIng=()=>[...S.dishes.flatMap(d=>d.ing),...S.projects.flatMap(p=>p.tasks.flatMap(t=>t.buy||[]))];
const toIng=t=>{const known=new Map(allIng().map(i=>[i.n.toLowerCase(),i]));return parse(t).map(i=>({...i,a:known.get(i.n.toLowerCase())?.a??aisle(i.n),ah:known.get(i.n.toLowerCase())?.ah}))};
const ingText=l=>(l||[]).map(i=>[i.q?nl(i.q):'',i.u,i.n].filter(Boolean).join(' ')).join('\n');
const sk=i=>gid(i).split('|')[0]; // voorraad: 1 = altijd in huis, 2 = op, nu kopen
// Een eetlepel olie of een snuf zout hoef je niet elke week te kopen.
const inStock=i=>{const v=S.stock[sk(i)];return v==1||v==null&&(/^(el|tl|snuf)$/.test(i.u)||/^(zout|peper|water)$/i.test(i.n))};
const weekBudget=()=>{const v=sum(S.fix.filter(x=>/boodschap/i.test(x.n)));return v?v*12/52:0};
function groceries(only,hid){
  const m=new Map(),add=(l,label,f=1,shop)=>{for(const i of l){const id=gid(i),o=m.get(id)||{id,n:i.n,u:i.u,a:i.a??4,q:0,ah:i.ah,for:new Set()};if(shop&&!i.u)o.c=(o.c||0)+(i.q||1);else o.q+=i.q*f;o.for.add(label);m.set(id,o)}};
  for(const k of only?[only]:days()){const w=S.week[k],d=w&&!w.ok&&!w.in&&dayDish(k);if(d)add(d.ing,d.n,eaters(w)/2)}
  if(!only)for(const t of buyTasks())add(t.buy,t.n,1,1); // '4 pizza' bij een taak betekent vier verpakkingen
  for(const[id,o]of m)if(inStock(o)!=!!hid)m.delete(id);
  return[...m.values(),...(only||hid?[]:S.extra).map(e=>({id:e.id,n:e.n,q:e.k||1,u:'',a:aisle(e.n),x:1,ah:e.ah,for:new Set()}))].map(o=>({...o,k:o.x?o.q:(o.c||0)+(o.q||!o.c?o.ah?packs(o.ah,o.q,o.u):1:0)}));
}
const listCost=g=>g.reduce((t,x)=>t+(x.ah?price(x.ah)*x.k:0),0);
const cash=n=>'€ '+n.toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
// ---- bouwstenen ----
const IC={plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',right:'<path d="M9 5l7 7-7 7"/>',left:'<path d="M15 5l-7 7 7 7"/>',down:'<path d="M5 9l7 7 7-7"/>',find:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4 4"/>',swap:'<path d="M5 8h13l-3-3M19 16H6l3 3"/>',minus:'<path d="M5 12h14"/>',dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const chev='<span class="chev">'+ic('right')+'</span>';
const TICK=`<span class="tick">${ic('check')}</span>`;
const chk=(on,a,l)=>`<button class="chk" role="checkbox" aria-checked="${!!on}" aria-label="${esc(l)}" data-a="${a}">${TICK}</button>`;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const nm=x=>(x.ah?x.ah.n:x.n).replace(/^AH /,'');
const head=(t,h='')=>`<header class="top"><div class="in"><div class="bar"><div>${t}${state?`<span class="warn">${esc(state)}</span>`:''}</div><button class="duo" data-a="set" aria-label="Instellingen">${ava('a')}${ava('b')}</button></div>${h}</div></header>`;
const sec=(t,a,l,n)=>`<div class="sec"><h2>${t}${n!=null?`<small class="num">${n}</small>`:''}</h2>${a?`<button class="link ic1" data-a="${a}">${ic('plus')}${l}</button>`:''}</div>`;
const box=h=>`<div class="box">${h}</div>`;
const doneBox=t=>box(`<div class="done"><span>${ic('check')}</span>${t}</div>`);
const segs=(a,on,l,label)=>`<div class="seg" role="group" aria-label="${label}">${l.map(([k,n])=>`<button data-a="${a}:${k}" aria-pressed="${k==on}">${n}</button>`).join('')}</div>`;
const every=n=>({1:'elke dag',7:'elke week',14:'elke 2 weken',30:'elke maand',90:'elk kwartaal',365:'elk jaar'})[n]||`elke ${n} dagen`;
const emptyPlate=`<svg viewBox="0 0 200 200" aria-hidden="true"><g transform="rotate(-7 100 100)"><rect x="14" y="14" width="172" height="172" rx="5" fill="#fff"/>${[30,46,154,170].map(p=>`<path d="M${p} 14V186M14 ${p}H186" stroke="#2546c8" stroke-width="7" opacity=".62"/>`).join('')}</g><circle cx="104" cy="107" r="72" fill="#1b1830" opacity=".2"/><circle cx="100" cy="100" r="72" fill="#fff"/><circle cx="100" cy="100" r="71" fill="none" stroke="#d9d6e2" stroke-width="2"/><circle cx="100" cy="100" r="50" fill="#eceaf2"/><path d="M12 52v34q0 9 8 9v60M28 52v34q0 9-8 9M20 52v30" fill="none" stroke="#1b1830" stroke-width="5" stroke-linecap="round"/><path d="M181 155V52q-14 12-14 46h14" fill="none" stroke="#1b1830" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const boxPic='<svg viewBox="0 0 160 130" aria-hidden="true"><path d="M22 50L80 34l58 16v58l-58 18-58-18Z" fill="#d59a55"/><path d="M80 66v60l58-18V50Z" fill="#b97d3c"/><path d="M22 50l58 16 58-16-58-16Z" fill="#8a5a28"/><path d="M22 50L6 34l58-16 16 16Z" fill="#e8b472"/><path d="M138 50l16-16-58-16-16 16Z" fill="#dda562"/><path d="M92 24q4-18 18-16t10 20" fill="#3f8f4f"/><circle cx="66" cy="28" r="13" fill="#d1361f"/><path d="M40 78l18 5v14l-18-5Z" fill="#fff"/></svg>';
// Ieder raam is een klus. Groen is bij, oranje is aan de beurt.
function house(l){const n=Math.max(1,l.length),c=n<=4?2:n<=9?3:n<=16?4:5,r=Math.ceil(n/c),w=92/c,h=Math.min(w,62/r);
  return`<svg viewBox="0 0 136 132" role="img" aria-label="${l.filter(x=>due(x)<=0).length} van de ${l.length} klussen aan de beurt"><path d="M96 14h14v28H96z" fill="#d1361f"/><path d="M68 6L4 52h128Z" fill="#2546c8"/><path d="M16 50h104v82H16z" fill="#fff"/>${l.map((x,i)=>{const d=due(x),q=1-d/x.ev,cx=22+(i%c)*w,cy=57+Math.floor(i/c)*h;return`<rect x="${cx+2}" y="${cy+1.500}" width="${w-4}" height="${h-4}" rx="3" fill="${d<=0?'#e8611a':q>.7?'#f0bb2c':'#7ccb9b'}"/><path d="M${cx+w/2} ${cy+1.500}v${h-4}" stroke="#fff" stroke-width="2"/>`}).join('')}</svg>`}

// ---- schermen ----
const evRow=(e,l)=>`<div class="row"><span class="time num">${e.f||'dag'}</span><span class="g"><b>${esc(e.n)}</b><span class="soft">${cap([l,e.all?'hele dag':e.e=='24:00'?'tot middernacht':'tot '+e.e].filter(Boolean).join(', '))}</span></span></div>`;
let ptab='taken', mon=null, sel=null, openPh=new Map(), basket=false, showStock=false, onlyNow=false;
function agenda(){
  mon=mon||today().slice(0,7);sel=sel||today();const first=mon+'-01',pad=(dt(first).getDay()+6)%7,n=new Date(+mon.slice(0,4),+mon.slice(5),0).getDate();
  const tasks=k=>whole(S).flatMap(q=>q.tasks.filter(t=>plus(q.key,t.off)==k).map(t=>[q,t])),big=k=>plans().filter(q=>q.key==k);
  let c='<span></span>'.repeat(pad);
  for(let i=0;i<n;i++){const k=plus(first,i),e=evs(k).length,t=tasks(k).length,b=big(k).length;c+=`<button data-a="pday:${k}" aria-pressed="${k==sel}" class="${k==today()?'now':''} ${b?'kd':''}" aria-label="${fmt(k,{day:'numeric',month:'long'})}, ${e} afspraken, ${t+b} taken">${i+1}<i>${e?'<u></u>':''}${t||b?'<u class="t"></u>':''}</i></button>`}
  const e=evs(sel),t=tasks(sel),rows=big(sel).map(q=>`<div class="row"><span class="g"><b>${esc(q.kn)}</b><span class="soft">${esc(q.n)}</span></span></div>`).join('')+e.map(x=>evRow(x)).join('')+t.map(([q,x])=>taskRow(q,x)).join('')+(sel>=today()?dayChores(sel).map(choreRow).join(''):''),w=S.week[sel],md=dayDish(sel),plan=sel>=today()&&sel<=days()[6];
  const meal=md||plan?`<button class="row" data-a="${plan?'day:'+sel:'go:eten:week'}"><span class="mini">${dayPic(sel)}</span><span class="g"><b>${md?esc(md.n):away(sel)?'Niet thuis':'Nog geen eten gekozen'}</b><span class="soft">${md?md.easy?'Niet koken':`${md.min} min, ${you(w.w,'kookt','samen koken')}`:'Tik om te kiezen'}</span></span>${chev}</button>`:'';
  return`<div style="height:16px"></div>${box(`<div class="mon"><button data-a="mon:-1" aria-label="Vorige maand">${ic('left')}</button><h2>${cap(fmt(first,{month:'long',year:'numeric'}))}</h2><button data-a="mon:1" aria-label="Volgende maand">${ic('right')}</button></div>
  <div class="cal"><b>ma</b><b>di</b><b>wo</b><b>do</b><b>vr</b><b>za</b><b>zo</b>${c}</div><p class="soft leg"><u></u>Afspraak <u class="t"></u>Taak</p>`)}
  ${sec(cap(fmt(sel,{weekday:'long',day:'numeric',month:'long'})))}${box(rows+meal||'<div class="row"><span class="soft">Niets gepland</span></div>')}
  ${S.cal?(evState?`<p class="soft" style="margin:12px 4px">${esc(evState)}</p>`:''):`<div style="height:10px"></div>${box(`<button class="row" data-a="set"><span class="g"><b>Koppel jullie iOS-agenda</b><span class="soft">Dan staan afspraken hier en in het weekmenu</span></span>${chev}</button>`)}`}`}
const choreRow=c=>{const n=due(c),left=Math.max(0,Math.min(1,n/c.ev)),L=113;return`<div class="row"><button class="chk" data-a="chore:${c.id}" aria-label="${esc(c.n)} gedaan"><svg class="ring" viewBox="0 0 42 42"><circle cx="21" cy="21" r="18" stroke="var(--line)"/><circle cx="21" cy="21" r="18" stroke="var(--${n<=0?'late':left<.3?'mid':'ok'})" stroke-dasharray="${n<=0?L:left*L} ${L}"/></svg>${ic('check')}</button><button class="g" data-a="editchore:${c.id}"><b>${esc(c.n)}</b><span class="soft">${n>0?cap(rel(n)):n==0?'Vandaag':n==-1?'Sinds gisteren':`Al ${-n} dagen`}, ${every(c.ev)}${c.alt?', om en om':''}</span></button>${who(c.w)}</div>`};
const who=w=>w=='s'?`<span class="duo" title="Samen">${ava('a')}${ava('b')}</span>`:ava(w);
const taskRow=(p,t)=>{const k=plus(p.key,t.off),n=diff(today(),k);return`<div class="row ${t.done?'off':''}">${chk(t.done,`task:${p.id}:${t.id}`,t.n)}<button class="g" data-a="edittask:${p.id}:${t.id}"><b>${esc(t.n)}</b><span class="soft"${!t.done&&n<0?' style="color:var(--red)"':''}>${cap(t.done||n>13?short(k):n<0?'stond voor '+short(k):rel(n))}${t.cost?', '+eur(t.cost):''}${t.buy?.length&&!t.done?`, ${t.got?'spullen in huis':t.buy.length+' voor de lijst'}`:''}</span></button>${who(t.w)}</div>`};
const dayLines=k=>{const l=[...evs(k).map(e=>`<span class="ev">${e.f?`<span class="num">${e.f}</span>`:''}${esc(e.n)}</span>`),...dayKeys(k).map(p=>`<span class="ev pl">${esc(p.kn)}</span>`),...dayTasks(k).map(([,t])=>`<span class="ev pl">${esc(t.n)}</span>`)];return l.slice(0,3).join('')+(l.length>3?`<span class="ev pl">en nog ${l.length-3}</span>`:'')};
const ate=id=>Object.keys(S.week).filter(k=>S.week[k].d==id&&S.week[k].h!='out'&&k<today()).sort().pop()||'';
const dayPic=k=>{const d=dayDish(k);return d?plate(d.art):away(k)?`<span class="hole busy">${ic('minus')}</span>`:`<span class="hole">${ic('plus')}</span>`};
const V={
 vandaag(){
  const t=today(),w=S.week[t],d=dayDish(t),ch=S.chores.filter(c=>due(c)<=0).sort((a,b)=>due(a)/a.ev-due(b)/b.ev),
   ts=whole(S).flatMap(p=>p.tasks.filter(x=>!x.done&&diff(t,plus(p.key,x.off))<=7).map(x=>[p,x])).sort((a,b)=>plus(a[0].key,a[1].off)<plus(b[0].key,b[1].off)?-1:1),
   mine=w=>ME&&w!=ME&&w!='s'?1:0,all=[...ch.map(c=>[mine(c.w),choreRow(c)]),...ts.map(([p,x])=>[mine(x.w),taskRow(p,x)])].sort((a,b)=>a[0]-b[0]).map(x=>x[1]),short=groceries(t).filter(x=>!S.got[x.id]),g=groceries(),left=g.filter(x=>!S.got[x.id]),ev=[0,1].flatMap(i=>evs(plus(t,i)).map(e=>evRow(e,i?'morgen':'')));
  return head(`<span class="when">${fmt(t,{weekday:'long',day:'numeric',month:'long'})}</span>`,`<div class="hero">${d?`<button class="platter" data-a="${d.easy?'day':'cook'}:${t}" aria-label="${d.easy?'Wijzig':'Bekijk het recept van'} ${esc(d.n)}">${plate(d.art,1)}</button>`+`<h1>${esc(d.n)}</h1><p class="soft">${w.ok?'Eet smakelijk!':d.easy?'Vanavond wordt er niet gekookt':`${d.min} minuten, ${you(w.w,'kookt','jullie koken samen')}`}</p>${!w.ok&&short.length?`<button class="need" data-a="tonight">Nog ${short.length} ${short.length==1?'product':'producten'} nodig${ic('right')}</button>`:''}<div class="acts mid">${w.ok||d.easy?'':`<button class="btn" data-a="cook:${t}">Recept</button><button class="btn alt" data-a="cooked">${ic('check')}Gekookt</button>`}<button class="btn alt" data-a="day:${t}" ${w.ok||d.easy?'':`aria-label="Iets anders kiezen"`}>${w.ok||d.easy?'Iets anders':ic('swap')}</button></div>`
   :away(t)?emptyPlate+`<h1>Vandaag eten we niet thuis</h1>${busy(t).length?`<p class="soft">${esc(busy(t)[0].n)}</p>`:''}<div class="acts mid"><button class="btn alt" data-a="home:${t}">Toch thuis eten</button></div>`
   :emptyPlate+`<h1>Wat eten we vandaag?</h1><div class="acts mid"><button class="btn" data-a="day:${t}">Kies een gerecht</button><button class="btn alt" data-a="surprise">${ic('dice')}Verras ons</button></div>`}</div>
   <div class="strip">${days().map((k,i)=>`<button data-a="day:${k}" class="${i?'':'on'}" aria-label="${fmt(k,{weekday:'long',day:'numeric',month:'long'})}, ${esc(dayDish(k)?.n||(away(k)?'niet thuis':'nog niets gekozen'))}">${dayPic(k)}${fmt(k,{weekday:'short'})}</button>`).join('')}</div>`)
  +`<div class="in">${conf?'':`<div style="height:16px"></div>${box(`<button class="row" data-a="share"><span class="g"><b>Deel dit met je partner</b><span class="soft">Nu staat alles alleen op deze telefoon</span></span>${chev}</button>`)}`}
  ${ME?'':`<div style="height:16px"></div>${box(`<div class="iam"><b>Van wie is deze telefoon?</b><p class="soft">Dan staan jouw klussen bovenaan.</p><div class="acts eq" style="margin-top:12px">${['a','b'].map(w=>`<button class="btn alt" data-a="iam:${w}">${ava(w)}${esc(S.names[w])}</button>`).join('')}</div></div>`)}`}
  ${ev.length?sec('Agenda')+box(ev.join('')):''}
  ${sec('Te doen','quick','Klus',all.length||null)}${all.length?box(all.slice(0,5).join('')+(all.length>5?`<button class="row foot" data-a="go:${ch.length>4?'huis':'plannen'}"><span class="g"><b style="color:var(--blue)">Nog ${all.length-5} bekijken</b></span></button>`:'')):doneBox('Alles is gedaan')}
  ${sec('Boodschappen','addgro','Product')}${g.length?box(`<button class="row" data-a="go:eten:lijst"><span class="g"><b>${left.length?`Nog ${left.length} ${left.length==1?'product':'producten'}`:'Alles ligt in het mandje'}</b><span class="soft num">${left.length?'Ongeveer '+cash(listCost(left)):'Tik om af te ronden'}</span><span class="pr" style="margin-top:9px"><i style="width:${100-left.length/g.length*100}%"></i></span></span>${chev}</button>`):box(`<button class="row" data-a="go:eten:lijst"><span class="g"><b>De lijst is leeg</b><span class="soft">Plan gerechten of voeg zelf iets toe</span></span>${chev}</button>`)}</div>`},
 eten(){
  const tabs=segs('sub',sub,[['week','Week'],['lijst','Boodschappen'],['gerecht','Gerechten']],'Onderdeel');let b;
  if(sub=='week'){const n=days().filter(dayDish).length,hole=days().some(k=>!dayDish(k)&&!away(k));
   b=`<div style="height:16px"></div>${box(days().map((k,i)=>{const w=S.week[k],d=dayDish(k),z=away(k);return`<button class="row ${i?'':'now'}" data-a="day:${k}"><span class="day">${fmt(k,{weekday:'short'})}<b>${dt(k).getDate()}</b></span><span class="mini">${dayPic(k)}</span><span class="g">${d?`<b>${esc(d.n)}</b><span class="soft">${w.ok?'Klaar':d.easy?'Geen boodschappen nodig':`${d.min} min${eaters(w)!=2?`, ${eaters(w)} eters`:''}${w.in?', alles in huis':eaters(w)!=2?'':`, ${+d.e} g eiwit`}`}</span>`:`<b style="color:var(--soft);font-weight:500">${z?'Niet thuis':'Kies een gerecht'}</b>`}${dayLines(k)}</span>${d&&!d.easy?who(w.w):''}</button>`}).join(''))}
   <div class="acts eq"><button class="btn ${hole?'':'alt'}" data-a="fill">${ic('dice')}${hole?(n?'Vul de lege dagen':'Vul de week voor ons'):'Hussel de week'}</button></div>${n?(()=>{const c=listCost(groceries()),wb=weekBudget();return`<div style="height:14px"></div>`+box(`<button class="row" data-a="sub:lijst"><span class="g"><b class="num">${cash(c)} aan boodschappen</b>${wb?`<span class="soft num">${c>wb?`${cash(c-wb)} boven`:`${cash(wb-c)} onder`} jullie weekbudget van ${eur(Math.round(wb))}</span><span class="pr" style="margin-top:9px"><i style="width:${Math.min(100,c/wb*100)}%;background:var(--${c>wb?'late':'ok'})"></i></span>`:'<span class="soft">Bekijk de lijst</span>'}</span>${chev}</button>`)})():''}`}
  if(sub=='lijst'){const all=groceries(),ton=groceries(today()),need=ton.filter(x=>!S.got[x.id]).length,only=onlyNow&&need>0,g=only?ton:all,stock=groceries(null,1),open=g.filter(x=>!S.got[x.id]),bin=g.filter(x=>S.got[x.id]),ah=open.filter(x=>x.ah);
   const row=x=>{const on=!!S.got[x.id];return`<div class="row gro ${on?'off':''}"><button class="t" role="checkbox" aria-checked="${on}" data-a="got:${esc(x.id)}">${TICK}<span class="g"><b>${x.k>1?`<span class="cnt num">${x.k}×</span>`:''}${esc(nm(x))}</b><span class="soft">${[x.ah?x.ah.s:x.q&&!x.x?`${nl(+x.q.toFixed(1))} ${x.u}`.trim():'',x.for.size?[...x.for].join(' en '):''].filter(Boolean).map(esc).join(', ')}</span></span>${x.ah?`<span class="num">${cash(price(x.ah)*x.k)}</span>`:''}</button><button class="dots" data-a="pick:${x.x?'x':'r'}:${esc(x.x?x.id:x.n)}" aria-label="${esc(nm(x))} wijzigen">${ic('swap')}</button></div>`};
   b=`<div class="find"><label>${ic('find')}<input id="pq" type="search" autocomplete="off" enterkeyhint="search" aria-label="Zoek een product bij Albert Heijn" placeholder="Voeg iets toe"></label><button class="link" data-a="endfind">Klaar</button></div><p class="soft" id="pmsg" role="status" style="margin:2px 4px 10px;color:var(--ok);font-weight:650"></p><div id="pres"></div><div class="list">
   ${need&&need<all.filter(x=>!S.got[x.id]).length?`<div class="pills" role="group" aria-label="Welke boodschappen"><button data-a="only:0" aria-pressed="${!only}">Hele week</button><button data-a="only:1" aria-pressed="${only}">Alleen vanavond <span class="num">${need}</span></button></div>`:''}
   ${g.length?`<div class="sp num" style="margin:4px 4px 0"><b>${open.length?`Nog ${open.length} van de ${g.length}`:'Alles ligt in het mandje'}</b><span class="soft">${open.length?'ongeveer '+cash(listCost(open)):''}</span></div>`:box(`<div class="empty">${emptyPlate}<h2>Nog niets nodig</h2><p>Plan een paar gerechten, dan komen de ingrediënten hier vanzelf te staan.</p><button class="btn" data-a="sub:week">Naar het weekmenu</button></div>`)}
   ${AISLES.map((a,i)=>{const r=open.filter(x=>x.a==i);return r.length?sec(a,null,null,r.length)+box(r.map(row).join('')):''}).join('')}
   ${bin.length?`<div style="height:22px"></div>${box(`<button class="row" data-a="basket" aria-expanded="${basket}"><span class="g"><b>Afgevinkt</b><span class="soft">${bin.length} ${bin.length==1?'product':'producten'} in het mandje of al in huis</span></span><span class="chev">${ic(basket?'down':'right')}</span></button>${basket?bin.map(row).join(''):''}`)}<div class="acts eq"><button class="btn" data-a="bought">Klaar met boodschappen</button></div>`:''}
   ${stock.length&&!only?`<div style="height:22px"></div>${box(`<button class="row" data-a="stocked" aria-expanded="${showStock}"><span class="g"><b>Uit de voorraad</b><span class="soft">${esc(stock.slice(0,3).map(nm).join(', '))}${stock.length>3?` en nog ${stock.length-3}`:''}</span></span><span class="chev">${ic(showStock?'down':'right')}</span></button>${showStock?stock.map(x=>`<div class="row"><span class="g"><b>${esc(nm(x))}</b><span class="soft">voor ${esc([...x.for].join(' en '))}</span></span><button class="link" data-a="empty:${esc(x.id.split('|')[0])}">Is op</button></div>`).join(''):''}`)}`:''}
   ${ah.length?`<div style="height:22px"></div>${box(`<a class="row" style="color:inherit;text-decoration:none" target="_blank" rel="noopener" href="https://www.ah.nl/mijnlijst/add-multiple?${ah.map(x=>`p=${+x.ah.i}:${+x.k}`).join('&amp;')}"><span class="g"><b>Zet op Mijn lijst bij Albert Heijn</b><span class="soft">Om te bestellen of in de AH-app te gebruiken</span></span>${chev}</a>`)}`:''}
   ${g.length&&ahDate?`<p class="soft" style="margin:12px 4px">Prijzen van ${fmt(ahDate,{day:'numeric',month:'long'})}, zonder bonus.</p>`:''}</div>`}
  if(sub=='gerecht')b=`<div style="height:16px"></div><div class="tiles">${S.dishes.map(d=>`<button class="tile" data-a="editdish:${d.id}">${plate(d.art)}<b>${esc(d.n)}</b><span class="soft num">${d.min} min, ${cash(dishCost(d))}</span></button>`).join('')}<button class="tile new" data-a="newdish">${ic('plus')}<b>Nieuw gerecht</b></button></div>`;
  return head(`<h1>Eten</h1>`,tabs)+`<div class="in">${b}</div>`},
 huis(){
  const L=whole(S).find(p=>p.id==LOS),td=t=>diff(today(),plus('2026-01-01',t.off)),l=[...S.chores.map(c=>({n:c.n,d:due(c),h:choreRow(c)})),...loose().filter(t=>!t.done).map(t=>({n:t.n,d:td(t),h:taskRow(L,t)}))].sort((a,b)=>a.d-b.d),now=l.filter(c=>c.d<=0),soon=l.filter(c=>c.d>0&&c.d<=7),later=l.filter(c=>c.d>7),fin=loose().filter(t=>t.done).sort((a,b)=>a.done<b.done?1:-1).slice(0,5);
  return head('<h1>Huis</h1>',l.length?`<div class="homehead"><div><p class="big" style="font-size:40px">${now.length?now.length+(now.length==1?' klus':' klussen'):'Helemaal bij'}</p><p class="soft" style="margin-top:4px">${now.length?'aan de beurt':soon.length?`Eerstvolgende: ${esc(l[0].n.toLowerCase())}, ${rel(l[0].d)}`:'Deze week niets te doen'}</p></div>${house([...S.chores,...loose().filter(t=>!t.done).map(t=>({ev:7,last:plus(today(),Math.min(7,td(t))-7)}))])}</div>`:'')+
  `<div class="in">${l.length?'':`<div style="height:16px"></div>`+box(`<div class="empty">${house([])}<h2>Nog geen klussen</h2><p>Geef iets een ritme, zoals elke week de badkamer. Je ziet dan vanzelf wat aan de beurt is.</p><button class="btn" data-a="quick">Eerste klus</button></div>`)}
  ${[['Nu',now],['Deze week',soon],['Later',later]].filter(x=>x[1].length).map(([t,r],i)=>sec(t,i?null:'quick','Klus')+box(r.map(x=>x.h).join(''))).join('')}${fin.length?sec('Net gedaan')+box(fin.map(t=>taskRow(L,t)).join('')):''}</div>`},
 plannen(){
  const ps=plans(),p=ps.find(x=>x.id==cur)||ps[0],sw=segs('ptab',ptab,[['taken','Plannen'],['agenda','Agenda']],'Weergave');
  if(ptab=='agenda')return head('<h1>Plannen</h1>',sw)+`<div class="in">${agenda()}</div>`;
  if(!p)return head('<h1>Plannen</h1>',sw)+`<div class="in"><div style="height:16px"></div>${box(`<div class="empty">${boxPic}<h2>Iets groots op komst?</h2><p>Kies een datum en verdeel de taken. Schuift de datum, dan schuift alles mee.</p></div><button class="row" data-a="newproj:move"><span class="g"><b>Verhuizing</b><span class="soft">Begint met vijftien taken</span></span>${chev}</button><button class="row" data-a="newproj:leeg"><span class="g"><b>Iets anders</b><span class="soft">Begint leeg</span></span>${chev}</button>`)}</div>`;
  const n=diff(today(),p.key),dn=p.tasks.filter(t=>t.done).length,cost=p.tasks.reduce((m,t)=>m+(+t.cost||0),0),first=p.phases.findIndex((_,i)=>p.tasks.some(t=>t.ph==i&&!t.done));
  return head('<h1>Plannen</h1>',sw)+`<div class="in"><div class="tabs">${ps.map(x=>`<button data-a="proj:${x.id}" aria-pressed="${x==p}" style="${x==p?'':'background:var(--card)'}">${esc(x.n)}</button>`).join('')}<button data-a="newproj:leeg" style="background:var(--card);color:var(--blue)">Nieuw plan</button></div><div style="height:14px"></div>
   ${box(`<button style="display:block;width:100%;padding:18px 16px" data-a="editproj:${p.id}"><span class="sp"><span class="big num" style="font-size:46px">${n>0?n:n==0?'Nu':-n}<span style="font-size:22px;letter-spacing:0"> ${n==0?'':Math.abs(n)==1?'dag':'dagen'}${n<0?' geleden':''}</span></span><span class="link">Wijzig</span></span><span class="soft" style="display:block;margin:4px 0 14px">${esc(p.kn)}, ${fmt(p.key,{weekday:'short',day:'numeric',month:'long',year:'numeric'})}</span><span class="pr"><i style="width:${p.tasks.length?dn/p.tasks.length*100:0}%"></i></span><span class="sp soft num" style="margin-top:8px"><span>${dn} van ${p.tasks.length} klaar</span><span>${cost?eur(cost)+' begroot':''}</span></span></button>${(()=>{const g=S.goals.find(g=>g.pid==p.id);return g?`<button class="row foot" data-a="editgoal:${g.id}"><span class="g"><b class="num">${eur(+g.have)} gespaard van ${eur(wantOf(g))}</b><span class="soft num">${g.m?eur(+g.m)+' per maand':'Nog geen inleg'}</span></span>${chev}</button>`:`<button class="row foot" data-a="saveplan:${p.id}"><span class="g"><b>Spaar voor dit plan</b><span class="soft">Reken uit wat jullie per maand opzij leggen</span></span>${chev}</button>`})()}`)}
   ${p.phases.map((f,i)=>{const t=p.tasks.filter(t=>t.ph==i).sort((a,b)=>!!a.done-!!b.done||a.off-b.off),d=t.filter(x=>x.done).length,k=p.id+i,o=openPh.get(k)??(i==first||!p.tasks.length);return`<div style="height:12px"></div>${box(`<button class="row" data-a="ph:${p.id}:${i}" aria-expanded="${o}"><span class="g"><b style="font:650 19px Gabarito,sans-serif">${esc(f)}</b><span class="soft num">${t.length?d==t.length?'Klaar':`${d} van ${t.length} klaar`:'Nog geen taken'}</span></span><span class="chev">${ic(o?'down':'right')}</span></button>${o?t.map(x=>taskRow(p,x)).join('')+`<button class="row" data-a="newtask:${p.id}:${i}" style="color:var(--blue)">${ic('plus')}<b>Taak toevoegen</b></button>`:''}`)}`}).join('')}</div>`},
 geld(){
  const J=S.joint,inc=J.a+J.b,fix=sum(S.fix),sv=S.goals.reduce((n,g)=>n+(+g.m||0),0),free=inc-fix-sv,tot=Math.max(inc,fix+sv)||1,mk=today().slice(0,7),pd=S.paid[mk]||{};
  const parts=[['Vaste lasten',fix,'light-dark(#1b1830,#8d86a8)'],['Sparen',sv,'var(--ok)'],['Speling',Math.max(0,free),'light-dark(#fff,#4d4568)']],start=!inc||!S.fix.length;
  const step=(y,i,t,s,a)=>`<button class="row" data-a="${a}"><span class="no ${y?'y':''}">${y?ic('check'):i}</span><span class="g"><b>${t}</b><span class="soft">${s}</span></span>${chev}</button>`;
  return head('<h1>Geld</h1>',start?'<p style="font-size:17px;margin-top:2px;max-width:32ch">Wat leggen jullie samen in, en waar gaat het heen?</p>':`<p class="big num" style="margin-top:4px">${eur(inc)}</p><p class="soft" style="margin-top:4px">samen per maand op de gezamenlijke rekening</p>
   <div class="pot num"><div>${['a','b'].map(w=>`<span class="${w}" style="flex:${Math.max(J[w],inc*.32)} 0 0">${esc(S.names[w])}<b>${eur(J[w])}</b></span>`).join('')}</div><div class="split">${parts.filter(p=>p[1]).map(([,v,c])=>`<i style="flex:${v/tot} 0 0;background:${c}"></i>`).join('')}</div></div>`)+
  `<div class="in"><div style="height:16px"></div>${start?box(`<div class="steps">${step(S.fix.length,1,'Zet jullie vaste lasten erin',S.fix.length?eur(fix)+' per maand':'Huur, energie, boodschappen','newmoney:fix')}${step(S.goals.length,2,'Kies waar je voor spaart',S.goals.length?eur(sv)+' per maand':'Bijvoorbeeld de verhuizing','newgoal')}${step(inc,3,'Spreek de inleg af','Ieder de helft of naar salaris','joint')}</div>`):
   box(`<div class="key num" style="padding:6px 0">${parts.map(([l,v,c])=>`<div class="row" style="min-height:46px"><i style="background:${c}"></i><span class="g">${l}</span><b>${eur(v)}</b></div>`).join('')}</div><button class="row" data-a="joint" style="color:var(--blue)"><b class="g">Inleg aanpassen</b></button>`)+(free<0?`<p class="err" style="margin:12px 4px">Jullie komen ${eur(-free)} per maand tekort. Leg meer in of spaar minder.</p>`:'')+
   sec('Inleg van '+fmt(today(),{month:'long'}))+(pd.a&&pd.b?doneBox('Jullie hebben allebei gestort'):'')+(pd.a&&pd.b?'<div style="height:10px"></div>':'')+box(['a','b'].map(w=>`<button class="row" role="checkbox" aria-checked="${!!pd[w]}" data-a="paid:${w}">${TICK}<span class="g"><b>${esc(S.names[w])}</b><span class="soft">${pd[w]?'Gestort':'Nog overmaken'}</span></span><b class="num">${eur(J[w])}</b></button>`).join('')+(sv?`<button class="row" role="checkbox" aria-checked="${!!pd.s}" data-a="saved">${TICK}<span class="g"><b>Naar de spaardoelen</b><span class="soft">${pd.s?'Bijgeschreven bij jullie doelen':'Tik als het is overgemaakt'}</span></span><b class="num">${eur(sv)}</b></button>`:''))}
  ${start&&!S.goals.length?'':sec('Sparen','newgoal','Doel')+S.goals.map(g=>{const w=wantOf(g),by=byOf(g),l=Math.max(0,w-g.have),m=g.m>0?Math.ceil(l/g.m):null;
   return`<button class="goal" data-a="editgoal:${g.id}"><span class="sp"><h3>${esc(g.n)}</h3><b class="num">${eur(+g.have)}</b></span><span class="pr"><i style="width:${Math.min(100,w?g.have/w*100:100)}%"></i></span><span class="sp soft num"><span>${l==0?'Gehaald!':m==null?'Nog geen inleg':by&&ymDiff(by,ymAdd(ymNow(),m))>0?`${eur(perMonth(l,by>ymNow()?by:ymAdd(ymNow(),1)))} p.m. nodig voor ${ymText(by)}`:`${eur(+g.m)} p.m., klaar in ${ymText(ymAdd(ymNow(),m))}`}</span><span>van ${eur(w)}</span></span></button>`}).join('')+(S.goals.length?'':box('<div class="row"><span class="soft">Nog geen spaardoel</span></div>'))}
  ${start&&!S.fix.length?'':sec('Vaste lasten','newmoney:fix','Post')+box(S.fix.slice().sort((a,b)=>b.v-a.v).map(x=>`<button class="row" style="min-height:54px" data-a="editmoney:fix:${x.id}"><span class="g">${esc(x.n)}</span><b class="num">${eur(+x.v)}</b></button>`).join('')+`<div class="row"><b class="g">Totaal per maand</b><b class="num">${eur(fix)}</b></div>`)}</div>`}
};
const TABS=[['vandaag','Vandaag','<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>'],['eten','Eten','<path d="M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-3 2-4 5-4 10h4"/>'],['huis','Huis','<path d="M14 3l-3 9M7 12h9l2 9H5zM10 17v4M14 17v4"/>'],['plannen','Plannen','<path d="M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>'],['geld','Geld','<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500a4.500 4.500 0 100 7M7 11h6M7 13.500h6"/>']];
let later=false;
function render(force){
  // Tijdens het zoeken niet verversen, anders klapt het toetsenbord dicht.
  if(!force&&document.body.classList.contains('searching')){later=true;return}later=false;
  const f=document.activeElement?.dataset?.a,tx=document.querySelector('.tabs')?.scrollLeft;
  $('app').innerHTML=V[tab]();if(tx)document.querySelector('.tabs')?.scrollTo(tx,0);
  for(const a of pend)document.querySelector(`#app [data-a="${CSS.escape(a)}"]`)?.classList.add('go');
  $('tabs').innerHTML=TABS.map(([k,l,i])=>`<a href="#${k}" ${k==tab?'aria-current="page"':''}><span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${i}</svg></span>${l}</a>`).join('');
  if(f)[...document.querySelectorAll('[data-a]')].find(e=>e.dataset.a==f)?.focus({preventScroll:true});
  edge();
}
function endFind(){document.body.classList.remove('searching');document.activeElement?.blur();render(1)}
const keep=()=>write('thuis-plek',{tab,sub,ptab,y:scrollY,at:Date.now()});
addEventListener('pagehide',keep);
function route(){if(!S)return;const h=location.hash.slice(1),n=V[h]?h:'vandaag';document.body.classList.remove('searching');if(n!=tab)scrollTo(0,0);tab=n;render()}

// ---- formulieren ----
let done,remove,calc;
const sh=t=>`<div class="sh"><h2>${esc(t)}</h2><button type="button" class="x" data-a="close" aria-label="Sluit"><span>${ic('x')}</span></button></div>`;
const radios=(id,l,v,o,cls='')=>`<fieldset class="f"><legend>${esc(l)}</legend><div class="opts ${cls}">${o.map(([k,h])=>`<label><input type="radio" name="${id}" value="${esc(k)}" ${k==v?'checked':''}>${h}</label>`).join('')}</div></fieldset>`;
const whoField=(l,v)=>radios('w',l,v,[['a',ava('a')+esc(S.names.a)],['b',ava('b')+esc(S.names.b)],['s','Samen']],'fill');
const field=([id,l,v,t,o])=>t=='turn'?radios('w',l,v,[['a',ava('a')+esc(S.names.a)],['b',ava('b')+esc(S.names.b)],['s','Samen'],['o','Om en om']]):t=='who'?whoField(l,v):t=='sel'?radios(id,l,v,o.map(([k,n])=>[k,esc(n)])):t=='art'?radios(id,l,v,Object.keys(FOOD).map(k=>[k,`<span aria-label="${k}">${plate(k)}</span>`]),'art'):
  `<label class="f"><span>${esc(l)}</span>${t=='area'?`<textarea name="${id}" rows="${id=='buy'?3:7}" placeholder="${esc(o||'400 g kipfilet\n1 paprika')}">${esc(v)}</textarea>`:`<input name="${id}" value="${esc(v)}" autocomplete="off" ${t=='num'?'inputmode="decimal" placeholder="0"':t=='date'?'type="date" required':t=='url'?'type="url" inputmode="url" autocapitalize="off" placeholder="https://"':t=='opt'?`inputmode="decimal" placeholder="${esc(o)}"`:`required ${o?`placeholder="${esc(o)}"`:''}`}>`}</label>`;
function custom(html){const d=$('sheet');d.innerHTML=html;d.style.transform='';if(!d.open)d.showModal();d.scrollTop=0;edge()}
function sheet(title,fields,ok,del){done=ok;remove=del;
  custom(`<form data-f="sheet">${sh(title)}${fields.map(field).join('')}<div class="ft"><button class="btn wide">Bewaar</button></div>${del?'<button type="button" class="del" data-a="remove">Verwijder</button>':''}</form>`)}
// Omlaag vegen sluit het paneel.
{let y=null;const d=$('sheet');
 d.addEventListener('touchstart',e=>{y=e.target.closest('.sh')&&!e.target.closest('button')?e.touches[0].clientY:null},{passive:true});
 d.addEventListener('touchmove',e=>{if(y!=null)d.style.transform=`translateY(${Math.max(0,e.touches[0].clientY-y)}px)`},{passive:true});
 d.addEventListener('touchend',e=>{if(y==null)return;const m=e.changedTouches[0].clientY-y;y=null;d.style.transform='';if(m>90)d.close()})}
const num=s=>{s=String(s).replace(/[^\d.,-]/g,'');if(/^\d{1,3}(\.\d{3})+$/.test(s)||s.includes(','))s=s.replace(/\./g,'').replace(',','.');return Math.max(0,parseFloat(s)||0)};
const drop=(a,id)=>{const i=a.findIndex(x=>x.id==id);if(i>=0)a.splice(i,1)};
const nl=n=>String(n??0).replace('.',','), nz=n=>n?nl(n):'';
const RHY=[[1,'Dag'],[3,'3 dagen'],[7,'Week'],[14,'2 weken'],[30,'Maand'],[90,'Kwartaal'],[365,'Jaar']];
function choreForm(c,k){const std=!c||RHY.some(r=>r[0]==c.ev);sheet(c?c.n:'Nieuwe klus',[['n','Wat',c?.n,'','Bijvoorbeeld ramen lappen'],['ev','Elke',std?c?.ev||7:'','sel',RHY],['x','Of een eigen ritme in dagen',std?'':c.ev,'opt','Bijvoorbeeld 10'],['w','Wie',c?.alt?'o':c?.w||'s','turn'],['last','Laatst gedaan',c?.last||today(),'date']],
  f=>act('Bewaard',()=>{const v={n:f.n,ev:Math.max(1,Math.round(num(f.x)||+f.ev||7)),last:f.last>today()?today():f.last,...turn(f.w,c)};c?Object.assign(S.chores.find(x=>x.id==c.id),v):S.chores.push({id:uid(),k,...v})}),c&&(()=>act('Klus verwijderd',()=>drop(S.chores,c.id))));
  if(c&&due(c)<=0)$('sheet').querySelector('.ft').insertAdjacentHTML('beforeend',`<button type="button" class="btn alt wide" style="margin-top:10px" data-a="snooze:${c.id}">Morgen weer laten zien</button>`)}
const turn=(w,c)=>w=='o'?{alt:1,w:c&&c.w!='s'?c.w:ME||'a'}:{alt:0,w};
function taskForm(p,t,ph){sheet(t?t.n:'Nieuwe taak',[['n','Wat',t?.n],['d','Wanneer',plus(p.key,t?t.off:Math.min(0,diff(p.key,plus(today(),7)))),'date'],['w','Wie',t?.w||'s','who'],['cost','Kosten',nz(t?.cost),'num'],['buy','Nodig uit de winkel',ingText(t?.buy),'area','Bijvoorbeeld\n2 pizza\n1 frisdrank'],['ph','Fase',t?t.ph:ph,'sel',p.phases.map((x,i)=>[i,x])]],
  f=>act('Bewaard',()=>{const v={n:f.n,off:diff(p.key,f.d),ph:+f.ph,w:f.w,cost:num(f.cost),buy:toIng(f.buy),got:t&&ingText(t.buy)==f.buy?t.got||0:0},q=whole(S).find(x=>x.id==p.id);t?Object.assign(q.tasks.find(x=>x.id==t.id),v):q.tasks.push({id:uid(),done:false,...v});CAT?matchAll():getCat()}),t&&(()=>act('Taak verwijderd',()=>drop(whole(S).find(x=>x.id==p.id).tasks,t.id))))}
// Snel iets toevoegen: één keer, of met een ritme.
function quickForm(t){const p=loose().find(x=>x.id==t);sheet(p?p.n:'Nieuwe klus',[['n','Wat',p?.n,'','Bijvoorbeeld lamp vervangen'],...(p?[]:[['again','Hoe vaak','0','sel',[['0','Eén keer'],['1','Steeds opnieuw']]]]),['d','Wanneer',p?plus('2026-01-01',p.off):today(),'date'],...(p?[]:[['ev','Elke','7','sel',RHY]]),['w','Wie',p?.w||'s',p?'who':'turn'],['buy','Nodig uit de winkel',ingText(p?.buy),'area','Bijvoorbeeld\n1 gloeilamp']],
  f=>act(p?'Bewaard':'Klus toegevoegd',()=>{if(f.again=='1')return S.chores.push({id:uid(),n:f.n,k:'Schoonmaak',ev:+f.ev,last:today(),...turn(f.w)});
    let L=S.projects.find(x=>x.id==LOS);if(!L){L={id:LOS,n:'Losse klusjes',kn:'',key:'2026-01-01',phases:['Klusjes'],tasks:[]};S.projects.push(L)}
    const v={n:f.n,off:diff('2026-01-01',f.d),w:f.w=='o'?'s':f.w,buy:toIng(f.buy),got:p&&ingText(p.buy)==f.buy?p.got||0:0};p?Object.assign(L.tasks.find(x=>x.id==p.id),v):L.tasks.push({id:uid(),ph:0,cost:0,done:false,...v});CAT?matchAll():getCat()}),
  p&&(()=>act('Klus verwijderd',()=>drop(S.projects.find(x=>x.id==LOS).tasks,p.id))));
  if(p)return;const F=$('sheet').querySelector('form'),fd=n=>F.querySelector(`.f:has([name=${n}])`);fd('again').querySelector('.opts').classList.add('fill');const say=()=>{const a=F.elements.again.value=='1';fd('d').hidden=a;fd('buy').hidden=a;fd('ev').hidden=!a};F.addEventListener('change',say);say()}
function projForm(p,tpl){const mv=tpl=='move';sheet(p?p.n:mv?'Verhuizing plannen':'Nieuw plan',[['n','Naam',p?p.n:mv?'Verhuizen':'','','Bijvoorbeeld bruiloft of tuin'],['kn','Waar werken jullie naartoe',p?p.kn:mv?'Sleuteldag':'','','Bijvoorbeeld de grote dag'],['key',p?'Datum (alle taken schuiven mee)':'Datum',p?p.key:plus(today(),90),'date'],...(p?[['ph','Fases, één per regel',p.phases.join('\n'),'area','Voorbereiden']]:[])],
  f=>act(p?(f.key==p.key?'Bewaard':'Alle taken zijn meegeschoven'):'Plan gemaakt',()=>{if(p){const q=S.projects.find(x=>x.id==p.id),l=f.ph.split('\n').map(x=>x.trim()).filter(Boolean);Object.assign(q,{n:f.n,kn:f.kn,key:f.key});if(l.length){q.phases=l;q.tasks.forEach(t=>t.ph=Math.min(t.ph,l.length-1))}}else{const q={id:uid(),...f,phases:mv?['Regelen','Opruimen en inpakken','Rond de sleutel','Daarna']:['Voorbereiden','Op de dag','Daarna'],tasks:mv?moveTasks():[]};
    // Is er minder tijd dan het schema nodig heeft, dan begint de achterstand vanaf morgen in plaats van in het verleden.
    let i=0;for(const t of q.tasks.sort((a,b)=>a.off-b.off))if(plus(q.key,t.off)<=today()&&q.key>today())t.off=diff(q.key,plus(today(),1+i++*3));S.projects.push(q);cur=q.id}}),p&&(()=>act('Plan verwijderd',()=>drop(S.projects,p.id))))}
const aisle=n=>/kip|gehakt|vis|zalm|tonijn|garna|spek|ham\b|worst|biefstuk|tofu|tempeh/i.test(n)?1:/melk|kaas|yoghurt|kwark|\bei|boter|room|feta|mozza/i.test(n)&&!/kokos/i.test(n)?2:/\bui|tomaat|tomaten$|sla\b|paprika|courgette|aubergine|champignon|spinazie|knoflook|aardappel|wortel|appel|banaan|citroen|limoen|komkommer|kool|broccoli|prei|peterselie|koriander|avocado/i.test(n)?0:/rijst|pasta|spaghetti|noedel|bonen|linzen|blik|olie|saus|kruiden|bloem|meel|wrap|brood/i.test(n)?3:4;
const added=t=>{$('pq').value='';results();$('pmsg').textContent=t+' toegevoegd';$('pq').focus()};
// ---- product kiezen ----
let pickFor=null;
function pickSheet(m,id){pickFor=[m,id];const e=m=='x'&&S.extra.find(x=>x.id==id);if(m=='x'&&!e)return;
  custom(`<form data-f="pick">${sh(e?nm(e):cap(id))}${e?`<div class="f"><span>Aantal</span><div class="stepper"><button type="button" data-a="step:-1" aria-label="Eén minder">${ic('minus')}</button><b id="pk" class="num" aria-live="polite">${+e.k||1}</b><button type="button" data-a="step:1" aria-label="Eén meer">${ic('plus')}</button></div></div>`:''}
  ${e?'':`<div class="box fld" style="margin-top:10px"><button type="button" class="row" data-a="always:${esc(id)}"><span class="g"><b>Dit hebben we altijd in huis</b><span class="soft">Komt pas weer op de lijst als het op is</span></span>${chev}</button></div>`}
  <label class="f"><span>Ander product kiezen</span><input id="pq2" type="search" autocomplete="off" placeholder="Zoek bij Albert Heijn" value="${e?'':esc(id)}"></label><div id="pres2" style="margin:12px -14px 0"></div>${e?`<button type="button" class="del" data-a="rmextra:${id}">Haal van de lijst</button>`:''}</form>`);
  getCat().then(()=>results2())}
const found=(l,plus)=>l.map(p=>`<button type="button" class="row" data-a="take:${p.i}"><span class="g"><b>${esc(p.n.replace(/^AH /,''))}</b><span class="soft num">${esc(p.s)}, ${cash(p.p)}</span></span>${plus?`<span class="plus">${ic('plus')}</span>`:''}</button>`).join('');
function results2(){if($('pq2'))$('pres2').innerHTML=found(findAH($('pq2').value.trim(),20))}
function results(){if(!$('pq'))return;const q=$('pq').value.trim();$('pres').innerHTML=q?box(found(findAH(q,25),1)+`<button type="button" class="row" data-a="loose"><span class="g"><b>${esc(q)}</b><span class="soft">Zelf op de lijst zetten</span></span><span class="plus">${ic('plus')}</span></button>`):often()}
const often=()=>{const on=new Set(S.extra.map(e=>e.ah?'ah'+e.ah.i:e.n.toLowerCase())),l=Object.entries(S.often).filter(([k])=>!on.has(k)).sort((a,b)=>b[1].c-a[1].c).slice(0,12);return l.length?`<h2 style="margin:4px 4px 8px">Vaak gekocht</h2>`+box(l.map(([k,o])=>`<button type="button" class="row" data-a="again:${esc(k)}"><span class="g"><b>${esc(nm(o))}</b><span class="soft">${o.ah?esc(o.ah.s):''}</span></span><span class="plus">${ic('plus')}</span></button>`).join('')):'<p class="soft" style="margin:6px 4px">Typ een product, zoals melk of koffie. Wat jullie vaker kopen, staat hier straks klaar.</p>'};
document.addEventListener('focusin',e=>{if(e.target.id=='pq'){pickFor=['add'];document.body.classList.add('searching');getCat().then(results);results()}});
document.addEventListener('input',e=>{if(e.target.id=='pq'){$('pmsg').textContent='';results()}if(e.target.id=='pq2')results2()});
function dishForm(d){sheet(d?d.n:'Nieuw gerecht',[['n','Naam',d?.n,'','Bijvoorbeeld lasagne'],['ing','Ingrediënten voor twee, één per regel',d?ingText(d.ing):'','area'],['min','Minuten',d?.min||30,'num'],['e','Eiwit per persoon, in gram',nl(d?.e||30),'num'],['url','Link naar het recept',d?.url,'url'],['steps','Bereiding, één stap per regel',d?d.steps??STEPS[d.n]??'':'','area','Bijvoorbeeld\nSnijd de ui\nBak het gehakt rul'],['art','Bord',d?.art||'bowl','art']],
  f=>act('Bewaard',()=>{const v={n:f.n,art:f.art,steps:f.steps,url:/^https?:\/\//i.test(f.url)?f.url:'',min:Math.round(num(f.min)),e:num(f.e),ing:toIng(f.ing)};d?Object.assign(S.dishes.find(x=>x.id==d.id),v):S.dishes.push({id:uid(),...v});CAT?matchAll():getCat()}),d&&(()=>act('Gerecht verwijderd',()=>{drop(S.dishes,d.id);for(const k in S.week)if(S.week[k].d==d.id)clearDay(k)})))}
// ---- sparen: van datum naar bedrag, of van bedrag naar datum ----
const ymNow=()=>today().slice(0,7), ymAdd=(y,n)=>{const d=dt(y+'-01');d.setMonth(d.getMonth()+n);return key(d).slice(0,7)};
const ymDiff=(a,b)=>(+b.slice(0,4)-a.slice(0,4))*12+(+b.slice(5)-a.slice(5)), ymText=y=>fmt(y+'-01',{month:'long',year:'numeric'});
const months=n=>n<12?`${n} ${n==1?'maand':'maanden'}`:`${Math.floor(n/12)} jaar${n%12?` en ${n%12} ${n%12==1?'maand':'maanden'}`:''}`;
const perMonth=(left,by)=>Math.ceil(left/Math.max(1,ymDiff(ymNow(),by))-1e-9);
function goalForm(g){
  const others=S.goals.reduce((n,x)=>n+(x.id==g?.id?0:+x.m||0),0), room=S.joint.a+S.joint.b-sum(S.fix)-others;
  const fixed=g&&(g.plan||planOf(g)&&costOf(planOf(g)))?wantOf(g):0;
  sheet(g?.id?g.n:g?'Sparen voor '+g.n:'Nieuw spaardoel',[['n','Waarvoor',g?.n,'','Bijvoorbeeld vakantie'],...(fixed?[]:[['want','Hoeveel is nodig',nz(g?.want),'num']]),['have','Al gespaard',nz(g?.have),'num'],
    ['how','Reken uit',g?.id&&!g.by?'m':'by','sel',[['by','Hoeveel per maand'],['m','Wanneer klaar']]]],
  f=>act('Bewaard',()=>{const v={n:f.n,have:num(f.have)},want=fixed||num(f.want);if(!fixed)v.want=want;if(g?.pid)v.pid=g.pid;
    if(f.how=='by'){v.by=f.by;v.m=/^\d{4}-\d\d$/.test(f.by)?perMonth(Math.max(0,want-v.have),f.by):0}else{v.by='';v.m=num(f.m)}
    g?.id?Object.assign(S.goals.find(x=>x.id==g.id),v):S.goals.push({id:uid(),...v})}),g?.id&&(()=>act('Doel verwijderd',()=>drop(S.goals,g.id))));
  const F=$('sheet').querySelector('form'),E=F.elements;F.querySelector('.f:has([name=how]) .opts').classList.add('fill');
  F.querySelector('.ft').insertAdjacentHTML('beforebegin',`<div class="group" id="calc"><div id="cby"><label class="f" style="margin:0"><span>Klaar in</span><input type="month" name="by" min="${ymAdd(ymNow(),1)}" value="${esc((g&&byOf(g))||ymAdd(ymNow(),12))}"></label><div class="acts eq" style="margin-top:8px">${[[6,'Half jaar'],[12,'1 jaar'],[24,'2 jaar']].map(([n,l])=>`<button type="button" class="btn alt" style="padding:0 6px;min-height:46px" data-a="inm:${n}">${l}</button>`).join('')}</div></div>
    <div id="cm"><label class="f" style="margin:0"><span>Inleg per maand</span><input name="m" inputmode="decimal" autocomplete="off" placeholder="0" value="${nz(g?.m)}"></label></div>
    <div class="sum" aria-live="polite"><p class="big num" id="cbig"></p><p id="ctxt"></p><p class="soft" id="croom"></p></div></div>`);
  if(fixed)F.querySelector('.sh').insertAdjacentHTML('afterend',`<p class="soft">Het plan kost ${eur(fixed)}. Verandert dat, dan verandert dit doel mee.</p>`);
  const say=()=>{const by=E.how.value=='by',want=fixed||num(E.want.value),left=Math.max(0,want-num(E.have.value));$('cby').hidden=!by;$('cm').hidden=by;
    let big='',txt='',m=0;
    if(!want)txt='Vul in hoeveel jullie nodig hebben.';
    else if(!left){big='Gehaald!';txt='Er is al genoeg gespaard.'}
    else if(by){const ok=/^\d{4}-\d\d$/.test(E.by.value),n=ok?ymDiff(ymNow(),E.by.value):0;if(n<1)txt='Kies een maand die nog moet komen.';else{m=perMonth(left,E.by.value);big=eur(m);txt=`per maand, ${months(n)} lang`}}
    else{m=num(E.m.value);if(!m)txt='Vul in hoeveel jullie per maand sparen.';else{const n=Math.ceil(left/m-1e-9);if(n>600)txt='Zo duurt het langer dan 50 jaar.';else{big=cap(ymText(ymAdd(ymNow(),n)));txt=`Klaar over ${months(n)}`}}}
    $('cbig').textContent=big;$('cbig').hidden=!big;$('ctxt').textContent=txt;
    const inc=S.joint.a+S.joint.b;$('croom').textContent=m&&inc?(room-m>=0?`Van jullie inleg blijft dan ${eur(Math.round((room-m)*100)/100)} per maand over.`:`Dat is ${eur(Math.round((m-room)*100)/100)} per maand meer dan jullie inleg toelaat.`):'';$('croom').classList.toggle('over',!!m&&!!inc&&room<m)};
  calc={inm(n){E.by.value=ymAdd(ymNow(),+n);say()}};F.addEventListener('input',say);say()}
function moneyForm(k,x){sheet(x?x.n:'Nieuwe vaste last',[['n','Wat',x?.n,'','Bijvoorbeeld huur'],['v','Bedrag per maand',nz(x?.v),'num']],
  f=>act('Bewaard',()=>{const v={n:f.n,v:num(f.v)};x?Object.assign(S[k].find(y=>y.id==x.id),v):S[k].push({id:uid(),...v})}),x&&(()=>act('Verwijderd',()=>drop(S[k],x.id))))}

// ---- koken: recept op ware grootte, het scherm blijft aan ----
let awake=null, stepsDone=new Set();
const wake=async on=>{try{if(on)awake=await navigator.wakeLock?.request('screen');else{awake?.release();awake=null}}catch{}};
function cookSheet(k){const w=S.week[k],d=dayDish(k);if(!d)return;const n=eaters(w),st=stepsOf(d);dayFor=k;stepsDone=new Set();
  custom(`<form data-f="cook">${sh(d.n)}<p class="soft">${d.min} minuten, voor ${n} ${n==1?'persoon':'personen'}</p>
  <div class="ings">${d.ing.map(i=>`<div><b class="num">${i.q?nl(+(i.q*n/2).toFixed(1))+(i.u?' '+esc(i.u):''):''}</b><span>${esc(i.n)}</span></div>`).join('')||'<p class="soft">Nog geen ingrediënten.</p>'}</div>
  ${st.length?`<ol class="cook">${st.map((x,i)=>`<li><button type="button" aria-pressed="false" data-a="stp:${i}"><span class="no">${i+1}</span><span>${esc(x)}</span></button></li>`).join('')}</ol>`:d.url?'':'<p class="soft" style="margin-top:18px">Nog geen bereiding. Voeg de stappen of een link toe.</p>'}${d.url?`<a class="btn alt wide" style="margin-top:18px" target="_blank" rel="noopener noreferrer" href="${esc(d.url)}">Open het recept online</a>`:''}
  <div class="ft">${w.ok||k!=today()?'':'<button type="button" class="btn wide" data-a="cookdone">Gekookt</button>'}<button type="button" class="btn alt wide" style="margin-top:10px" data-a="editdish:${d.id}">Gerecht aanpassen</button></div></form>`);wake(1)}
$('sheet').addEventListener('close',()=>{wake(0);if(!$('sheet').open)$('sheet').innerHTML='';document.documentElement.style.removeProperty('--kb')});

// ---- dag plannen: tik op een gerecht en het staat ----
let dayFor=null;
const cook=(k,i)=>late(k)=='a'?'b':late(k)=='b'?'a':i%2?'b':'a';
function daySheet(){const k=dayFor,w=S.week[k],near=new Map(days().filter(x=>x!=k&&dayDish(x)).map(x=>[S.week[x].d,x]));
  const fast=full(k),l=S.dishes.slice().sort((a,b)=>near.has(a.id)-near.has(b.id)||(fast?a.min-b.min:0)||(ate(a.id)<ate(b.id)?-1:ate(a.id)>ate(b.id)?1:0)),lines=dayLines(k),b=busy(k),h=S.week[k]?.h,
   cal=b.length?`<p class="soft" style="margin:8px 2px 0">${h?`Jullie eigen keuze. <button type="button" class="link" data-a="follow">Volg weer de agenda</button>`:dayDish(k)?'De agenda zegt niet thuis, maar er staat een gerecht gepland.':`Volgens de agenda: ${esc(b[0].n)}.`}</p>`:'';
  custom(`<form data-f="day">${sh(cap(fmt(k,{weekday:'long',day:'numeric',month:'long'})))}${lines?`<div class="group" style="margin-top:4px">${lines}${fast&&!away(k)?'<p class="soft" style="margin-top:6px">Drukke dag, dus de snelste gerechten staan bovenaan.</p>':''}</div>`:''}${radios('home','Eten we thuis?',away(k)?'out':'in',[['in','Thuis'],['out','Niet thuis']],'fill')}${cal}
  ${away(k)?'':`${whoField('Wie kookt',w?.w||cook(k,days().indexOf(k)))}
  <div class="f"><span>Eters</span><div class="stepper"><button type="button" data-a="eat:-1" aria-label="Eén minder">${ic('minus')}</button><b id="pe" class="num" aria-live="polite">${eaters(w)}</b><button type="button" data-a="eat:1" aria-label="Eén meer">${ic('plus')}</button></div></div>
  ${dayDish(k)?`<div class="f"><span>Ruil met</span><div class="swap">${days().filter(x=>x!=k).map(x=>`<button type="button" data-a="swap:${x}" aria-label="Ruil met ${fmt(x,{weekday:'long'})}"><span class="mini">${dayPic(x)}</span>${fmt(x,{weekday:'short'})}</button>`).join('')}</div></div>`:''}
  <div class="f"><span>Wat eten we</span><div class="tiles">${l.map(d=>`<button type="button" class="tile" data-a="choose:${d.id}" aria-pressed="${w?.d==d.id}">${plate(d.art)}<b>${esc(d.n)}</b><span class="soft">${near.has(d.id)?'Al op '+fmt(near.get(d.id),{weekday:'long'}):`${d.min} min${ate(d.id)?', '+rel(diff(today(),ate(d.id))):''}`}</span></button>`).join('')}${Object.values(EASY).map(d=>`<button type="button" class="tile" data-a="choose:${d.id}" aria-pressed="${w?.d==d.id}">${plate(d.art)}<b>${d.n}</b><span class="soft">Geen boodschappen</span></button>`).join('')}<button type="button" class="tile new" data-a="newdish">${ic('plus')}<b>Nieuw gerecht</b></button></div></div>${dayDish(k)&&!dayDish(k).easy?`<div class="ft"><button type="button" class="btn alt wide" data-a="cook:${k}">Bekijk het recept</button></div>`:''}${dayDish(k)?'<button type="button" class="del" data-a="clearday">Maak deze dag leeg</button>':''}`}</form>`)}
document.addEventListener('change',e=>{if(e.target.name=='home'&&e.target.form?.dataset.f=='day'){const k=dayFor,v=e.target.value;act('',()=>{S.week[k]={...S.week[k],h:v}});daySheet();$('sheet').querySelector('[name=home]:checked')?.focus({preventScroll:true});return}
  if(e.target.name=='w'&&e.target.form?.dataset.f=='day'&&dayDish(dayFor))act('',()=>S.week[dayFor].w=e.target.value)});

// ---- acties ----
const A={
 ptab(k){ptab=k;render()}, pday(k){sel=k;render()}, mon(n){const d=dt(mon+'-01');d.setMonth(d.getMonth()+ +n);mon=key(d).slice(0,7);sel=mon==today().slice(0,7)?today():mon+'-01';render()},
 reload(){save();location.reload()},
 iam(w){ME=w;write('thuis-ik',w);render()}, only(n){onlyNow=n=='1';render()}, stocked(){showStock=!showStock;render()},
 tonight(){onlyNow=true;sub='lijst';location.hash='eten'},
 addgro(){sub='lijst';history.pushState(null,'','#eten');route();scrollTo(0,0);$('pq').focus()},
 empty(id){act('Staat op de lijst',()=>S.stock[id]=2)},
 always(n){const i=allIng().find(x=>x.n.toLowerCase()==n.toLowerCase());$('sheet').close();if(i)act(`${cap(n)} is altijd in huis`,()=>S.stock[sk(i)]=1)},
 again(...k){const o=S.often[k.join(':')];act('',()=>S.extra.push({id:uid(),by:ME||undefined,n:o.n,k:1,ah:o.ah}));added(nm(o))},
 snooze(id){$('sheet').close();act('Morgen weer',()=>{const c=S.chores.find(x=>x.id==id);c.last=plus(today(),1-c.ev)})},
 swap(k2){const k=dayFor,x=S.week[k],y=S.week[k2];$('sheet').close();act(`Geruild met ${fmt(k2,{weekday:'long'})}`,()=>{const p=({h,...o}={})=>o,put2=(q,o)=>{if(!o.d)clearDay(q);else{setDay(q,o);if(S.week[q].h=='out')S.week[q].h='in'}},X=p(x),Y=p(y);put2(k,Y);put2(k2,X)})},
 undo(){const l=undo;undo=null;$('toast').hidden=true;if(l)act('',()=>l.forEach(([p,v])=>put(S,p,v&&JSON.parse(v))))},
 close(){$('sheet').close()}, remove(){$('sheet').close();remove()},
 go(t,s){if(s)sub=s;location.hash=t}, sub(s){sub=s;render()},
 cook(k){cookSheet(k)}, stp(i){const b=$('sheet').querySelector(`[data-a="stp:${i}"]`),on=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',on);if(on)b.closest('li').nextElementSibling?.scrollIntoView({block:'nearest',behavior:'smooth'})}, cookdone(){$('sheet').close();A.cooked()},
 cooked(){act('Eet smakelijk',()=>S.week[today()].ok=1)},
 day(k){dayFor=k;daySheet()},
 choose(id){const k=dayFor,w=$('sheet').querySelector('[name=w]:checked')?.value||'s',p=+$('pe').textContent;$('sheet').close();act(`${dish(id)?.n} op ${fmt(k,{weekday:'long'})}`,()=>{setDay(k,{d:id,w});if(p!=2)S.week[k].p=p})},
 eat(n){const e=$('pe'),p=Math.max(1,Math.min(20,+e.textContent+ +n));e.textContent=p;if(dayDish(dayFor))act('',()=>{const w=S.week[dayFor];w.p=p;delete w.in})},
 follow(){act('Volgt weer de agenda',()=>{const w={...S.week[dayFor]};delete w.h;delete w.d;Object.keys(w).some(x=>!/^(w|p|by|in|ok)$/.test(x))?S.week[dayFor]=w:delete S.week[dayFor]});daySheet()},
 home(k){act('Vandaag eten jullie thuis',()=>S.week[k]={...S.week[k],h:'in'})},
 clearday(){$('sheet').close();act('Dag leeggemaakt',()=>clearDay(dayFor))},
 surprise(){const p=S.dishes.filter(d=>!days().some(k=>dayDish(k)==d)),l=p.length?p:S.dishes;if(!l.length)return A.newdish();const d=l[Math.floor(Math.random()*l.length)];act(d.n+' dan maar',()=>setDay(today(),{d:d.id,w:cook(today(),0)}))},
 fill(){if(!S.dishes.length)return A.newdish();const free=k=>!away(k),empty=days().filter(k=>!dayDish(k)&&free(k)),l=empty.length?empty:days().filter(k=>k!=today()&&free(k)&&!S.week[k]?.ok);
  act(empty.length?'De week is gevuld':'De week is gehusseld',()=>{for(const k of l)clearDay(k);const mix=()=>S.dishes.map(d=>[d,(ate(d.id)?Math.max(0,14+diff(today(),ate(d.id))):0)+Math.random()*6]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);let b=mix().filter(d=>!days().some(k=>dayDish(k)==d));l.slice().sort((x,y)=>full(y)-full(x)).forEach(k=>{if(!b.length)b=mix();if(full(k))b.sort((x,y)=>y.min-x.min);setDay(k,{d:b.pop().id,w:cook(k,days().indexOf(k))})})})},
 endfind(){endFind()}, basket(){basket=!basket;render()}, ph(id,i){const p=whole(S).find(x=>x.id==id),b=document.activeElement?.getAttribute('aria-expanded')??document.querySelector(`[data-a="ph:${id}:${i}"]`).getAttribute('aria-expanded');openPh.set(id+i,b!='true');render()},
 step(n){const e=S.extra.find(x=>x.id==pickFor[1]);if(!e)return;const k=Math.max(1,(+e.k||1)+ +n);act('',()=>S.extra.find(x=>x.id==pickFor[1]).k=k);$('pk').textContent=k},
 got(...id){id=id.join(':');act('',()=>{S.got[id]?delete S.got[id]:S.got[id]=1})},
 pick(m,...id){pickSheet(m,id.join(':'))},
 take(i){const x=CAT.find(y=>y[0]==i),p=prod(x),[m,id]=pickFor;if(m=='add'){const o=S.extra.find(e=>e.ah?.i==p.i&&!S.got[e.id]);act('',()=>o?o.k=(o.k||1)+1:S.extra.push({id:uid(),by:ME||undefined,n:p.n,k:1,ah:p}));added(p.n.replace(/^AH /,'')+(o?`, nu ${o.k} keer`:''))}
  else{$('sheet').close();act('Product gewijzigd',()=>{if(m=='x')Object.assign(S.extra.find(e=>e.id==id),{ah:p,n:p.n});else for(const g of allIng())if(g.n.toLowerCase()==id.toLowerCase())g.ah=p})}},
 loose(){const n=$('pq').value.trim();if(!n)return;act('',()=>S.extra.push({id:uid(),by:ME||undefined,n,k:1,ah:null}));added(n)},
 bought(){basket=false;act('Boodschappen opgeruimd',()=>{for(const k of days()){const w=S.week[k],d=w&&!w.ok&&dayDish(k);if(d&&d.ing.length&&d.ing.every(i=>S.got[gid(i)]||inStock(i)))w.in=1}for(const g in S.got){const q=g.split('|')[0];if(S.stock[q]==2)S.stock[q]=1}
  for(const e of S.extra)if(S.got[e.id]){const q=e.ah?'ah'+e.ah.i:e.n.toLowerCase();S.often[q]={n:e.n,ah:e.ah||null,c:(S.often[q]?.c||0)+1}}for(const t of buyTasks())if(t.buy.every(i=>S.got[gid(i)]))t.got=1;
  S.extra=S.extra.filter(e=>!S.got[e.id]);const left=new Set(groceries().map(g=>g.id));for(const k in S.got)if(!left.has(k))delete S.got[k]})},
 uncheck(){act('Vinkjes weggehaald',()=>S.got={})}, rmextra(id){if($('sheet').open)$('sheet').close();act('Verwijderd',()=>drop(S.extra,id))},
 newdish(){dishForm()}, editdish(id){dishForm(dish(id))},
 chore(id){const c=S.chores.find(x=>x.id==id);act(c.n+' gedaan'+(c.alt?`, volgende keer ${c.w=='a'?S.names.b:S.names.a}`:''),()=>{c.last=today();if(ME)c.by=ME;if(c.alt)c.w=c.w=='a'?'b':'a'})},
 newchore(k){choreForm(null,k)}, editchore(id){choreForm(S.chores.find(x=>x.id==id))},
 task(p,t){const x=whole(S).find(q=>q.id==p).tasks.find(q=>q.id==t);act(x.done?'':x.n+' klaar',()=>x.done=x.done?false:today())},
 newtask(p,i){taskForm(whole(S).find(q=>q.id==p),null,+i)}, quick(){quickForm()}, edittask(p,t){if(p==LOS)return quickForm(t);p=whole(S).find(q=>q.id==p);taskForm(p,p.tasks.find(q=>q.id==t))},
 newproj(t){projForm(null,t)}, editproj(id){projForm(whole(S).find(x=>x.id==id))}, proj(id){cur=id;render()},
 paid(w){const k=today().slice(0,7);act('',()=>{const o=S.paid[k]||={};o[w]?delete o[w]:o[w]=1})},
 saved(){const k=today().slice(0,7),on=S.paid[k]?.s;act(on?'Weer afgeboekt':'Bijgeschreven bij jullie spaardoelen',()=>{const o=S.paid[k]||={};for(const g of S.goals){if(on){g.have=Math.max(0,Math.round((g.have-(g.log?.[k]||0))*100)/100);if(g.log)delete g.log[k]}else if(+g.m){const add=Math.min(+g.m,Math.max(0,wantOf(g)-g.have));g.have=Math.round((+g.have+add)*100)/100;g.log={...g.log,[k]:add}}}on?delete o.s:o.s=1})},
 joint(){const J=S.joint,base=sum(S.fix)+S.goals.reduce((n,g)=>n+(+g.m||0),0);
  sheet('Inleg afspreken',[['m','Speling per maand',nz(J.m),'num'],['a','Inleg '+S.names.a,nz(J.a),'num'],['b','Inleg '+S.names.b,nz(J.b),'num']],f=>act('Inleg bewaard',()=>S.joint={a:num(f.a),b:num(f.b),m:num(f.m)}));
  const F=$('sheet').querySelector('form'),L=F.querySelectorAll('label');
  F.querySelector('.sh').insertAdjacentHTML('afterend',`<p class="soft">Vaste lasten en sparen samen: ${eur(base)}</p>`);
  L[0].insertAdjacentHTML('afterend',`<p id="jt" style="margin-top:14px;font-weight:600" role="status"></p><div class="acts eq" style="margin-top:8px"><button type="button" class="btn alt" data-a="half">Ieder de helft</button><button type="button" class="btn alt" data-a="ratio">Naar salaris</button></div><div id="sal" class="group" hidden><label class="f" style="margin-top:0"><span>Netto salaris ${esc(S.names.a)}</span><input id="sa" inputmode="decimal" autocomplete="off"></label><label class="f"><span>Netto salaris ${esc(S.names.b)}</span><input id="sb" inputmode="decimal" autocomplete="off"></label><p class="soft" style="margin-top:10px">Alleen om te rekenen. Jullie salarissen worden niet bewaard.</p></div>`);
  const want=()=>base+num(F.elements.m.value),say=()=>{const d=num(F.elements.a.value)+num(F.elements.b.value)-want();$('jt').textContent=`Samen nodig: ${eur(want())}. `+(Math.abs(d)<.5?'Dat klopt precies.':d<0?`Nog ${eur(-d)} te verdelen.`:`${eur(d)} meer dan nodig.`)};
  calc={half(){split(.5)},ratio(){$('sal').hidden=false;$('sa').focus()}};
  const split=q=>{const w=want(),x=Math.round(w*q);F.elements.a.value=nl(x);F.elements.b.value=nl(Math.round((w-x)*100)/100);say()};
  F.addEventListener('input',e=>{const x=num($('sa').value),y=num($('sb').value);if((e.target.id=='sa'||e.target.id=='sb'||e.target.name=='m')&&x&&y)split(x/(x+y));else say()});say()},
 inm(n){calc.inm(n)}, half(){calc.half()}, ratio(){calc.ratio()},
 newgoal(){goalForm()}, saveplan(id){const p=whole(S).find(x=>x.id==id),k=p.key.slice(0,7);goalForm({pid:id,n:p.n,by:k>ymNow()?k:ymAdd(ymNow(),1)})}, editgoal(id){goalForm(S.goals.find(x=>x.id==id))},
 newmoney(k){moneyForm(k)}, editmoney(k,id){moneyForm(k,S[k].find(x=>x.id==id))},
 set(){settings()}, share(){shareSheet()}, sql(){copy(SQL,'De SQL is gekopieerd')}, copycode(){copy(pack(conf),'Koppelcode gekopieerd')},
 calnow(){$('sheet').close();evAt=0;agendaHaal(1)},
 backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'thuis',S})],{type:'application/json'}));a.download=`thuis-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)},
 restore(){$('file').click()},
 leave(){sheet('Deze telefoon loskoppelen?',[],()=>{},null);$('sheet').querySelector('.sh').insertAdjacentHTML('afterend',`<p>Alles verdwijnt van deze telefoon. Je partner en de database houden het. Zonder koppelcode kom je er niet meer in.</p>${out.size&&conf?'<p class="err">Er zijn wijzigingen die nog niet gedeeld zijn. Die gaan verloren.</p>':''}`);$('sheet').querySelector('.btn').outerHTML='<button type="button" class="btn wide" data-a="wipe">Loskoppelen</button>'},
 wipe(){for(const k of[KEY,CONF,AGENDA])write(k,null);write('thuis-plek',null);location.hash='';location.reload()},
 fresh(){S=seed();flat(S).forEach((_,p)=>mark(p));save();begin()}, code(){joinSheet()}
};
const pend=new Set();
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){const a=b.dataset.a,[n,...r]=a.split(':');
  if(/^(got|task|chore|paid|saved)$/.test(n)&&b.getAttribute('aria-checked')!='true'&&!matchMedia('(prefers-reduced-motion:reduce)').matches){if(pend.has(a))return;pend.add(a);b.classList.add('go');setTimeout(()=>{pend.delete(a);A[n](...r)},n=='got'?200:380);return}
  A[n](...r)}else if(e.target==$('sheet')&&!/share|join/.test($('sheet').firstElementChild?.dataset.f))$('sheet').close()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(FORMS[f.dataset.f])return;
  if(/pick|day|cook/.test(f.dataset.f))return document.activeElement?.blur();
  else{const v=Object.fromEntries([...new FormData(f)].map(([k,x])=>[k,x.trim()]));if('n'in v&&!v.n)return;const ok=done;$('sheet').close();ok(v)}});
addEventListener('hashchange',route);
$('tabs').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash.slice(1)==tab){e.preventDefault();scrollTo({top:0,behavior:'smooth'})}});
// Schuif het paneel boven het toetsenbord van iOS.
if(window.visualViewport){const kb=()=>{const v=visualViewport,h=Math.max(0,innerHeight-v.height-v.offsetTop);document.documentElement.style.setProperty('--kb',h>80?h+'px':'0px')};visualViewport.addEventListener('resize',kb);visualViewport.addEventListener('scroll',kb)}
// ---- instellingen en koppelen ----
let SQL='';
const getSQL=()=>fetch('database.sql').then(r=>r.text()).then(t=>SQL=t).catch(()=>{});
const copy=async(t,m)=>{try{await navigator.clipboard.writeText(t);toastIn(m)}catch{toastIn('Kopiëren lukt niet')}};
const toastIn=m=>{const e=$('smsg');if(e){e.textContent=m}else toast(m)};
function settings(){custom(`<form data-f="settings">${sh('Instellingen')}
  <div class="acts eq" style="margin-top:0"><label class="f" style="margin:0"><span>${ava('a')}</span><input name="a" aria-label="Eerste naam" value="${esc(S.names.a)}" required></label><label class="f" style="margin:0"><span>${ava('b')}</span><input name="b" aria-label="Tweede naam" value="${esc(S.names.b)}" required></label></div>
  ${radios('me','Deze telefoon is van',ME,[['a',ava('a')+esc(S.names.a)],['b',ava('b')+esc(S.names.b)]],'fill')}
  ${conf?`<div class="group"><h3>Gedeelde agenda</h3><p class="soft">${S.cal?esc(evState||'Gekoppeld'):'Tik in de app Agenda op Agenda’s, dan op de i naast jullie agenda. Zet Openbare agenda aan en kies Deel link.'}</p><input name="cal" aria-label="Link van jullie gedeelde agenda" style="margin-top:12px" value="${esc(S.cal)}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Plak de link, webcal://"></div>`:''}
  <p class="err" id="serr" role="alert"></p><div class="ft"><button class="btn wide">Bewaar</button></div>
  <div class="group"><h3>Samen delen</h3>${conf?`<p class="soft">${state?esc(state):out.size?'Bezig met delen':'Alles is gedeeld.'} Met de koppelcode kan je partner meedoen. Bewaar hem ook in Wachtwoorden: zijn jullie hem allebei kwijt, dan is de inhoud niet meer te openen.</p><button type="button" class="btn alt wide" style="margin-top:12px" data-a="copycode">Kopieer koppelcode</button>`:'<p class="soft">Nu staat alles alleen op deze telefoon.</p><button type="button" class="btn alt wide" style="margin-top:12px" data-a="share">Samen delen</button>'}<p id="smsg" role="status"></p></div>
  <div class="group"><h3>Back-up</h3><p class="soft">Een leesbaar bestand met alles erin, ook jullie bedragen.</p><div class="acts eq" style="margin-top:12px"><button type="button" class="btn alt" data-a="backup">Bewaar</button><button type="button" class="btn alt" data-a="restore">Zet terug</button></div><input type="file" id="file" accept="application/json,.json" hidden></div>
  <button type="button" class="del" data-a="leave">Deze telefoon loskoppelen</button></form>`)}
function shareSheet(){getSQL();const st=(n,t,p,x='')=>`<div class="group"><h3>${n}. ${t}</h3><p class="soft">${p}</p>${x}</div>`;custom(`<form data-f="share">${sh('Samen delen')}<p class="soft">Eén keer instellen, door één van jullie.</p>
  ${st(1,'Maak een gratis project','Op supabase.com. Kies een regio in Europa, een betaalkaart is niet nodig.')}
  ${st(2,'Plak de code','Open daar SQL Editor, plak en kies Run.','<button type="button" class="btn alt wide" style="margin-top:12px" data-a="sql">Kopieer de code</button><p id="smsg" role="status"></p>')}
  ${st(3,'Vul twee gegevens in','Ze staan bij Project Settings, onder API Keys en Data API. Neem de publishable key, nooit de secret key.','<label class="f"><span>Project-URL</span><input name="url" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://abc.supabase.co"></label><label class="f"><span>Publishable key</span><input name="key" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sb_publishable_"></label>')}
  <p class="err" id="serr" role="alert"></p><div class="ft"><button class="btn wide">Verbind</button></div></form>`)}
function joinSheet(){custom(`<form data-f="join">${sh('Meedoen')}<p class="soft">Je partner vindt de code bij Instellingen, onder Samen delen.</p><label class="f"><span>Koppelcode</span><textarea class="code" name="code" rows="6" required autocapitalize="off" spellcheck="false"></textarea></label><p class="err" id="serr" role="alert"></p><div class="ft"><button class="btn wide">Doe mee</button></div></form>`)}
const FORMS={
  settings(v){let cal=S.cal;if('cal'in v){cal=calLink(v.cal);if(v.cal&&!cal)throw new Error('Dit is geen openbare iCloud-agendalink. Hij begint met webcal://p.')}
    if(v.me){ME=v.me;write('thuis-ik',ME)}const nw=cal!==S.cal;$('sheet').close();act('Bewaard',()=>{S.names={a:v.a,b:v.b};S.cal=cal});if(nw){EV=[];evState='';agendaHaal(1)}},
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

// ---- randen: de statusbalk krijgt de kleur van wat er direct onder staat ----
// kop, pagina, en de kop of pagina achter een open paneel (zelfde menging als ::backdrop)
const EDGE={light:{hero:'#ffd45c',bg:'#f4f3f8',hero2:'#826d43',bg2:'#7d7b8a'},dark:{hero:'#2c2540',bg:'#121019',hero2:'#221d37',bg2:'#171425'}};
const dark=matchMedia('(prefers-color-scheme:dark)');let edgeNow='';
function edge(){
  const top=document.querySelector('.top'),probe=parseFloat(getComputedStyle(document.body,'::before').height)-300||0;
  const past=!!top&&top.getBoundingClientRect().bottom<=probe+14,c=EDGE[dark.matches?'dark':'light'],base=past?'bg':'hero',col=c[base+($('sheet').open?'2':'')];
  document.documentElement.classList.toggle('hi',!top);
  if(col===edgeNow)return;edgeNow=col;
  document.documentElement.style.setProperty('--edge',c[base]);
  let m=document.querySelectorAll('meta[name=theme-color]');m.forEach((e,i)=>i?e.remove():(e.removeAttribute('media'),e.content=col));
}
addEventListener('scroll',edge,{passive:true});addEventListener('resize',edge);dark.addEventListener('change',edge);$('sheet').addEventListener('close',edge);

// ---- starten ----
function hello(){const ios=/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone;
  document.querySelector('nav').hidden=true;$('app').innerHTML=`<div class="hello"><div class="in">${plate('taco',1)}<h1>Thuis</h1><p>Eten, huis, plannen en geld.<br>Samen bijgehouden.</p>
  ${ios?'<p style="margin-top:20px"><b>Zet Thuis eerst op je beginscherm</b><br>Tik op Deel, kies Zet op beginscherm en open hem vanaf daar. Anders begin je straks opnieuw.</p>':''}
  <div class="acts"><button class="btn" data-a="fresh">Nieuw begin</button><button class="btn alt" style="background:light-dark(#fff8,#ffffff1f)" data-a="code">Ik heb een koppelcode</button></div></div></div>`;edge()}
function begin(){document.querySelector('nav').hidden=false;const pl=read('thuis-plek');if(pl&&Date.now()-pl.at<12e5&&V[pl.tab]){sub=pl.sub;ptab=pl.ptab;history.replaceState(null,'','#'+pl.tab)}else if(location.hash)history.replaceState(null,'','#vandaag');route();if(pl&&Date.now()-pl.at<12e5)scrollTo(0,pl.y||0);getCat();const c=read(AGENDA);if(c&&c.cal===S.cal)EV=c.EV;sync().then(()=>agendaHaal())}
let shown=today();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S)keep();return}if(!S)return;if(shown!=today()){shown=today();mon=sel=null;render()}sync();agendaHaal()});
addEventListener('online',()=>sync());
setInterval(()=>{if(!document.hidden&&S){sync();agendaHaal()}},5000);
const kept=read(KEY);conf=read(CONF);
if(kept?.S){S={...blank(),...kept.S};rev=kept.rev||0;(kept.out||[]).forEach(mark);begin()}else hello();
navigator.storage?.persist?.();
if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;let seen=Date.now();
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-seen>36e5){seen=Date.now();g.update().catch(()=>{})}})).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had)return;clearTimeout(tt);$('toast').innerHTML='<span>Er is een nieuwe versie</span><button data-a="reload">Vernieuw</button>';$('toast').hidden=false})}
