// Geld: waar gaat de inleg heen, wie heeft gestort, wat kosten de boodschappen en wanneer is een spaardoel klaar.
import {$,S,act,cap,doeners,dt,esc,eur,fmt,key,mensen,nl,num,plans,solo,today,uid,whole} from '../gegevens.js';
import {ava,formulier,ic,icoonBij,label,link,mini,pr,sec,tegel,top,vink} from '../basis.js';
import {delen as budgetDelen,over as budgetOver} from './budget.js';
import {begroting} from '../winkel.js';
const som=(l,f)=>l.reduce((n,x)=>n+(+f(x)||0),0), r2=n=>Math.round(n*100)/100, nz=n=>n?nl(r2(+n)):'';
const jul=(wij,ik)=>solo()?ik:wij;
// ---- maanden als '2027-03' ----
const ymNow=()=>today().slice(0,7), ymAdd=(y,n)=>{const d=dt(y+'-01');d.setMonth(d.getMonth()+n);return key(d).slice(0,7)};
const ymDiff=(a,b)=>(+b.slice(0,4)-a.slice(0,4))*12+(+b.slice(5)-a.slice(5)), ymText=y=>fmt(y+'-01',{month:'long',year:'numeric'}), ymOk=y=>/^\d{4}-\d\d$/.test(y);
const maanden=n=>n<12?`${n} ${n==1?'maand':'maanden'}`:`${Math.floor(n/12)} jaar${n%12?` en ${n%12} ${n%12==1?'maand':'maanden'}`:''}`;
const perMaand=(over,by)=>Math.ceil(over/Math.max(1,ymDiff(ymNow(),by))-1e-9), duurt=(over,m)=>Math.ceil(over/m-1e-9);
// ---- wat er in de gegevens staat ----
// Wie legt in: iedereen met een bedrag. Is er nog niets afgesproken, dan iedereen die meedoet.
const bedrag=i=>+S.joint[i]||0, inleggers=()=>{const l=mensen().filter(p=>bedrag(p.id));return l.length?l:doeners()};
const inleg=()=>r2(som(mensen(),p=>bedrag(p.id))), vast=()=>r2(som(S.fix,x=>x.v)), sparen=()=>r2(som(S.goals,g=>g.m));
const planKost=p=>som(p.tasks,t=>t.cost), planVan=g=>g?.pid&&whole(S).find(p=>p.id==g.pid);
// g.plan komt uit de eerste versie: sparen voor alle plannen samen.
const kostVast=g=>{const p=planVan(g);return p?planKost(p):g?.plan?som(plans(),planKost):0};
const nodig=g=>kostVast(g)||+g?.want||0, tegen=g=>g.by&&planVan(g)?planVan(g).key.slice(0,7):g.by, over=g=>r2(Math.max(0,nodig(g)-(+g.have||0)));
const klaar=(g,m)=>{const l=over(g);if(!nodig(g))return'Nog geen bedrag';if(!l)return'Gehaald';if(!m)return'Nog geen inleg';const n=duurt(l,m);return n>600?'Duurt langer dan 50 jaar':'Klaar in '+fmt(ymAdd(ymNow(),n)+'-01',{month:'short',year:'numeric'})};
const krap=(g,m)=>{const l=over(g),by=tegen(g);if(!l||!ymOk(by))return'';const n=perMaand(l,by>ymNow()?by:ymAdd(ymNow(),1));
  return m>=n?'':by<=ymNow()?`${cap(ymText(by))} is al bereikt. Er is nog ${eur(l)} nodig.`:`Voor ${ymText(by)} is ${eur(n)} per maand nodig.`};
const speling=v=>v<0?`${jul('Jullie komen','Je komt')} dan ${eur(-v)} per maand tekort.`:`Dan blijft er ${eur(v)} speling over.`;

