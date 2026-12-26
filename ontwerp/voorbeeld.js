// Verzonnen gegevens voor het prototype. Datums zijn altijd relatief aan vandaag.
import {plus,today,uid} from './basis.js';
// naam: [productnaam, inhoud, eenheid, prijs, pad]
export const PRODUCT={
'spitskool':['Spitskool',1,'',1.65,0],'wortel':['Wortelen',6,'',1.09,0],'limoen':['Limoen',1,'',.69,0],'ui':['Gele uien',3,'',.89,0],'gember':['Gember',1,'',2.19,0],'komkommer':['Komkommer',1,'',.85,0],'avocado':['Avocado',1,'',1.35,0],'mango':['Mango',1,'',1.99,0],'broccoli':['Broccoli',1,'',1.05,0],'paprika':['Rode paprika',1,'',.79,0],'cherrytomaten':['Cherrytomaten',250,'g',1.05,0],'basilicum':['Basilicum',1,'',1.19,0],'citroen':['Citroen',1,'',.69,0],
'kipfilet':['Kipfiletreepjes',500,'g',7.49,1],'zalm':['Zalmfilet',250,'g',4.59,1],'garnalen':['Garnalen',200,'g',5.49,1],'edamame':['Edamame',200,'g',1.59,1],
'kwark':['Magere kwark',500,'g',1.49,2],'feta':['Griekse feta',200,'g',2.35,2],'eieren':['Scharreleieren',6,'',2.49,2],'burrata':['Burrata',1,'',1.99,2],'halfvolle melk':['Halfvolle melk',1,'',1.29,2],
'mini-tortilla’s':['Mini-tortilla’s',8,'',1.19,3],'gochujang':['Gochujang',250,'g',2.69,3],'sushirijst':['Sushirijst',500,'g',2.49,3],'basmatirijst':['Basmatirijst',400,'g',1.49,3],'tomatenblokjes':['Tomatenblokjes',1,'',.59,3],'noedels':['Eiernoedels',250,'g',2.79,3],'rigatoni':['Rigatoni',500,'g',1.99,3],'rode linzen':['Rode linzen',500,'g',1.99,3],'kokosmelk':['Kokosmelk',1,'',2.39,3],'koffiebonen':['Koffiebonen',1,'',8.99,3],'volkorenbrood':['Volkorenbrood',1,'',1.89,3],
'vaatwastabletten':['Vaatwastabletten',1,'',3.75,4],'wc-papier':['Wc-papier',1,'',4.29,4],'tandpasta':['Tandpasta',1,'',1.99,4]};
const ing=s=>s.split(',').map(x=>{const m=/^([\d.]+) (g )?(.+)$/.exec(x.trim());return{n:m[3],q:+m[1],u:m[2]?'g':''}});
const D=(id,n,art,min,i,ago,st)=>({id,n,art,min,ing:ing(i),ago,st:st.split('\n'),bevat:/zalm|garnalen/.test(i)?['vis']:[]});
// Personen: vrij aantal. doet:0 is iemand die mee-eet maar geen taken krijgt, portie is hoeveel iemand eet (standaard 1), niet is wat iemand niet eet.
export const HUISHOUDENS={
  twee:['Met z’n tweeën',[{id:'a',n:'Sam',doet:1},{id:'b',n:'Robin',doet:1}]],
  gezin:['Gezin',[{id:'a',n:'Julia',doet:1},{id:'b',n:'Bram',doet:1},{id:'c',n:'Mees',doet:0,portie:.75},{id:'d',n:'Fien',doet:0,portie:.5,niet:'vis'}]],
  een:['Alleen',[{id:'a',n:'Julia',doet:1}]]};
