// Eén plek om iets toe te voegen. De app raadt of het een boodschap, een gerecht voor een dag of een klus is; de beste gok staat bovenaan.
import {$,S,ME,aan,act,cap,dag,days,dt,esc,herstel,ik,plus,solo,today,uid,zetDag,wie} from '../gegevens.js';
import {doe,foto,ic,kop,link,paneel,tegel} from '../basis.js';
import {CAT,findAH,getCat,nm,packs,parse,prod} from '../winkel.js';
import {geld} from './boodschappen.js';
import * as huis from './huis.js';
const DAG=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];
const WERK=/(maken|zuigen|dweilen|lappen|poetsen|soppen|ruimen|wassen|strijken|verschonen|vervangen|repareren|ophangen|bellen|mailen|betalen|bestellen|brengen|ophalen|wegbrengen|regelen|afspreken|snoeien|maaien|verven|schilderen|boren|testen|controleren|plannen|boeken|opzeggen|legen)$/i;
export function lees(t){let k=today(),n=t.trim(),opDag=false;
  const i=DAG.findIndex(d=>new RegExp(`\\b${d}\\b`,'i').test(n));
  if(/\bovermorgen\b/i.test(n)){k=plus(k,2);opDag=true}else if(/\bmorgen\b/i.test(n)){k=plus(k,1);opDag=true}else if(/\b(vandaag|vanavond)\b/i.test(n))opDag=true;else if(i>=0){k=days().find(x=>dt(x).getDay()==i);opDag=true}
  n=n.replace(/\b(vandaag|vanavond|overmorgen|morgen|(?:op )?(?:zon|maan|dins|woens|donder|vrij|zater)dag)\b/gi,' ').replace(/\s+/g,' ').trim();
  // '2 melk', '2x melk', '2 pakken melk' en '500 g gehakt' zijn een hoeveelheid, '7up' niet.
  const w=n.replace(/^(\d+)\s*x\s+/i,'$1 '),p=/^\d+([.,]\d+)?\s*[a-z]*\.?\s/i.test(w)&&!/^\d+[a-z]+\s/i.test(w.replace(/^\d+([.,]\d+)?(g|gr|kg|ml|l)\s/i,''))?parse(w)[0]:{n,q:0,u:''};
  return{n,k,opDag,kaal:p.n.replace(/ (halen|kopen)$/i,''),q:p.q,u:p.u}}
const aantal=(x,ah)=>ah?packs(ah,x.q,x.u):!x.u||/^(blik|pak|bos|zak|pot)$/.test(x.u)?Math.max(1,Math.ceil(x.q||1)):1;
// Bij 500 g gehakt staat het pak van 500 g boven drie kleine pakjes.
const opMaat=(l,x,ja)=>ja?[...l.slice(0,8).sort((a,b)=>aantal(x,a)-aantal(x,b)),...l.slice(8)]:l;
const opDagTekst=k=>k==today()?'vandaag':dag(k);

let R=[], meer=false;
const af=n=>n.toLowerCase();
function gro(n,ah,k){const o=S.extra.find(e=>!S.got[e.id]&&(ah?e.ah?.i==ah.i:!e.ah&&af(e.n)==af(n))),nu=(o?+o.k||1:0)+k,t=cap(nm({n,ah}));
  act(t,()=>o?o.k=nu:S.extra.push({id:uid(),by:ME||undefined,n,k,ah}));meld(o?`${t} staat er nu ${nu} keer op`:`${t} staat op de lijst`)}
const klus=(n,k)=>{act(n,()=>huis.zetLos(cap(n),k,[ik()]));meld(`${cap(n)} staat klaar voor ${opDagTekst(k)}`)};
// Wie kookt en wie mee-eet blijven staan als er al iets gepland was.
const eet=(d,k)=>{const w=S.week[k],was=w?.d?{w:wie(w.w),...(w.mee?{mee:w.mee,gast:w.gast}:w.p?{mee:undefined,gast:undefined,p:w.p}:{})}:{w:solo()?[ik()]:[]};
  act(d.n,()=>{zetDag(k,{...was,d:d.id});if(S.week[k].h=='out')S.week[k].h='in'});meld(`${d.n} staat op ${opDagTekst(k)}`)};