const stap=(ok,i,t,s,a)=>`<button class="row" data-a="${a}">${ok?`<span class="nr ok">${ic('check')}</span>`:`<span class="nr">${i}</span>`}<span class="g"><b>${t}</b><span class="s soft">${s}</span></span>${ic('right','kk')}</button>`;
const doelKaart=g=>{const l=over(g),w=nodig(g),m=+g.m||0,max=Math.max(500,Math.ceil(Math.max(m,ymOk(tegen(g))?perMaand(l,tegen(g)):0)*1.5/50)*50);
  return`<article class="doel blok"><button class="row" data-a="spaardoel:${g.id}">${tegel(icoonBij(g.n,'spaar'),'plan')}<span class="g"><b class="kopje">${esc(g.n)}</b><span class="s soft num">${eur(r2(+g.have||0))} van ${eur(w)}</span></span>${w?label(`${Math.min(100,Math.floor((+g.have||0)/w*100))}%`):''}${ic('right','kk')}</button>${pr(w?g.have/w:0,'background:var(--c-plan)')}
  ${w&&!l?`<p class="regeltje">${label('Gehaald','goed')}${m?` Er staat nog ${eur(m)} per maand voor klaar. ${link('spaarstop:'+g.id,'Stop de inleg','x')}`:''}</p>`
   :`<div class="schuif"><label class="paar num" for="r-${g.id}"><span>${ic('schuif')}<span id="m-${g.id}">${eur(m)} per maand</span></span><b id="k-${g.id}">${klaar(g,m)}</b></label><input id="r-${g.id}" type="range" min="0" max="${max}" step="10" value="${m}" style="--v:${m/max*100}%" data-doel="${g.id}" aria-valuetext="${eur(m)} per maand, ${klaar(g,m)}"><p class="s soft" id="v-${g.id}" ${krap(g,m)?'':'hidden'}>${krap(g,m)}</p></div>`}</article>`};

