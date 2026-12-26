// Verzonnen gegevens voor proef.html, in dezelfde vorm als de echte opslag. Namen en bedragen horen bij niemand.
import {plus,today,uid} from './gegevens.js';
import {seed} from './begin.js';
export const agenda=()=>{const t=today(),e=(n,d,f,tot)=>({n,d:plus(t,d),f,e:tot});return[e('Koffie met Eva',0,'14:00','15:30'),e('Sporten',2,'19:30','21:00'),e('Uit eten met werk',3,'18:00','22:00'),e('Lisa en Tom komen eten',4,'17:30','18:00')]};
export function proef(){
  const s=seed(),t=today(),id=i=>s.dishes[i].id,al=['a','b'],m=(d,w,gast=0)=>({d,w,mee:al,gast,by:'a'});
  [1,3].forEach(i=>s.dishes[i].bevat=["vis"]);
  const ago={'Badkamer schoonmaken':9,'Stofzuigen':4,'Bed verschonen':8,'Keuken uitsoppen':4,'Koelkast uitruimen':20,'Rookmelders testen':12,'Ramen lappen':15,'Afzuigkapfilter reinigen':40,'Wasmachine op 90 graden':10};
  for(const c of s.chores)c.last=plus(t,-ago[c.n]);
  const T=(n,off,w,cost=0,done=false)=>({id:uid(),n,off,w,cost,done,ph:0}),P=(n,dagen,kn,phases,tasks)=>({id:uid(),n,kn,key:plus(t,dagen),phases,tasks});
  return{...s,names:{a:'Sam',b:'Robin'},
    week:{[t]:m(id(2),['a']),[plus(t,1)]:m(id(4),['b']),[plus(t,2)]:m(id(3),[]),[plus(t,4)]:m(id(1),al,2)},
    rondes:{[t]:{w:['b']},[plus(t,2)]:{w:[]}},
    extra:[['Halfvolle melk',2,'b',[1525,'AH Halfvolle melk','1 l',1.29]],['Koffiebonen',1,'a',[381402,'Australian Organic dark roast koffiebonen','500 g',11.99]],['Vaatwastabletten',1,'b']].map(([n,k,by,p])=>({id:uid(),n,k,by,...(p?{ah:{i:p[0],n:p[1],s:p[2],p:p[3]}}:{})})),
    projects:[P('Verhuizing',84,'Sleuteldag',['Regelen'],[T('Budget samen doorrekenen',-120,al,0,plus(t,-30)),T('Kluslijst per kamer maken',-100,al,0,plus(t,-12)),T('Verhuisbus reserveren',-86,['a'],140),T('Spullen verkopen',-60,['b']),T('Verhuisdozen halen',-35,[],60),T('Verf en gereedschap kopen',-5,['a'],320),T('Meterstanden opnemen',0,[]),T('Muren schilderen',4,al)]),
      P('Zomervakantie',196,'Vertrek',['Boeken'],[T('Bestemming kiezen',-192,al),T('Vlucht en huisje boeken',-160,[],900),T('Koffers pakken',-1,al)]),
      P('Verjaardag oma',19,'Het feest',['Voorbereiden'],[T('Gasten uitnodigen',-18,['b'],0,plus(t,-2)),T('Taart bestellen',-7,[],35),T('Slingers ophangen',0,al)])],
    joint:{a:1050,b:950,m:50},paid:{[t.slice(0,7)]:{a:1}},fix:[['Huur',805],['Boodschappen',585],['Energie',145],['Verzekeringen',68],['Internet',45]].map(([n,v])=>({id:uid(),n,v})),
    goals:[{id:uid(),n:'Verhuizing',have:1450,want:3200,m:200},{id:uid(),n:'Vakantie',have:380,want:1500,m:80}]}}
