// Koken: één stap per scherm, groot genoeg om van een afstand te lezen. Minuten in de tekst worden een wekker.
import {$,S,eters,iedereen,porties,act,dicht,dish,esc,eten,ic,kleur,paneel,plate,render,today} from '../basis.js';
let d,k,i,p,eet,slot=null,eind=0,tik,geluid;
const tijd=()=>{const s=Math.max(0,Math.round((eind-Date.now())/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
function stap(){const n=d.st.length,t=i>0&&/(\d+) minuten/.exec(d.st[i-1]);
  paneel(`<div class="kook tint" style="${kleur(d)}"><div class="in"><div class="bar"><b>${esc(d.n)}</b><button class="round" data-a="dicht" aria-label="Sluit">${ic('x')}</button></div><div class="dots" role="img" aria-label="Stap ${i} van ${n}">${d.st.map((_,j)=>`<i class="${j<i?'on':''}"></i>`).join('')}</div></div>
  <div class="stap in" ${i?'':'style="justify-content:flex-start"'}>${i?`<p tabindex="-1">${esc(d.st[i-1])}</p>`:`${plate(d.art).replace('class="pl"','style="width:150px;margin:0 0 18px"')}<h2>Zet klaar voor ${eet}</h2><div class="ings">${d.ing.map(x=>`<b class="num">${+(x.q*p/2).toFixed(1)}${x.u?' '+x.u:''}</b><span>${esc(x.n)}</span>`).join('')}</div>`}
  ${eind?`<button class="btn wekker num" data-a="wekker:0" aria-label="Stop de wekker">${ic('klok')}<span id="wk">${tijd()}</span></button>`:t?`<button class="btn wekker" data-a="wekker:${t[1]}">${ic('klok')}Zet de wekker op ${t[1]} min</button>`:''}</div>
  <div class="acts in" style="margin:0">${i?`<button class="btn alt" style="flex:none;width:64px;background:var(--bg)" data-a="stap:-1" aria-label="Vorige stap">${ic('left')}</button>`:''}<button class="btn" data-a="${i<n?'stap:1':'opgediend'}">${i==0?'Begin':i<n?'Volgende stap':'Aan tafel'}</button></div></div>`,'full')}
const begin=async(x,dg,n)=>{d=x;k=dg;i=0;p=porties(n);eet=eters(n);eind=0;stap();try{slot=await navigator.wakeLock?.request('screen')}catch{}};
export const stop=()=>{clearInterval(tik);eind=0;try{slot?.release()}catch{}slot=null};
const piep=()=>{try{for(const s of[0,.35,.7]){const o=geluid.createOscillator(),g=geluid.createGain();o.frequency.value=880;g.gain.value=.25;o.connect(g).connect(geluid.destination);o.start(geluid.currentTime+s);o.stop(geluid.currentTime+s+.2)}}catch{}};
export const acties={
  kook(dg){const x=eten(dg);if(x)begin(x,dg,S.week[dg])},recept(id){begin(dish(id),null,iedereen())},
  stap(n){i=Math.max(0,i+ +n);$('sheet').scrollTop=0;stap()},
  wekker(m){clearInterval(tik);eind=+m?Date.now()+m*6e4:0;if(+m){try{geluid||=new AudioContext();geluid.resume()}catch{}tik=setInterval(()=>{const e=$('wk');if(Date.now()>=eind){clearInterval(tik);piep();if(e)e.textContent='Klaar!'}else if(e)e.textContent=tijd()},500)}stap()},
  opgediend(){dicht();if(k==today())act('Eet smakelijk',()=>S.week[k].ok=1)}};