export function teken(){
  const inc=inleg(),fix=vast(),sp=sparen(),vrij=r2(inc-fix-sp),mk=ymNow(),pd=S.paid[mk]||{},start=!inc||!S.fix.length,L=inleggers();
  const delen=[['Vaste lasten',fix,'geld','bon','Ligt vast'],['Sparen',sp,'plan','spaar',`Voor ${jul('jullie','je')} doelen`],['Speling',Math.max(0,vrij),'','munt','Blijft over']];
  const boven=start?`<p class="soft">${jul('Wat leggen jullie samen in, en waar gaat het heen?','Wat zet je opzij, en waar gaat het heen?')}</p>`
    :`<div class="blok"><p class="big num">${eur(inc)}</p><p class="soft">${L.length>1?'leggen jullie samen in per maand':jul('gaat er per maand in de pot','zet je per maand opzij')}</p><div class="pot" aria-hidden="true">${delen.filter(x=>x[1]).map(x=>`<i style="flex:${x[1]} 0 0;background:var(--${x[2]?'c-'+x[2]:'rand'})"></i>`).join('')}</div>
     <div style="margin-top:10px">${delen.map(x=>`<div class="key">${tegel(x[3],x[2])}<span class="g">${x[0]}<span class="s soft">${x[4]}</span></span><b class="num">${eur(x[1])}</b></div>`).join('')}</div>${vrij<0?`<p class="late s">${jul('Jullie komen','Je komt')} ${eur(-vrij)} per maand tekort. Leg meer in of spaar minder.</p>`:''}${link('inleg','Inleg aanpassen','potlood')}</div>`;
  // Eerste keer: drie stappen, de volgende is de hoofdknop.
  const stappen=[[S.fix.length,`Zet ${jul('jullie','je')} vaste lasten erin`,S.fix.length?eur(fix)+' per maand':'Huur, energie, boodschappen','last','Begin met vaste lasten'],[S.goals.length,`Kies waar ${jul('jullie','je')} voor ${jul('sparen','spaart')}`,S.goals.length?eur(sp)+' per maand':'Mag ook later','spaardoel','Kies een spaardoel'],[inc,jul('Spreek de inleg af','Bepaal je inleg'),inc?eur(inc)+' per maand':jul('Gelijk verdeeld of naar salaris','Wat je per maand opzij zet'),'inleg',jul('Spreek de inleg af','Bepaal je inleg')]];
  const nu=!S.fix.length?stappen[0]:stappen[2];
  const uitleg=`<div class="rows" style="margin-top:14px">${stappen.map((x,i)=>stap(x[0],i+1,x[1],x[2],x[3])).join('')}</div><button class="btn wide" style="margin-top:16px" data-a="${nu[3]}">${nu[4]}</button>`;
  // Boodschappen: dezelfde bedragen als in het weekmenu en onder de lijst.
  const g=begroting(),eten=g.b?`${sec('Boodschappen',link('budget','Budget','schuif'),'mand','win')}${budgetDelen(`<div class="row">${tegel('munt')}<span class="g"><b class="num">Circa ${eur(g.t)} van ${eur(g.b)}</b><span class="s soft">Alles samen, deze week</span></span>${g.t>g.b?budgetOver(g.t,g.b):label(`${eur(g.b-g.t)} over`,'goed')}</div>`)}`
    :`${sec('Boodschappen','','mand','win')}<div class="rows"><button class="row" data-a="budget">${tegel('geld','geld')}<span class="g"><b class="num">Circa ${eur(g.t)}</b><span class="s soft">Zet een budget, dan plant het weekmenu mee</span></span>${ic('right','kk')}</button></div>`;
  // Gestort en bijgeschreven, per maand.
  const naarDoel=r2(pd.s?som(S.goals,g=>g.log?.[mk]):som(S.goals,g=>Math.min(+g.m||0,over(g)))),ja=h=>h.replace('class="row"','class="row ja"');
  const allen=L.every(p=>pd[p.id]);
  const maand=`${sec('Inleg van '+fmt(today(),{month:'long'}),allen?label('Compleet','goed'):'','geld','geld')}<div class="rows">${L.map(p=>ja(vink('gestort:'+p.id,pd[p.id],L.length>1?p.n:'Inleg',pd[p.id]?label('Gestort','goed'):label('Nog overmaken','','klok'),`<b class="num">${eur(bedrag(p.id))}</b>${L.length>1?ava(p.id):''}`))).join('')}${naarDoel||pd.s?ja(vink('bijgeschreven',pd.s,'Naar de spaardoelen',pd.s?label('Bijgeschreven','goed'):'Tik als het is overgemaakt',`<b class="num">${eur(naarDoel)}</b>${tegel('spaar','plan','kl_')}`)):''}</div>`;
  const doelen=`${sec('Sparen',link('spaardoel','Nieuw doel','plus'),'spaar','plan')}${S.goals.map(doelKaart).join('')||`<p class="soft">Nog geen spaardoel. Kies iets en zie meteen wat ${jul('jullie','je')} per maand opzij ${jul('leggen','legt')}.</p>`}`;
  const lasten=`${sec('Vaste lasten',link('last','Toevoegen','plus'),'bon','geld')}<div class="rows">${S.fix.slice().sort((a,b)=>b.v-a.v).map(x=>`<button class="row laag" data-a="last:${x.id}">${tegel(icoonBij(x.n,'bon'),'geld')}<span class="g">${esc(x.n)}</span><span class="num">${eur(+x.v||0)}</span>${ic('right','kk')}</button>`).join('')}<div class="row laag tot"><b class="g">Totaal per maand</b><b class="num">${eur(fix)}</b></div></div>`;
  return`${top('Geld',{ik:1})}<div class="in">${boven}${start?uitleg+(S.goals.length?doelen:'')+(S.fix.length?lasten:''):maand+eten+doelen+lasten}</div>`}

// ---- schuiven aan een spaardoel laat meteen zien wat het doet, loslaten bewaart ----
const doelVan=e=>{const id=e.target.dataset?.doel;return id&&S?.goals.find(g=>g.id==id)};
document.addEventListener('input',e=>{const g=doelVan(e);if(!g)return;const m=+e.target.value,id=g.id,k=klaar(g,m),inc=inleg();
  e.target.style.setProperty('--v',m/e.target.max*100+'%');$('m-'+id).textContent=eur(m)+' per maand';$('k-'+id).textContent=k;e.target.setAttribute('aria-valuetext',`${eur(m)} per maand, ${k}`);
  const v=r2(inc-vast()-sparen()+(+g.m||0)-m),p=$('v-'+id);p.textContent=[krap(g,m),inc?speling(v):''].filter(Boolean).join(' ');p.className='s '+(inc&&v<0?'late':'soft');p.hidden=!p.textContent});
