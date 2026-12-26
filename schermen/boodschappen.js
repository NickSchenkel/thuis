// Boodschappen: in de volgorde van de winkel, verdeeld over rondes (wie gaat, wanneer, voor welke dagen). Tik op een regel om af te vinken, op de prijs voor details.
import {$,S,PROEF,act,cap,dag,days,diff,doet,esc,eur,fmt,mensen,naam,nl,plus,read,render,rondeDagen,rondeVan,rondes,schuifRonde,solo,today,wissel,write,zetRonde} from '../gegevens.js';
import {TICK,ava,dicht,doe,ic,kiesWie,kop,label,link,mini,paneel,pr,step,tabs,tegel,top} from '../basis.js';
import {weekRij} from './budget.js';
import {AISLES,CAT,ahDate,anderProduct,findAH,getCat,kosten,legInKar,lijst,nm,price,prod,ruimOp,sk,verdeel,waarvoor} from '../winkel.js';

// ---- terugkomen waar je was: iOS sluit de app soms af terwijl je in de winkel staat ----
const PLEK='thuis'+(PROEF?'-proef':'')+'-plek', plek=read(PLEK);
let keus=null,kar=false,thuis=false,terugNaar=null; // keus: '' is alles, 'nu' is vanavond, anders de dag van een ronde; null is nog niet gekozen
if(plek?.s=='boodschappen'&&Date.now()-plek.at<12e5&&/^#?(boodschappen)?$/.test(location.hash)){history.replaceState(null,'','#boodschappen');({keus,kar}=plek);terugNaar=plek.y}
const bewaarPlek=()=>write(PLEK,document.querySelector('.voet')?{s:'boodschappen',keus,kar,y:scrollY,at:Date.now()}:null);
addEventListener('pagehide',bewaarPlek);document.addEventListener('visibilitychange',()=>{if(document.hidden)bewaarPlek()});

// ---- de lijst ----
const GANG=['wortel','visje','kaas','pot','spuit'];
const ronde=d=>rondes().find(r=>r.d==d), filter=()=>keus=='nu'?today():keus?ronde(keus):undefined;
const kanKiezen=()=>!solo(), wanneer=d=>d<=today()?'Vandaag':cap(dag(d));
const reeks=l=>l.map((k,i)=>!i||diff(l[i-1],k)>1?[k]:null).filter(Boolean).map(([k])=>{let e=k;while(l.includes(plus(e,1)))e=plus(e,1);const n=d=>d==today()?'vandaag':dag(d);return e==k?n(k):diff(k,e)==1?`${n(k)} en ${n(e)}`:`${n(k)} tot en met ${n(e)}`}).join(', ');
// Dagen waar nog iets voor nodig is, maar die in geen ronde vallen.
const zonderRonde=()=>days().filter(k=>!rondeVan(k)&&verdeel(k).open.length);
const maat=x=>[x.k>1?x.k+(x.ah?.s=='per stuk'?'':' ×'):'',x.ah?x.k>1&&x.ah.s=='per stuk'?'stuks':x.ah.s:!x.x&&x.q&&x.k<2?`${nl(+x.q.toFixed(1))} ${x.u}`.trim():''].filter(Boolean).join(' ');
const rij=(x,erin)=>{const m=maat(x);return`<div class="gro"><button class="t" role="checkbox" aria-checked="${!!erin}" data-a="${erin?'uitkar':'inkar'}:${esc(x.id)}">${TICK}<span class="g"><b>${esc(cap(nm(x)))}</b>${m&&m!='1'?`<span class="s soft num">${esc(m)}</span>`:''}</span></button><button class="qty" data-a="product:${esc(x.id)}" aria-label="${esc(nm(x))}, details">${x.ah?geld(price(x.ah)*x.k):''}${ic('meer','k')}</button></div>`};
const uitklap=(a,on,t,n,i)=>`<button class="row" data-a="${a}" aria-expanded="${on}">${tegel(i,'win')}<b class="g">${t}</b><span class="soft num">${n}</span>${ic(on?'down':'right','kk')}</button>`;
export function teken(){
  const rs=rondes(),nu=verdeel(today()).open.length,eerst=rondeVan(today()),kan=kanKiezen();
  // Beginnen met de ronde van vandaag, als daar nog iets voor te halen is.
  if(keus==null)keus=kan&&eerst&&verdeel(eerst).open.length?eerst.d:'';
  if(keus=='nu'?!lijst(today()).length:keus&&(!kan||!ronde(keus)))keus='';
  const f=filter(),{open,kar:in_}=verdeel(f),n=open.length+in_.length,r=keus&&keus!='nu'?f:null,al=lijst(f,1),los=!keus&&kan?zonderRonde():[],ah=open.filter(x=>x.ah);
  // Alleen vanavond is pas nuttig als dat minder is dan de ronde van vandaag, of de hele lijst.
  const vanavond=keus=='nu'||nu>0&&nu<verdeel(kan?eerst:undefined).open.length,l=[...(vanavond?[['nu','Vanavond']]:[]),...(kan?rs.map(x=>[x.d,wanneer(x.d)]):[]),['','Alles']];
  if(terugNaar!=null){const y=terugNaar;terugNaar=null;requestAnimationFrame(()=>scrollTo(0,y))}
  const wieRij=(d,links,t,s)=>`<div class="rows eerst"><button class="row" data-a="ronde:${d}">${links}<span class="g"><b>${t}</b><span class="s soft">${s}</span></span>${ic('right','kk')}</button></div>`;
  return`${top('Boodschappen',{plus:1,onder:l.length>1?tabs('keus',keus,l):''})}
  <div class="in lijst">${r?wieRij(r.d,r.w.length?ava(r.w):tegel('erbij','let'),r.w.length?esc(cap(doet(r.w,'haalt dit','jullie halen dit samen'))):'Wie haalt dit?',voorWat(r)):''}
  ${los.length||!keus&&kan&&!rs.length&&open.length?wieRij(los[0]||today(),tegel('erbij','let'),'Wie haalt dit?',los.length?`Voor ${reeks(los)} is er nog geen ronde`:'Er is nog geen ronde gepland'):''}
  ${AISLES.map((p,i)=>{const l=open.filter(x=>x.a==i);return l.length?`<h2 class="pad">${mini(GANG[i],'win')}${p}</h2><div class="rows">${l.map(x=>rij(x)).join('')}</div>`:''}).join('')}
  ${open.length?'':`<div class="leegtekst"><p class="soft">${n?'Alles zit in de kar.':al.length||keus?'Hier is niets voor nodig.':'De lijst is leeg. Kies gerechten voor de week, dan staat hier vanzelf wat je nodig hebt.'}</p>${n||keus||al.length?'':`<button class="btn" style="margin:20px auto 0" data-a="ga:week">${ic('week','k')}Naar het weekmenu</button>`}</div>`}
  <div class="rows" style="margin-top:24px">${in_.length?`<div>${uitklap('kar',kar,'In de kar',in_.length,'mand')}${kar?in_.map(x=>rij(x,1)).join(''):''}</div>`:''}
   ${al.length?`<div>${uitklap('alinhuis',thuis,'Al in huis',al.length,'pand')}${thuis?`<div class="rows">${al.map(x=>`<div class="row"><span class="g"><b>${esc(cap(nm(x)))}</b><span class="s soft">Voor ${esc([...x.for].join(' en '))}</span></span>${link('isop:'+esc(sk(x)),'Is op','plus')}</div>`).join('')}</div>`:''}</div>`:''}
   ${weekRij()}
   ${ah.length?`<a class="row" style="color:inherit;text-decoration:none" target="_blank" rel="noopener" href="https://www.ah.nl/mijnlijst/add-multiple?${ah.map(x=>`p=${+x.ah.i}:${+x.k}`).join('&amp;')}">${tegel('link')}<span class="g"><b>Open als lijst bij Albert Heijn</b><span class="s soft">${ah.length<open.length?`${open.length-ah.length} zonder AH-product ${open.length-ah.length==1?'gaat':'gaan'} niet mee`:'Zet alles op Mijn lijst'}</span></span>${ic('link','k')}</a>`:''}</div>
  ${n&&ahDate?`<p class="soft s klein">Prijzen van ${fmt(ahDate,{day:'numeric',month:'long'})}, zonder bonus.</p>`:''}<div class="voetruimte"></div></div>
  <div class="voet" ${n?'':'hidden'}><div><span class="g"><span class="tel num"><b>${in_.length} van ${n}</b><span class="soft">circa ${eur(Math.round(kosten(open)+kosten(in_)))}</span></span>${pr(n?in_.length/n:0,'background:var(--c-win)')}</span>${in_.length?`<button class="btn" data-a="gehaald">${ic('check','k')}Klaar</button>`:''}</div></div>`}

// ---- een ronde: wie gaat, wanneer, en daaruit volgt voor welke dagen ----
const voorWat=r=>{const d=rondeDagen(r),l=lijst(r),los=l.some(x=>x.x);return`${d.length?`Voor het eten van ${reeks(d)}`:'Voor later'}${los?', met de losse boodschappen':''}`};
// Een paneel opnieuw tekenen zonder de plek voor toetsenbord en schermlezer te verliezen.
const paneelVast=h=>{const a=$('sheet').contains(document.activeElement)&&document.activeElement.dataset.a;paneel(h);if(a)[...$('sheet').querySelectorAll('[data-a]')].find(b=>b.dataset.a==a)?.focus({preventScroll:true})};
let R=null; // {d} van een ronde die bestaat, of {d,nieuw:1} zolang er nog niets gekozen is
function toonRonde(){
  const l=rondes(),r=R.nieuw?null:l.find(x=>x.d==R.d);if(!R.nieuw&&!r)return dicht();
  const n=r?lijst(r).length:0,mis=r?zonderRonde():[],dagNu=R.d<today()?today():R.d;
  paneelVast(`${kop(R.nieuw?'Nieuwe ronde':'Boodschappen halen')}<p class="soft">${r?`${voorWat(r)}. ${n} ${n==1?'product':'producten'}.`:'Een ronde geldt vanaf zijn dag tot de volgende ronde.'}</p>
  ${solo()?'':`<h3>Wie gaat?</h3>${kiesWie('rondewie',r?.w||[])}`}<h3>Wanneer?</h3><div class="dgn" role="group" aria-label="Wanneer">${days().map(k=>`<button data-a="rondedag:${k}" aria-pressed="${k==dagNu}" aria-label="${fmt(k,{weekday:'long',day:'numeric',month:'long'})}" ${l.some(x=>x!=r&&(x.d<today()?today():x.d)==k)?'disabled':''}>${fmt(k,{weekday:'short'})}<b>${+k.slice(8)}</b></button>`).join('')}</div>
  ${mis.length?`<p class="late s" style="margin-top:10px">Voor ${reeks(mis)} haalt dan nog niemand iets.</p>`:r?'<p class="soft s" style="margin-top:10px">Verschuif je de dag, dan verdeelt de lijst zich opnieuw.</p>':''}
  <div class="acts">${R.nieuw?'<button class="btn" data-a="rondeerbij">Zet erbij</button>':`<button class="btn" data-a="dicht">Klaar</button>${days().some(vrij)?`<button class="btn alt" data-a="extraronde">${ic('plus','k')}Extra ronde</button>`:''}`}</div>${R.nieuw?'':`<button class="link mid weg" data-a="wegronde">${ic('prullen','k')}Haal deze ronde weg</button>`}`)}
const vrij=k=>!rondes().some(r=>(r.d<today()?today():r.d)==k);
const maak=w=>{act('',()=>zetRonde(R.d,w));R={d:R.d}};

// ---- één product ----
let P=null;
const vind=id=>lijst().find(y=>y.id==id)||lijst(undefined,1).find(y=>y.id==id);
function toonProduct(id){const x=vind(id);if(!x)return dicht();P=id;const e=x.x&&S.extra.find(y=>y.id==id),door=e?.by&&mensen().length>1?naam(e.by):'';
  paneelVast(`${kop(cap(nm(x)))}<p class="soft num">${x.ah?`${esc(x.ah.s)}, ${geld(price(x.ah))}`:'Geen product van Albert Heijn gekozen'}</p><div class="rows" style="margin-top:14px">
  ${e?`<div class="set"><span>Aantal</span>${step('aantal:'+esc(id),x.k,'Aantal')}</div>${door?`<div class="set"><span>Toegevoegd door</span><span class="soft">${esc(door)}</span></div>`:''}`
    :waarvoor(x).map(p=>`<div class="set"><span>${esc(p.n)}${p.d=='taak'?'':`<span class="s soft" style="display:block">${wanneer(p.d)}</span>`}</span><span class="soft num" style="flex:none">${p.c?`${nl(p.c)} ×`:p.q?`${nl(+p.q.toFixed(1))} ${esc(x.u)||(p.q==1?'stuk':'stuks')}`:''}</span></div>`).join('')+(x.k>1?`<div class="set"><span>Meenemen</span><b class="num">${x.k} ×</b></div>`:'')}</div>
  <div class="rows" style="margin-top:14px"><button class="row" data-a="anderah">${tegel('wissel')}<b class="g">Ander product kiezen</b>${ic('right','kk')}</button>${e?'':`<button class="row" data-a="inhuis">${tegel('pand')}<span class="g"><b>Dit hebben we altijd in huis</b><span class="s soft">Komt pas weer op de lijst als het op is</span></span></button>`}</div>
  ${e?`<button class="btn alt wide" style="margin-top:14px" data-a="vanlijst">${ic('prullen','k')}Haal van de lijst</button>`:''}`)}
export const geld=n=>'€ '+n.toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
const zoekUit=()=>{const v=$('pzoek'),q=v?.value.trim();if(!v)return;const l=q?findAH(q,20):[];
  $('puit').innerHTML=l.map(p=>`<button class="row" data-a="neem:${p.i}"><span class="g"><b>${esc(nm({ah:p}))}</b><span class="s soft num">${esc(p.s)}, ${geld(p.p)}</span></span></button>`).join('')||`<p class="soft" style="padding-top:14px">${!CAT?'De producten zijn nu niet te laden.':q?'Niets gevonden. Probeer een korter woord.':'Typ wat je zoekt.'}</p>`};
document.addEventListener('input',e=>{if(e.target.id=='pzoek')zoekUit()});

const id_=r=>r.join(':');
export const acties={
  inkar(...r){act('',()=>legInKar(id_(r),filter(),1))}, uitkar(...r){act('',()=>legInKar(id_(r),filter(),0))},
  keus(v){keus=v||'';render()}, kar(){kar=!kar;render()}, alinhuis(){thuis=!thuis;render()},
  isop(...r){act('Staat op de lijst',()=>S.stock[id_(r)]=2)},
  vanavond(){keus='nu';render();doe('ga','boodschappen')},
  // Een dag mag ook: dan opent de ronde waar die dag in valt, of een nieuwe als die er niet is.
  ronde(d){const r=ronde(d)||rondeVan(d);R=r?{d:r.d}:{d:d<today()?today():d,nieuw:1};toonRonde()},
  rondewie(i){if(R.nieuw)maak([i]);else act('',()=>{const o=S.rondes[R.d];o.w=wissel(o.w,i)});toonRonde()},
  rondedag(k){if(R.nieuw)R.d=k;else if(k!=R.d){const oud=R.d;act('',()=>schuifRonde(oud,k));if(keus==oud)keus=k;R.d=k;render()}toonRonde()},
  rondeerbij(){maak([]);toonRonde()},
  extraronde(){const l=days().filter(vrij),d=l.find(k=>diff(R.d,k)>=3)||l.at(-1);if(d){R={d,nieuw:1};toonRonde()}},
  wegronde(){dicht();act('Ronde weg',()=>delete S.rondes[R.d])},
  product(...r){toonProduct(id_(r))},
  aantal(id,n){act('',()=>{const e=S.extra.find(x=>x.id==id);e.k=Math.max(1,(+e.k||1)+ +n)});toonProduct(id)},
  vanlijst(){dicht();act('Van de lijst',()=>{const i=S.extra.findIndex(e=>e.id==P);if(i>=0)S.extra.splice(i,1);delete S.got[P]})},
  inhuis(){const x=vind(P);dicht();if(x)act(cap(nm(x))+' is altijd in huis',()=>{S.stock[sk(x)]=1;delete S.got[x.id]})},
  anderah(){const x=vind(P);if(!x)return dicht();paneel(`${kop('Ander product')}<label class="zoek">${ic('zoek','k')}<input id="pzoek" type="search" autocomplete="off" enterkeyhint="search" aria-label="Zoek bij Albert Heijn" placeholder="Zoek bij Albert Heijn" value="${esc(x.x&&x.ah?'':x.n)}"></label><div id="puit" class="rows" style="min-height:50dvh;margin-top:6px"></div>`);$('sheet').scrollTop=0;getCat().then(zoekUit);if(!$('pzoek').value)$('pzoek').focus()},
  neem(i){const x=vind(P),p=CAT?.find(y=>y[0]==i);dicht();if(x&&p)act('Product gewijzigd',()=>anderProduct(x,prod(p)))},
  gehaald(){const r=keus&&keus!='nu'?filter():null,l=verdeel(filter()).open;
    if(r&&l.length)return paneel(`${kop(l.length==1?'Nog 1 ding niet afgevinkt':`Nog ${l.length} dingen niet afgevinkt`)}<p class="soft">${esc(l.map(nm).join(', '))}</p><div class="stapel"><button class="btn" data-a="rondeklaar:0">Laat op de lijst staan</button><button class="btn alt" data-a="rondeklaar:1">Dat hebben we al</button></div>`);
    acties.rondeklaar(0)},
  rondeklaar(alles){dicht();const f=filter(),was=rondes().filter(r=>(!keus||keus==r.d)&&lijst(r).length).map(r=>r.d);
    // Eerst tellen wat er overblijft, zodat de melding klopt.
    const rest=+alles?0:verdeel(f).open.length,d=keus;kar=false;keus='';
    act(rest?`Opgeruimd, ${rest} ${rest==1?'ding blijft':'dingen blijven'} op de lijst`:'Opgeruimd, alles is in huis',()=>{
      if(+alles)for(const x of verdeel(f).open)legInKar(x.id,f,1);
      // Is een ronde helemaal gehaald, dan is hij af. Oude rondes gaan na een maand weg.
      ruimOp(f);if(d!='nu'){const leeg=rondes().filter(r=>was.includes(r.d)&&!lijst(r).length);for(const r of leeg)S.rondes[r.d].af=1}
      for(const k in S.rondes)if(k<plus(today(),-30)&&S.rondes[k].af)delete S.rondes[k]})}};