// w is altijd een lijst van personen; leeg betekent dat nog niemand het doet.
export const voorbeeld=(soort='twee')=>{
  const people=HUISHOUDENS[soort][1].map(p=>({...p})),doen=people.filter(p=>p.doet).map(p=>p.id),W=s=>s=='s'?doen.slice():s?[doen.includes(s)?s:doen[0]]:doen.length>1?[]:doen.slice(),E=people.map(p=>p.id);
  const t=today(),C=(n,ev,ago,w)=>({id:uid(),n,ev,last:plus(t,-ago),w:W(w)}),T=(n,off,w,cost,done)=>({id:uid(),n,off,w:W(w),cost:cost||0,done:!!done});
  return{v:3,soort,people,uit:{},
  dishes:[
    D('taco','Koreaanse kiptaco’s','taco',40,'1 spitskool,2 wortel,1 limoen,400 g kipfilet,100 g kwark,8 mini-tortilla’s,40 g gochujang',9,'Snijd de spitskool en wortel in dunne reepjes. Meng ze met limoensap en een snuf zout.\nBak de kip in 10 minuten goudbruin en gaar.\nRoer de gochujang met een scheutje water door de kip.\nWarm de tortilla’s kort op en vul ze.'),
    D('bowl','Poké bowl met zalm','bowl',25,'200 g sushirijst,150 g edamame,250 g zalm,1 komkommer,1 avocado,1 mango',12,'Spoel de rijst en kook hem 12 minuten.\nKook de edamame volgens het pak.\nBak de zalm rondom gaar en trek hem in stukken.\nSnijd komkommer, avocado en mango. Verdeel alles over de rijst.'),
    D('curry','Butter chicken','curry',35,'2 ui,1 gember,400 g kipfilet,1 tomatenblokjes,150 g kwark,200 g basmatirijst',21,'Fruit de ui met geraspte gember 5 minuten.\nBak de kip rondom bruin.\nVoeg de tomatenblokjes en kerriekruiden toe. Laat 15 minuten zacht pruttelen.\nKook intussen de rijst.\nHaal de pan van het vuur en roer de kwark erdoor.'),
    D('wok','Garnalen uit de wok','wok',20,'200 g noedels,1 broccoli,1 paprika,1 gember,150 g edamame,300 g garnalen',16,'Kook de noedels volgens het pak en spoel ze koud af.\nRoerbak de broccoli 4 minuten met een scheutje water.\nVoeg paprika, gember en edamame toe.\nBak de garnalen 3 minuten mee, tot ze roze en gaar zijn.\nSchep de noedels erdoor.'),
    D('pasta','Pasta met geroosterde tomaat','pasta',30,'500 g cherrytomaten,250 g rigatoni,1 burrata,1 basilicum',6,'Verwarm de oven op 200 graden.\nRooster de tomaten 20 minuten met olijfolie, zout en peper.\nKook de pasta en bewaar een kop kookvocht.\nMeng alles en scheur de burrata erover.'),
    D('soep','Linzensoep met citroen','soep',35,'2 ui,2 wortel,250 g rode linzen,1 kokosmelk,1 citroen',30,'Fruit de ui en wortel 5 minuten.\nSpoel de linzen af en voeg ze toe met 800 ml bouillon.\nLaat 20 minuten zacht koken.\nRoer de kokosmelk erdoor en maak op smaak met citroen.'),
    D('pan','Shakshuka met feta','pan',30,'2 ui,2 paprika,2 tomatenblokjes,6 eieren,100 g feta',18,'Bak ui en paprika in 10 minuten zacht.\nVoeg de tomatenblokjes en kruiden toe. Laat 10 minuten inkoken.\nMaak kuiltjes en breek de eieren erin.\nLeg een deksel op de pan en gaar 7 minuten.\nVerkruimel de feta erover.')],
  // d: gerecht, w: wie kookt ('s' is samen), mee: wie eet mee, gast: extra eters, uit: eet niet thuis, ok: gegeten
  week:{[t]:{d:'curry',w:W('a'),mee:E.slice(),gast:0},[plus(t,1)]:{d:'pasta',w:W('b'),mee:E.slice(),gast:0},[plus(t,2)]:{d:'wok',w:W(''),mee:E.slice(),gast:0},[plus(t,4)]:{d:'bowl',w:W('s'),mee:E.slice(),gast:2}},
  // Een boodschappenronde geldt voor het eten vanaf die dag tot de volgende ronde.
  rondes:[{id:'r1',w:W('b'),d:t},{id:'r2',w:W(''),d:plus(t,2)}],
  agenda:[{d:t,f:'14:00',n:'Koffie met Eva'},{d:plus(t,2),f:'19:30',n:'Sporten'},{d:plus(t,3),f:'18:30',n:'Uit eten met werk',uit:1},{d:plus(t,4),f:'18:00',n:'Lisa en Tom komen eten'}],
  got:{},huis:{gochujang:1,sushirijst:1,basmatirijst:1,gember:1},
  extra:[{id:uid(),n:'halfvolle melk',k:2,by:doen[doen.length-1]},{id:uid(),n:'koffiebonen',k:1,by:'a'},{id:uid(),n:'vaatwastabletten',k:1,by:doen[doen.length-1]}],
  vaak:['halfvolle melk','volkorenbrood','koffiebonen','wc-papier','tandpasta','eieren'],
  budget:95,
  klussen:[C('Badkamer schoonmaken',7,9,'a'),C('Stofzuigen',4,4,'b'),C('Bed verschonen',10,8,'s'),C('Keuken uitsoppen',7,4,'a'),C('Koelkast uitruimen',30,20,'b'),C('Rookmelders testen',30,12,'a'),C('Ramen lappen',60,15,'s'),C('Afzuigkapfilter reinigen',90,40,'a'),C('Wasmachine op 90 graden',60,10,'b')],
  plannen:[{id:'p1',n:'Verhuizing',c:'#cfe08a',kn:'sleuteldag',key:plus(t,84),taken:[T('Budget samen doorrekenen',-120,'s',0,1),T('Kluslijst per kamer maken',-100,'s',0,1),T('Berging uitzoeken',-90,'s',0,1),T('Verhuisbus reserveren',-86,'a',140),T('Spullen verkopen',-60,'b'),T('Internet laten overzetten',-42,'a',25),T('Verhuisdozen halen',-35,'',60),T('Verzekeringen aanpassen',-28,'b'),T('Verf en gereedschap kopen',-5,'a',320),T('Meterstanden opnemen',0,''),T('Muren schilderen',4,'s'),T('Verhuisdag met hulp',9,'s',90)]},
    {id:'p2',n:'Zomervakantie',c:'#ffc4b0',kn:'vertrek',key:plus(t,196),taken:[T('Bestemming kiezen',-192,'s'),T('Vrije dagen aanvragen',-180,'a'),T('Vlucht en huisje boeken',-160,'',900),T('Reisverzekering controleren',-40,''),T('Koffers pakken',-1,'s')]},
    {id:'p3',n:'Verjaardag oma',c:'#d5c6fa',kn:'het feest',key:plus(t,19),taken:[T('Gasten uitnodigen',-18,'b',0,1),T('Taart bestellen',-7,'',35),T('Drankjes halen',-2,'b',60),T('Slingers ophangen',0,'s')]}],
  geld:{in:doen.length>1?{a:1050,b:950}:{a:2000},gestort:{a:1},vast:[['Huur',980],['Boodschappen',410],['Energie',145],['Verzekeringen',68],['Internet',45]],doelen:[{id:'g1',n:'Verhuizing',have:1450,want:3200,m:200},{id:'g2',n:'Vakantie',have:380,want:1500,m:80}]}}};
