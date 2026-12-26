// Boodschappenbudget: wat de week kost, verdeeld in avondeten en de rest. Week, Lijst en Geld gebruiken dezelfde bedragen.
import {$,S,act,eur,fmt,solo} from '../gegevens.js';
import {ic,kop,label,link,mini,paneel,pr,tegel} from '../basis.js';
import {ahDate,begroting,budgetPost,deelEten,lijst,weekBudget} from '../winkel.js';
// Producten zonder AH-product hebben geen prijs; dat zeggen we erbij.
const zonder=()=>lijst().filter(x=>!x.ah).length;
export const over=(n,b)=>n>b?label(`${eur(n-b)} erboven`,'let'):`${eur(b-n)} over`;
const balk=(n,b,k)=>pr(b?n/b:0,`background:var(--${n>b?'accent':'c-'+k})`);
const deel=(t,n,b,uitleg,i,k)=>`<div class="bdeel">${tegel(i,k)}<div class="g"><p class="tel"><b>${t}</b><b class="num">${eur(n)} <span class="soft">van ${eur(b)}</span></b></p>${balk(n,b,k)}<p class="s soft tel"><span>${uitleg}</span><span class="num">${over(n,b)}</span></p></div></div>`;
export const delen=(kop='')=>{const g=begroting();return `<div class="rows">${kop}${deel('Avondeten',g.e,g.be,'Zeven dagen','vork','eten')+deel('Overig',g.r,g.br,'Ontbijt, huishouden','mand','win')}</div>`};
// De regel boven het weekmenu: alleen het avondeten, want dat plan je daar.
export const etenRij=()=>{const g=begroting();if(!g.b)return g.e?`<button class="geldrij" data-a="budget">${tegel('vork','eten')}<span class="g"><span class="tel"><span class="soft">Avondeten deze week</span><b class="num">circa ${eur(g.e)}</b></span></span></button>`:'';
  return`<button class="geldrij" data-a="budget">${tegel('vork','eten')}<span class="g"><span class="tel"><b>Avondeten</b><b class="num">circa ${eur(g.e)} <span class="soft">van ${eur(g.be)}</span></b></span>${balk(g.e,g.be,'eten')}<span class="s soft num tel"><span>Zeven dagen</span><span>${over(g.e,g.be)}</span></span></span></button>`};
// De regel onder de lijst: alles samen.
export const weekRij=()=>{const g=begroting();return`<button class="row" data-a="budget">${tegel('geld','geld')}<span class="g"><b class="num">${g.b||g.t?`Deze week circa ${eur(g.t)}${g.b?` van ${eur(g.b)}`:''}`:'Budget voor boodschappen'}</b><span class="s soft num">${g.b?`Avondeten ${eur(g.e)}, overig ${eur(g.r)}`:'Zet een budget, dan plant het weekmenu mee'}</span></span>${ic('right','kk')}</button>`};
const uitleg=()=>`<p class="s soft klein">Een schatting met prijzen van Albert Heijn${ahDate?` van ${fmt(ahDate,{day:'numeric',month:'long'})}`:''}, zonder bonus. Wat al gehaald is, telt mee.${zonder()?` ${zonder()==1?'Eén product heeft':zonder()+' producten hebben'} nog geen prijs.`:''}</p>`;
const verdeling=d=>{const b=Math.round(weekBudget()),e=Math.round(b*d/100);return`<span class="num">${mini('vork','eten')}${eur(e)} avondeten</span><span class="num">${mini('mand','win')}${eur(b-e)} overig</span>`};
function toon(){const p=budgetPost(),g=begroting();
  if(!g.b)return paneel(`${kop('Budget voor boodschappen')}<p class="soft">Vul in wat ${solo()?'je':'jullie'} per maand aan boodschappen ${solo()?'wilt':'willen'} uitgeven. Een deel is voor het avondeten; daar houdt het weekvoorstel rekening mee.</p>${g.t?`<p class="klein">Deze week circa <b class="num">${eur(g.t)}</b>.</p>`:''}<button class="btn wide" style="margin-top:20px" data-a="last:${p?.id||''}:boodschappen">Stel een budget in</button>${uitleg()}`);
  const d=deelEten();paneel(`${kop('Boodschappen deze week')}<p class="big num">Circa ${eur(g.t)}</p><p class="soft num">van ${eur(g.b)}, ${over(g.t,g.b)}</p>${delen()}
  <h3>Verdeling per week</h3><div class="blok"><input type="range" id="bdeel" min="30" max="90" step="5" value="${d}" class="twee" style="--v:${(d-30)/.6}%" aria-label="Deel voor avondeten" aria-valuetext="${d} procent"><p class="s soft tel" id="bver">${verdeling(d)}</p></div>${uitleg()}
  ${link('last:'+p.id,'Budget aanpassen','potlood')}`)}
document.addEventListener('input',e=>{if(e.target.id!='bdeel')return;const v=+e.target.value;e.target.style.setProperty('--v',(v-30)/.6+'%');e.target.setAttribute('aria-valuetext',v+' procent');$('bver').innerHTML=verdeling(v)});
document.addEventListener('change',e=>{if(e.target.id!='bdeel')return;act('',()=>budgetPost().eten=+e.target.value);toon();$('bdeel').focus({preventScroll:true})});
export const acties={budget:toon};
