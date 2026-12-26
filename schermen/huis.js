// Huis: elk verlicht raam is een klus die aan de beurt is. Eronder alle plannen en de klussen, en in een tweede weergave de maandkalender.
import {$,EV,LOS,ME,S,act,cap,days,diff,doeners,doet,dt,due,eten,evs,evState,esc,fmt,ik,loose,naam,nietThuis,num,plans,plus,rel,render,solo,today,uid,wanneer,whole,wie} from '../gegevens.js';
import {bar,dicht,formulier,ic,link,plate,sec,seg,wieKnop} from '../basis.js';
import {ingText,toIng} from '../winkel.js';
import {geweest,planKaart,planKeuze,planKleur,producten,regel,taakRij} from './plan.js';

let deel='overzicht', alles=false, maand='', kies='';
const VAST='2026-01-01', drop=(l,id)=>{const i=l.findIndex(x=>x.id==id);if(i>=0)l.splice(i,1)};
const los=()=>whole(S).find(p=>p.id==LOS), klus=id=>S.chores.find(c=>c.id==id);
const RITME=[[1,'Dag'],[3,'3 dagen'],[7,'Week'],[14,'2 weken'],[30,'Maand'],[90,'Kwartaal'],[365,'Jaar']];
const elke=n=>({1:'elke dag',7:'elke week',14:'elke 2 weken',30:'elke maand',90:'elk kwartaal',365:'elk jaar'})[n]||`elke ${n} dagen`;
const klusRegel=c=>{const n=due(c);return regel('klus:'+c.id,'klusopen:'+c.id,0,c.n,`${n<0?`${-n} ${n==-1?'dag':'dagen'} over tijd`:cap(rel(n))}, ${elke(c.ev)}${c.alt&&!solo()?', om en om':''}`,n<0,wieKnop('klus',c.id,c.w))};
// Klussen op ritme en losse klusjes in één lijst, wat het eerst moet bovenaan.
const klussen=()=>{const L=los();return[...S.chores.map(c=>({d:due(c),h:()=>klusRegel(c)})),...loose().filter(t=>!t.done).map(t=>({d:wanneer(L,t),h:()=>taakRij(L,t)}))].sort((a,b)=>a.d-b.d)};

function gevel(l){const n=l.filter(x=>x.d<=0).length;
  const buur=(x,w,h,c,n)=>`<g><path d="M${x} ${230-h}h${w}v${h}h-${w}z" fill="${c}"/><path d="M${x-4} ${230-h}h${w+8}v-9h-${w+8}z" fill="#1b1830" opacity=".18"/>${Array.from({length:n*2},(_,i)=>`<rect x="${x+12+(i%2)*(w/2-4)}" y="${230-h+20+Math.floor(i/2)*46}" width="${w/2-20}" height="30" rx="2" fill="#fff" opacity=".5"/>`).join('')}</g>`;
  return`<svg class="huis" viewBox="0 0 390 230" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${n?`${n} ${n==1?'klus':'klussen'} aan de beurt`:'Alle lampen zijn uit'}"><circle cx="66" cy="64" r="20" fill="#fff" opacity=".75"/>${buur(-20,96,122,'#e9b79f',2)}${buur(82,76,150,'#f0d9a8',3)}${buur(318,96,138,'#a9c5b4',3)}
  <path d="M280 34h16v34h-16z" fill="#7d3023"/><path d="M160 66L238 14l78 52z" fill="#33304d"/><path d="M238 14l78 52h-78z" fill="#1b1830" opacity=".35"/><path d="M168 64h140v166H168z" fill="#c4573d"/><path d="M284 64h24v166h-24z" fill="#1b1830" opacity=".13"/><path d="M160 60h156v8H160z" fill="#fff"/>
  ${Array.from({length:8},(_,i)=>{const licht=i<n,x=i<6?181+i%3*40:221+(i-6)*40,y=80+Math.floor(i<6?i/3:2)*49;return`<rect x="${x-3}" y="${y-3}" width="40" height="40" rx="2" fill="#fff"/><rect x="${x}" y="${y}" width="34" height="34" fill="${licht?'#ffd45c':'#4b5f86'}"/>${licht?`<path d="M${x} ${y}h9q-1 18-9 24zM${x+34} ${y}h-9q1 18 9 24z" fill="#fff" opacity=".75"/>`:`<path d="M${x} ${y+34}L${x+34} ${y}h-12L${x} ${y+22}z" fill="#fff" opacity=".16"/>`}<path d="M${x+17} ${y}v34" stroke="#fff" stroke-width="2.500"/>`}).join('')}
  <path d="M178 176h34v54h-34z" fill="#fff"/><path d="M182 180h26v50h-26z" fill="#234f3f"/><path d="M187 185h16v14h-16z" fill="#ffd45c"/><circle cx="204" cy="208" r="2" fill="#fff"/></svg>`}