document.addEventListener('change',e=>{const g=doelVan(e);if(!g)return;const f=e.target.id;act('Spaarbedrag bewaard',()=>S.goals.find(x=>x.id==g.id).m=+e.target.value);$(f)?.focus({preventScroll:true})});

// ---- formulieren ----
const vorm=()=>$('sheet').querySelector('form');let reken={};
const weg=(l,id)=>{const i=l.findIndex(x=>x.id==id);if(i>=0)l.splice(i,1)};
function last(id,soort){const x=S.fix.find(y=>y.id==id),b=soort=='boodschappen';
  formulier(x?x.n:'Nieuwe vaste last',[['n','Wat',x?.n||(b?'Boodschappen':''),'','Bijvoorbeeld huur'],['v','Bedrag per maand',nz(x?.v),'num'],...(b||/boodschap/i.test(x?.n)?[['','','','vast',`<p class="soft s" style="margin-top:10px">Een deel hiervan is voor het avondeten. Het weekmenu plant daarbinnen.</p>`]]:[])],
    f=>act('Bewaard',()=>{const v={n:f.n,v:num(f.v)};x?Object.assign(S.fix.find(y=>y.id==x.id),v):S.fix.push({id:uid(),...v})}),x&&(()=>act('Verwijderd',()=>weg(S.fix,x.id))))}

// Sparen: van datum naar bedrag, of van bedrag naar datum.
function doel(g){const vk=kostVast(g),ruim=r2(inleg()-vast()-sparen()+(g?.id?+g.m||0:0));
  const by0=g&&tegen(g),hoe=!g?.id?'by':ymOk(by0)&&+g.m==perMaand(over(g),by0)?'by':'m';let zelf=false;
  formulier(g?.id?g.n:g?'Sparen voor '+g.n:'Nieuw spaardoel',[...(vk?[['','','','vast',`<p class="soft">Het plan kost ${eur(vk)}. Verandert dat, dan verandert dit doel mee.</p>`]]:[]),
    ['n','Waarvoor',g?.n,'','Bijvoorbeeld vakantie'],...(vk?[]:[['want','Hoeveel is nodig',nz(g?.want),'num']]),['have','Al gespaard',nz(g?.have),'num'],
    ['how','Reken uit',hoe,'sel',[['by','Hoeveel per maand'],['m','Wanneer klaar']]],
    ['','','','vast',`<div id="cby"><label class="f"><span>Klaar in</span><input class="fld" type="month" name="by" min="${ymAdd(ymNow(),1)}" value="${esc(ymOk(by0)?by0:ymAdd(ymNow(),12))}"></label><div class="acts" style="margin-top:8px">${[[6,'Half jaar'],[12,'1 jaar'],[24,'2 jaar']].map(([n,l])=>`<button type="button" class="btn alt" data-a="geldreken:over:${n}">${l}</button>`).join('')}</div></div>
     <div id="cm"><label class="f"><span>Inleg per maand</span><input class="fld" name="m" inputmode="decimal" autocomplete="off" placeholder="0" value="${nz(g?.m)}"></label></div><div class="uitkomst" role="status"><p class="big num" id="cbig"></p><p id="ctxt"></p><p class="s" id="croom"></p></div>`]],
    f=>{const v={n:f.n,have:num(f.have),want:vk||num(f.want)},l=Math.max(0,v.want-v.have);if(g?.pid)v.pid=g.pid;
      if(f.how=='by'){if(l&&(!ymOk(f.by)||f.by<=ymNow()))throw new Error('Kies een maand die nog moet komen.');v.by=f.by;v.m=l?perMaand(l,f.by):0}
      // Een streefmaand blijft staan, tenzij iemand zelf overstapt op een bedrag per maand.
      else{v.by=zelf?'':g?.by||'';v.m=num(f.m)}
      act('Bewaard',()=>g?.id?Object.assign(S.goals.find(x=>x.id==g.id),v):S.goals.push({id:uid(),...v}))},g?.id&&(()=>act('Doel verwijderd',()=>weg(S.goals,g.id))));
  const F=vorm(),E=F.elements;
  const zeg=()=>{const by=E.how.value=='by',want=vk||num(E.want.value),l=Math.max(0,want-num(E.have.value));$('cby').hidden=!by;$('cm').hidden=by;let big='',txt='',m=0;
    if(!want)txt=`Vul in hoeveel ${jul('jullie','je')} nodig ${jul('hebben','hebt')}.`;
    else if(!l){big='Gehaald';txt='Er is al genoeg gespaard.'}
    else if(by){const n=ymOk(E.by.value)?ymDiff(ymNow(),E.by.value):0;if(n<1)txt='Kies een maand die nog moet komen.';else{m=perMaand(l,E.by.value);big=eur(m);txt=`per maand, ${maanden(n)} lang`}}
    else{m=num(E.m.value);if(!m)txt=`Vul in hoeveel ${jul('jullie','je')} per maand ${jul('sparen','spaart')}.`;else{const n=duurt(l,m);if(n>600)txt='Zo duurt het langer dan 50 jaar.';else{big=cap(ymText(ymAdd(ymNow(),n)));txt=`Klaar over ${maanden(n)}`}}}
    $('cbig').textContent=big;$('cbig').hidden=!big;$('ctxt').textContent=txt;const v=r2(ruim-m);
    $('croom').textContent=m&&inleg()?speling(v):'';$('croom').className='s '+(v<0?'late':'soft')};
  reken={over(n){E.by.value=ymAdd(ymNow(),+n);zeg()}};F.addEventListener('change',e=>{if(e.target.name=='how')zelf=e.target.value=='m'&&hoe=='by'});F.addEventListener('input',zeg);zeg()}

