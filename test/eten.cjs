// Test het weekmenu, de gerechten en de kookstand in de proefversie.
// Draaien: node test/eten.cjs [map voor schermafbeeldingen]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const map=path.resolve(__dirname,'..'),uit=process.argv[2];let fout=0;const ok=(n,v,x='')=>{console.log(v?'ok   ':'FOUT ',n,v?'':x);if(!v)fout++};
const soort={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
(async()=>{
  const s=http.createServer((q,a)=>{const f=path.join(map,q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':soort[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a)});await new Promise(r=>s.listen(0,r));
  const b=await chromium.launch(),url=`http://localhost:${s.address().port}/proef.html`;
  const tel=async(o={})=>{const c=await b.newContext({viewport:{width:390,height:800},locale:'nl-NL',...o}); const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>ok('geen scriptfout',false,e.stack));p.on('console',m=>{if(m.type()=='error'&&!/404/.test(m.text()))ok('geen melding',false,m.text())});await p.goto(url+'#week');await p.waitForSelector('.dag');await p.waitForTimeout(150);
    await p.evaluate(async()=>{const g=await import('./gegevens.js'),v=await import('./proef.js');g.proefAgenda([...v.agenda().filter(e=>!/werk/.test(e.n)),{d:g.plus(g.today(),3),n:'Bruiloft van Eva',f:'17:00',e:'23:00'}]);g.render()});return p};
  const foto=async(p,n,full)=>{if(uit){await p.waitForTimeout(350);await p.screenshot({path:path.join(uit,n+'.png'),fullPage:!!full})}};
  const G=(p,f,x)=>p.evaluate(new Function('x',`return import('./gegevens.js').then(g=>(${f})(g,x))`),x);
  const dag=(p,n)=>G(p,(g,n)=>g.plus(g.today(),n),n),week=(p,n)=>G(p,(g,n)=>g.S.week[g.plus(g.today(),n)]||null,n);
  const tik=async(p,a)=>{await p.click(`[data-a="${a}"]`);await p.waitForTimeout(60)},in_=(p,s)=>p.innerText(s);
  const breed=async(p,n)=>ok('past in beeld: '+n,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&$s().scrollWidth<=$s().clientWidth+1,await p.evaluate(()=>{window.$s=()=>document.getElementById('sheet')})));

  const D=[];{const p=await tel();for(let n=0;n<7;n++)D.push(await dag(p,n));await p.context().close()}
  // Elke proef heeft zijn eigen telefoon, dus ze kunnen tegelijk.
  const proeven=[async()=>{let p=await tel();
  ok('zeven dagen',await p.locator('.dag').count()==7);await foto(p,'week');await p.evaluate(()=>scrollTo(0,9999));await foto(p,'week-onder');await breed(p,'week');
  // een lege dag kiezen, en meteen wie er kookt
  await tik(p,'dag:'+D[5]);await foto(p,'dag-leeg');await p.locator('.sug button').first().click();await p.waitForTimeout(80);
  ok('vraagt wie kookt',/Wie kookt/.test(await in_(p,'#sheet')));await foto(p,'wie-kookt');await tik(p,'kok:b');
  let w=await week(p,5);ok('gerecht en kok staan erin',w.d&&w.w.join()=='b'&&!await p.evaluate(()=>document.getElementById('sheet').open),JSON.stringify(w));
  // dagpaneel: kok, eters, gasten, ronde
  await tik(p,'dag:'+D[2]);await foto(p,'dag');await breed(p,'dag');await tik(p,'kookt:a');await tik(p,'kookt:b');ok('samen koken',(await week(p,2)).w.join()=='a,b');
  await tik(p,'mee:a');await tik(p,'mee:b');ok('er eet altijd iemand mee',(await week(p,2)).mee.join()=='b');
  await tik(p,'gast:1');await tik(p,'mee:b');await tik(p,'gast:-1');w=await week(p,2);ok('alleen gasten mag, niemand niet',w.gast==1&&!w.mee.length,JSON.stringify(w));await tik(p,'mee:a');
  await tik(p,'haaltdag:a');ok('ronde krijgt iemand',await G(p,g=>g.S.rondes[g.plus(g.today(),2)].w.join()=='a'));await tik(p,'dicht');
  // ruilen: gasten blijven bij hun avond
  const voor=[await week(p,4),await week(p,1)];await tik(p,'dag:'+D[4]);await tik(p,'verzet:'+D[4]);await tik(p,'ruil:'+D[1]);let na=[await week(p,4),await week(p,1)];
  ok('ruilen wisselt het gerecht, niet de gasten',na[0].d==voor[1].d&&na[1].d==voor[0].d&&na[0].gast==2&&na[1].gast==0&&na[0].w.join()==voor[0].w.join(),JSON.stringify(na));
  await tik(p,'undo');ok('herstel zet beide terug',JSON.stringify([await week(p,4),await week(p,1)])==JSON.stringify(voor));
  await tik(p,'dag:'+D[1]);await tik(p,'verzet:'+D[1]);await tik(p,'ruil:'+D[6]);ok('naar een lege dag schuiven',!await week(p,1)&&(await week(p,6)).d==voor[1].d&&(await week(p,6)).w.join()=='b');await tik(p,'undo');
  // thuis of niet, en de agenda
  ok('agenda zegt weg',/Niet thuis/.test(await in_(p,`[data-a="dag:${D[3]}"]`)));await tik(p,'dag:'+D[3]);await tik(p,`thuis:${D[3]}:1`);ok('eigen keuze gaat voor',await p.locator('.sug').count()==1);await foto(p,'dag-agenda');
  await tik(p,'volg');ok('volgt weer de agenda',!await week(p,3)&&await p.locator('.sug').count()==0);await tik(p,'dicht');
  await tik(p,'dag:'+D[1]);await tik(p,`thuis:${D[1]}:0`);ok('niet thuis bewaart het gerecht',(await week(p,1)).d&&await G(p,g=>!g.eten(g.plus(g.today(),1))));await tik(p,`thuis:${D[1]}:1`);await tik(p,'leeg');ok('dag leegmaken',await G(p,g=>!g.eten(g.plus(g.today(),1))));
  // voorstel
  const lijstVoor=await G(p,g=>JSON.stringify(g.S.week));await tik(p,'voorstel');await foto(p,'voorstel');await breed(p,'voorstel');
  const eerst=await in_(p,'#sheet');await p.locator('[data-a^="anders:"]').first().click();ok('iets anders wisselt',eerst!=await in_(p,'#sheet'));await p.locator('[data-a^="anderekok:"]').first().click();
  ok('nog niets bewaard',await G(p,g=>JSON.stringify(g.S.week))==lijstVoor);await tik(p,'akkoord');
  ok('week is vol, met koks en zonder dubbel',await G(p,g=>{const l=g.days().filter(k=>!g.nietThuis(k));return l.every(k=>g.eten(k)&&g.S.week[k].w.length)&&new Set(l.map(k=>g.S.week[k].d)).size==l.length}),await G(p,g=>JSON.stringify(g.days().map(k=>[g.eten(k)?.n,g.S.week[k]]))));
  await tik(p,'voorstel');ok('andere week laat vandaag staan',!(await in_(p,'#sheet')).includes('Butter chicken')||await p.locator('.prop').count()>0);await tik(p,'akkoord');ok('gasten blijven bij een andere week',(await week(p,4)).gast==2);
  // avonddienst, eetwens, wie avonddienst heeft kookt niet
  await G(p,g=>{const k=g.plus(g.today(),5);g.EV.push({d:k,n:'Avonddienst Sam',f:'15:00',e:'23:00'});g.act('',()=>{delete g.S.week[k];g.S.people.push({id:'c',n:'Fien',doet:0,portie:.5,niet:'vis'})})});
  await tik(p,'dag:'+D[5]);await foto(p,'dag-dienst');const namen=await p.locator('.sug button b').allInnerTexts();const vis=namen.findIndex(n=>/zalm|Garnalen/.test(n));ok('wat iemand niet eet staat achteraan',vis>=5,namen.join());
  await p.locator('.sug button').first().click();await p.waitForTimeout(80);ok('wie werkt kookt niet',(await week(p,5)).w.join()=='b');
  // gerecht maken met geplakte regels
  await tik(p,'gerechten');await foto(p,'gerechten');await p.locator('#sheet [data-a^="gerecht:"]').click();await p.fill('[name=n]','Lasagne');await p.fill('[name=ing]','• 300 g gehakt\n1 ui\n½ pak lasagnebladen\n100 g kaas');
  ok('raadt wat erin zit',(await p.locator('[name=bevat]:checked').evaluateAll(l=>l.map(e=>e.value).join()))=='vlees,zuivel,gluten',await p.locator('[name=bevat]:checked').evaluateAll(l=>l.map(e=>e.value).join()));
  await p.fill('[name=steps]','1. Bak het gehakt 5 minuten\nStap 2: Laat 1 uur en 10 minuten in de oven\n3) Eet');await foto(p,'gerecht');await breed(p,'gerecht');await p.click('#sheet .btn.wide');await p.waitForTimeout(150);
  const la=await G(p,g=>g.S.dishes.find(d=>d.n=='Lasagne'));ok('gerecht bewaard',la&&la.ing.length==4&&la.steps.split('\n')[0]=='Bak het gehakt 5 minuten'&&la.steps.split('\n')[1].startsWith('Laat 1 uur'),JSON.stringify(la));
  // koken vanuit het recept
  await tik(p,'recept:'+la.id);await tik(p,'stap:1');await tik(p,'stap:1');ok('uur en minuten worden een wekker',await p.locator('[data-a="wekker:70"]').count()==1);await tik(p,'dicht');await tik(p,'gerechten');await tik(p,'recept:'+la.id);ok('terug bij dezelfde stap',/oven/.test(await in_(p,'#stap')));await tik(p,'dicht');
  // nieuw gerecht vanuit een dag, verwijderen
  await tik(p,'dag:'+D[1]);await tik(p,'ander:'+D[1]);await tik(p,'gerecht::'+D[1]);await p.fill('[name=n]','Tosti');await p.click('#sheet .btn.wide');await p.waitForTimeout(150);ok('nieuw gerecht staat op de dag',(await G(p,g=>g.eten(g.plus(g.today(),1)).n))=='Tosti');
  if(await p.locator('[data-a="kok:a"]').count())await tik(p,'kok:a');
  },async()=>{
  // budget: het voorstel past in het deel voor avondeten, en alle schermen tonen hetzelfde bedrag
  const p=await tel(),beg=()=>p.evaluate(()=>import('./winkel.js').then(w=>w.begroting()));let g=await beg();ok('60% van het weekbudget is voor avondeten',g.b==135&&g.be==81&&g.br==54,JSON.stringify(g));
  const bedrag=`circa € ${g.e}`,toont=async h=>{await p.evaluate(h=>document.dispatchEvent(new CustomEvent('doe',{detail:['ga',h]})),h);await p.waitForTimeout(80);return in_(p,'#app')};
  ok('week toont het bedrag',(await toont('week')).includes(bedrag));const li=await toont('boodschappen'),ge=await toont('geld');ok('lijst en geld tonen hetzelfde',li.includes(`circa € ${g.t} van € 135`)&&li.includes(`Avondeten € ${g.e}, overig € ${g.r}`)&&ge.includes(`Circa € ${g.t} van € 135`)&&ge.includes(`€ ${g.e} van € 81`),li.slice(-300)+ge.slice(0,500));
  await toont('week');await tik(p,'voorstel');await tik(p,'akkoord');g=await beg();const vol=g.e;ok('lege dagen binnen budget als het kan',g.e<=g.be,JSON.stringify(g));
  // Met weinig geld kiest hij goedkoper dan zonder budget.
  await G(p,g=>g.act('',()=>{g.S.week={};g.S.fix=g.S.fix.filter(x=>x.n!='Boodschappen');g.S.dishes.push(...[1,2,3,4].map(n=>({...g.S.dishes[5],id:'goed'+n,n:'Soep '+n})))}));
  const vul=async()=>{await tik(p,'voorstel');await tik(p,'akkoord');const e=(await beg()).e;await G(p,g=>g.act('',()=>g.S.week={}));return e},ruim=await vul();
  await G(p,g=>g.act('',()=>g.S.fix.push({id:'bb',n:'Boodschappen',v:260})));const zuinig=await vul();ok('een klein budget stuurt het voorstel',zuinig<ruim&&zuinig<=36,`${ruim} ${zuinig}`);
  await tik(p,'budget').catch(()=>{});if(!await p.evaluate(()=>document.getElementById('sheet').open))await p.evaluate(()=>document.dispatchEvent(new CustomEvent('doe',{detail:['budget']})));await breed(p,'budget');await foto(p,'budget');
  await p.locator('#bdeel').evaluate(e=>{e.value=50;e.dispatchEvent(new Event('change',{bubbles:true}))});g=await beg();ok('verdeling is aan te passen',g.be==30&&g.br==30,JSON.stringify(g));
  // Wat gekocht is, blijft meetellen.
  await G(p,g=>g.act('',()=>{g.S.week[g.today()]={d:g.S.dishes[0].id,w:['a']}}));const voor=await beg();await p.evaluate(async()=>{const g=await import('./gegevens.js'),w=await import('./winkel.js');g.act('',()=>{for(const x of w.verdeel().open)w.legInKar(x.id,undefined,1);w.ruimOp()})});const na=await beg();ok('gekocht blijft meetellen',voor.t==na.t&&na.r>0,JSON.stringify([voor,na]));
  },async()=>{
  // eigen foto bij een gerecht: klein genoeg om te delen
  const p=await tel();await tik(p,'gerechten');await tik(p,'gerecht:');await p.fill('[name=n]','Pizza van de buurman');ok('foto past bij de naam',/pizza-k/.test(await p.locator('#fauto img').getAttribute('src')));
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1600;c.height=1200;const x=c.getContext('2d'),d=x.createImageData(1600,1200);for(let i=0;i<d.data.length;i++)d.data[i]=i%4==3?255:(i*7919%251);x.putImageData(d,0,0);x.filter='blur(3px)';x.drawImage(c,0,0);return c.toDataURL('image/jpeg',.9).split(',')[1]});
  await p.setInputFiles('#gfoto',{name:'x.jpg',mimeType:'image/jpeg',buffer:Buffer.from(png,'base64')});await p.waitForSelector('#feigen img');await p.fill('[name=ing]','1 ui');await p.click('#sheet .btn.wide');await p.waitForTimeout(200);
  const f=await G(p,g=>g.S.dishes.find(d=>/buurman/.test(d.n)).foto);ok('eigen foto bewaard en klein',f.startsWith('data:image/jpeg')&&f.length<32000,f.length);
  },async()=>{
  // koken vandaag
  let p=await tel(),w;await tik(p,'dag:'+D[0]);await tik(p,'kook:'+D[0]);await foto(p,'kook-klaar');await breed(p,'koken');for(let n=0;n<3;n++)await tik(p,'stap:1');await foto(p,'kook-stap');await tik(p,'wekker:15');ok('wekker loopt',/^1[45]:\d\d$/.test(await in_(p,'#wk')));
  await tik(p,'stap:1');ok('wekker loopt door naar de volgende stap',await p.locator('#wk').count()==1);await tik(p,'wekker:0');await tik(p,'stap:1');await tik(p,'opgediend');ok('gegeten',(await week(p,0)).ok==1);
  await tik(p,'dag:'+D[0]);await tik(p,'nietgegeten');ok('toch niet gegeten',!(await week(p,0)).ok);await tik(p,'dicht');
  // oude gegevens: w als letter en p als aantal
  await G(p,g=>g.act('',()=>{g.S.week[g.plus(g.today(),1)]={d:g.S.dishes[0].id,w:'s',p:4}}));await tik(p,'dag:'+D[1]);await tik(p,'gast:1');w=await week(p,1);ok('oude dag wordt goed bijgewerkt',w.gast==3&&w.mee.length==2&&w.p==null&&w.w.join()=='a,b',JSON.stringify(w));await tik(p,'dicht');
  // de laatste gerechten weg
  await G(p,g=>g.act('',()=>{g.S.dishes.length=0;g.S.week={}}));await foto(p,'geen-gerechten');await tik(p,'gerechten');ok('zonder gerechten staat er wat je kunt doen',/Begin met iets/.test(await in_(p,'#sheet')));await tik(p,'gerecht:');ok('en begin je er een',await p.locator('[name=ing]').count()==1);},async()=>{
  // alleen wonen
  const p=await tel({viewport:{width:360,height:640}});await G(p,g=>g.act('',()=>{g.S.people.push({id:'b',weg:1});for(const k in g.S.week)g.S.week[k].mee=['a']}));await tik(p,'dag:'+D[0]);ok('alleen: geen vraag wie iets doet',!/Kookt|Haalt|Eet mee/.test(await in_(p,'#sheet')));await tik(p,'dicht');await tik(p,'dag:'+D[5]);await p.locator('.sug button').first().click();ok('alleen: jij kookt',(await week(p,5)).w.join()=='a');},async()=>{
  // donker, smal, en een gezin
  const p=await tel({viewport:{width:360,height:740},colorScheme:'dark',reducedMotion:'reduce'});await G(p,g=>g.act('',()=>{g.S.people.push({id:'c',n:'Mees',doet:0,portie:.75},{id:'d',n:'Fien',doet:0,portie:.5,niet:'vis'});for(const k in g.S.week)g.S.week[k].mee=['a','b','c','d']}));
  await foto(p,'donker-week');await p.evaluate(()=>scrollTo(0,9999));await foto(p,'donker-onder');await breed(p,'donker week');await tik(p,'dag:'+D[2]);await foto(p,'donker-dag');await breed(p,'donker dag');await p.evaluate(()=>document.getElementById('sheet').scrollTop=9999);await foto(p,'donker-dag2');await tik(p,'dicht');await tik(p,'voorstel');await foto(p,'donker-voorstel');await breed(p,'donker voorstel');await tik(p,'dicht');await tik(p,'dag:'+D[0]);await tik(p,'kook:'+D[0]);await foto(p,'donker-kook');}];
  await Promise.all(proeven.map(f=>f().catch(e=>ok('proef loopt door',false,e.stack))));
  await b.close();s.close();console.log(fout?fout+' fouten':'Alles klopt');process.exit(fout?1:0)})().catch(e=>{console.error(e);process.exit(1)});
