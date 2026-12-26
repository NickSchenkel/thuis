// Instellingen: wie er wonen, wat jullie gebruiken, samen delen, agenda, back-up en de eerste start.
import {$,ME,PROEF,S,act,agendaHaal,backup,begin,conf,deel,doeMee,doeners,esc,evState,koppelcode,mensen,nietLijst,persoon,solo,state,today,uid,wachtend,WENSEN,wie,wis,zetAgenda,zetIk,zetTerug,aan} from '../gegevens.js';
import {ava,dicht,doe,formulier,ic,kop,link,paneel,schakel,tegel,wieIn} from '../basis.js';
import {seed} from '../begin.js';
const jul=(wij,ik)=>solo()?ik:wij, kopje=(t,r='')=>`<div class="sec" style="margin-top:20px"><h3 style="margin:0">${t}</h3>${r}</div>`;
const rij=(a,t,s,voor='')=>`<button class="row" data-a="${a}">${voor}<span class="g"><b>${t}</b>${s?`<span class="s soft">${s}</span>`:''}</span>${ic('right','kk')}</button>`;
const en=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' en '+l.at(-1);
const vorm=()=>$('sheet').querySelector('form');
const terugNaar=(a='instellingen')=>$('sheet').querySelector('.sh').insertAdjacentHTML('afterbegin',`<button type="button" class="round terug" data-a="${a}" aria-label="Terug">${ic('terug')}</button>`);
// Namen en codes: iOS mag er niets aan verbeteren.
const letterlijk=()=>vorm().querySelectorAll('input,textarea').forEach(e=>{e.autocapitalize='off';e.spellcheck=false;e.setAttribute('autocorrect','off')});

// ---- het overzicht ----
const PORTIE=[[1,'Hele portie'],[.75,'Driekwart'],[.5,'Halve portie'],[1.5,'Anderhalf']];
const wens=p=>{const n=nietLijst(p);return n.includes('vlees')&&n.includes('vis')?['geen vlees of vis',...n.filter(x=>x!='vlees'&&x!='vis').map(x=>'geen '+x)]:n.map(x=>'geen '+x)};
const over=p=>{const l=[p.id==ME&&!solo()?'deze telefoon':'',p.doet?'':'alleen mee-eten',p.portie==1?'':(PORTIE.find(x=>x[0]==p.portie)?.[1]||'eigen portie').toLowerCase(),...wens(p)].filter(Boolean).join(', ');return l&&l[0].toUpperCase()+l.slice(1)};
export function instellingen(){
  const deelt=conf?(state?esc(state):wachtend()?'Bezig met delen':'Alles is gedeeld'):`Alles staat alleen op deze telefoon`;
  paneel(`${kop('Instellingen')}
  ${kopje(jul('Wie wonen er','Wie woont er'),link('persoon','Persoon erbij','erbij'))}<div class="rows">${mensen().map(p=>rij('persoon:'+esc(p.id),esc(p.n),esc(over(p)),ava(p.id))).join('')}</div>
  ${solo()?'':`${kopje('Van wie is deze telefoon?')}<div class="wie" role="group" aria-label="Van wie is deze telefoon?">${doeners().map(p=>`<button data-a="ben:${esc(p.id)}" aria-pressed="${p.id==ME}">${wieIn(p)}</button>`).join('')}</div>`}
  ${kopje(`Wat ${jul('gebruiken jullie','gebruik je')}?`)}<div class="rows">${[['huis','Huis','Klussen en plannen','bezem','klus'],['geld','Geld','Inleg, vaste lasten en sparen','geld','geld']].map(([k,t,s,i,c])=>schakel('onderdeel:'+k,aan(k),t,s,tegel(i,c))).join('')}</div>
  <p class="soft s bij">Zet je iets uit, dan verdwijnt alleen de tab. Alles blijft bewaard.</p>
  ${kopje('Delen en bewaren')}<div class="rows">${rij('delen','Samen delen',deelt,tegel('deel'))}${rij('agendalink','Gedeelde agenda',!conf?'Kan zodra '+jul('jullie samen delen','je deelt'):S.cal?esc(evState||'Gekoppeld'):'Nog niet gekoppeld',tegel('agenda','agenda'))}${rij('kopie','Back-up','Bewaar een bestand, of zet er een terug',tegel('fles'))}</div>
  <button class="link mid" style="margin-top:20px" data-a="loskoppelen">${ic('uit','k')}Deze telefoon loskoppelen</button>`)}

