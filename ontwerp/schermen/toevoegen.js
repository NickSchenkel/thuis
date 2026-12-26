// Eén plek om iets toe te voegen. De app raadt of het een boodschap, klus of afspraak voor een dag is.
import {$,S,iedereen,act,cap,dag,days,esc,ic,ik,kop,paneel,plate,plus,PRODUCT,today,uid} from '../basis.js';
const DAG=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];
function lees(t){let k=today(),n=t.trim(),wanneer=false;const l=n.toLowerCase();
  if(/\bmorgen\b/.test(l)){k=plus(k,1);wanneer=true}else{const i=DAG.findIndex(d=>new RegExp('\\b'+d+'\\b').test(l));if(i>=0){k=days().find(x=>new Date(x+'T12:00').getDay()==i);wanneer=true}}
  n=n.replace(/\b(vandaag|morgen|(?:op )?(?:zon|maan|dins|woens|donder|vrij|zater)dag)\b/gi,'').replace(/\s+/g,' ').trim();
  const m=/^(\d+)\s*x?\s+(.+)$/i.exec(n),aantal=m?+m[1]:1,kaal=m?m[2]:n,q=kaal.toLowerCase();
  const prod=q.length>1?Object.keys(PRODUCT).filter(p=>p.includes(q)||PRODUCT[p][0].toLowerCase().includes(q)).slice(0,3):[];
  const eten=q.length>2?S.dishes.filter(d=>d.n.toLowerCase().includes(q)).slice(0,2):[];
  const klus=wanneer||/\w+ (?!.*\d)\w*(en|n)$/.test(q)&&!prod.length;return{n,k,aantal,kaal,prod,eten,klus,wanneer}}
let R=[];
function toon(){const t=$('nw').value;if(!t.trim()){R=S.vaak.filter(n=>!S.extra.some(e=>e.n==n)).map(n=>({t:PRODUCT[n]?.[0]||cap(n),s:'Vaak gekocht',f:()=>gro(n,1)}));return zet('Vaak gekocht')}
  const x=lees(t),g=x.prod.map(p=>({t:(x.aantal>1?x.aantal+' × ':'')+PRODUCT[p][0],s:'Op de boodschappenlijst',f:()=>gro(p,x.aantal)})),los={t:cap(x.kaal||x.n),s:'Op de boodschappenlijst',f:()=>gro(x.kaal,x.aantal)},kl={t:cap(x.n),s:`Als klus, ${x.k==today()?'vandaag':dag(x.k)}`,f:()=>klus(x.n,x.k)},e=x.eten.map(d=>({t:d.n,s:`Eten we ${x.k==today()?'vandaag':dag(x.k)}`,art:d.art,f:()=>eet(d,x.k)}));
  R=x.klus?[...e,kl,...g,los]:[...g,...e,...(g.length?[]:[los]),kl];zet('')}
const zet=t=>$('nwr').innerHTML=`${t?`<h3 style="margin:22px 0 4px">${t}</h3>`:'<div style="height:10px"></div>'}<div class="rows">${R.map((r,i)=>`<button class="row" data-a="kiesnw:${i}">${r.art?plate(r.art,'mini'):''}<span class="g"><b>${esc(r.t)}</b>${t?'':`<span class="s soft">${r.s}</span>`}</span><span class="round f">${ic('plus')}</span></button>`).join('')}</div>`;
const meld=t=>{$('nw').value='';toon();$('nwm').textContent=t;$('nw').focus()};
const gro=(n,k)=>{act('',()=>{const e=S.extra.find(x=>x.n==n);e?e.k+=k:S.extra.push({id:uid(),n,k,by:ik()})});meld(`${PRODUCT[n]?.[0]||cap(n)} staat op de lijst`)};
const klus=(n,k)=>{act('',()=>S.klussen.push({id:uid(),n:cap(n),ev:1,last:plus(k,-1),w:[ik()],los:1}));meld(`${cap(n)} staat klaar voor ${k==today()?'vandaag':dag(k)}`)};
const eet=(d,k)=>{act('',()=>S.week[k]={...iedereen(),w:[ik()],d:d.id});meld(`${d.n} staat op ${dag(k)}`)};
export const start=()=>{paneel(`${kop('Toevoegen')}<form id="nwf"><input class="fld" id="nw" autocomplete="off" enterkeyhint="done" aria-label="Wat wil je toevoegen?" placeholder="Melk, of vrijdag ramen lappen"></form><p id="nwm" role="status" style="color:var(--ok);font-weight:650;margin-top:10px;min-height:24px"></p><div id="nwr" style="min-height:46dvh"></div>`);
  $('nw').addEventListener('input',()=>{$('nwm').textContent='';toon()});$('nwf').addEventListener('submit',e=>{e.preventDefault();if($('nw').value.trim())R[0]?.f()});toon();$('nw').focus()};
export const acties={kiesnw(i){R[i].f()}};
