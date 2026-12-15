// Game rules only: no drawing and no page code, so it can be tested alone.
const fresh=()=>({v:1,lang:0,coins:0,shards:0,free:3,p10:0,p50:0,pulls:0,wish:null,miss:0,own:{},team:[null,null,null],slot:[1,1,1],inv:{},eq:{},buff:{},rows:{},clear:0,courage:{},dry:0,pend:null,seenHelp:0,auto:0,fast:0});
const pick=(a,r)=>a[Math.floor(r()*a.length)];
function wpick(w,r){const t=w.reduce((a,b)=>a+b,0);let x=r()*t;for(let i=0;i<w.length;i++){if(!w[i])continue;x-=w[i];if(x<0)return i}return w.findLastIndex(v=>v>0)}
// Chance of each rarity for the next spin, with both guarantees and rising luck.
function odds(S){let w=RAR.map(r=>r.p);
 const up=Math.max(0,S.p50-29)*2;w[4]+=up;w[0]-=Math.min(45,up);
 if(S.p50>=49)w=w.map((v,i)=>i>3?v:0);else if(S.p10>=9)w=w.map((v,i)=>i>2?v:0);
 const t=w.reduce((a,b)=>a+b,0);return w.map(v=>v/t*100)}
function pull(S,r=Math.random){
 const rar=wpick(odds(S),r);let pool=CH.filter(c=>c.r===rar),c;
 if(S.free>0){const role='ATS'[3-S.free],n=pool.filter(c=>!S.own[c.id]),m=n.filter(c=>c.role===role);pool=m.length?m:n.length?n:pool;S.free--}
 else{if(S.coins<100)return null;S.coins-=100}
 const w=BY[S.wish];
 if(w&&w.r===rar&&pool.includes(w)){if(S.miss||r()<.5){c=w;S.miss=0}else{c=pick(pool,r);S.miss=c===w?0:1}}else c=pick(pool,r);
 S.pulls++;S.p10=rar>2?0:S.p10+1;S.p50=rar>3?0:S.p50+1;
 const o={id:c.id,kind:'new',shards:rar<3?2:0};
 if(S.own[c.id]){o.shards+=RAR[rar].sh;if(S.own[c.id].s<5){S.own[c.id].s++;o.kind='star'}else o.kind='max'}
 else{S.own[c.id]={s:0};const i=S.team.indexOf(null);if(i>-1)S.team[i]=c.id}
 S.shards+=o.shards;return o}
function trade(S,id){const c=BY[id],k=RAR[c.r].cost,o=S.own[id];if(S.shards<k||(o&&o.s>=5))return false;S.shards-=k;if(o)o.s++;else S.own[id]={s:0};return true}
const lvCost=l=>10+6*l,LVMAX=40;
function train(S,i){const k=lvCost(S.slot[i]);if(S.coins<k||S.slot[i]>=LVMAX)return false;S.coins-=k;S.slot[i]++;return true}
const add=(a,b,k=1)=>{for(const x in b)a[x]=(a[x]||0)+b[x]*k;return a};
const buffs=S=>BUFF.reduce((m,b)=>add(m,b.m,S.buff[b.id]||0),{});
const free=(S,it)=>(S.inv[it]||0)-Object.values(S.eq).filter(e=>Object.values(e).includes(it)).length;
function synergy(ids){const e=ids.filter(Boolean).map(i=>BY[i].el);if(e.length<2)return null;const n=new Set(e).size;return n<e.length?'atk':e.length===3?'hp':null}
function unit(c,o){const b=ROLE[c.role].s,m=o.m||{},k=RAR[c.r].m*(o.k||1),p=x=>1+(m[x]||0)/100;
 const hp=Math.round(b[0]*k*p('hp')*(o.hpK||1)),u={id:c.id,el:c.el,side:o.side,boss:c.id[0]==='b'&&c.id.length===2,max:hp,hp,atk:b[1]*k*p('atk')*(o.atkK||1),def:b[2]*k*p('def'),spd:b[3]+(m.spd||0),m,range:c.range||'melee',sk:SK[c.sk],cd:o.cd||0,shield:Math.round(hp*(m.sh||0)/100),burn:0,burnD:0,stun:0,up:0,upV:0,down:0,downV:0,weak:0,taunt:0,rev:m.rev||0};u.row=u.boss?0:o.row??(u.range==='ranged'?1:0);return u}
