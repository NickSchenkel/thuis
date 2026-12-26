// Test Geld, huishouden, samen delen en de eerste start. Draaien: node test/geld.cjs [map voor schermfoto's]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const dir=path.resolve(__dirname,'..'),foto=process.argv[2];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/json'};
const srv=http.createServer((q,a)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(dir)||!fs.existsSync(f)){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a)});
let fout=0;const ok=(n,v,x='')=>{console.log(v?'ok   ':'FOUT ',n,v?'':x);if(!v)fout++};
(async()=>{
  await new Promise(r=>srv.listen(0,r));const url=`http://localhost:${srv.address().port}/`,b=await chromium.launch();
  const rows=new Map();let rev=0;
  const tel=async(pad,o={})=>{const c=await b.newContext({viewport:{width:360,height:740},locale:'nl-NL',serviceWorkers:'block',permissions:['clipboard-read','clipboard-write'],...o});
    await c.route('https://abc.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop(),j=r.request().method()=='POST'?r.request().postDataJSON():{},kop={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
      if(r.request().method()=='OPTIONS')return r.fulfill({status:204,headers:kop});let a=null;
      if(fn=='thuis_bewaar')for(const[id,d]of j.regels)rows.set(id,[id,d,++rev]);if(fn=='thuis_haal')a=[...rows.values()].filter(x=>x[2]>j.vanaf).slice(0,1000);
      if(fn=='thuis_agenda')a='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nEND:VCALENDAR';
      return r.fulfill({status:200,headers:{...kop,'content-type':'application/json'},body:JSON.stringify(a)})});
    const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>ok('geen scriptfout',false,e.stack));p.on('console',m=>{if(/Actie bestaat/.test(m.text()))ok('geen dubbele actie',false,m.text())});await p.goto(url+pad);await p.waitForTimeout(500);return p};
  const G=(p,f,x)=>p.evaluate(`(async()=>{const g=await import('./gegevens.js'),S=g.S;return (${f})(g,S,${JSON.stringify(x??null)})})()`);
  const t=p=>p.innerText('#app'), s=p=>p.innerText('#sheet'), tik=async(p,a)=>{await p.click(`${await p.evaluate(a=>!!document.querySelector(`#sheet[open] [data-a="${a}"]`),a)?'#sheet ':''}[data-a="${a}"]`);await p.waitForTimeout(330)};
  const kiek=async(p,n)=>{const br=await p.evaluate(()=>{const d=document.getElementById('sheet');return document.documentElement.scrollWidth>innerWidth||d.open&&d.scrollWidth>d.clientWidth+1});ok('past op 360 breed: '+n,!br);if(foto)await p.screenshot({path:path.join(foto,n+'.png'),fullPage:!(await p.evaluate(()=>document.getElementById('sheet').open))})};
  const bewaar=async p=>{await p.click('#sheet form .btn.wide:not([type=button])');await p.waitForTimeout(350)};

  // De delen staan los van elkaar en draaien tegelijk.
  const geld=async()=>{
  // ---- Geld ----
  let p=await tel('proef.html#geld');
  ok('verdeling klopt',/€ 2\.000/.test(await t(p))&&/Vaste lasten\s*Ligt vast\s*€ 1\.648/.test(await t(p))&&/Speling\s*Blijft over\s*€ 72/.test(await t(p)),await t(p));await kiek(p,'geld');
  await tik(p,'bijgeschreven');let v=await G(p,'(g,S)=>[S.goals.map(x=>x.have),S.paid[g.today().slice(0,7)].s]');ok('bijschrijven',v[0][0]==1650&&v[0][1]==460&&v[1]==1,JSON.stringify(v));
  await tik(p,'bijgeschreven');v=await G(p,'(g,S)=>[S.goals.map(x=>x.have),S.paid[g.today().slice(0,7)].s]');ok('weer afboeken',v[0][0]==1450&&v[0][1]==380&&!v[1],JSON.stringify(v));
  await tik(p,'gestort:b');ok('allebei gestort',/Compleet/.test(await t(p)));
  await p.locator('input[type=range]').first().focus();await p.keyboard.press('ArrowRight');await p.waitForTimeout(100);await p.keyboard.press('ArrowRight');await p.waitForTimeout(100);
  ok('schuif met toetsen houdt focus en bewaart',await G(p,'(g,S)=>S.goals[0].m==220'));
  await p.locator('input[type=range]').first().evaluate(e=>{e.value=400;e.dispatchEvent(new Event('input',{bubbles:true}))});ok('schuif laat tekort zien',/tekort/.test(await t(p)));
  await p.locator('input[type=range]').first().evaluate(e=>{e.value=200;e.dispatchEvent(new Event('change',{bubbles:true}))});
  await tik(p,'inleg');await p.fill('[name=m]','52');await tik(p,'geldreken:gelijk');ok('helft telt op',await p.inputValue('[data-in=a]')=='990'&&await p.inputValue('[data-in=b]')=='990');
  await tik(p,'geldreken:salaris');await p.fill('[data-sal=a]','3000');await p.fill('[data-sal=b]','2.000');ok('naar salaris',await p.inputValue('[data-in=a]')=='1188'&&await p.inputValue('[data-in=b]')=='792');await kiek(p,'inleg');await bewaar(p);
  ok('inleg bewaard zonder salaris',await G(p,"(g,S)=>JSON.stringify(S.joint)=='{\"a\":1188,\"b\":792,\"m\":52}'"));
  await tik(p,'spaardoel');await p.fill('[name=n]','Fiets');await p.fill('[name=want]','1.200');await p.fill('[name=have]','0');ok('van datum naar bedrag',/€ 100/.test(await p.innerText('#cbig')));await kiek(p,'doel');await bewaar(p);
  let id=await G(p,"(g,S)=>S.goals.find(x=>x.n=='Fiets').id");ok('doel met streefmaand',await G(p,"(g,S)=>{const x=S.goals.find(x=>x.n=='Fiets');return x.m==100&&/^\\d{4}-\\d\\d$/.test(x.by)}"));
  await p.locator('#r-'+id).evaluate(e=>{e.value=50;e.dispatchEvent(new Event('change',{bubbles:true}))});ok('streefmaand blijft bewaakt',/is € 100 per maand nodig/.test(await t(p)));
  await tik(p,'spaardoel:'+id);await p.fill('[name=n]','Bakfiets');await bewaar(p);ok('naam wijzigen laat de rest staan',await G(p,"(g,S)=>{const x=S.goals.find(x=>x.n=='Bakfiets');return x.m==50&&!!x.by}"));
  await tik(p,'spaardoel:'+id);await p.fill('[name=have]','1200');await bewaar(p);ok('gehaald',/Gehaald/.test(await t(p)));await tik(p,'spaarstop:'+id);ok('inleg stopt',await G(p,"(g,S)=>S.goals.find(x=>x.n=='Bakfiets').m==0"));
  await tik(p,'spaardoel:'+id);await tik(p,'verwijder');ok('doel weg',await G(p,'(g,S)=>S.goals.length==2'));await tik(p,'undo');ok('herstel',await G(p,'(g,S)=>S.goals.length==3'));
  const pid=await G(p,"(g,S)=>S.projects.find(x=>x.n=='Zomervakantie').id"),doe=(...a)=>p.evaluate(a=>document.dispatchEvent(new CustomEvent('doe',{detail:a})),a);
  await doe('spaarplan',pid);ok('sparen voor plan',/Het plan kost € 900/.test(await s(p)));await bewaar(p);ok('doel hoort bij plan',await G(p,'(g,S,i)=>S.goals.some(x=>x.pid==i&&x.want==900)',pid));
  await doe('spaarplan',pid);ok('zelfde doel gaat open',/Verwijder/.test(await s(p)));await tik(p,'dicht');
  const bs=await G(p,"(g,S)=>S.fix.find(x=>x.n=='Boodschappen').id");await tik(p,'last:'+bs);await p.fill('[name=v]','20');await bewaar(p);ok('boven het weekbudget',/erboven/.test(await t(p)));
  await G(p,"(g,S)=>g.act('',()=>S.joint={a:0,b:0,m:0})");ok('drie stappen',/Spreek de inleg af/.test(await t(p)));await kiek(p,'geld-begin');

  };
  const huishouden=async()=>{
  // ---- huishouden ----
  let p=await tel('proef.html#geld');
  await tik(p,'instellingen');await kiek(p,'instellingen');
  await tik(p,'persoon');await p.fill('[name=n]','Mees');await p.click('[name=doet][value="0"]');await p.click('[name=portie][value="0.5"]');await p.click('[name=niet][value=vis]');await p.click('[name=niet][value=vlees]');await kiek(p,'persoon');await bewaar(p);
  ok('kind erbij',/Alleen mee-eten, halve portie, geen vlees of vis/.test(await s(p)),await s(p));
  ok('kind eet mee op geplande dagen',await G(p,"(g,S)=>g.eters(S.week[g.today()])==3&&g.porties(S.week[g.today()])==2.5"));
  ok('eetwens telt',await G(p,"(g,S)=>g.nietVoor({bevat:['vis']}).length==1&&g.nietVoor({bevat:['vlees']}).length==1&&!g.nietVoor({bevat:['noten']}).length&&!g.nietVoor({}).length"));
  await tik(p,'persoon');await p.fill('[name=n]','mees');await bewaar(p);ok('dubbele naam geweigerd',/Deze naam is er al/.test(await s(p)));await tik(p,'instellingen');
  await tik(p,'ben:b');ok('telefoon van',await G(p,"g=>g.ME=='b'"));
  await tik(p,'onderdeel:huis');ok('Huis uit',!/Huis/.test(await p.innerText('#nav')));await tik(p,'onderdeel:huis');ok('Huis aan',/Huis/.test(await p.innerText('#nav')));
  await tik(p,'persoon:b');await tik(p,'verwijder');ok('weggehaald uit alles wat nog komt',await G(p,"(g,S)=>!g.persoon('b')&&S.chores.every(c=>!g.wie(c.w).includes('b'))&&Object.values(S.rondes).every(r=>!g.wie(r.w).includes('b'))&&!S.week[g.today()].mee.includes('b')&&g.ME==''"));
  ok('één volwassene is geen vraag',!/Van wie is deze telefoon/.test(await s(p)));await tik(p,'persoon:a');ok('laatste kan niet weg',!/Verwijder/.test(await s(p)));await tik(p,'dicht');

  };
  const drie=async()=>{
  // ---- drie mensen die inleggen ----
  let p=await tel('proef.html#geld');await G(p,"(g,S)=>g.act('',()=>S.people.push({id:'c1',n:'Alex',doet:1,portie:1,niet:''}))");
  await tik(p,'inleg');await p.click('[data-legt=c1]');await tik(p,'geldreken:gelijk');const x=await Promise.all(['a','b','c1'].map(i=>p.inputValue(`[data-in=${i}]`)));ok('drie delen tellen op',x.reduce((n,y)=>n+ +y,0)==1978,x.join());await bewaar(p);ok('derde persoon stort mee',/Alex/.test(await t(p))&&/€ 1\.978/.test(await t(p)));
  await tik(p,'inleg');await p.click('[data-legt=c1]');await bewaar(p);ok('derde telt niet meer mee',!/Alex/.test(await t(p)));

  // ---- donker ----
  p=await tel('proef.html#geld',{colorScheme:'dark'});await kiek(p,'geld-donker');await tik(p,'instellingen');await kiek(p,'instellingen-donker');

  };
  const start=async()=>{
  // ---- eerste start, delen en meedoen ----
  let p=await tel('');await kiek(p,'welkom');await tik(p,'nieuwbegin');await p.fill('[name=ik]','Sam');await p.fill('[name=lid1]','Robin');await tik(p,'lid');await p.fill('[name=lid2]','Fien');await p.click('[name=kind2]');await kiek(p,'begin');await bewaar(p);
  ok('huishouden staat',await G(p,"(g,S)=>g.mensen().map(x=>x.n).join()=='Sam,Robin,Fien'&&g.doeners().length==2&&g.ME=='a'"));
  await tik(p,'instellingen');await tik(p,'delen');await p.fill('[name=url]','https://voorbeeld.nl');await p.fill('[name=key]','x');await bewaar(p);ok('foute url geweigerd',/klopt niet/.test(await s(p)));
  await p.fill('[name=url]','https://abc.supabase.co');await p.fill('[name=key]','sb_secret_x');await bewaar(p);ok('geheime sleutel geweigerd',/geheime sleutel/.test(await s(p)));await kiek(p,'delen');
  await tik(p,'sqlkopie');ok('SQL gekopieerd',/thuis_begin/.test(await p.evaluate(()=>navigator.clipboard.readText())));
  await p.fill('[name=key]','sb_publishable_x');await bewaar(p);await p.waitForTimeout(700);ok('delen staat aan',/Alles is gedeeld/.test(await s(p)),await s(p));await kiek(p,'gedeeld');
  await tik(p,'codekopie');const code=await p.evaluate(()=>navigator.clipboard.readText());ok('koppelcode gekopieerd',/^thuis1\./.test(code));
  await tik(p,'instellingen');await tik(p,'agendalink');await p.fill('[name=cal]','https://voorbeeld.nl');await bewaar(p);ok('foute agendalink geweigerd',/geen openbare iCloud/.test(await s(p)));
  await p.fill('[name=cal]','webcal://p12-caldav.icloud.com/published/2/abc');await bewaar(p);ok('agenda gekoppeld',await G(p,'(g,S)=>S.cal.startsWith("https://p12")'));await tik(p,'agendalink');await kiek(p,'agendalink');await tik(p,'agendanu');ok('agenda opgehaald',/0 afspraken gelezen/.test(await s(p)),await s(p));await tik(p,'verwijder');ok('agenda los',await G(p,'(g,S)=>!S.cal'));await p.waitForTimeout(500);
  let q=await tel('');await tik(q,'codeinvoer');await q.fill('[name=code]','thuis1.fout');await bewaar(q);ok('foute code geweigerd',/klopt niet/.test(await s(q)));await q.fill('[name=code]',code);await bewaar(q);await q.waitForTimeout(600);
  ok('vraagt wie je bent',/Van wie is deze telefoon/.test(await s(q))&&/Robin/.test(await s(q))&&!/Fien/.test(await s(q)),await s(q));await kiek(q,'wie-ben-je');
  await tik(q,'ikerbij');await q.fill('[name=n]','Alex');await bewaar(q);ok('nieuw lid op eigen telefoon',await G(q,"g=>g.persoon(g.ME)?.n=='Alex'&&!document.getElementById('sheet').open"));
  await p.waitForTimeout(5600);ok('nieuw lid ook bij de ander',await G(p,"g=>g.mensen().some(x=>x.n=='Alex')"));
  // ---- back-up en loskoppelen ----
  if(await p.evaluate(()=>document.getElementById('sheet').open))await tik(p,'dicht');await tik(p,'instellingen');await tik(p,'kopie');await kiek(p,'back-up');const[dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=kopiemaken]')]),f=await dl.path();ok('back-up is leesbaar',JSON.parse(fs.readFileSync(f)).app=='thuis');
  await p.setInputFiles('#bestand',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('nee')});await p.waitForTimeout(150);ok('verkeerd bestand geweigerd',/geen back-up/.test(await s(p)));
  await G(p,"(g,S)=>g.act('',()=>S.names={...S.names,a:'Anders'})");await p.setInputFiles('#bestand',f);await p.waitForTimeout(200);ok('vraagt eerst',/7 gerechten/.test(await s(p)),await s(p));await tik(p,'kopieterug');ok('teruggezet',await G(p,"(g,S)=>S.names.a=='Sam'"));
  await tik(p,'instellingen');await tik(p,'loskoppelen');await kiek(p,'loskoppelen');await p.click('[data-a=wissen]');await p.waitForTimeout(900);ok('telefoon is leeg',/Ik heb een koppelcode/.test(await t(p))&&await p.evaluate(()=>!localStorage.getItem('thuis-1')));
  // ---- alleen wonen, Geld uit ----
  await tik(p,'nieuwbegin');await p.fill('[name=ik]','Sam');await p.click('[name=geld]');await bewaar(p);ok('alleen: geen ander en geen Geld',await G(p,"(g,S)=>g.solo()&&g.mensen().length==1&&S.chores.every(c=>g.wie(c.w).join()=='a')&&!g.aan('geld')"));ok('tab Geld is weg',!/Geld/.test(await p.innerText('#nav')));
  await tik(p,'instellingen');await tik(p,'onderdeel:geld');await tik(p,'dicht');await tik(p,'ga:geld');ok('alleen: tekst zonder jullie',!/jullie/i.test(await t(p)),await t(p));await kiek(p,'geld-alleen');
  };
  await Promise.all([geld(),huishouden(),drie(),start()]);
  await b.close();srv.close();console.log(fout?fout+' fouten':'Alles klopt');process.exit(fout?1:0)})().catch(e=>{console.error(e);process.exit(1)});