// ---- personen ----
const straks=f=>{for(const k in S.week)if(k>=today()&&!S.week[k].ok)f(S.week[k])};
// Wie weggaat of geen taken meer doet, staat ook nergens meer voor ingepland. Wat al gedaan is, blijft staan.
function haalUit(id,ookEten){const eraf=o=>{if(o.w!=null&&wie(o.w).includes(id))o.w=wie(o.w).filter(x=>x!=id)};
  S.chores.forEach(eraf);for(const p of S.projects)p.tasks.filter(t=>!t.done).forEach(eraf);for(const k in S.rondes)if(!S.rondes[k].af)eraf(S.rondes[k]);
  straks(w=>{eraf(w);if(ookEten&&w.mee)w.mee=w.mee.filter(x=>x!=id)})}
const zetPersoon=(id,o)=>{const i=S.people.findIndex(p=>p.id==id),v={...S.people[i],id,...o};if(id=='a'||id=='b'){S.names={...S.names,[id]:o.n??S.names[id]};delete v.n}i<0?S.people.push(v):S.people[i]=v};
function persoonForm(id,na=instellingen,ikZelf){const p=id&&persoon(id),laatste=p?.doet&&doeners().length<2,n0=p?nietLijst(p):[];
  const port=PORTIE.some(x=>x[0]==(p?.portie??1))?PORTIE:[...PORTIE,[p.portie,String(p.portie).replace('.',',')+' portie']];
  const kan=p&&mensen().length>1&&!laatste;
  formulier(p?p.n:ikZelf?'Wie ben jij?':'Persoon erbij',[['n','Naam',p?.n,'','Bijvoorbeeld Sam'],
    ...(laatste||ikZelf?[]:[['doet','Helpt mee met koken, halen en klussen',p?p.doet?1:0:1,'sel',[[1,'Ja'],[0,'Nee, eet alleen mee']]]]),
    ['portie','Eet meestal',p?.portie??1,'sel',port],
    ['','','','vast',`<fieldset class="f"><legend>Eet niet</legend><div class="opts">${WENSEN.map(x=>`<label><input type="checkbox" name="niet" value="${x}" ${n0.includes(x)?'checked':''}>${x[0].toUpperCase()+x.slice(1)}</label>`).join('')}</div></fieldset><p class="soft s" style="margin-top:10px">Bij het weekmenu zie je dan welk gerecht niet past. Controleer bij een allergie altijd zelf de verpakking.</p>`]],
    f=>{const l=new FormData(vorm()).getAll('niet'),v={n:f.n,doet:f.doet==null?1:+f.doet,portie:+f.portie,niet:l.length>1?l:l[0]||''};
      if(mensen().some(q=>q.id!=id&&q.n.toLowerCase()==v.n.toLowerCase()))throw new Error('Deze naam is er al. Voeg een letter toe.');
      const nieuw=id||uid();act(id?'Bewaard':v.n+' hoort erbij',()=>{const wasAlle=mensen().map(q=>q.id);zetPersoon(nieuw,v);
        if(id&&p.doet&&!v.doet)haalUit(id);
        // Iemand erbij eet ook mee op dagen die al gepland zijn, als toen iedereen meeat.
        if(!id)straks(w=>{if(w.mee&&wasAlle.every(x=>w.mee.includes(x)))w.mee=[...w.mee,nieuw]})});
      if(ikZelf||ME==nieuw&&!v.doet)zetIk(v.doet?nieuw:'');na(nieuw)},
    kan&&(()=>{act(p.n+' is weggehaald',()=>{haalUit(id,1);zetPersoon(id,{weg:1});if(S.joint[id])S.joint={...S.joint,[id]:0}});if(ME==id)zetIk('');instellingen()}),p||ikZelf?'Bewaar':'Voeg toe');
  if(ikZelf)terugNaar('wieben');else terugNaar()}
