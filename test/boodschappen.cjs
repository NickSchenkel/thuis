// Test boodschappen en toevoegen met verzonnen gegevens. Draaien: node test/boodschappen.cjs   (playwright moet te vinden zijn, bijvoorbeeld via NODE_PATH)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),map=path.resolve(__dirname,'..');
const TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const s=http.createServer((q,a)=>{const f=path.join(map,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(map)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a)});
(async()=>{await new Promise(r=>s.listen(0,r));const b=await chromium.launch();let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FOUT',n,v?'':JSON.stringify(x));if(!v)bad++};
const c=await b.newContext({viewport:{width:390,height:800},locale:'nl-NL',serviceWorkers:'block'});
// Zolang het onderdeel Huis er nog niet is: zetLos en nieuweklus nagebootst.
if(!fs.readFileSync(map+'/schermen/huis.js','utf8').includes('zetLos'))await c.route('**/schermen/huis.js',async r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(map+'/schermen/huis.js','utf8').replace('export const acties={}','export const acties={nieuweklus(t){window.NK=t}}')+"\nimport {S,uid,diff} from '../gegevens.js';export const zetLos=(n,d,w)=>{let L=S.projects.find(x=>x.id=='los');if(!L){L={id:'los',n:'Losse klusjes',kn:'',key:'2026-01-01',phases:['K'],tasks:[]};S.projects.push(L)}L.tasks.push({id:uid(),ph:0,n,off:diff('2026-01-01',d),w,done:false})}"}));
const p=await c.newPage();p.on('pageerror',e=>ok('pageerror',false,e.message));p.on('console',m=>m.type()=='error'&&ok('console',false,m.text()));await p.goto('http://localhost:'+s.address().port+'/proef.html#boodschappen');await p.waitForTimeout(1000);const E=(f,x)=>p.evaluate(f,x),w=(n=350)=>p.waitForTimeout(n);
await p.click('.top [data-a=nieuw]');await w();
const eerste=async t=>{await p.fill('#nw',t);await w(60);return p.$eval('#nwr .row',x=>x.innerText)};
for(const[t,r]of[['vrijdag ramen lappen',/Als klus voor vrijdag/],['stofzuigen',/Als klus voor vandaag/],['taart bestellen',/klus/],['bruine bonen',/€/],['rode linzen',/€/],['morgen poké',/Eten/],['500 g gehakt',/^Rundergehakt\n500 g/],['7up',/7up/],['melk halen',/melk/]]){const x=await eerste(t);ok(t,r.test(x),x)}
await p.fill('#nw','500 g gehakt');ok('los met gewicht',/500 g gehakt/.test(await p.innerText('#nwr .row:nth-child(6)')),await p.innerText('#nwr'));
await p.fill('#nw','vrijdag ramen lappen');await p.keyboard.press('Enter');await w();ok('klus bewaard',await E(async()=>{const g=await import('./gegevens.js');return g.loose().length==1}));
await p.click('[data-a=nwterug]');await w();ok('klus terug',await E(async()=>{const g=await import('./gegevens.js');return!g.loose().length}));await p.keyboard.press('Escape');await w();
// vinkje van de vorige versie (1) geldt voor alle dagen, en verdwijnt per ronde
const r=await E(async()=>{const g=await import('./gegevens.js'),w=await import('./winkel.js'),id='ah104818|',rs=g.rondes();g.act('',()=>g.S.got[id]=1);const a=w.verdeel(rs[0]).kar.length+w.verdeel(rs[1]).kar.length;g.act('',()=>w.legInKar(id,rs[0],0));const v=g.S.got[id];g.act('',()=>delete g.S.got[id]);
 // plantaak met spullen, en op
 g.act('',()=>{const P=g.S.projects[0];P.tasks.push({id:'q',n:'Klusdag',off:g.diff(P.key,g.today()),w:[],done:false,ph:0,buy:w.toIng('2 pizza')});for(const t of P.tasks)for(const i of t.buy||[])i.ah=null});
 const x=w.lijst().find(x=>x.n=='pizza');g.act('',()=>{g.S.stock[id.split('|')[0]]=2;for(const y of w.verdeel(rs[0]).open)w.legInKar(y.id,rs[0],1);w.ruimOp(rs[0])});
 return{a,v,k:x&&x.k,got:g.S.projects[0].tasks.at(-1).got,stock:g.S.stock,rest:g.S.got}});
ok('oud vinkje telt overal',r.a==2,r);ok('per ronde eraf',/^\d{4}-\d\d-\d\d$/.test(r.v),r);ok('plantaak 2 pakken en gehaald',r.k==2&&r.got==1,r);ok('op wordt weer in huis',r.stock['ah104818']==1,r);ok('kar leeg',!Object.keys(r.rest).length,r);
// ander product houdt vinkje
ok('ander product houdt vinkje',await E(async()=>{const g=await import('./gegevens.js'),w=await import('./winkel.js');const x=w.verdeel().open.find(x=>!x.x&&x.ah);g.act('',()=>{w.legInKar(x.id,undefined,1);w.anderProduct(x,{i:1,n:'AH Test',s:'1 stuk',p:1})});return w.verdeel().kar.some(y=>y.ah?.i==1)}));
// alleen: geen rondes en geen wie-vraag
await E(async()=>{const g=await import('./gegevens.js');g.act('',()=>g.S.people.push({id:'b',weg:1}))});await w();ok('alleen: geen wie',await E(async()=>(await import('./gegevens.js')).solo())&&!await p.$('.lijst [data-a^="ronde:"]')&&!/haalt/i.test(await p.innerText('#app')));
await E(async()=>{const g=await import('./gegevens.js');g.act('',()=>{g.S.week={};g.S.extra=[];g.S.projects=[]})});await w();
await b.close();s.close();console.log(bad?bad+' fouten':'Alles klopt');process.exit(bad?1:0)})();