function overzicht(l){
  const ps=plans(),open=ps.filter(p=>!geweest(p)),oud=ps.filter(geweest).reverse(),nu=l.filter(x=>x.d<=0),dan=l.filter(x=>x.d>0),week=dan.filter(x=>x.d<8),later=dan.filter(x=>x.d>7),L=los(),
   net=loose().filter(t=>t.done).sort((a,b)=>a.done<b.done?1:-1).slice(0,5),rijen=l=>`<div class="rows">${l.map(x=>x.h()).join('')}</div>`,meer=dan.length>2||net.length;
  return`${sec('Plannen',ps.length?link('nieuwplan','Nieuw plan'):'')}${open.map(planKaart).join('')}${ps.length?'':`<p class="soft">Iets groots op komst? Kies een datum en verdeel de taken.</p>${planKeuze()}`}
  ${oud.length?`<div class="rows">${oud.map(p=>`<button class="row" data-a="plan:${p.id}"><span class="g"><b>${esc(p.n)}</b><span class="s soft">Geweest, ${fmt(p.key,{day:'numeric',month:'long',year:'numeric'})}</span></span>${ic('right')}</button>`).join('')}</div>`:''}
  ${sec(nu.length?`${nu.length} ${nu.length==1?'klus':'klussen'} aan de beurt`:l.length?'Alle lampen zijn uit':'Nog geen klussen',link('nieuweklus','Klus erbij'))}${l.length?'':'<p class="soft">Geef iets een ritme, zoals elke week de badkamer. Je ziet dan vanzelf wat aan de beurt is.</p>'}
  ${alles?`${rijen(nu)}${week.length?sec('Deze week')+rijen(week):''}${later.length?sec('Later')+rijen(later):''}${net.length?sec('Net gedaan')+`<div class="rows">${net.map(t=>taakRij(L,t)).join('')}</div>`:''}`:rijen([...nu,...dan.slice(0,2)])}${meer?link('allesklus',alles?'Toon minder':'Toon alles'):''}`}

