// Waar een nieuw huishouden mee begint.
import {uid,today,plus} from './gegevens.js';
import {G} from './winkel.js';
// Eigen korte bereidingen voor de gerechten waarmee je begint.
export const STEPS={
'Koreaanse kiptaco’s':'Snijd de spitskool en wortel in dunne reepjes. Meng ze met het sap van een halve limoen en een snuf zout.\nBak de kip in 8 tot 10 minuten goudbruin en gaar.\nRoer de gochujang met een scheutje water door de kip en laat 1 minuut pruttelen.\nMeng de kwark met wat limoensap en zout.\nWarm de tortilla’s kort op in een droge pan en vul ze met kool, kip en saus.',
'Poké bowl met zalm':'Spoel de rijst tot het water helder is en kook hem volgens het pak. Laat iets afkoelen.\nKook de edamame volgens het pak.\nBak de zalm rondom gaar en trek hem in stukken.\nSnijd komkommer, avocado en mango in blokjes.\nVerdeel de rijst over twee kommen en leg alles erop.',
'Butter chicken':'Fruit de ui met geraspte gember in 5 minuten zacht.\nBak de kip in 5 minuten rondom bruin.\nVoeg de tomatenblokjes en kerriekruiden naar smaak toe. Laat 15 minuten zacht pruttelen tot de kip gaar is.\nKook intussen de rijst.\nHaal de pan van het vuur en roer de kwark erdoor, zodat hij niet schift.',
'Garnalen uit de wok':'Kook de noedels volgens het pak en spoel ze koud af.\nRoerbak de broccoli 4 minuten met een scheutje water.\nVoeg paprika, gember en edamame toe en bak 3 minuten mee.\nBak de garnalen 2 tot 3 minuten mee, tot ze roze en gaar zijn.\nSchep de noedels erdoor en maak op smaak met sojasaus.',
'Pasta met geroosterde tomaat':'Verwarm de oven op 200 graden.\nRooster de tomaten 20 minuten met olijfolie, zout en peper.\nKook de pasta volgens het pak en bewaar een kop kookvocht.\nMeng pasta en tomaten met een scheut kookvocht.\nScheur de burrata erover en maak af met basilicum.',
'Linzensoep met citroen':'Fruit de ui en wortel 5 minuten.\nSpoel de linzen af en voeg ze toe met 800 ml bouillon.\nLaat 20 minuten zacht koken tot de linzen gaar zijn.\nRoer de kokosmelk erdoor en pureer de soep als je dat lekker vindt.\nMaak op smaak met citroensap en zout.',
'Shakshuka met feta':'Bak ui en paprika in 10 minuten zacht.\nVoeg de tomatenblokjes met komijn en paprikapoeder toe en laat 10 minuten inkoken.\nMaak kuiltjes en breek de eieren erin.\nLeg een deksel op de pan en gaar 6 tot 8 minuten.\nVerkruimel de feta erover.'};
export const stepsOf=d=>(d.steps??STEPS[d.n]??'').split('\n').map(x=>x.trim()).filter(Boolean);
export function seed(){
  const t=today(), D=(n,art,min,p,e,...i)=>({id:uid(),n,art,min,p,e,ing:i.flat()});
  const dishes=[
    D('Koreaanse kiptaco’s','taco',40,8.5,46,G(0,'1 spitskool,2 wortel,1 limoen'),G(1,'400 g kipfilet'),G(2,'100 g kwark'),G(3,'8 mini-tortilla’s,40 g gochujang')),
    D('Poké bowl met zalm','bowl',25,12,38,G(0,'1 komkommer,1 avocado,1 mango'),G(1,'250 g zalm,150 g edamame'),G(3,'200 g sushirijst')),
    D('Butter chicken','curry',35,8,48,G(0,'2 ui,1 gember'),G(1,'400 g kipfilet'),G(2,'150 g kwark'),G(3,'1 blik tomatenblokjes,200 g basmatirijst')),
    D('Garnalen uit de wok','wok',20,9.5,41,G(0,'1 broccoli,1 paprika,1 gember'),G(1,'300 g garnalen,150 g edamame'),G(3,'200 g noedels')),
    D('Pasta met geroosterde tomaat','pasta',30,6,24,G(0,'500 g cherrytomaten,1 bos basilicum'),G(2,'1 burrata'),G(3,'250 g rigatoni')),
    D('Linzensoep met citroen','soep',35,4.5,22,G(0,'2 wortel,2 ui,1 citroen'),G(3,'250 g rode linzen,1 blik kokosmelk')),
    D('Shakshuka met feta','pan',30,6.5,30,G(0,'2 paprika,2 ui'),G(2,'6 eieren,100 g feta'),G(3,'2 blik tomatenblokjes'))];
  const C=(n,k,ev,ago,w)=>({id:uid(),n,k,ev,last:plus(t,-ago),w});
  return{dishes,chores:[C('Badkamer schoonmaken','Schoonmaak',7,0,'a'),C('Stofzuigen','Schoonmaak',4,0,'b'),C('Bed verschonen','Schoonmaak',10,0,'s'),C('Keuken uitsoppen','Schoonmaak',7,0,'a'),C('Koelkast uitruimen','Schoonmaak',30,0,'b'),
      C('Afzuigkapfilter reinigen','Onderhoud',90,0,'a'),C('Rookmelders testen','Onderhoud',30,0,'a'),C('Wasmachine op 90 graden','Onderhoud',60,0,'b'),C('Ramen lappen','Onderhoud',60,0,'s')]};
}
export const moveTasks=()=>{const P=(ph,n,off,w)=>({id:uid(),ph,n,off,w,cost:0,done:false});return[
      P(0,'Budget samen doorrekenen',-133,'s'),P(0,'Kluslijst per kamer maken',-119,'s'),P(0,'Verhuisbus reserveren',-70,'a'),P(0,'Internet laten overzetten',-42,'a'),P(0,'Verzekeringen aanpassen',-28,'b'),
      P(1,'Berging uitzoeken',-84,'s'),P(1,'Verhuisdozen halen',-35,'b'),P(1,'Spullen verkopen of weggeven',-49,'b'),P(1,'Alles inpakken behalve de keuken',-7,'s'),
      P(2,'Meterstanden opnemen',0,'a'),P(2,'Verf en gereedschap kopen',-5,'a'),P(2,'Muren schilderen',4,'s'),P(2,'Verhuisdag met hulp en pizza',9,'s'),
      P(3,'Adres doorgeven bij de gemeente',11,'s'),P(3,'Lampen en gordijnen ophangen',18,'a')]};
