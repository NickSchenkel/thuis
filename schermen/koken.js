// Koken en gerechten. Koken gaat één stap per scherm, groot genoeg om van een afstand te lezen.
import {$,S,act,cap,diff,dish,esc,eten,eters,iedereen,laatst,leegDag,nl,num,porties,rel,today,toast,uid} from '../gegevens.js';
import {dicht,doe,formulier,ic,kleur,kop,link,paneel,plate} from '../basis.js';
import {CAT,getCat,ingText,matchAll,toIng} from '../winkel.js';
import {STEPS,stepsOf} from '../begin.js';

// ---- wat zit erin ----
// Deze zes woorden zijn dezelfde als de eetwensen van personen. Wordt bij het samenvoegen WENSEN uit gegevens.js.
const BEVAT=['vlees','vis','zuivel','ei','gluten','noten'];
const ZIT={vlees:/\bkip(?!pen?ei)|gehakt|\bspek|\bham\b|worst|biefstuk|\brund|varken|kalkoen|shoarma|salami|chorizo|bacon|\blams/i,vis:/\bvis|vis\b|zalm|tonijn|garna|kabeljauw|mossel|ansjovis|makreel|haring/i,
  ei:/\bei(er|tje|wit|\b)|scharrelei|mayonaise/i,noten:/\bnoten|walno|hazelno|pinda|cashew|amandel|pesto/i,zuivel:/(?<!kokos|amandel|haver|soja)melk|kaas|(?<!kokos)room|(?<!pinda)boter|yoghurt|kwark|\bfeta|mozza|burrata|parmez|crème/i,
  gluten:/pasta|spaghetti|penne|rigatoni|macaroni|lasagne|noedel|brood|tortilla|wrap|couscous|bulgur|\b(tarwe)?bloem\b/i};
const raad=l=>BEVAT.filter(b=>l.some(i=>ZIT[b].test(i.n)));
// Gerechten van voor deze versie hebben nog geen `bevat`. Dan leest Thuis het uit de ingrediënten.
export const bevatVan=d=>d.bevat??raad(d.ing);

// ---- gerechten ----
export const gegeten=d=>laatst(d.id)?rel(diff(today(),laatst(d.id))):'';
// kies is een datum: dan kiest een tik dat gerecht voor die dag, anders opent hij het recept.
function gerechten(kies=''){const l=S.dishes.slice().sort((a,b)=>a.n.localeCompare(b.n,'nl'));
  paneel(`${kop(kies?'Kies een gerecht':'Gerechten')}<div class="rows">${l.map(d=>`<button class="row" data-a="${kies?`kies:${d.id}:${kies}`:'recept:'+d.id}">${plate(d.art,'mini')}<span class="g"><b>${esc(d.n)}</b><span class="s soft">${d.min} min${gegeten(d)?', '+gegeten(d):''}</span></span>${ic('right')}</button>`).join('')||'<p class="soft" style="padding:8px 0 14px">Nog geen gerechten. Begin met iets wat jullie vaak eten.</p>'}</div>
  <div class="vast"><button class="btn wide" data-a="gerecht:${kies?':'+kies:''}">Nieuw gerecht</button></div>`);$('sheet').scrollTop=0}
