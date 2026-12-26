// Koken en gerechten. Eerst het hele gerecht, daarna koken met één stap per scherm, groot genoeg om van een afstand te lezen.
import {$,S,act,cap,diff,dish,esc,eten,eters,iedereen,laatst,leegDag,nl,num,porties,rel,today,toast,uid,WENSEN,naam,samen,solo,wie,ME} from '../gegevens.js';
import {FOTO,dicht,doe,formulier,foto,heeftFoto,ic,kop,lijktOp,link,mini,paneel} from '../basis.js';
import {CAT,getCat,ingText,matchAll,toIng} from '../winkel.js';
import {STEPS,stepsOf} from '../begin.js';

// ---- wat zit erin ----
const ZIT={vlees:/\bkip(?!pen?ei)|gehakt|\bspek|\bham\b|worst|biefstuk|\brund|varken|kalkoen|shoarma|salami|chorizo|bacon|\blams/i,vis:/\bvis|vis\b|zalm|tonijn|garna|kabeljauw|mossel|ansjovis|makreel|haring/i,
  ei:/\bei(er|tje|wit|\b)|scharrelei|mayonaise/i,noten:/\bnoten|walno|hazelno|pinda|cashew|amandel|pesto/i,zuivel:/(?<!kokos|amandel|haver|soja)melk|kaas|(?<!kokos)room|(?<!pinda)boter|yoghurt|kwark|\bfeta|mozza|burrata|parmez|crème/i,
  gluten:/pasta|spaghetti|penne|rigatoni|macaroni|lasagne|noedel|brood|tortilla|wrap|couscous|bulgur|\b(tarwe)?bloem\b/i};
const raad=l=>WENSEN.filter(b=>l.some(i=>ZIT[b].test(i.n)));
// Gerechten van voor deze versie hebben nog geen `bevat`. Dan leest Thuis het uit de ingrediënten.
export const bevatVan=d=>d.bevat??raad(d.ing);

// ---- gerechten ----
export const gegeten=d=>laatst(d.id)?rel(diff(today(),laatst(d.id))):'';
const gerechten=()=>{const l=S.dishes.slice().sort((a,b)=>a.n.localeCompare(b.n,'nl'));
  paneel(`${kop('Gerechten')}${l.length>7?`<label class="zoek">${ic('zoek','k')}<input id="gzoek" type="search" autocomplete="off" enterkeyhint="search" placeholder="Zoek een gerecht" aria-label="Zoek een gerecht"></label>`:''}<div class="rows" id="glijst">${l.map(d=>`<button class="row gr" data-a="recept:${d.id}" data-n="${esc(d.n.toLowerCase())}">${foto(d)}<span class="g"><b>${esc(d.n)}</b><span class="s soft">${ic('klok')}${d.min} min${gegeten(d)?', '+gegeten(d):''}</span></span>${ic('right','kk')}</button>`).join('')}<p class="soft row" id="gniets" ${l.length?'hidden':''}>${l.length?'Geen gerecht gevonden':'Nog geen gerechten. Begin met iets wat jullie vaak eten.'}</p></div>
  <div class="vast"><button class="btn wide" data-a="gerecht:">${ic('plus','k')}Nieuw gerecht</button></div>`);$('sheet').scrollTop=0};