// Na meedoen met een koppelcode: wie ben je, of hoor je er nog niet bij?
const wieBen=()=>paneel(`${kop('Van wie is deze telefoon?')}<p class="soft" style="margin-bottom:14px">Dan zegt Thuis jij waar het over jou gaat.</p><div class="wie" role="group">${doeners().map(p=>`<button data-a="benklaar:${esc(p.id)}">${wieIn(p)}</button>`).join('')}</div><button class="pil" style="margin-top:14px" data-a="ikerbij">${ic('erbij')}Ik sta er nog niet bij</button>`);

// ---- samen delen ----
let SQL='';const haalSQL=()=>fetch('database.sql').then(r=>r.ok?r.text():Promise.reject()).then(t=>SQL=t).catch(()=>{});
// Meldingen staan achter een open paneel, dus zeg het in het paneel zelf.
const zeg=t=>{const e=$('melding');if(e)e.textContent=t};
const kopieer=async(t,m)=>{try{if(!t)throw 0;await navigator.clipboard.writeText(t);zeg(m)}catch{zeg('Kopiëren lukt nu niet. Probeer het nog eens.')}};
const blok=(n,t,p,x='')=>`<div class="stapje"><span class="nr">${n}</span><div class="g"><h3>${t}</h3><p class="soft">${p}</p>${x}</div></div>`;
function delen(){
  if(PROEF){paneel(`${kop('Samen delen')}<p class="soft">In de proefversie is alles verzonnen. Delen staat daarom uit.</p>`);return terugNaar()}
  if(conf){paneel(`${kop('Samen delen')}<p>${state?esc(state):wachtend()?'Bezig met delen.':'Alles is gedeeld.'}</p><p class="soft" style="margin-top:8px">Stuur de koppelcode naar wie mee mag doen. Diegene opent Thuis en kiest Ik heb een koppelcode. Met de code kun je alles lezen, dus deel hem alleen met huisgenoten.</p>
    <button class="btn wide" style="margin-top:20px" data-a="codekopie">${ic('kopie','k')}Kopieer koppelcode</button><p class="s" id="melding" role="status" style="min-height:1.4em;margin-top:10px;font-weight:600"></p><p class="soft s">Bewaar hem ook in Wachtwoorden. Is iedereen hem kwijt, dan is de inhoud niet meer te openen.</p>`);return terugNaar()}
  haalSQL();formulier('Samen delen',[['','','','vast',`<p class="soft">Eén iemand stelt dit één keer in. Het duurt ongeveer tien minuten en gaat het makkelijkst op een computer.</p>
    ${blok(1,'Maak een gratis project','Op supabase.com. Kies een regio in Europa. Een betaalkaart is niet nodig.')}
    ${blok(2,'Plak de code','Open daar SQL Editor, plak de code en kies Run.',`<button type="button" class="btn alt wide" style="margin-top:12px" data-a="sqlkopie">${ic('kopie','k')}Kopieer de code</button><p class="s" id="melding" role="status" style="margin-top:8px;font-weight:600"></p>`)}
    ${blok(3,'Vul twee gegevens in','Ze staan bij Project Settings, onder Data API en API Keys. Neem de publishable key, nooit de secret key.')}`],
    ['url','Project-URL','','','https://abc.supabase.co'],['key','Publishable key','','','sb_publishable_']],async f=>{await deel(f);delen()},null,'Verbind');letterlijk();terugNaar()}