const BORD=[['taco','Wraps'],['bowl','Bowl'],['curry','Met rijst'],['wok','Noedels'],['pasta','Pasta'],['soep','Soep'],['pan','Uit de pan']];
const schoon=t=>t.split('\n').map(x=>x.replace(/^\s*(stap\s*\d+\s*[:.)-]?|\d+\s*[.)](?=\s)|[•*–-](?=\s))\s*/i,'').trim()).filter(Boolean).join('\n');
// Na het bewaren van een nieuw gerecht staat het meteen op de dag waar je mee bezig was.
function gerechtForm(d,dg,na){
  const zit=d?bevatVan(d):[];
  formulier(d?d.n:'Nieuw gerecht',[['n','Naam',d?.n,'','Bijvoorbeeld lasagne'],['ing','Ingrediënten voor twee, één per regel',d?ingText(d.ing):'','area','400 g kipfilet\n1 paprika'],
    ['min','Minuten',d?.min||30,'num'],['steps','Bereiding, één stap per regel',d?d.steps??STEPS[d.n]??'':'','area','Snijd de ui\nBak het gehakt 5 minuten'],['url','Link naar het recept, mag leeg',d?.url,'url'],
    ['bevat','','','vast',`<fieldset class="f"><legend>Dit zit erin</legend><p class="soft s" style="margin-bottom:8px">Geraden uit de ingrediënten. Pas aan wat niet klopt.</p><div class="opts">${BEVAT.map(b=>`<label><input type="checkbox" name="bevat" value="${esc(b)}" ${zit.includes(b)?'checked':''}>${esc(cap(b))}</label>`).join('')}</div></fieldset>`],
    ['art','Bord',d?.art||'bowl','sel',BORD.map(([k,t])=>[k,`${plate(k,'bord')}${t}`])]],
    f=>{const v={n:f.n,art:f.art,steps:schoon(f.steps),url:/^https?:\/\//i.test(f.url)?f.url:'',min:Math.round(num(f.min))||30,ing:toIng(f.ing),bevat:[...$('sheet').querySelectorAll('[name=bevat]:checked')].map(e=>e.value)},id=d?.id||uid();
      act(d?'Bewaard':`${v.n} staat bij jullie gerechten`,()=>{if(!d)return S.dishes.push({id,e:0,...v});const x=S.dishes.find(x=>x.id==id);if(!x)throw new Error('weg');Object.assign(x,v)});
      CAT?matchAll():getCat();if(!dish(id))return;if(dg)doe('kies',id,dg);else na?.()},
    d&&(()=>act('Gerecht verwijderd',()=>{S.dishes.splice(S.dishes.findIndex(x=>x.id==d.id),1);for(const k in S.week)if(S.week[k].d==d.id)leegDag(k)})));
  // Meeraden tijdens het typen, tot iemand zelf iets aantikt.
  const F=$('sheet').querySelector('form'),vak=[...F.querySelectorAll('[name=bevat]')];let zelf=!!d?.bevat;
  F.addEventListener('change',e=>{if(e.target.name=='bevat')zelf=true});
  F.elements.ing.addEventListener('input',e=>{if(zelf)return;const r=raad(toIng(e.target.value));for(const v of vak)v.checked=r.includes(v.value)})}

// ---- koken ----
let d,k,i=0,p,eet,slot=null,open=false,eind=0,klaar=false,tik,geluid,laatste='';
const tijd=()=>{const s=Math.max(0,Math.ceil((eind-Date.now())/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
// '1 uur en 20 minuten', '8 tot 10 minuten' en '20 min' worden een wekker, hooguit twee per stap.
const tijden=t=>[...new Set([...t.matchAll(/(\d+(?:[.,]\d+)?)\s*uur(?:\s+en\s+(\d+)\s*min\w*)?|(\d+)\s*min(?:uten|uut)?\b/gi)].map(m=>m[3]?+m[3]:Math.round(num(m[1])*60)+(+m[2]||0)))].filter(m=>m>0).slice(0,2);
const maat=x=>{if(!x.q)return'';const v=x.q*p/2;return`${nl(/^(g|ml)$/.test(x.u)?v>=20?Math.round(v/5)*5:Math.ceil(v):/^(kg|l)$/.test(x.u)?+v.toFixed(2):Math.max(.5,Math.round(v*2)/2))}${x.u?' '+esc(x.u):''}`};
const wekker=()=>eind?`<button class="btn wekker num" data-a="wekker:0" aria-label="Stop de wekker">${ic('klok')}<span id="wk">${klaar?'Klaar!':tijd()}</span></button>`:'';
function stap(){
  const st=stepsOf(d),n=st.length;i=Math.min(i,n);const t=i?tijden(st[i-1]):[],nu=k==today()&&!S.week[k]?.ok;
  paneel(`<div class="kook tint" style="${kleur(d)}"><div class="in"><div class="bar"><b>${esc(d.n)}</b><button class="round" data-a="dicht" aria-label="Sluit">${ic('x')}</button></div>${n?`<div class="dots" role="img" aria-label="${i?`Stap ${i} van ${n}`:`${n} stappen`}">${st.map((_,j)=>`<i class="${j<i?'on':''}"></i>`).join('')}</div>`:''}</div>
  <div class="stap in${i?'':' eerst'}">${i?`<p tabindex="-1" id="stap">${esc(st[i-1])}</p>`:`${plate(d.art,'bordje')}<h2 tabindex="-1" id="stap">${d.ing.length?`Zet klaar voor ${eet}`:`Voor ${eet}`}</h2>${p!=eet?`<p class="soft s klein">Samen ${nl(+p.toFixed(2))} porties</p>`:''}${d.ing.length?`<div class="ings">${d.ing.map(x=>`<b class="num">${maat(x)}</b><span>${esc(x.n)}</span>`).join('')}</div>`:''}
    ${n||d.url?'':'<p class="soft klein" style="margin-top:20px">Er staat nog geen bereiding bij.</p>'}<div class="meer">${d.url?`<a class="link" target="_blank" rel="noopener noreferrer" href="${esc(d.url)}">Open het recept online</a>`:''}${link('gerecht:'+d.id,'Gerecht aanpassen')}</div>`}
  ${wekker()||(t.length?`<div class="wekkers">${t.map(m=>`<button class="btn wekker" data-a="wekker:${m}">${ic('klok')}Zet de wekker op ${m} min</button>`).join('')}</div>`:'')}</div>
  <div class="acts in">${i?`<button class="btn alt" data-a="stap:-1" aria-label="Vorige stap">${ic('left')}</button>`:''}<button class="btn" data-a="${i<n?'stap:1':'opgediend'}">${i<n?i?'Volgende stap':'Begin':nu?'Aan tafel':'Klaar'}</button></div></div>`,'full')}
const wakker=async()=>{try{const s=await navigator.wakeLock?.request('screen');if(open&&!slot)slot=s;else s?.release()}catch{}};
// Wie het recept per ongeluk sluit, komt terug bij dezelfde stap.
function begin(x,dg,w){const zelfde=[x.id,dg].join();if(laatste!=zelfde)i=0;laatste=zelfde;d=x;k=dg;p=porties(w);eet=eters(w);open=true;stap();$('sheet').scrollTop=0;if(!slot)wakker()}
// app.js roept dit aan als het paneel sluit. De wekker loopt door, want het eten staat nog op.
export const stop=()=>{open=false;try{slot?.release()}catch{}slot=null};
document.addEventListener('visibilitychange',()=>{if(document.hidden)slot=null;else if(open)wakker()});
const piep=()=>{try{for(const s of[0,.35,.7]){const o=geluid.createOscillator(),g=geluid.createGain();o.frequency.value=880;g.gain.value=.25;o.connect(g).connect(geluid.destination);o.start(geluid.currentTime+s);o.stop(geluid.currentTime+s+.2)}}catch{}navigator.vibrate?.([200,150,200])};
function loop(){const e=$('wk');if(Date.now()<eind){if(e)e.textContent=tijd();return}
  if(!klaar){klaar=true;if(!open)toast('De wekker is klaar')}if(e)e.textContent='Klaar!';
  // Een halve minuut blijven piepen, daarna is het genoeg.
  const over=Math.round((Date.now()-eind)/500);if(over<60){if(over%5==0)piep()}else{clearInterval(tik);if(!open)eind=0}}

export const acties={
  kook(dg){const x=eten(dg);if(!x||x.easy)return doe('dag',dg);begin(x,dg,S.week[dg])},
  recept(id){const x=dish(id);if(x)begin(x,'',iedereen())},
  stap(n){i=Math.max(0,i+ +n);stap();const e=$('stap');e.parentElement.scrollTop=0;e.focus({preventScroll:true})},
  wekker(m){clearInterval(tik);klaar=false;eind=+m?Date.now()+m*6e4:0;if(+m){try{geluid||=new(window.AudioContext||window.webkitAudioContext)();geluid.resume()}catch{}tik=setInterval(loop,500)}stap()},
  opgediend(){const dg=k;laatste='';i=0;clearInterval(tik);eind=0;dicht();if(dg==today()&&S.week[dg]&&!S.week[dg].ok)act('Eet smakelijk',()=>S.week[dg].ok=1)},
  gerechten,
  // Vanuit het recept ga je na het aanpassen terug naar het recept.
  gerecht(id,dg){const x=id&&dish(id),terug=k;gerechtForm(x||null,dg,x?()=>{const y=dish(id);terug&&eten(terug)==y?begin(y,terug,S.week[terug]):begin(y,'',iedereen())}:()=>gerechten())}};
