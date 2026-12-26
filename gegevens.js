// Alle gegevens: opslaan, versleuteld delen, agenda, en wat daaruit volgt. Schermen lezen S en wijzigen alleen via act().
import {flat,put,whole,open,pack,unpack,cleanUrl,newCode} from './sync.js';
import {calLink,readCalendar} from './agenda.js';
import {matchAll,getCat,nm,CAT} from './winkel.js';
import {seed} from './begin.js';
export {whole};
export const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let last=0;export const uid=()=>{last=Math.max(Date.now(),last+1);return last.toString(36)+Math.random().toString(36).slice(2,6)}; // loopt op, zodat lijsten hun volgorde houden
// ---- datums, altijd lokaal ----
export const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const dt=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
export const plus=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return key(d)};
export const today=()=>key(new Date()), diff=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
export const fmt=(k,o)=>dt(k).toLocaleDateString('nl-NL',o), short=k=>fmt(k,{day:'numeric',month:'short'});
export const eur=n=>'€ '+Number(n).toLocaleString('nl-NL',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
export const rel=n=>n<-13?`${Math.round(-n/7)} weken geleden`:n<-1?`${-n} dagen geleden`:n==-1?'gisteren':n==0?'vandaag':n==1?'morgen':n<14?`over ${n} dagen`:`over ${Math.round(n/7)} weken`;
export const cap=s=>s.charAt(0).toUpperCase()+s.slice(1), dag=k=>fmt(k,{weekday:'long'}), nl=n=>String(n??0).replace('.',',');
export const num=s=>{s=String(s).replace(/[^\d.,-]/g,'');if(/^\d{1,3}(\.\d{3})+$/.test(s)||s.includes(','))s=s.replace(/\./g,'').replace(',','.');return Math.max(0,parseFloat(s)||0)};

// ---- vorm van de gegevens ----
// Dit is dezelfde opslag als de vorige versie, met drie velden erbij: people, rondes en uit. Oude velden blijven leesbaar:
// w mag 'a', 'b' of 's' zijn (oud) of een lijst van personen (nieuw), en p (oud) of mee en gast (nieuw) zegt hoeveel mensen eten.
// Lees ze daarom altijd via wie() en porties(), en schrijf altijd de nieuwe vorm.
export const blank=()=>({v:4,names:{a:'Nick',b:'Partner'},people:[],rondes:{},uit:{},dishes:[],week:{},got:{},stock:{},often:{},extra:[],chores:[],projects:[],joint:{a:0,b:0,m:0},paid:{},fix:[],goals:[],cal:''});

// ---- opslag op dit toestel, en versleuteld delen ----
// data-proef op <html> maakt er een losse proefversie van: eigen opslag, verzonnen gegevens, niets gedeeld.
export const PROEF=document.documentElement.hasAttribute('data-proef');
const V='thuis'+(PROEF?'-proef':'')+'-', KEY=V+'1', CONF=V+'koppeling', AGENDA=V+'agenda', IK=V+'ik';
export const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
export const write=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
export let S=null, conf=null, state='', ME='';
let out=new Map(), rev=0, link=null, busySync=false, again=false, tick=0, undo=null, tt;
export const wachtend=()=>out.size, geladen=()=>!!S;
let teken=()=>{};export const onRender=f=>teken=f;export const render=()=>teken();
const save=()=>{if(!write(KEY,{S,m:4,out:[...out.keys()],rev}))state='Bewaren op deze telefoon lukt niet. De opslag is misschien vol.'};
const mark=p=>out.set(p,++tick);
function changes(a,b){const l=[];for(const[p,v]of b)if(a.get(p)!==v)l.push([p,a.get(p)]);for(const p of a.keys())if(!b.has(p))l.push([p,a.get(p)]);return l}
// Alleen wat echt verandert gaat naar de ander, en Herstel draait alleen jouw eigen stap terug.
export function act(msg,fn){const a=flat(S);try{fn()}catch(e){console.warn(e);for(const[p,v]of changes(a,flat(S)))put(S,p,v&&JSON.parse(v));toast('Dit is net al verwijderd');render();return}
  const l=changes(a,flat(S));l.forEach(([p])=>mark(p));save();render();if(msg&&(l.length||$('toast').hidden))toast(msg,l);if(l.length)sync()}
export function toast(msg,old){undo=old&&old.length?old:null;clearTimeout(tt);$('toast').innerHTML=`<span>${esc(msg)}</span>`+(undo?'<button data-a="undo">Herstel</button>':'');$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5000)}
export async function sync(){
  if(PROEF||!conf||!S)return;if(busySync){again=true;return}busySync=true;const was=state;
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
// Vertel kort wat een ander net deed, alleen als dat zeker is.
function news(old){if(!ME||!$('toast').hidden||$('sheet').open)return;const l=[];
  for(const[p,v]of flat(S)){if(old.get(p)===v)continue;const x=JSON.parse(v);if(!x||!x.by||x.by==ME)continue;const o=naam(x.by),k=p.slice(2),was=old.has(p)?JSON.parse(old.get(p)):null;
    if(p[0]=='x'&&!was)l.push(`${o} zette ${nm(x)} op de lijst`);else if(p[0]=='w'&&k>=today()&&was?.d!=x.d&&dish(x.d))l.push(`${o} koos ${dish(x.d).n} voor ${rel(diff(today(),k))}`);else if(p[0]=='c'&&was&&was.last!=x.last)l.push(`${o} deed: ${x.n.toLowerCase()}`)}
  if(l.length)toast(l.length==1?l[0]:`${l[0]} en deed nog ${l.length-1} ${l.length==2?'ding':'dingen'}`)}
export let EV=[], evState='';let evAt=0;
export async function agendaHaal(force){
  if(PROEF)return;
  if(!S?.cal||!conf){EV=[];return}
  if(!force&&Date.now()-evAt<9e5)return;evAt=Date.now();
  try{link||=await open(conf);const t=new Date(),f=new Date(t.getFullYear(),t.getMonth()-1,1),e=new Date(t.getFullYear()+1,t.getMonth()+1,1);
    EV=readCalendar(await link.agenda(S.cal),f,e);write(AGENDA,{cal:S.cal,EV,at:Date.now()});evState=`${EV.length} afspraken gelezen`}
  catch(e){evAt=Date.now()-84e4;evState=/status|iCloud/.test(e.message)?'De agenda is niet te lezen. Staat Openbare agenda nog aan?':'De agenda kon nu niet worden opgehaald.'}
  render();
}

export function herstel(){const l=undo;undo=null;$('toast').hidden=true;if(l)act('',()=>l.forEach(([p,v])=>put(S,p,v&&JSON.parse(v))))}
export const zetIk=i=>{ME=i;write(IK,i);render()};
// Openen wat er op dit toestel staat. Geeft false bij een nieuw toestel.
export function laad(){const k=read(KEY);conf=read(CONF);ME=read(IK)||'';if(!k?.S)return false;
  S={...blank(),...k.S};rev=k.rev||0;(k.out||[]).forEach(mark);
  // De vorige versie sloeg nieuwe velden over bij het ophalen. Haal daarom na de overstap één keer alles opnieuw op.
  if(k.m!==4){rev=0;save()}
  const c=read(AGENDA);if(c&&c.cal===S.cal)EV=c.EV;return true}
export function begin(s=seed()){S={...blank(),...s};flat(S).forEach((_,p)=>mark(p));save()}
export const proefAgenda=e=>EV=e;
export function wis(){for(const k of[KEY,CONF,AGENDA,IK])write(k,null)}
export const backup=()=>JSON.stringify({app:'thuis',S});
export function zetTerug(t){const j=JSON.parse(t);if(j.app!='thuis'||!Array.isArray(j.S?.dishes))throw new Error('Dit is geen back-up van Thuis');act('Back-up teruggezet',()=>{S={...blank(),...j.S}})}
export const koppelcode=()=>pack(conf);
export async function deel(v){
  const url=cleanUrl(v.url);if(!url)throw new Error('De project-URL klopt niet. Hij eindigt op .supabase.co.');
    let role='';try{role=JSON.parse(atob(v.key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role}catch{}
    if(/^sb_secret_/.test(v.key)||role==='service_role')throw new Error('Dit is de geheime sleutel. Gebruik de publishable key.');
    const c={url,key:v.key,code:newCode()},l=await open(c);
    try{await l.begin()}catch(e){throw new Error(/al in gebruik/.test(e.message)?'Deze database hoort al bij een huishouden. Gebruik de koppelcode.':e.status===404?'De SQL is nog niet uitgevoerd in dit project.':e.status===401?'De sleutel klopt niet.':'Verbinden lukt niet. Controleer de URL en je internet.')}
    conf=c;link=l;rev=0;write(CONF,c);flat(S).forEach((_,p)=>mark(p));save();await sync();render()}
export async function doeMee(code){
  const c=unpack(code),l=await open(c);let r;try{r=await l.pull(0)}catch(e){throw new Error(e.status?'Deze koppelcode hoort niet bij deze database.':'Geen verbinding. Probeer het zo nog eens.')}
    const n=blank();r.got.forEach(([p,x])=>put(n,p,x));conf=c;link=l;S=n;rev=r.rev;out.clear();write(CONF,c);save();render()}
export function zetAgenda(l){const c=l?calLink(l):'';if(l&&!c)throw new Error('Dit is geen openbare iCloud-agendalink. Hij begint met webcal://p.');if(c===S.cal)return;act('',()=>S.cal=c);EV=[];evState='';agendaHaal(1)}

// ---- personen: vrij aantal ----
// a en b houden hun naam in names, zodat een telefoon met de vorige versie blijft werken. people vult aan: {id,n,doet,portie,niet,weg}.
export const mensen=()=>{const m=new Map(['a','b'].map(i=>[i,{id:i,n:S.names[i]}]));for(const p of S.people)m.set(p.id,{...m.get(p.id),...p,...(m.has(p.id)?{n:S.names[p.id]}:{})});return[...m.values()].filter(p=>!p.weg).map(p=>({portie:1,niet:'',...p,doet:p.doet??1}))};
export const persoon=i=>mensen().find(p=>p.id==i), doeners=()=>mensen().filter(p=>p.doet), solo=()=>doeners().length<2, ik=()=>ME||doeners()[0]?.id;
export const wie=w=>w=='s'?doeners().map(p=>p.id):[w||[]].flat();
const en=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l.at(-1);
export const naam=w=>en(wie(w).map(i=>persoon(i)?.n||S.names[i]||'Iemand'));
export const samen=w=>wie(w).length>1&&wie(w).length>=doeners().length;
// doet(w,'kookt','jullie koken samen') geeft 'jij kookt', 'Robin kookt', 'jullie koken samen' of 'nog niemand kookt'.
export const doet=(w,v,s)=>{w=wie(w);return!w.length?'nog niemand '+v:samen(w)?s:w.length==1?(w[0]==ik()?'jij '+v:`${naam(w)} ${v}`):`${naam(w)} ${s.split(' ').slice(1).join(' ')}`};
export const wissel=(w,i)=>{w=wie(w);return w.includes(i)?w.filter(x=>x!=i):mensen().map(p=>p.id).filter(x=>x==i||w.includes(x))};

// ---- eten ----
// Niet elke avond wordt er gekookt. Deze twee kosten geen boodschappen.
export const EASY={_rest:{id:'_rest',n:'Restjes',art:'rest',min:10,e:0,ing:[],easy:1},_haal:{id:'_haal',n:'Afhalen of bestellen',art:'haal',min:0,e:0,ing:[],easy:1}};
export const dish=id=>EASY[id]||S.dishes.find(d=>d.id===id);
export const days=()=>Array.from({length:7},(_,i)=>plus(today(),i));
export const due=c=>c.ev-diff(c.last,today());
// Een dienst is werken; uit eten met werk is dat niet.
export const dienst=e=>/dienst|werk/i.test(e.n)&&!/eten|diner|borrel|uitje|feest/i.test(e.n);
export const busy=k=>EV.filter(e=>e.d==k&&(e.all?/vakantie|weekend|\bweg\b|hotel/i.test(e.n):e.f<'19:30'&&e.e>'18:00'&&!dienst(e)));
// Wie er die avond werkt en dus niet kan koken.
export const werkt=k=>{const e=EV.find(e=>e.d==k&&dienst(e)&&e.f<'19:00'&&e.e>'18:00');return e?mensen().find(p=>e.n.includes(p.n))?.id||'?':''};
export const evs=k=>EV.filter(e=>e.d==k).sort((a,b)=>a.f<b.f?-1:1);
// Thuis eten: jullie eigen keuze (h) gaat voor, dan een gekozen gerecht, en pas daarna de agenda.
export const nietThuis=k=>{const w=S.week[k];return w?.h=='out'||(w?.h!='in'&&!(w&&dish(w.d))&&busy(k).length>0)};
export const eten=k=>nietThuis(k)?undefined:dish(S.week[k]?.d);
export const iedereen=()=>({mee:mensen().map(p=>p.id),gast:0});
const som=(l,f)=>l.reduce((n,x)=>n+f(x),0);
export const meeEters=w=>w?.mee||mensen().map(p=>p.id), gasten=w=>w?.mee?+w.gast||0:Math.max(0,(+w?.p||0)-mensen().length);
export const eters=w=>!w?.mee&&w?.p?+w.p:meeEters(w).length+gasten(w);
export const porties=w=>!w?.mee&&w?.p?+w.p:som(meeEters(w),i=>+persoon(i)?.portie||1)+gasten(w);
// Een dag vullen of leegmaken. De keuze thuis of niet thuis (h) blijft staan.
export const zetDag=(k,o)=>{const{h}=S.week[k]||{};S.week[k]={...(h?{h}:{}),...iedereen(),w:solo()?[ik()]:[],...o,by:ME||undefined}};
export const leegDag=k=>{const h=S.week[k]?.h;if(h)S.week[k]={h};else delete S.week[k]};
export const laatst=id=>Object.keys(S.week).filter(k=>S.week[k].d==id&&S.week[k].h!='out'&&k<today()).sort().pop()||'';
// Wat iemand niet eet (niet) en wat er in een gerecht zit (bevat) gebruiken dezelfde woorden. niet is tekst of een lijst: lees met nietLijst().
export const WENSEN=['vlees','vis','zuivel','ei','gluten','noten'], nietLijst=p=>[p.niet||[]].flat();
export const nietVoor=(d,mee)=>mensen().filter(p=>(!mee||mee.includes(p.id))&&nietLijst(p).some(x=>(d.bevat||[]).includes(x)));

// ---- wie haalt: een ronde geldt vanaf zijn dag tot de volgende. Sleutel is de dag, zodat twee telefoons nooit een dubbele maken ----
export const rondes=()=>Object.keys(S.rondes).filter(k=>!S.rondes[k].af).sort().filter((k,i,l)=>!(l[i+1]<=today())).map(d=>rij(d));
const vast=new Map(), rij=d=>{const r=vast.get(d)||{d};vast.set(d,r);return Object.assign(r,{w:wie(S.rondes[d].w)})};
export const rondeVan=k=>rondes().filter(r=>r.d<=k).pop(), rondeDagen=r=>days().filter(k=>rondeVan(k)==r), haler=k=>rondeVan(k)?.w||[];
export const zetRonde=(d,w)=>{S.rondes[d]={w,by:ME||undefined}}, schuifRonde=(d,naar)=>{S.rondes[naar]=S.rondes[d];delete S.rondes[d]};

// ---- klussen en plannen ----
export const LOS='los', plans=()=>whole(S).filter(p=>p.id!=LOS).sort((a,b)=>a.key<b.key?-1:1), loose=()=>whole(S).find(p=>p.id==LOS)?.tasks||[];
export const wanneer=(p,t)=>diff(today(),plus(p.key,t.off));
export const stand=p=>{const o=p.tasks.filter(t=>!t.done).sort((a,b)=>a.off-b.off);return{open:o,eerst:o[0],laat:o.filter(t=>wanneer(p,t)<0).length,niemand:o.filter(t=>!wie(t.w).length).length,klaar:p.tasks.length-o.length}};
export const dagTaken=k=>whole(S).flatMap(p=>p.tasks.filter(t=>!t.done&&plus(p.key,t.off)==k).map(t=>[p,t]));
export const aan=m=>!S.uit[m];
export const moment=()=>(h=>h<15?'dag':h<20?'middag':'avond')(new Date().getHours());