const code=()=>{formulier('Meedoen',[['','','','vast','<p class="soft">Je huisgenoot vindt de code bij Instellingen, onder Samen delen.</p>'],['code','Koppelcode','','area','thuis1.']],async f=>{await doeMee(f.code);doe('start');wieBen()},null,'Doe mee');letterlijk()};
function agendalink(){
  if(!conf){paneel(`${kop('Gedeelde agenda')}<p class="soft">Thuis leest de agenda via ${jul('jullie','je')} eigen database. Stel daarom eerst Samen delen in.</p><button class="btn wide" style="margin-top:20px" data-a="delen">Samen delen instellen</button>`);return terugNaar()}
  formulier('Gedeelde agenda',[['','','','vast',`<p class="soft">Tik in de app Agenda op Agenda’s en dan op de i naast ${jul('jullie','je')} agenda. Zet Openbare agenda aan, kies Deel link en plak hem hier. Thuis leest alleen.</p>${S.cal?`<p style="margin-top:10px">${esc(evState||'Gekoppeld')}. ${link('agendanu','Haal nu op').replace('<button','<button type="button"')}</p>`:''}`],['cal','Link van de agenda',S.cal,'','webcal://']],
    f=>{zetAgenda(f.cal);instellingen()},S.cal&&(()=>{zetAgenda('');instellingen()}));letterlijk();terugNaar()}

