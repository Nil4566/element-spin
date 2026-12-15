const fs=require('fs'),vm=require('vm');const d=__dirname+'/';
vm.runInThisContext(fs.readFileSync(d+'data.js','utf8')+fs.readFileSync(d+'engine.js','utf8')+';globalThis.G={CH,RAR,ELS,ROLE,SK,odds,pull,fresh,settle,takeBuff,newRun,nextWave,runOver,waves,next,act,ai,over,train,lvCost,heroStats,power,IT,ITEMS,free,trade,beats,loadSave,BUFF,foeK,unit,BY,targets,blocked,rowOf,setRow,calc,live}');
const A=require('assert');const g=G;
A(g.CH.length===60&&new Set(g.CH.map(c=>c.id)).size===60);
for(const e of g.ELS){const c=g.CH.filter(x=>x.el===e);A(c.length===10);A(new Set(c.map(x=>x.role)).size===3,e);A(g.ELS.filter(x=>g.beats(e,x)).length===2)}
g.CH.forEach(c=>A(g.SK[c.sk],c.id));
let cnt=Array(6).fill(0);const N=100000;for(let i=0;i<N;i++){const S=g.fresh();S.free=0;S.coins=100;cnt[g.BY[g.pull(S).id].r]++}
console.log('raw %',cnt.map(x=>(x/N*100).toFixed(2)).join(' '));
{const S=g.fresh();S.coins=1e9;let a=0,b=0,ma=0,mb=0,c=Array(6).fill(0);for(let i=0;i<N;i++){const r=BY[g.pull(S).id].r;c[r]++;a=r>2?0:a+1;b=r>3?0:b+1;ma=Math.max(ma,a);mb=Math.max(mb,b)}console.log('with help %',c.map(x=>(x/N*100).toFixed(2)).join(' '),'longest dry',ma,mb);A(ma<=9&&mb<=49)}
{const S=g.fresh();S.free=0;S.coins=99;A(g.pull(S)===null&&S.coins===99);A(g.loadSave('{bad').coins===0)}
for(let i=0;i<500;i++){const S=g.fresh();for(let j=0;j<3;j++)g.pull(S);A(Object.keys(S.own).length===3&&S.team.every(Boolean))}
// Front and back rows.
g.CH.forEach(c=>A(c.range==='melee'||c.range==='ranged',c.id));
{const k={GL_CH:{}};vm.createContext(k);vm.runInContext(fs.readFileSync(d+'model-tools/kit.js','utf8')+';this.CAST=CAST',k);
 for(const id in k.CAST)if(/\b(BOW|STAFF)\b/.test(k.CAST[id].d))A(g.BY[id].range==='ranged',id+' carries a bow or staff')}
for(const e of g.ELS)A(g.CH.some(c=>c.el===e&&c.range==='melee'),e);
{const mk=(id,side,o={})=>g.unit(g.BY[id],{side,...o}),bt=U=>{U.forEach((u,i)=>u.i=i);return{U,q:[],round:0,r:Math.random}};
 const mel=mk('fire5',0),rgd=mk('ice5',0),f1=mk('earth1',1),f2=mk('wood5',1),f3=mk('ice8',1);
 A(mel.row===0&&rgd.row===1&&f1.row===0&&f2.row===1,'default rows');
 let b=bt([mel,rgd,f1,f2,f3]);
 A.deepStrictEqual(g.targets(b,mel).map(u=>u.id),['earth1'],'melee hits front only');
 A(g.blocked(b,mel,f2)==='back'&&g.blocked(b,mel,f1)===null&&g.blocked(b,rgd,f3)===null);
 A.strictEqual(g.targets(b,rgd).length,3,'ranged hits anyone');
 for(let i=0;i<50;i++){const c=g.ai(b,mel);A(c.ti===f1.i,'AI melee keeps to the front')}
 // A melee normal attack aimed at the back row lands on the front row instead.
 f1.hp=f1.max;const h2=f2.hp,ev=g.act(b,mel,false,f2.i);A(f2.hp===h2&&ev.some(e=>e.t==='hit'&&e.i===f1.i));
 // Once the front row is down, the back row is open.
 f1.hp=0;A.strictEqual(g.targets(b,mel).length,2,'back row opens');A(g.blocked(b,mel,f2)===null);
 // A taunting foe must be hit first in any row, by melee and ranged alike.
 f1.hp=f1.max;f3.taunt=2;A.deepStrictEqual(g.targets(b,mel).map(u=>u.id),['ice8']);A.deepStrictEqual(g.targets(b,rgd).map(u=>u.id),['ice8']);A(g.blocked(b,rgd,f1)==='taunt');f3.taunt=0;
 // The same rules hold for the enemy side.
 const e=mk('fire5',1);b=bt([mel,rgd,e]);A.deepStrictEqual(g.targets(b,e).map(u=>u.id),['fire5']);
 // Melee deals 10% more damage.
 const m2=mk('fire5',0),r2=mk('fire5',0);r2.range='ranged';const v=mk('earth1',1);A(Math.abs(g.calc(m2,v,1)/g.calc(r2,v,1)-1.1)<1e-9);
 // Skills that hit all or random foes reach every row, even from melee.
 const sw=mk('fire7',0);sw.range='melee';b=bt([sw,mk('earth1',1),mk('wood5',1)]);const ev2=g.act(b,sw,true);A.strictEqual(new Set(ev2.filter(e=>e.t==='hit').map(e=>e.i)).size,2,'sweep hits both rows');
 const th=mk('bolt9',0);th.range='melee';b=bt([th,mk('earth1',1,{hpK:50}),mk('wood5',1,{hpK:50})]);let back=0;for(let i=0;i<20;i++){th.cd=0;back+=g.act(b,th,true).filter(e=>e.t==='hit'&&e.i===2).length}A(back>0,'random hits reach the back row');
 // Bosses always stand in front, even ranged ones.
 A(g.BY.b0.range==='ranged'&&mk('b0',1).row===0);
 // Player row choices are saved and checked on load.
 const S=g.fresh();S.free=3;g.pull(S);const id=S.team[0],d=g.rowOf(S,id);A(g.setRow(S,id,1-d)&&g.rowOf(S,id)===1-d);
 A(!g.setRow(S,'fire9x',1)&&!g.setRow(S,id,2));
 const L2=g.loadSave(JSON.stringify(S));A(g.rowOf(L2,id)===1-d);A(g.heroStats(L2,id).row===1-d);
 g.setRow(S,id,d);A(!(id in S.rows),'default row is not stored');
 const bad=JSON.parse(JSON.stringify(S));bad.rows={[id]:5,nobody:1};const L3=g.loadSave(bad);A.deepStrictEqual(L3.rows,{});
 const old=JSON.parse(JSON.stringify(S));delete old.rows;A.deepStrictEqual(g.loadSave(old).rows,{},'old saves still load');
 const S2=g.fresh();for(let i=0;i<3;i++)g.pull(S2);const id2=S2.team[1];g.setRow(S2,id2,1-g.rowOf(S2,id2));A(g.nextWave(g.newRun(S2,1)).U.find(u=>u.id===id2).row===g.rowOf(S2,id2),'battle uses saved row')}