// Row 0 is the front row, row 1 the back row. Players can move a hero; bosses always stand in front.
const rowOf=(S,id)=>S.rows[id]===0||S.rows[id]===1?S.rows[id]:BY[id].range==='ranged'?1:0;
function setRow(S,id,r){if(!S.own[id]||(r!==0&&r!==1))return false;if(r===(BY[id].range==='ranged'?1:0))delete S.rows[id];else S.rows[id]=r;return true}
function heroStats(S,id,i=S.team.indexOf(id),boost=0){const m=buffs(S);for(const it of Object.values(S.eq[id]||{}))if(it)add(m,IT[it].m);
 if(i>-1){const sy=synergy(S.team);if(sy)add(m,{[sy]:10})}
 if(boost)add(m,{atk:boost*10,hp:boost*10});
 return unit(BY[id],{side:0,m,row:rowOf(S,id),k:(1+.1*S.own[id].s)*(1+.05*((i>-1?S.slot[i]:1)-1))})}
const power=u=>Math.round(u.max*.5+u.atk*3+u.def*2+u.spd*2);
function rng(n){return()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function foes(n){if(n<=15)return STAGE[n-1];const r=rng(n*977);if(n%5===0)return[pick(CH.filter(c=>c.r>2),r).id,BOSS[(n/5)%3].id,pick(CH.filter(c=>c.r>2),r).id];const a=[];while(a.length<3){const c=pick(CH.filter(c=>c.r>1),r).id;if(!a.includes(c))a.push(c)}return a}
const foeK=n=>n>15?1.66*1.035**(n-15):n===15?1.7:.9+.072*n;
// Each stage has three waves. The last one is the hardest and holds the boss on stages 5, 10 and 15.
const ZEL=[['wood','earth'],['water','ice'],['bolt','fire']],WK=[.72,.85,1];
function waves(n){const r=rng(n*131+7),last=foes(n),z=n>15?-1:Math.floor((n-1)/5),cap=n>15?5:Math.max(...last.map(i=>BY[i].r).filter(x=>x<3).concat(0)),
 pool=CH.filter(c=>(z<0||ZEL[z].includes(c.el))&&c.r<=cap),one=()=>pick(pool,r).id,sz=n===1?[1,2]:n<4?[2,2]:[2,3];
 const W=sz.map(k=>Array.from({length:k},one)),L=[...last];while(L.length<sz[1]&&!L.some(isBoss))L.push(one());return[...W,L]}
const isBoss=id=>id[0]==='b'&&id.length===2;
// A run is one try at a stage: the same heroes walk through all three waves.
function newRun(S,n){const A=S.team.filter(Boolean).map(id=>heroStats(S,id,S.team.indexOf(id),Math.min(10,S.courage[n]||0)));return{n,A,W:waves(n),w:-1,b:null}}
function nextWave(R){R.w++;const n=R.n;if(R.w)for(const u of R.A){u.burn=u.stun=u.down=u.weak=0;if(u.hp)u.hp=Math.min(u.max,Math.round(u.hp+u.max*.2))}
 const k=foeK(n)*WK[R.w],B=R.W[R.w].map((id,i)=>unit(BY[id],{side:1,k,cd:2+i%2,hpK:isBoss(id)?(n<15?2.6:n===15?2.2:1.8):1,atkK:.8}));
 const U=[...R.A,...B];U.forEach((u,i)=>u.i=i);return R.b={n,w:R.w,U,q:[],round:0,r:Math.random}}
// 'win' after the last wave, 'next' between waves, 'lose' or null while fighting.
const runOver=R=>{const o=over(R.b);return o==='win'&&R.w<2?'next':o};
const live=(b,s)=>b.U.filter(u=>u.side===s&&u.hp>0);
const over=b=>!live(b,1).length?'win':!live(b,0).length||b.round>40?'lose':null;
function hurt(b,u,d,ev,x={}){d=Math.max(1,Math.round(d));const s=Math.min(u.shield,d);u.shield-=s;u.hp=Math.max(0,u.hp-(d-s));ev.push({t:'hit',i:u.i,d,...x,...snap(u)});
 if(!u.hp&&u.rev){u.hp=Math.round(u.max*u.rev/100);u.rev=0;u.burn=u.stun=0;ev.push({t:'rev',i:u.i,...snap(u)})}
 if(!u.hp){u.burn=u.stun=u.up=u.down=u.weak=u.taunt=u.shield=0;ev.push({t:'ko',i:u.i,...snap(u)})}return d}
const snap=u=>({hp:u.hp,shield:u.shield,st:{burn:u.burn,stun:u.stun,up:u.up,down:u.down,weak:u.weak,taunt:u.taunt}});
function heal(u,v,ev){if(!u.hp)return;v=Math.round(Math.min(v,u.max-u.hp));if(v>0){u.hp+=v;ev.push({t:'heal',i:u.i,d:v,...snap(u)})}}
// Moves to the next unit. u is null when that unit lost its turn.
function next(b){const ev=[];if(over(b))return{ev,u:null};
 while(b.q.length&&!b.q[0].hp)b.q.shift();
 if(!b.q.length){b.round++;if(over(b))return{ev,u:null};b.q=b.U.filter(u=>u.hp).sort((x,y)=>y.spd-x.spd||x.i-y.i)}
 const u=b.q.shift();if(u.cd)u.cd--;
 for(const k of['up','down','weak','taunt'])if(u[k])u[k]--;
 if(u.burn){u.burn--;hurt(b,u,u.burnD,ev,{burn:1});if(!u.hp)return{ev,u:null}}
 if(u.stun){u.stun--;ev.push({t:'skip',i:u.i,...snap(u)});return{ev,u:null}}
 return{ev,u}}
function calc(u,v,pow,o={}){const a=u.atk*(1+(u.up?u.upV:0))*(u.weak?.7:1),d=o.pierce?0:v.def*(1-(v.down?v.downV:0)),e=elMul(u.el,v.el);
 return a*pow*e*(u.range==='melee'?1.1:1)*(e>1?1+(u.m.adv||0)/100:1)*(o.skill?1+(u.m.sk||0)/100:1)*100/(100+d)}
// Who u may aim at. A taunting foe comes first, in any row. Melee only reaches the back row once the front row is down.
function targets(b,u){const f=live(b,1-u.side),t=f.filter(x=>x.taunt);if(t.length)return t;if(u.range==='ranged')return f;const fr=f.filter(x=>!x.row);return fr.length?fr:f}
// Why u cannot aim at v: 'taunt', 'back' or null when it can.
function blocked(b,u,v){if(!v.hp||v.side===u.side||targets(b,u).includes(v))return null;return live(b,v.side).some(x=>x.taunt)?'taunt':'back'}
function act(b,u,skill,ti){const ev=[],s=skill?u.sk:{to:'one',pow:1};if(skill){if(u.cd)return ev;u.cd=s.cd}
 ev.push({t:'act',i:u.i,skill:skill?1:0});
 const hit=v=>{if(!v.hp)return;const cr=b.r()<(8+(u.m.crit||0))/100,d=hurt(b,v,calc(u,v,s.pow,{pierce:s.pierce,skill})*(cr?1.5:1)*(.95+b.r()*.1),ev,{crit:cr,e:elMul(u.el,v.el)});
  const l=(s.drain||0)+(u.m.ls||0)/100;if(l)heal(u,d*l,ev);
  if(v.hp){if(s.burn){v.burn=s.burn;v.burnD=u.atk*.35}if(s.stun){if(v.boss)v.weak=2;else v.stun=1}if(s.down){v.down=3;v.downV=s.down}if(s.burn||s.stun||s.down)ev.push({t:'st',i:v.i,...snap(v)})}
  if(v.m.refl&&u.hp)hurt(b,u,d*v.m.refl/100,ev,{burn:1})};
 if(s.to){const ts=targets(b,u);
  if(s.to==='all')live(b,1-u.side).forEach(v=>u.hp&&hit(v));
  else if(s.to==='rand')for(let i=0;i<s.hits;i++){const f=live(b,1-u.side);if(f.length&&u.hp)hit(pick(f,b.r))}
  else{const v=ts.find(x=>x.i===ti)||ts[0];if(v)hit(v)}}
 const T=s.team;if(T&&u.hp)for(const v of b.U.filter(x=>x.side===u.side)){
  if(T.revive&&!v.hp){v.hp=Math.round(v.max*T.revive);ev.push({t:'rev',i:v.i,...snap(v)})}if(!v.hp)continue;
  if(T.cleanse)v.burn=v.stun=v.down=v.weak=0;if(T.up){v.up=3;v.upV=T.up}if(T.shield)v.shield=Math.max(v.shield,Math.round(v.max*T.shield));
  if(T.heal)heal(v,v.max*T.heal*(1+(u.m.heal||0)/100),ev);ev.push({t:'st',i:v.i,good:1,...snap(v)})}
 if(s.self&&u.hp){if(s.self.shield)u.shield=Math.max(u.shield,Math.round(u.max*s.self.shield));if(s.self.taunt)u.taunt=s.self.taunt;ev.push({t:'st',i:u.i,good:1,...snap(u)})}
 return ev}
function best(b,u){return targets(b,u).map(v=>({v,s:calc(u,v,1)/Math.max(1,v.hp+v.shield)*(calc(u,v,1)>=v.hp?3:1)+elMul(u.el,v.el)})).sort((x,y)=>y.s-x.s)[0]?.v}
function ai(b,u){const s=u.sk;let k=!u.cd;
 if(k&&s.team&&!s.to&&s.team.heal&&!s.team.up){const a=live(b,u.side);k=a.some(x=>x.hp/x.max<.65)}
 const v=u.side&&b.r()<.5?pick(targets(b,u),b.r):best(b,u);return{skill:k,ti:v?.i}}
function dropItem(S,r=Math.random){const q=wpick(QUAL.map(x=>x.p),r),i=pick(ITEMS.filter(x=>x.q===q),r);S.inv[i.id]=(S.inv[i.id]||0)+1;S.dry=0;return i.id}
// Pays rewards. A first clear always gives an item and a choice of 3 permanent buffs.
function settle(S,n,win,r=Math.random){
 if(!win){S.courage[n]=Math.min(10,(S.courage[n]||0)+1);S.coins+=30;return{coins:30,courage:S.courage[n]}}
 const first=n>S.clear,base=first?(n>15?120:n%5?150:400):60,coins=Math.round(base*(1+(buffs(S).coin||0)/100));S.coins+=coins;delete S.courage[n];const o={coins,first};
 if(first||S.dry>=2||r()<.4)o.item=dropItem(S,r);else S.dry++;
 if(first){S.clear=n;const a=[...BUFF];S.pend=o.buffs=[0,1,2].map(()=>a.splice(Math.floor(r()*a.length),1)[0].id)}
 return o}
function takeBuff(S,id){if(!S.pend?.includes(id))return false;S.buff[id]=(S.buff[id]||0)+1;S.pend=null;return true}
function loadSave(x){const S=fresh();try{const o=typeof x==='string'?JSON.parse(x):x;if(!o||o.v!==1)return S;
 for(const k in S)if(k in o&&(S[k]===null||typeof o[k]===typeof S[k])&&Array.isArray(o[k])===Array.isArray(S[k])||k==='pend'||k==='wish')S[k]=o[k]??S[k];
 for(const k of['coins','shards','free','p10','p50','pulls','clear','dry'])if(!Number.isFinite(S[k])||S[k]<0)S[k]=0;
 for(const i in S.own)if(!BY[i]||!S.own[i])delete S.own[i];S.team=[0,1,2].map(i=>S.own[S.team[i]]?S.team[i]:null);S.slot=[0,1,2].map(i=>S.slot[i]>0?S.slot[i]:1);
 for(const i in S.inv)if(!IT[i])delete S.inv[i];for(const i in S.rows)if(!S.own[i]||(S.rows[i]!==0&&S.rows[i]!==1))delete S.rows[i];if(!BY[S.wish])S.wish=null;if(!Array.isArray(S.pend)||!S.pend.every(i=>BUFF.some(b=>b.id===i)))S.pend=null}catch{return fresh()}return S}