// Inleg afspreken: vrij in te vullen, gelijk verdeeld of naar salaris. Werkt voor elk aantal mensen.
function inlegForm(){const J=S.joint,basis=r2(vast()+sparen()),P=mensen().filter(p=>p.doet||bedrag(p.id)),L0=inleggers().map(p=>p.id),kies=P.length>2;
  formulier(P.length>1?'Inleg afspreken':'Inleg',[['','','','vast',`<p class="soft">Vaste lasten en sparen samen: <b class="num">${eur(basis)}</b></p>`],['m','Speling per maand',nz(J.m),'num'],
    ...(kies?[['','','','vast',`<fieldset class="f"><legend>Wie legt in</legend><div class="opts">${P.map(p=>`<label><input type="checkbox" data-legt="${esc(p.id)}" ${L0.includes(p.id)?'checked':''}>${esc(p.n)}</label>`).join('')}</div></fieldset>`]]:[]),
    ['','','','vast',`<div class="uitkomst"><p id="jt" role="status"></p>${P.length>1?`<div class="acts" style="margin-top:10px"><button type="button" class="btn alt" data-a="geldreken:gelijk">${P.length>2?'Gelijk verdelen':'Ieder de helft'}</button><button type="button" class="btn alt" data-a="geldreken:salaris">Naar salaris</button></div>`:`<button type="button" class="btn alt wide" style="margin-top:10px" data-a="geldreken:gelijk">Neem dit bedrag over</button>`}</div>
     <div id="sal" hidden>${P.map(p=>`<label class="f" data-van="${esc(p.id)}"><span>Netto salaris ${esc(p.n)}</span><input class="fld" data-sal="${esc(p.id)}" inputmode="decimal" autocomplete="off" placeholder="0"></label>`).join('')}<p class="soft s" style="margin-top:10px">Alleen om te rekenen. Salarissen worden niet bewaard.</p></div>
     ${P.map(p=>`<label class="f" data-van="${esc(p.id)}"><span>Inleg ${P.length>1?esc(p.n):'per maand'}</span><input class="fld" data-in="${esc(p.id)}" inputmode="decimal" autocomplete="off" placeholder="0" value="${nz(bedrag(p.id))}"></label>`).join('')}`]],
    f=>{const n={};for(const p of P)n[p.id]=wieIn().includes(p.id)?num(veld('in',p.id).value):0;act('Inleg bewaard',()=>S.joint={...S.joint,...n,m:num(f.m)})});
  const F=vorm(),veld=(s,id)=>[...F.querySelectorAll(`[data-${s}]`)].find(e=>e.dataset[s]==id),wieIn=()=>kies?[...F.querySelectorAll('[data-legt]:checked')].map(e=>e.dataset.legt):P.map(p=>p.id);
  const wil=()=>r2(basis+num(F.elements.m.value));let naar=false;
  const zeg=()=>{const l=wieIn();F.querySelectorAll('[data-van]').forEach(e=>e.hidden=!l.includes(e.dataset.van));const d=r2(som(l,i=>num(veld('in',i).value))-wil());
    $('jt').innerHTML=`<b class="num">${P.length>1?'Samen nodig':'Nodig'}: ${eur(wil())}</b><span class="s ${d<=-.5?'late':'soft'} num">${Math.abs(d)<.5?'Dat klopt precies.':d<0?`Nog ${eur(-d)} te verdelen.`:`${eur(d)} meer dan nodig.`}</span>`};
  // Hele euro's, en de laatste krijgt de rest, zodat het samen altijd klopt.
  const verdeel=deel=>{const l=wieIn(),t=som(l,deel);if(!t)return;let rest=wil();l.forEach((i,n)=>{const v=n==l.length-1?r2(rest):Math.min(rest,Math.round(wil()*deel(i)/t));rest-=v;veld('in',i).value=nl(v)})};
  const salaris=()=>{const l=wieIn();if(l.length&&l.every(i=>num(veld('sal',i).value)))verdeel(i=>num(veld('sal',i).value))};
  reken={gelijk(){naar=false;$('sal').hidden=true;verdeel(()=>1);zeg()},salaris(){naar=true;$('sal').hidden=false;salaris();zeg();F.querySelector('[data-sal]:not([hidden] *)')?.focus()}};
  F.addEventListener('input',e=>{if(naar&&(e.target.dataset.sal||e.target.dataset.legt||e.target.name=='m'))salaris();else if(e.target.dataset.in)naar=false;zeg()});zeg()}