console.log('row rules ok');
// Three waves per stage. HP carries over and heals 20% between waves.
for(let n=1;n<=30;n++){const W=g.waves(n);A(W.length===3&&W.every(w=>w.length>0&&w.length<=3&&w.every(i=>g.BY[i])),n);A.deepStrictEqual(W,g.waves(n),'waves are fixed');if(n%5===0)A(W[2].some(i=>/^b\d$/.test(i))&&!W[0].concat(W[1]).some(i=>/^b\d$/.test(i)),'boss in last wave '+n)}
{const S=g.fresh();for(let i=0;i<3;i++)g.pull(S);const R=g.newRun(S,4);const b=g.nextWave(R);const h=R.A[0];h.hp=Math.round(h.max*.5);b.U.filter(u=>u.side).forEach(u=>u.hp=0);A(g.runOver(R)==='next');const b2=g.nextWave(R);A(b2.U[0]===h&&h.hp===Math.round(h.max*.5)+Math.round(h.max*.2),'heal 20% between waves');R.A[1].hp=0;g.nextWave(R);A(R.A[1].hp===0,'fallen heroes stay down');R.b.U.filter(u=>u.side).forEach(u=>u.hp=0);A(g.runOver(R)==='win')}
function fight(S,n){const R=g.newRun(S,n);let rounds=0;for(;;){const b=g.nextWave(R);while(!g.over(b)){const{u}=g.next(b);if(u&&!g.over(b)){const a=g.ai(b,u);g.act(b,u,a.skill,a.ti)}b.U.forEach(u=>A(Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max))}rounds+=b.round;const o=g.runOver(R);if(o!=='next')return{w:o==='win',r:rounds}}}
function run(target){const S=g.fresh();let at={},tot=0;for(let i=0;i<3;i++)g.pull(S);
 while(S.clear<target&&tot<600){while(S.coins>=100&&S.pulls<3+S.clear*1.5)g.pull(S);
  for(;;){const i=S.slot.indexOf(Math.min(...S.slot));if(!g.train(S,i))break}
  const n=S.clear+1;const ids=Object.keys(S.own).sort((a,b)=>g.power(g.heroStats(S,b,-1))-g.power(g.heroStats(S,a,-1)));S.team=ids.slice(0,3);
  for(const id of S.team){S.eq[id]??={};for(const s of'wac'){if(!S.eq[id][s]){const it=g.ITEMS.filter(i=>i.s===s&&g.free(S,i.id)>0).pop();if(it)S.eq[id][s]=it.id}}}
  const f=fight(S,n);tot++;at[n]=(at[n]||0)+1;const o=g.settle(S,n,f.w);if(o.buffs)g.takeBuff(S,o.buffs[0])}
 return{at,tot,S}}
const R=Array.from({length:400},()=>run(25));
for(let n=1;n<=25;n++){const a=R.map(r=>r.at[n]||0).sort((x,y)=>x-y);console.log('stage',n,'tries avg',(a.reduce((x,y)=>x+y)/400).toFixed(2),'p95',a[380],'max',a[399])}
console.log('slots',R[0].S.slot,'own',Object.keys(R[0].S.own).length);