function kalender(){
  const eerste=maand+'-01',leeg=(dt(eerste).getDay()+6)%7,n=new Date(+maand.slice(0,4),+maand.slice(5),0).getDate(),taken=k=>whole(S).flatMap(p=>p.tasks.filter(t=>plus(p.key,t.off)==k).map(t=>[p,t])),groot=k=>plans().filter(p=>p.key==k);
  const cel=i=>{const k=plus(eerste,i),e=evs(k).length,t=taken(k).filter(x=>!x[1].done).length,g=groot(k);return`<button data-a="kiesdag:${k}" aria-pressed="${k==kies}" ${k==today()?'aria-current="date"':''} class="${g.length?'tint':''}" ${g.length?`style="--c:${planKleur(g[0])}"`:''} aria-label="${esc([fmt(k,{weekday:'long',day:'numeric',month:'long'}),...g.map(p=>p.kn||p.n),e?`${e} ${e==1?'afspraak':'afspraken'}`:'',t?`${t} ${t==1?'taak':'taken'}`:''].filter(Boolean).join(', '))}"><span>${i+1}</span><i>${e?'<u></u>':''}${t?'<u class="t"></u>':''}</i></button>`};
  const beurt=S.chores.filter(c=>{const n=due(c);return kies==today()?n<=0:n>0&&plus(today(),n)==kies}),d=eten(kies),w=S.week[kies]||{},plan=days().includes(kies);
  const kook=d&&(d.easy?'Niet koken':[`${d.min} minuten`,solo()?'':doet(w.w,'kookt','jullie koken samen')].filter(Boolean).join(', ')),maal=`${d?plate(d.art,'mini'):''}<span class="g"><b>${d?esc(d.n):nietThuis(kies)?'Niet thuis eten':'Nog geen eten gekozen'}</b>${kook?`<span class="s soft">${esc(cap(kook))}</span>`:''}</span>`;
  const rijen=[...groot(kies).map(p=>`<button class="row" data-a="plan:${p.id}"><span class="g"><b>${esc(p.kn||p.n)}</b>${p.kn?`<span class="s soft">${esc(p.n)}</span>`:''}</span>${ic('right')}</button>`),
    ...evs(kies).map(e=>`<div class="row"><span class="time num">${e.f||'Dag'}</span><span class="g"><b>${esc(e.n)}</b><span class="s soft">${e.all?'Hele dag':e.e=='24:00'?'Tot middernacht':'Tot '+e.e}</span></span></div>`),
    ...taken(kies).map(([p,t])=>taakRij(p,t)),...beurt.map(klusRegel),plan?`<button class="row" data-a="dag:${kies}">${maal}${ic('right')}</button>`:d?`<div class="row">${maal}</div>`:''].join('');
  return`<div class="mnd"><button class="round" data-a="maand:-1" aria-label="Vorige maand">${ic('left')}</button><h2 aria-live="polite">${cap(fmt(eerste,{month:'long',year:'numeric'}))}</h2><button class="round" data-a="maand:1" aria-label="Volgende maand">${ic('right')}</button></div>
  <div class="cal">${['ma','di','wo','do','vr','za','zo'].map(x=>`<b aria-hidden="true">${x}</b>`).join('')}${'<span></span>'.repeat(leeg)}${Array.from({length:n},(_,i)=>cel(i)).join('')}</div>
  <p class="leg s soft"><span><u></u>Afspraak</span><span><u class="t"></u>Taak</span>${maand!=today().slice(0,7)||kies!=today()?link('kiesdag:'+today(),'Vandaag'):''}</p>
  ${sec(cap(fmt(kies,{weekday:'long',day:'numeric',month:'long'})))}<div class="rows">${rijen||'<p class="soft">Niets gepland</p>'}</div>
  ${S.cal?evState?`<p class="s soft" style="margin-top:20px">${esc(evState)}</p>`:'':EV.length?'':`<div class="rows plansp"><button class="row" data-a="instellingen"><span class="g"><b>Koppel een iCloud-agenda</b><span class="s soft">Dan staan afspraken hier en in het weekmenu</span></span>${ic('right')}</button></div>`}`}

export function teken(){const l=klussen(),kal=deel=='kalender';if(!maand){kies=today();maand=kies.slice(0,7)}
  return`<header class="top sky"><div class="in">${bar('<h1>Huis</h1>')}${seg('huisdeel',deel,[['overzicht','Overzicht'],['kalender','Kalender']])}</div>${kal?'':gevel(l)}</header><div class="in">${kal?kalender():overzicht(l)}</div>`}

// ---- klussen maken en aanpassen ----
// Een los klusje toevoegen, te gebruiken binnen act(). Losse klusjes staan samen in één verborgen plan, zoals in de vorige versie.
export function zetLos(n,k,w,buy=[]){let L=S.projects.find(p=>p.id==LOS);if(!L?.n){const tasks=L?.tasks||[];drop(S.projects,LOS);L={id:LOS,n:'Losse klusjes',kn:'',key:VAST,phases:['Klusjes'],tasks};S.projects.push(L)}
  L.tasks.push({id:uid(),n,off:diff(L.key,k),w,buy,got:0,ph:0,cost:0,done:false})}
