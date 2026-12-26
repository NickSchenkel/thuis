// Vandaag beantwoordt: wat eten we, wie haalt, wie kookt, wat is er nodig. Daarna: wat ligt nog open, met één tik te regelen.
import {S,eters,iedereen,act,bar,cap,days,dag,dish,doet,due,EASY,esc,eten,evs,fmt,haler,ic,ik,kiesWie,kleur,klusRij,lijst,moment,naam,open,plate,plus,rondes,rondeDagen,sec,solo,stand,today,uit,vink,wanneer} from '../basis.js';
import {rang} from './week.js';
const vork='<svg class="cut l" viewBox="0 0 34 170" aria-hidden="true"><path d="M5 6v36q0 14 12 14v108M29 6v36q0 14-12 14M17 6v42"/></svg>',mes='<svg class="cut r" viewBox="0 0 34 170" aria-hidden="true"><path d="M12 164V6q17 18 17 62t-17 34"/></svg>';
const kaart=(v,h)=>`<div class="regel"><p>${v}</p>${h}</div>`;
// Alles waar nog een antwoord op moet komen, het dringendste eerst. Nooit meer dan drie tegelijk.
function vragen(){const l=[],dgn=days();
  for(const k of dgn.slice(0,4)){const d=eten(k),i=dgn.indexOf(k);if(d&&!d.easy&&!S.week[k].ok&&!S.week[k].w.length)l.push([i*10+2,kaart(`Wie kookt ${i?dag(k):'vandaag'}? ${esc(d.n)}`,kiesWie('zetkok:'+k,[]))])}
  for(const r of rondes()){const n=open(lijst(r)).length,i=dgn.indexOf(r.d);if(!r.w.length&&n)l.push([i*10+1,kaart(`Wie haalt ${i>0?dag(r.d):'vandaag'} de boodschappen? ${n} producten`,kiesWie('zethaler:'+r.id,[]))])}
  const leeg=dgn.slice(1).find(k=>!eten(k)&&!uit(k));if(leeg)l.push([dgn.indexOf(leeg)*10+3,kaart(`Wat eten we ${dag(leeg)}?`,`<div class="kies">${rang(leeg).slice(0,2).map(d=>`<button data-a="zeteten:${leeg}:${d.id}">${plate(d.art)}${esc(d.n)}</button>`).join('')}<button data-a="dag:${leeg}">Iets anders</button></div>`)]);
  if(!S.uit.huis)for(const p of S.plannen){const t=stand(p).open.find(t=>!t.w.length&&wanneer(p,t)<=45);if(t)l.push([30+wanneer(p,t),kaart(`Wie doet ‘${esc(t.n.toLowerCase())}’? ${esc(p.n)}`,kiesWie(`zettaak:${t.id}`,[]))])}
  return l.sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
export function teken(){
  const t=today(),d=eten(t),w=S.week[t]||{},nodig=d?lijst(t):[],mis=open(nodig).length,m=moment(),op=w.ok,kook=d&&!d.easy&&!op;
  const mijn=x=>x.w.includes(ik()),k=S.uit.huis?[]:S.klussen.filter(c=>due(c)<=0).sort((a,b)=>due(a)-due(b)),ander=k.filter(c=>c.w.length&&!mijn(c)),taken=S.uit.huis?[]:S.plannen.flatMap(p=>stand(p).open.filter(x=>mijn(x)&&wanneer(p,x)<=5).map(x=>[p,x]));
  const morgen=plus(t,1),dm=eten(morgen),v=vragen();
  let h,p='',a='';
  if(op){h='Dat was lekker';p='Morgen weer een nieuw bord.'}
  else if(uit(t)){h='Vandaag eten we niet thuis';a=`<button class="btn alt" data-a="thuis:${t}:1">Toch thuis eten</button>`}
  else if(!d){h='Wat eten we vandaag?';a=`<button class="btn" data-a="dag:${t}">Kies een gerecht</button>`}
  else{h=esc(d.n);p=d.easy?'Vanavond wordt er niet gekookt.':`${d.min} minuten, voor ${eters(w)}`;
    if(m=='avond')a=`<button class="btn" data-a="gegeten">Gegeten</button><button class="btn alt" data-a="schuif">Toch niet gekookt</button>`;
    else if(d.easy)a=`<button class="btn alt" data-a="dag:${t}">Iets anders</button>`;
    else if(m=='middag'&&!mis)a=`<button class="btn" data-a="kook:${t}">Begin met koken</button>`}
  const wat=(l,g,ac,r='')=>`<button class="row" data-a="${ac}"><span>${l}</span><span class="g">${g}</span>${r}${ic('right')}</button>`;
  return`<section class="top cloth table" style="${kleur(d)}"><div class="in">${bar(`<b>${cap(fmt(t,{weekday:'long',day:'numeric',month:'long'}))}</b>`)}</div>
   <button class="plate" data-a="${kook?'kook':'dag'}:${t}" aria-label="${d?'Bekijk '+esc(d.n):'Kies een gerecht'}">${vork}${plate(op?'':d?.art)}${mes}</button></section>
  <div class="in"><section class="meal"><h1>${h}</h1>${p?`<p class="soft">${p}</p>`:''}
  ${kook&&m!='avond'?`<div class="wat rows">${wat('Nodig',mis?`Nog ${mis} van ${nodig.length} halen`:'Alles is in huis','vanavond')}${solo()?'':wat('Haalt',haler(t).length?cap(doet(haler(t),'','jullie samen')).trim():'<span class="late">Nog niemand</span>','ronde:'+(rondes()[0]?.id||''))+wat('Kookt',w.w.length?cap(doet(w.w,'','jullie samen')).trim():'<span class="late">Nog niemand</span>','dag:'+t)}</div>`:''}${a?`<div class="acts">${a}</div>`:''}</section>
  ${v.length?sec('Nog te regelen',v.length>3?`<span class="soft s">Nog ${v.length-3} hierna</span>`:'')+v.slice(0,3).join(''):''}
  ${evs(t).length&&m!='avond'?sec('Agenda')+`<div class="rows">${evs(t).map(e=>`<div class="row"><span class="time num">${e.f}</span><b class="g">${esc(e.n)}</b></div>`).join('')}</div>`:''}
  ${S.uit.huis?'':sec('Voor jou')+`<div class="rows">${k.filter(mijn).map(klusRij).join('')+taken.map(([p,x])=>vink('taak:'+x.id,0,x.n,`${esc(p.n)}, ${wanneer(p,x)<0?'<span class="late">had al gemoeten</span>':'deze week'}`)).join('')||'<p class="row soft">Niets meer te doen. Ga lekker zitten.</p>'}</div>
  ${ander.length?`<p class="soft s" style="margin-top:12px">${esc(naam(ander[0].w))} doet: ${esc(ander.map(c=>c.n.toLowerCase()).join(', '))}</p>`:''}`}
  <button class="next tint" style="${kleur(dm)}" data-a="dag:${morgen}"><span class="g"><span class="s">Morgen</span><b>${uit(morgen)?'Niet thuis':esc(dm?.n||'Nog niets gekozen')}</b>${dm&&!dm.easy&&!solo()?`<span class="s">${cap(doet(S.week[morgen].w,'kookt','jullie koken samen'))}</span>`:''}</span>${plate(dm?.art)}</button></div>`}
export const acties={
  zetkok(k,i){act(`${i==ik()?'Jij kookt':naam(i)+' kookt'} ${dag(k)}`,()=>S.week[k].w=[i])},
  zethaler(r,i){act(`${i==ik()?'Jij haalt':naam(i)+' haalt'} de boodschappen`,()=>S.rondes.find(x=>x.id==r).w=[i])},
  zettaak(id,i){act(`${i==ik()?'Jij doet':naam(i)+' doet'} het`,()=>S.plannen.flatMap(p=>p.taken).find(x=>x.id==id).w=[i])},
  zeteten(k,id){act(`${dish(id).n} op ${dag(k)}`,()=>S.week[k]={d:id,w:solo()?[ik()]:[],...iedereen()})},
  gegeten(){act('Eet smakelijk',()=>S.week[today()].ok=1)},
  // Niet gekookt: het gerecht gaat naar de eerste vrije dag, anders ruilt het met morgen.
  schuif(){const t=today(),vrij=days().slice(1).find(k=>!uit(k)&&!eten(k))||plus(t,1);act(`${dish(S.week[t].d).n} staat nu op ${dag(vrij)}`,()=>{S.week[vrij]={...S.week[t]};S.week[t]={d:EASY.haal.id,w:[],...iedereen()}})}};