// ---- back-up ----
let bestand='';
function kopie(){paneel(`${kop('Back-up')}<p class="soft">Een leesbaar bestand met alles erin, ook bedragen. Bewaar het op een plek die alleen van ${jul('jullie','jou')} is.</p><button class="btn wide" style="margin-top:20px" data-a="kopiemaken">Bewaar een back-up</button><label class="btn alt wide kiesbestand" style="margin-top:10px">Zet een back-up terug<input type="file" id="bestand" accept="application/json,.json"></label><p class="late" id="melding" role="alert" style="margin-top:10px"></p>`);terugNaar()}
async function kopieMaken(){const naam=`thuis-${today()}.json`,f=new File([backup()],naam,{type:'application/json'});
  // Op de iPhone opent het deelmenu, zodat je zelf een map kiest. Elders wordt het een gewone download.
  if(navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f]})}catch(e){if(e.name=='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=naam;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
document.addEventListener('change',async e=>{if(e.target.id!='bestand'||!e.target.files[0])return;
  try{const t=await e.target.files[0].text(),j=JSON.parse(t);if(j.app!='thuis'||!Array.isArray(j.S?.dishes))throw 0;bestand=t;const n=(l,een,meer)=>`${(l||[]).length} ${(l||[]).length==1?een:meer}`;
    paneel(`${kop('Back-up terugzetten?')}<p>Hierin staan ${en([n(j.S.dishes,'gerecht','gerechten'),n(j.S.chores,'klus','klussen'),n((j.S.projects||[]).filter(p=>p.n&&p.id!='los'),'plan','plannen')])}.</p><p class="soft" style="margin-top:8px">Dit vervangt alles wat er nu staat${conf?', ook op de andere telefoons':''}.</p><button class="btn wide" style="margin-top:20px" data-a="kopieterug">Zet terug</button>`);terugNaar('kopie')}
  catch{e.target.value='';zeg('Dit is geen back-up van Thuis.')}});

// ---- loskoppelen ----
const los=()=>{paneel(`${kop('Deze telefoon loskoppelen?')}<p>Alles verdwijnt van deze telefoon.</p>${conf?`<p style="margin-top:8px">Op de andere telefoons en in de database blijft het staan. Zonder koppelcode kom je er niet meer in.</p>${wachtend()?'<p class="late" style="margin-top:8px">Er zijn wijzigingen die nog niet gedeeld zijn. Die gaan verloren.</p>':''}`:'<p class="late" style="margin-top:8px">Er wordt niets gedeeld, dus er is geen kopie. Maak eerst een back-up als je iets wilt bewaren.</p>'}
  <button class="btn wide" style="margin-top:20px" data-a="wissen">Loskoppelen</button>${conf?'':'<button class="btn alt wide" style="margin-top:10px" data-a="kopie">Eerst een back-up maken</button>'}`);terugNaar()};

// ---- eerste start ----
export function welkom(){const ios=/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone;
  $('app').innerHTML=`<div class="welkom"><img class="foto" src="foto/bowl.jpg" alt=""><div class="in"><h1>Thuis</h1><p class="soft">Wat eten we, wie haalt het en wat moet er nog gebeuren. Samen bijgehouden.</p>
  ${ios?'<p class="s"><b>Zet Thuis eerst op je beginscherm.</b> Tik op Deel, kies Zet op beginscherm en open hem vanaf daar. Anders begin je straks opnieuw.</p>':''}
  <div class="stapel"><button class="btn" data-a="nieuwbegin">Begin</button><button class="btn alt" data-a="codeinvoer">Ik heb een koppelcode</button></div></div></div>`;document.dispatchEvent(new Event('rand'))}
let nr=0;
const lid=()=>{const i=++nr;return`<div class="lid"><label class="f"><span>Naam</span><input class="fld" name="lid${i}" autocomplete="off" placeholder="Bijvoorbeeld Robin"></label><div class="opts" role="group" aria-label="Leeftijd"><label><input type="checkbox" name="kind${i}" value="1">Kind</label></div></div>`};
function nieuwBegin(){nr=0;
  formulier('Wie wonen er?',[['ik','Hoe heet jij?','','','Bijvoorbeeld Sam'],['','','','vast',`<h3 style="margin:24px 0 2px">Met wie woon je?</h3><p class="soft s">Woon je alleen, laat dit dan leeg. Een kind eet mee met een halve portie en krijgt geen taken. Dat pas je later aan.</p><div id="leden">${lid()}</div><button type="button" class="pil" style="margin-top:12px" data-a="lid">${ic('erbij')}Nog iemand</button>
    <fieldset class="f"><legend>Wat wil je gebruiken naast eten en boodschappen?</legend><div class="opts">${[['huis','Klussen en plannen'],['geld','Geld']].map(([k,t])=>`<label><input type="checkbox" name="${k}" value="1" checked>${t}</label>`).join('')}</div></fieldset>`]],
  f=>{const l=[];for(let i=1;i<=nr;i++)if(f['lid'+i])l.push({n:f['lid'+i],kind:!!f['kind'+i]});
    const namen=[f.ik,...l.map(x=>x.n)].map(x=>x.toLowerCase());if(new Set(namen).size<namen.length)throw new Error('Twee mensen hebben dezelfde naam. Voeg een letter toe.');
    const s=seed(),b=l.find(x=>!x.kind),rest=l.filter(x=>x!=b);s.names={a:f.ik,b:b?b.n:'Partner'};
    s.people=[...(b?[]:[{id:'b',weg:1}]),...rest.map(x=>({id:uid(),n:x.n,doet:x.kind?0:1,portie:x.kind?.5:1,niet:''}))];
    // Zonder tweede volwassene zijn alle klussen van jou.
    s.chores.forEach(c=>c.w=b?c.w=='s'?['a','b']:[c.w]:['a']);
    s.uit={};for(const k of['huis','geld'])if(!f[k])s.uit[k]=1;
    begin(s);zetIk('a');dicht();doe('start')},null,'Begin')}

export const acties={instellingen,persoon:id=>persoonForm(id),delen,agendalink,kopie,loskoppelen:los,
  ben(i){zetIk(i);instellingen()},benklaar(i){zetIk(i);dicht()},wieben:wieBen,ikerbij(){persoonForm('',dicht,1)},
  onderdeel(k){act('',()=>{if(S.uit[k])delete S.uit[k];else S.uit[k]=1});instellingen()},
  codekopie(){kopieer(koppelcode(),'Gekopieerd')},sqlkopie(){kopieer(SQL,'Gekopieerd')},codeinvoer:code,
  async agendanu(){zeg('');await agendaHaal(1);if($('sheet').open)agendalink()},
  kopiemaken:kopieMaken,kopieterug(){dicht();zetTerug(bestand);bestand=''},
  wissen(){wis();history.replaceState(null,'',location.pathname);location.reload()},
  nieuwbegin:nieuwBegin,lid(){$('leden').insertAdjacentHTML('beforeend',lid());$('leden').lastElementChild.querySelector('input').focus()}};
