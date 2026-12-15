const fs=require('fs'),vm=require('vm');const d=__dirname+'/';
vm.runInThisContext(fs.readFileSync(d+'data.js','utf8')+fs.readFileSync(d+'engine.js','utf8')+';globalThis.G={CH,RAR,ELS,ROLE,SK,odds,pull,fresh,settle,takeBuff,newBattle,next,act,ai,over,train,lvCost,heroStats,power,IT,ITEMS,free,trade,beats,loadSave,BUFF,foeK}');
const A=require('assert');const g=G;
A(g.CH.length===60&&new Set(g.CH.map(c=>c.id)).size===60);
for(const e of g.ELS){const c=g.CH.filter(x=>x.el===e);A(c.length===10);A(new Set(c.map(x=>x.role)).size===3,e);A(g.ELS.filter(x=>g.beats(e,x)).length===2)}
g.CH.forEach(c=>A(g.SK[c.sk],c.id));
let cnt=Array(6).fill(0);const N=100000;for(let i=0;i<N;i++){const S=g.fresh();S.free=0;S.coins=100;cnt[g.BY?0:BY[g.pull(S).id].r]++}
console.log('raw %',cnt.map(x=>(x/N*100).toFixed(2)).join(' '));
{const S=g.fresh();S.coins=1e9;let a=0,b=0,ma=0,mb=0,c=Array(6).fill(0);for(let i=0;i<N;i++){const r=BY[g.pull(S).id].r;c[r]++;a=r>2?0:a+1;b=r>3?0:b+1;ma=Math.max(ma,a);mb=Math.max(mb,b)}console.log('with help %',c.map(x=>(x/N*100).toFixed(2)).join(' '),'longest dry',ma,mb);A(ma<=9&&mb<=49)}
{const S=g.fresh();S.free=0;S.coins=99;A(g.pull(S)===null&&S.coins===99);A(g.loadSave('{bad').coins===0)}
for(let i=0;i<500;i++){const S=g.fresh();for(let j=0;j<3;j++)g.pull(S);A(Object.keys(S.own).length===3&&S.team.every(Boolean))}
function fight(S,n){const b=g.newBattle(S,n);while(!g.over(b)){const{u}=g.next(b);if(u&&!g.over(b)){const a=g.ai(b,u);g.act(b,u,a.skill,a.ti)}b.U.forEach(u=>A(Number.isFinite(u.hp)&&u.hp>=0&&u.hp<=u.max))}return{w:g.over(b)==='win',r:b.round}}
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
