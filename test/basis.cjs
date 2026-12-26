// Test de basis: gegevens van de vorige versie blijven gelijk, en oud en nieuw delen zonder verlies.
// Draaien: node test/basis.cjs <map met vorige versie>   (playwright moet te vinden zijn, bijvoorbeeld via NODE_PATH)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const serve=dir=>new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(dir)||!fs.existsSync(f)){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a)}).listen(0,()=>r([s,`http://localhost:${s.address().port}/`]))});
let fout=0;const ok=(n,v,x='')=>{console.log(v?'ok   ':'FOUT ',n,v?'':x);if(!v)fout++};
(async()=>{
  const oudMap=path.resolve(process.argv[2]),[s1,oud]=await serve(oudMap),[s2,nieuw]=await serve(path.resolve(__dirname,'..'));
  const b=await chromium.launch();
  // nagebootste database, gedeeld door alle telefoons
  const rows=new Map();let rev=0;
  const db=c=>c.route('https://abc.supabase.co/**',async r=>{const fn=r.request().url().split('/').pop(),j=r.request().method()=='POST'?r.request().postDataJSON():{},kop={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
    if(r.request().method()=='OPTIONS')return r.fulfill({status:204,headers:kop});let a=null;
    if(fn=='thuis_bewaar')for(const[id,d]of j.regels)rows.set(id,[id,d,++rev]);if(fn=='thuis_haal')a=[...rows.values()].filter(x=>x[2]>j.vanaf).sort((x,y)=>x[2]-y[2]).slice(0,1000);
    return r.fulfill({status:200,headers:{...kop,'content-type':'application/json'},body:JSON.stringify(a)})});
  const tel=async(url,opslag)=>{const c=await b.newContext({viewport:{width:390,height:760},locale:'nl-NL',serviceWorkers:'block'});await db(c);if(opslag)await c.addInitScript(o=>{if(!localStorage.getItem('thuis-1'))for(const k in o)localStorage.setItem(k,o[k])},opslag);const p=await c.newPage();p.on('pageerror',e=>{ok('geen scriptfout',false,e.message)});await p.goto(url);await p.waitForTimeout(500);return p};
  const lees=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('thuis-1')).S);
  // 1. een huishouden op de vorige versie, met oude velden
  const oudP=await tel(oud);await oudP.click('[data-a=fresh]');await oudP.waitForTimeout(900);
  await oudP.evaluate(()=>{const o=JSON.parse(localStorage.getItem('thuis-1')),S=o.S,d=n=>{const x=new Date();x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
    S.names={a:'Sam',b:'Robin'};S.week={[d(-3)]:{d:S.dishes[0].id,w:'a',ok:1},[d(0)]:{d:S.dishes[2].id,w:'a'},[d(1)]:{d:S.dishes[4].id,w:'s',p:4},[d(2)]:{h:'out'}};S.fix=[{id:'f1',n:'Boodschappen',v:433}];S.joint={a:900,b:800,m:20};S.paid={'2026-11':{a:1,b:1}};S.goals=[{id:'g1',n:'Reis',want:1000,have:200,m:50}];S.extra=[{id:'x1',n:'Koffie',k:2,ah:null}];S.stock={'ah518431':1};S.often={koffie:{n:'Koffie',ah:null,c:4}};S.projects=[{id:'p1',n:'Verhuizen',kn:'Sleutel',key:d(60),phases:['Regelen'],tasks:[{id:'t1',ph:0,n:'Bus huren',off:-20,w:'a',cost:120,done:false}]}];
    localStorage.setItem('thuis-1',JSON.stringify(o));localStorage.setItem('thuis-ik','"a"');
    localStorage.setItem('thuis-koppeling',JSON.stringify({url:'https://abc.supabase.co',key:'sb_publishable_x',code:btoa(String.fromCharCode(...new Uint8Array(32).fill(7))).replace(/=+$/,'')}))});
  // De testgegevens gaan buiten act() om, dus markeer alles om te versturen.
  const opslag=await oudP.evaluate(async()=>{const{flat}=await import('./sync.js?v=5'),o=JSON.parse(localStorage.getItem('thuis-1'));o.out=[...flat(o.S).keys()];o.rev=0;localStorage.setItem('thuis-1',JSON.stringify(o));return{...localStorage}});
  await oudP.reload();await oudP.waitForTimeout(1500);ok('vorige versie deelt',rows.size>20,rows.size);
  const voor=await lees(oudP);
  // 2. dezelfde opslag openen met de nieuwe versie
  const A=await tel(nieuw,{...opslag});await A.waitForTimeout(1200);const na=await lees(A);
  for(const k of Object.keys(voor))if(k!='v')ok('ongewijzigd: '+k,JSON.stringify(na[k])===JSON.stringify(voor[k]),JSON.stringify([voor[k],na[k]]).slice(0,300));
  const G=(p,f,x)=>p.evaluate(f,x);
  ok('oude kok en eters leesbaar',await G(A,async()=>{const g=await import('./gegevens.js'),m=g.plus(g.today(),1);return g.naam(g.S.week[g.today()].w)=='Sam'&&g.wie(g.S.week[m].w).length==2&&g.eters(g.S.week[m])==4&&g.porties(g.S.week[m])==4&&g.nietThuis(g.plus(g.today(),2))}));
  ok('lijst gelijk aan vorige versie',await G(A,async()=>{const w=await import('./winkel.js'),l=w.lijst();return l.length>8&&!l.some(x=>x.n=='gochujang')&&l.some(x=>x.n=='Koffie'&&x.k==2)}));
  // 3. nieuwe telefoon schrijft nieuwe velden; de oude telefoon blijft werken en wist niets
  await G(A,async()=>{const g=await import('./gegevens.js'),k=g.plus(g.today(),3);g.act('',()=>{g.S.people.push({id:'c',doet:0,portie:.5,n:'Mees',niet:'vis'});g.zetRonde(g.today(),['b']);g.zetDag(k,{d:g.S.dishes[1].id,w:['a','b']});g.S.uit={geld:1}})});
  await A.waitForTimeout(800);await oudP.waitForTimeout(6000);
  await oudP.evaluate(()=>location.hash='eten');await oudP.waitForTimeout(300);ok('oude telefoon toont nieuwe dag',/Poké/.test(await oudP.innerText('#app')));
  await oudP.click('.seg [data-a="sub:lijst"]');await oudP.click('[data-a^="got:"]');await oudP.waitForTimeout(1500);
  const B=await tel(nieuw,{...opslag});await B.waitForTimeout(1500);await A.waitForTimeout(5500);
  ok('ronde, persoon en module aangekomen',await G(B,async()=>{const g=await import('./gegevens.js');return g.naam(g.haler(g.today()))=='Robin'&&g.mensen().length==3&&g.persoon('c').portie==.5&&!g.aan('geld')}));
  ok('vinkje van oude telefoon aangekomen',Object.keys((await lees(A)).got).length==1);
  // 4. de oude telefoon stapt over nadat hij de nieuwe regels al had overgeslagen
  const later=await oudP.evaluate(()=>({...localStorage})),C=await tel(nieuw,later);await C.waitForTimeout(1500);
  ok('na de overstap mist er niets',await G(C,async()=>{const g=await import('./gegevens.js');return g.mensen().length==3&&g.rondes().length==1}));
  const norm=o=>JSON.stringify(Object.fromEntries(Object.entries(o).sort().map(([k,v])=>[k,v&&!Array.isArray(v)&&typeof v=='object'?Object.fromEntries(Object.entries(v).sort()):v])));
  ok('alle telefoons gelijk',norm(await lees(A))==norm(await lees(B))&&norm(await lees(A))==norm(await lees(C)));
  // 5. herstel, porties, rondes
  ok('herstel draait terug',await G(A,async()=>{const g=await import('./gegevens.js'),a=JSON.stringify(g.S);g.act('weg',()=>g.S.dishes.splice(0,2));g.herstel();return JSON.stringify(g.S)==a}));
  ok('kind telt voor een halve portie',await G(A,async()=>{const g=await import('./gegevens.js');return g.porties(g.iedereen())==2.5}));
  ok('rondes verdelen de week',await G(A,async()=>{const g=await import('./gegevens.js');g.act('',()=>g.zetRonde(g.plus(g.today(),3),['a']));const r=g.rondes();return r.length==2&&g.rondeDagen(r[0]).length==3&&g.rondeDagen(r[1]).length==4}));
  // 6. de proefversie staat los van de echte opslag
  const P=await tel(nieuw+'proef.html');ok('proef raakt echte opslag niet',await P.evaluate(()=>!localStorage.getItem('thuis-1')&&!!localStorage.getItem('thuis-proef-1')));
  for(const k of['week','boodschappen','huis','geld','vandaag']){await P.click(`nav [data-a="ga:${k}"]`);ok('scherm '+k,(await P.innerText('#app')).length>2)}
  await b.close();s1.close();s2.close();console.log(fout?fout+' fouten':'Alles klopt');process.exit(fout?1:0)})();