// Bij om en om is er steeds één iemand aan de beurt.
const beurt=f=>{const alt=f.alt=='1'?1:0;if(alt&&f.w.length>1)throw new Error('Kies bij om en om één iemand: wie is de volgende keer?');return{alt,w:alt&&!f.w.length?[ik()]:f.w}};
const ritme=f=>Math.max(1,Math.round(num(f.x)||+f.ev||7));
const ritmeVelden=ev=>{const s=!ev||RITME.some(r=>r[0]==ev);return[['ev','Elke',s?ev||7:'','sel',RITME],['x','Of een eigen ritme in dagen',s?'':ev,'opt','Bijvoorbeeld 10']]};
const omEnOm=v=>solo()?[]:[['alt','Verdeling',v?1:0,'sel',[[0,'Steeds dezelfde'],[1,'Om en om']]]];
function klusForm(c){
  formulier(c.n,[...(due(c)<=0?[['','','','vast',`<button type="button" class="btn alt wide" style="margin-top:8px" data-a="klusmorgen:${c.id}">Morgen weer laten zien</button>`]]:[]),['n','Wat',c.n],...ritmeVelden(c.ev),['w','Wie',c.w,'wie'],...omEnOm(c.alt),['last','Laatst gedaan',c.last,'date']],
   f=>{const b=beurt(f);act('Bewaard',()=>Object.assign(klus(c.id),{n:f.n,ev:ritme(f),last:f.last>today()?today():f.last,w:b.w,...(solo()?{}:{alt:b.alt})}))},
   ()=>act('Klus verwijderd',()=>drop(S.chores,c.id)))}
function losForm(t){
  formulier(t.n,[['n','Wat',t.n],['d','Wanneer',plus(los().key,t.off),'date'],['w','Wie',t.w,'wie'],['buy','Nodig uit de winkel',ingText(t.buy),'area','1 gloeilamp']],
   f=>{act('Bewaard',()=>{const L=los();Object.assign(L.tasks.find(x=>x.id==t.id),{n:f.n,off:diff(L.key,f.d),w:f.w,buy:toIng(f.buy),got:ingText(t.buy)==f.buy.replace(/\r/g,'')?t.got||0:0})});producten()},
   ()=>act('Klus verwijderd',()=>drop(los().tasks,t.id)))}
function nieuw(n=''){
  formulier('Nieuwe klus',[['n','Wat',n,'','Bijvoorbeeld lamp vervangen'],['hoe','Hoe vaak',0,'sel',[[0,'Eén keer'],[1,'Steeds opnieuw']]],['d','Wanneer',today(),'date'],...ritmeVelden(),['w','Wie',[ik()],'wie'],...omEnOm(),['buy','Nodig uit de winkel','','area','1 gloeilamp']],
   f=>{if(f.hoe=='1'){const b=beurt(f);act('Klus toegevoegd',()=>S.chores.push({id:uid(),n:f.n,k:'Schoonmaak',ev:ritme(f),last:today(),...b}))}else{act('Klus toegevoegd',()=>zetLos(f.n,f.d,f.w,toIng(f.buy)));producten()}});
  const F=$('sheet').querySelector('form'),toon=()=>{const vaker=F.elements.hoe.value=='1';for(const[k,v]of[['d',!vaker],['buy',!vaker],['ev',vaker],['x',vaker],['alt',vaker]]){const e=F.querySelector(`.f:has([name=${k}])`);if(e)e.hidden=!v}};
  F.addEventListener('change',toon);toon()}
export const acties={huisdeel(k){deel=k;render()}, allesklus(){alles=!alles;render()},
  maand(n){const d=dt(maand+'-01');d.setMonth(d.getMonth()+ +n);maand=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');kies=maand==today().slice(0,7)?today():maand+'-01';render()},
  kiesdag(k){kies=k;maand=k.slice(0,7);render()},
  klus(id){const c=klus(id);if(!c)return;const l=doeners(),om=c.alt&&!solo(),volgende=om&&[l[(l.findIndex(p=>p.id==wie(c.w)[0])+1)%l.length].id];
    act(c.n+' gedaan'+(om?`, volgende keer ${volgende[0]==ik()?'jij':naam(volgende)}`:''),()=>{const c=klus(id);c.last=today();if(ME)c.by=ME;if(om)c.w=volgende})},
  klusopen(id){const c=klus(id);if(c)klusForm(c)}, klusmorgen(id){dicht();act('Morgen weer',()=>{const c=klus(id);c.last=plus(today(),1-c.ev)})},
  losopen(id){const t=loose().find(x=>x.id==id);if(t)losForm(t)}, nieuweklus(n){nieuw(n)}};