function toon(){const v=$('nw');if(!v)return;const t=v.value.trim();
  if(!t){const op=new Set(S.extra.map(e=>e.ah?'ah'+e.ah.i:af(e.n)));
    R=Object.entries(S.often).filter(([k])=>!op.has(k)).sort((a,b)=>b[1].c-a[1].c).slice(0,12).map(([,o])=>({t:cap(nm(o)),s:o.ah?esc(o.ah.s):'',f:()=>gro(o.n,o.ah||null,1)}));
    return zet(R.length?'Vaak gekocht':'',R.length?'':'Een boodschap, een gerecht voor vrijdag of een klus. Wat jullie vaker kopen, staat hier straks klaar.')}
  const x=lees(t),q=af(x.kaal),gewicht=/^(g|kg|ml|l)$/.test(x.u),alle=q.length>1?opMaat(findAH(x.kaal,20),x,gewicht):[],g=(meer?alle:alle.slice(0,4)).map(a=>{const k=aantal(x,a);return{t:(k>1?k+' × ':'')+nm({ah:a}),s:`${esc(a.s)}, ${geld(a.p)}`,f:()=>gro(a.n,a,k)}});
  if(!meer&&alle.length>4)g.push({i:['zoek','win'],t:'Meer producten',s:'',open:1,f(){meer=true;toon()}});
  const naamLos=gewicht?x.n:cap(x.kaal);
  const los={t:(aantal(x)>1?aantal(x)+' × ':'')+naamLos,s:'Zo op de boodschappenlijst',f:()=>gro(naamLos,null,aantal(x))};
  const e=q.length>2?S.dishes.filter(d=>af(d.n).includes(q)).slice(0,3).map(d=>{const w=S.week[x.k],oud=w?.d!=d.id&&S.dishes.find(y=>y.id==w?.d);return{t:d.n,s:`Eten ${opDagTekst(x.k)}${oud?`, in plaats van ${esc(oud.n)}`:''}`,d,f:()=>eet(d,x.k)}}):[];
  const kl=aan('huis')&&x.n?[...(huis.zetLos?[{i:['bezem','klus'],t:cap(x.n),s:`Als klus voor ${opDagTekst(x.k)}`,f:()=>klus(x.n,x.k)}]:[]),...(huis.acties.nieuweklus?[{i:['schuif','klus'],t:'Klus met meer keuzes',s:'Wie, wanneer en hoe vaak',open:1,f:()=>doe('nieuweklus',cap(x.n))}]:[])]:[];
  const werk=WERK.test(x.n)||x.opDag&&!alle.length;
  if(!x.n){R=[];return zet('','Typ er nog bij wat je wilt toevoegen.')}
  R=werk&&!(e.length&&x.opDag)?[...kl,...e,...g,los]:x.opDag?[...e,...g,los,...kl]:[...g,...(CAT?[]:[los]),...e,...(CAT?[los]:[]),...kl];zet('','')}
const zet=(kopje,uitleg)=>$('nwr').innerHTML=`${kopje?`<p class="pad">${kopje}</p>`:''}${uitleg?`<p class="soft" style="padding-top:8px">${uitleg}</p>`:''}<div class="rows">${R.map((r,i)=>`<button class="row${r.d?' gr':''}" data-a="kiesnw:${i}">${r.d?foto(r.d):tegel(...(r.i||['mand','win']))}<span class="g"><b>${esc(r.t)}</b>${r.s?`<span class="s soft num">${r.s}</span>`:''}</span>${r.open?ic('right','kk'):`<span class="erb">${ic('plus')}</span>`}</button>`).join('')}</div>`;
const melding=h=>$('nwm').innerHTML=h;
function meld(t){if(!$('nw'))return;$('nw').value='';meer=false;toon();melding(`<span>${esc(t)}</span>${link('nwterug','Herstel','terug')}`);$('nw').focus();$('sheet').scrollTop=0}
export const acties={
  nieuw(){meer=false;paneel(`${kop('Toevoegen')}<form id="nwf"><label class="zoek">${ic('plus','k')}<input id="nw" autocomplete="off" enterkeyhint="done" aria-label="Wat wil je toevoegen?" placeholder="Melk, of vrijdag ramen lappen"></label></form><div id="nwm" class="nwm" role="status"></div><div id="nwr" style="min-height:46dvh"></div>`);
    $('sheet').scrollTop=0;toon();$('nw').focus();if(!CAT)getCat().then(toon)},
  kiesnw(i){R[i]?.f()}, nwterug(){herstel();melding('<span>Teruggedraaid</span>');toon();$('nw').focus()}};
document.addEventListener('input',e=>{if(e.target.id!='nw')return;meer=false;melding('');toon()});
document.addEventListener('submit',e=>{if(e.target.id=='nwf'&&$('nw').value.trim())R[0]?.f()});