// ---- eigen foto: klein genoeg om versleuteld mee te delen ----
const LANG=32000;
async function verklein(f){const u=URL.createObjectURL(f);try{const m=new Image();m.src=u;await m.decode();const w=m.naturalWidth,h=m.naturalHeight,c=document.createElement('canvas'),x=c.getContext('2d');
  // Uitsnede van 7 bij 5, en dan kleiner tot hij past.
  const sw=Math.min(w,h*1.4),sh=sw/1.4;for(const[b,q]of[[840,.6],[720,.55],[640,.5],[560,.45],[480,.4],[360,.35]]){c.width=b;c.height=Math.round(b/1.4);x.drawImage(m,(w-sw)/2,(h-sh)/2,sw,sh,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',q);if(d.length<LANG)return d}throw 0}finally{URL.revokeObjectURL(u)}}
const keus=(v,nu,h)=>`<label><input type="radio" name="foto" value="${esc(v)}" ${v==nu?'checked':''}>${h}</label>`;
const fotoVeld=d=>{const eigen=d?.foto?.startsWith('data:')?d.foto:'',nu=eigen?'eigen':d?.foto||'';
  return`<fieldset class="f"><legend>Foto</legend><div class="fotos" id="fotos"><label><input type="file" id="gfoto" accept="image/*"><span class="foto mini leeg">${ic('camera')}<span>Eigen</span></span></label><span id="feigen">${eigen?keus('eigen',nu,`<img class="foto mini" src="${esc(eigen)}" alt="Eigen foto">`):''}</span><span id="fauto"></span>${FOTO.map(f=>keus(f,nu,`<img class="foto mini" src="foto/${f}-k.jpg" alt="${f}" loading="lazy">`)).join('')}${keus('geen',nu,`<span class="foto mini leeg">${ic('vork')}<span>Geen</span></span>`)}</div><p class="late s klein" id="fmeld" role="alert"></p></fieldset>`};
const schoon=t=>t.split('\n').map(x=>x.replace(/^\s*(stap\s*\d+\s*[:.)-]?|\d+\s*[.)](?=\s)|[•*–-](?=\s))\s*/i,'').trim()).filter(Boolean).join('\n');
// Na het bewaren van een nieuw gerecht staat het meteen op de dag waar je mee bezig was.
function gerechtForm(d,dg,na){
  const zit=d?bevatVan(d):[];let eigen=d?.foto?.startsWith('data:')?d.foto:'';
  formulier(d?'Gerecht aanpassen':'Nieuw gerecht',[['n','Naam',d?.n,'','Bijvoorbeeld lasagne'],['','','','vast',fotoVeld(d)],['ing','Ingrediënten voor twee, één per regel',d?ingText(d.ing):'','area','400 g kipfilet\n1 paprika'],
    ['min','Minuten',d?.min||30,'num'],['steps','Bereiding, één stap per regel',d?d.steps??STEPS[d.n]??'':'','area','Snijd de ui\nBak het gehakt 5 minuten'],['url','Link naar het recept, mag leeg',d?.url,'url'],
    ['bevat','','','vast',`<fieldset class="f"><legend>Dit zit erin</legend><p class="soft s" style="margin-bottom:8px">Geraden uit de ingrediënten. Pas aan wat niet klopt.</p><div class="opts">${WENSEN.map(b=>`<label><input type="checkbox" name="bevat" value="${esc(b)}" ${zit.includes(b)?'checked':''}>${esc(cap(b))}</label>`).join('')}</div></fieldset>`]],
    f=>{const v={n:f.n,art:d?.art||'bowl',foto:f.foto=='eigen'?eigen:f.foto||'',steps:schoon(f.steps),url:/^https?:\/\//i.test(f.url)?f.url:'',min:Math.round(num(f.min))||30,ing:toIng(f.ing),bevat:[...$('sheet').querySelectorAll('[name=bevat]:checked')].map(e=>e.value)},id=d?.id||uid();
      act(d?'Bewaard':`${v.n} staat bij jullie gerechten`,()=>{if(!d)return S.dishes.push({id,e:0,...v});const x=S.dishes.find(x=>x.id==id);if(!x)throw new Error('weg');Object.assign(x,v)});
      CAT?matchAll():getCat();if(!dish(id))return;if(dg)doe('kies',id,dg);else na?.()},
    d&&(()=>act('Gerecht verwijderd',()=>{S.dishes.splice(S.dishes.findIndex(x=>x.id==d.id),1);for(const k in S.week)if(S.week[k].d==d.id)leegDag(k)})));
  // Meeraden tijdens het typen, tot iemand zelf iets aantikt.
  const F=$('sheet').querySelector('form');
  // Zonder eigen keuze kiest Thuis een foto bij de naam. Past er geen, dan blijft het vlak leeg.
  const auto=()=>{const g=lijktOp(F.elements.n.value),aan=!F.querySelector('[name=foto]:checked')||F.querySelector('[name=foto]:checked').value=='';$('fauto').innerHTML=g?keus('',aan?'':'x',`<img class="foto mini" src="foto/${g}-k.jpg" alt="Past bij de naam">`):''};
  auto();F.elements.n.addEventListener('input',auto);
  $('gfoto').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;$('fmeld').textContent='';try{eigen=await verklein(f);if(!F.isConnected)return;$('feigen').innerHTML=keus('eigen','eigen',`<img class="foto mini" src="${eigen}" alt="Eigen foto">`);$('fotos').scrollLeft=0}catch{$('fmeld').textContent='Deze foto lukt niet. Probeer een andere.'}e.target.value=''});
  const vak=[...F.querySelectorAll('[name=bevat]')];let zelf=!!d?.bevat;
  F.addEventListener('change',e=>{if(e.target.name=='bevat')zelf=true});
  F.elements.ing.addEventListener('input',e=>{if(zelf)return;const r=raad(toIng(e.target.value));for(const v of vak)v.checked=r.includes(v.value)})}

// ---- koken ----
let d,k,i=0,p,eet,slot=null,open=false,eind=0,klaar=false,tik,geluid,laatste='';
const tijd=()=>{const s=Math.max(0,Math.ceil((eind-Date.now())/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
// '1 uur en 20 minuten', '8 tot 10 minuten' en '20 min' worden een wekker, hooguit twee per stap.
const tijden=t=>[...new Set([...t.matchAll(/(\d+(?:[.,]\d+)?)\s*uur(?:\s+en\s+(\d+)\s*min\w*)?|(\d+)\s*min(?:uten|uut)?\b/gi)].map(m=>m[3]?+m[3]:Math.round(num(m[1])*60)+(+m[2]||0)))].filter(m=>m>0).slice(0,2);
const maat=x=>{if(!x.q)return'';const v=x.q*p/2;return`${nl(/^(g|ml)$/.test(x.u)?v>=20?Math.round(v/5)*5:Math.ceil(v):/^(kg|l)$/.test(x.u)?+v.toFixed(2):Math.max(.5,Math.round(v*2)/2))}${x.u?' '+esc(x.u):''}`};
const wekker=()=>eind?`<button class="btn alt num" data-a="wekker:0" aria-label="Stop de wekker">${ic('klok')}<span id="wk">${klaar?'Klaar':tijd()}</span></button>`:'';
const naamKok=w=>!wie(w).length?'Niemand':samen(w)?'Samen':wie(w).join()==ME?'Jij':esc(naam(w));
// Eerst het gerecht zelf: foto, wat je nodig hebt en alle stappen onder elkaar.
function recept(){const st=stepsOf(d),w=S.week[k],nu=k==today()&&!w?.ok,vast=n=>n?`<div class="plak">${n}</div>`:'';
  paneel(`<div class="recept"><div class="over"><button class="round" data-a="dicht" aria-label="Terug">${ic('terug')}</button><button class="round" data-a="gerecht:${d.id}" aria-label="Gerecht aanpassen">${ic('potlood')}</button></div>${heeftFoto(d)?foto(d,0):''}
  <div class="in kopje"><h1 tabindex="-1" id="stap">${esc(d.n)}</h1><div class="blok"><div class="feit"><div><span class="s soft">${mini('klok')}Tijd</span><b>${d.min} min</b></div><div><span class="s soft">${mini('personen')}Personen</span><b class="num">${eet}</b></div>${solo()&&k?'':`<div><span class="s soft">${mini(k?'kook':'agenda')}${k?'Kookt':'Laatst'}</span><b>${k?naamKok(w?.w):cap(gegeten(d)||'nog niet')}</b></div>`}</div></div>
  ${d.ing.length?`<h2>${mini('mand','win')}Ingrediënten</h2>${p!=eet?`<p class="soft s">Samen ${nl(+p.toFixed(2))} porties</p>`:''}<div class="rows">${d.ing.map(x=>`<div class="ing"><span>${esc(cap(x.n))}</span><span class="soft num">${maat(x)}</span></div>`).join('')}</div>`:''}
  <h2>${mini('kook','eten')}Bereiding</h2>${st.length?`<ol class="bereid">${st.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:`<p class="soft" style="padding:8px 0 24px">Er staat nog geen bereiding bij.</p>`}${d.url?`<a class="pil" style="margin:16px 0 20px" target="_blank" rel="noopener noreferrer" href="${esc(d.url)}">${ic('link')}Open het recept online</a>`:''}</div>
  ${vast(st.length?`<button class="btn" data-a="stap:1">${ic('kook','k')}Begin met koken</button>`:nu?`<button class="btn" data-a="opgediend">${ic('vork','k')}Aan tafel</button>`:'')}</div>`,'full')}
function stap(){
  const st=stepsOf(d),n=st.length;i=Math.min(i,n);if(!i)return recept();const t=tijden(st[i-1]);
  paneel(`<div class="kook"><div class="bar"><b>${esc(d.n)}</b><button class="round" data-a="dicht" aria-label="Sluit">${ic('x')}</button></div><div class="dots" aria-hidden="true">${st.map((_,j)=>`<i class="${j<i?'on':''}"></i>`).join('')}</div>
  <div class="stap"><p class="soft num">Stap ${i} van ${n}</p><p class="groot" tabindex="-1" id="stap">${esc(st[i-1])}</p>
  <div class="wekkers">${wekker()||t.map(m=>`<button class="btn alt" data-a="wekker:${m}">${ic('klok')}Wekker ${m} min</button>`).join('')}</div></div>
  <div class="plak"><button class="btn alt" data-a="stap:-1" aria-label="${i>1?'Vorige stap':'Terug naar het gerecht'}">${ic('terug')}</button><button class="btn" data-a="${i<n?'stap:1':'opgediend'}">${i<n?'Volgende stap':k==today()&&!S.week[k]?.ok?'Aan tafel':'Klaar'}</button></div></div>`,'full')}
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
  stap(n){i=Math.max(0,i+ +n);stap();const e=$('stap');$('sheet').scrollTop=0;e.focus({preventScroll:true})},
  wekker(m){clearInterval(tik);klaar=false;eind=+m?Date.now()+m*6e4:0;if(+m){try{geluid||=new(window.AudioContext||window.webkitAudioContext)();geluid.resume()}catch{}tik=setInterval(loop,500)}stap()},
  opgediend(){const dg=k;laatste='';i=0;clearInterval(tik);eind=0;dicht();if(dg==today()&&S.week[dg]&&!S.week[dg].ok)act('Eet smakelijk',()=>S.week[dg].ok=1)},
  gerechten,
  // Vanuit het recept ga je na het aanpassen terug naar het recept.
  gerecht(id,dg){const x=id&&dish(id),terug=k;gerechtForm(x||null,dg,x?()=>{const y=dish(id);terug&&eten(terug)==y?begin(y,terug,S.week[terug]):begin(y,'',iedereen())}:()=>gerechten())}};