export const acties={
  gestort(i){const k=ymNow();act('',()=>{const o=S.paid[k]||={};o[i]?delete o[i]:o[i]=1})},
  bijgeschreven(){const k=ymNow(),aan=S.paid[k]?.s;act(aan?'Weer afgeboekt':`Bijgeschreven bij ${jul('jullie','je')} spaardoelen`,()=>{const o=S.paid[k]||={};
    for(const g of S.goals){if(aan){g.have=r2(Math.max(0,(+g.have||0)-(g.log?.[k]||0)));if(g.log)delete g.log[k]}else if(+g.m){const bij=Math.min(+g.m,over(g));g.have=r2((+g.have||0)+bij);g.log={...g.log,[k]:bij}}}
    aan?delete o.s:o.s=1})},
  spaarstop(id){act('Inleg gestopt',()=>S.goals.find(g=>g.id==id).m=0)},
  spaardoel(id){const g=S.goals.find(x=>x.id==id);if(g||!id)doel(g)},
  // Vanuit een plan: het bestaande doel, of een nieuw doel met de datum van het plan.
  spaarplan(pid){const g=S.goals.find(x=>x.pid==pid),p=whole(S).find(x=>x.id==pid);if(g)return doel(g);if(!p)return;const k=p.key.slice(0,7);doel({pid,n:p.n,by:k>ymNow()?k:ymAdd(ymNow(),1)})},
  last,inleg:inlegForm,geldreken(n,...r){reken[n]?.(...r)}};
