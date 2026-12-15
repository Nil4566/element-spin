// Battle screen: the team walks through the three waves of a stage, drawn on a canvas.
// Rules come from engine.js. Characters with a smooth model use its picture sheet; the rest use their art.js drawing.
(()=>{
const $=q=>document.getElementById(q),mix=(a,b,t)=>a+(b-a)*t,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FXC={fire:['#c8401c','#ff8c3c','#ffd870','#fff6d0'],ice:['#4c9cc8','#8cd8f0','#d0f4ff','#ffffff'],wood:['#4c8c3c','#8cc85c','#d0f08c','#f8ffd0'],earth:['#7c5838','#c89858','#f0d090','#fff0c8'],bolt:['#7c5cf0','#b898ff','#f4e47c','#ffffff'],water:['#2c7cd0','#5cb8f0','#b0ecff','#ffffff']},GOOD=['#4c9c4c','#8cd86c','#d0f8a0','#ffffff'];
// Frames in a picture sheet: [first, count]. Heroes have 8 columns of 224px, bosses 6 columns of 360px.
const AN={idle:[0,12],walk:[12,12],attack:[24,16],joy:[40,10],hurt:[50,1]},BA={idle:[0,12],walk:[0,12],attack:[12,16],joy:[0,12],hurt:[28,1]};
const IMG={};
let root=null,cv,cx,VW=320,VH=190,GY=120,K=2,zone=0,vari=0,stageN=1,run=0,cam=0,scroll=0,acts=[],parts=[],nums=[],fx=[],b=null,R=null,cur=null,aim=-1,waiting=null,shake=0,dark=0,darkTo=0,hold=0,clock=0,layers=[],sleeps=[],wave=0,zoom=1,zoomTo=1,zx=160,zy=120,amb=[],raf=0,ro=null,lastT=0;
// All waiting runs on the game clock, so 2x speed and hidden tabs stay in step.
const wait=ms=>new Promise(r=>sleeps.push({t:clock+ms,r}));
const ease=k=>k*k*(3-2*k),tw=(o,to,ms,e=ease)=>new Promise(r=>{const f={};for(const k in to)f[k]=o[k];fx.push({t:0,d:ms,up(k){for(const n in to)o[n]=mix(f[n],to[n],e(k))},end:r})});
const fxAdd=(d,up,draw)=>new Promise(r=>fx.push({t:0,d,up,draw,end:r}));
const play=(a,anim,ms)=>{a.anim=anim;a.t=0;a.d=ms;a.loop=0},idle=a=>{a.anim='idle';a.t=Math.random()*1800;a.d=1900;a.loop=1},walk=a=>{a.anim='walk';a.t=Math.random()*300;a.d=620;a.loop=1};

/* Pictures: only what this stage needs is loaded. */
const key=(id,side)=>isBoss(id)?id:(MODEL.has(id)?'':'f')+id+(side?'w':'');
function loadImg(src){return new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src})}
// An art.js drawing laid out like one frame of a model sheet: feet at 75% height. Enemies get a purple tone.
async function flat(id,foe){const svg=sprite(id).replace(/<ellipse cx="50" cy="93"[^>]*\/>/,'').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224" ');
 const i=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)),c=document.createElement('canvas');c.width=c.height=224;const g=c.getContext('2d');g.drawImage(i,32,20,160,160);
 if(foe){g.globalCompositeOperation='source-atop';g.globalAlpha=.4;g.fillStyle='#4a2378';g.fillRect(0,0,224,224)}return c}
// Enemies use the hero sheet with a purple tone added here, so no second file is needed.
function tint(i){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.filter='saturate(.55) brightness(.92)';g.drawImage(i,0,0);g.filter='none';
 g.globalCompositeOperation='multiply';g.fillStyle='#b48ce0';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-atop';g.globalAlpha=.16;g.fillStyle='#5a2a8c';g.fillRect(0,0,c.width,c.height);
 g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(i,0,0);return c}
async function loadAll(R){const need=new Map([['fx',()=>loadImg('fx.webp')]]);
 for(const u of R.A)need.set(key(u.id,0),()=>MODEL.has(u.id)?loadImg('heroes/'+u.id+'.webp'):flat(u.id,0));
 for(const id of R.W.flat())need.set(key(id,1),()=>isBoss(id)?loadImg('bosses/'+id+'.webp'):MODEL.has(id)?(IMG[id]?Promise.resolve(IMG[id]):loadImg('heroes/'+id+'.webp')).then(tint):flat(id,1));
 const todo=[...need].filter(([k])=>!IMG[k]);let n=0;const show=()=>$('blp').textContent=t('loadP',Math.round(n/Math.max(1,todo.length)*100));show();
 await Promise.all(todo.map(async([k,f])=>{IMG[k]=await f();n++;show()}))}

/* Layout */
function build(){const r=$('bview').getBoundingClientRect();if(!r.width||!r.height)return;const up=r.width<r.height*1.3;VW=up?214:Math.max(300,Math.min(460,176*r.width/r.height));VH=VW*r.height/r.width;if(VH<165){VW*=165/VH;VH=165}GY=VH*.62;const dpr=Math.min(devicePixelRatio||1,2.5);K=Math.min(5,r.width*dpr/VW);cv.width=Math.round(VW*K);cv.height=Math.round(VH*K);
 layers=sceneLayers(zone,vari,VH,GY,Math.min(K,4));acts.forEach(place)}
// The front row stands near the middle and the back row further out, so the two rows are easy to tell apart.
const ROWX=[[40],[32,50],[24,56,38]],ROWY=[[22],[8,38],[0,18,44]];
function arrange(G){const boss=G.find(a=>a.boss);for(const r of[0,1]){const g=G.filter(a=>a.u.row===r&&a!==boss),n=g.length;g.forEach((a,j)=>a.spot=boss?(r?[[104,6],[96,44]][j%2]:[28,48-j*40]):[ROWX[n-1][j]+r*52,ROWY[n-1][j]])}if(boss)boss.spot=[64,26];G.forEach(place)}
function place(a){const s=a.spot||[40,22],m=VW<250?.82:Math.min(1.45,VW/300);a.hx=VW/2+(a.u.side?1:-1)*s[0]*m;a.hy=GY+s[1]*Math.min(1.35,(VH-GY)/66);if(!a.busy){a.x=a.hx;a.y=a.hy}}
function actor(u){const boss=!!u.boss,a={u,id:u.id,boss,flat:!boss&&!MODEL.has(u.id),x:0,y:0,face:u.side?-1:1,flash:0,al:1,hp:u.hp,lift:0,sz:boss?164:86};a.img=IMG[key(u.id,u.side)];idle(a);return a}
const A=i=>acts.find(a=>a.u.i===i&&(!a.u.side||b.U.includes(a.u))),H=a=>a.sz*(a.id==='earth5'?.58:.63),mid=a=>[a.x,a.y-H(a)*.5];
const far=a=>!!(waiting&&cur&&b&&a.u.side!==cur.side&&blocked(b,cur,a.u));

/* Effects */
const DOT={};const dot=c=>DOT[c]??=(()=>{const q=document.createElement('canvas');q.width=q.height=64;const g=q.getContext('2d');g.fillStyle=rg(g,32,32,32,'#ffffff',c,c+'55',c+'00');g.fillRect(0,0,64,64);return q})();
const spray=(X,Y,n,C,o={})=>{for(let i=0;i<n;i++){const a=o.a!=null?o.a+(Math.random()-.5)*(o.sp||1):Math.random()*P2,v=(o.v||50)*(.3+Math.random());parts.push({x:X+(Math.random()-.5)*(o.w||4),y:Y+(Math.random()-.5)*(o.h||4),vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g??50,l:0,m:(o.m||500)*(.5+Math.random()*.7),c:C[Math.floor(Math.random()*3)],s:(o.s||5)*(.5+Math.random()*.8)})}};
const FI={ice:[0,1],wood:[1,1],earth:[2,1],water:[3,6],fire:[9,6]};
const spr=(g,n,X,Y,s,o={})=>{const[f,c]=FI[n],i=f+Math.floor((clock/70+(o.p||0))%c);g.save();g.translate(X,Y);if(o.r)g.rotate(o.r);g.scale(s*(o.f||1)*(o.sx||1),s*(o.sy||1));g.globalAlpha*=o.a??1;g.drawImage(IMG.fx,i%5*160,Math.floor(i/5)*160,160,160,-.5,o.base?-.753:-.5,1,1);g.restore()};
function slash(a,C,big){const[q,w]=mid(a),R=big?34:24,f=-a.face;fxAdd(260,0,(g,k)=>{g.save();g.translate(q,w);g.scale(f,1);g.globalCompositeOperation='lighter';const s=mix(-2.3,.6,ease(Math.min(1,k*1.7))),e=Math.max(-2.3,mix(-3.6,1,k));for(const[c,l,z]of[[C[0],10,.5],[C[1],6,.8],[C[3],2.6,1]]){g.globalAlpha=(1-k)*z;g.strokeStyle=c;g.lineCap='round';g.lineWidth=big?l*1.4:l;g.beginPath();g.arc(0,0,R,Math.min(e,s-.05),s);g.stroke()}g.restore()})}
const zig=(g,P,C,w)=>{g.lineCap=g.lineJoin='round';for(const[c,l,a]of[[C[0],w*3.4,.35],[C[1],w*1.7,.8],['#ffffff',w*.7,1]]){g.strokeStyle=c;g.lineWidth=l;g.globalAlpha=a;g.beginPath();P.forEach(p=>g.lineTo(...p));g.stroke()}g.globalAlpha=1};
function shot(A0,B0,el,big){const[p,q]=mid(A0),[e,w]=mid(B0),C=FXC[el],sx=p+A0.face*A0.sz*.2,f=A0.face,s=big?40:26;
 if(el==='bolt')return fxAdd(240,0,(g,k)=>{const r=rng(Math.floor(k*6)*17+3),P=[];for(let i=0;i<=8;i++)P.push([mix(sx,e,i/8),mix(q,w,i/8)+(i%8?(r()-.5)*16:0)]);g.save();g.globalCompositeOperation='lighter';zig(g,P,C,big?3:2);g.restore()});
 return fxAdd(300,k=>{const X=mix(sx,e,k),Y=mix(q,w,k)-Math.sin(k*3.14)*10;spray(X,Y,2,C,{v:12,g:0,m:300,s:big?9:6})},(g,k)=>{const X=mix(sx,e,k),Y=mix(q,w,k)-Math.sin(k*3.14)*10;if(el==='wood'){g.drawImage(dot(C[1]),X-s*.4,Y-s*.4,s*.8,s*.8);g.drawImage(dot('#ffffff'),X-s*.17,Y-s*.17,s*.34,s*.34)}else spr(g,el,X,Y,s*(el==='earth'?.9:1.1),{f,r:el==='earth'?k*9:0})})}
/* A skill lands differently for every element. */
function burst(a,el){const C=FXC[el],X=a.x,Y=a.y,h=H(a),z=a.boss?1.6:1;
 if(el==='fire')fxAdd(620,()=>spray(X,Y-4,3,C,{a:-1.57,sp:.9,v:95,g:-60,m:560,w:26*z,s:9}),(g,k)=>{g.save();g.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const q=(k*1.6+i/5)%1;spr(g,'fire',X+Math.sin(i*2.3+k*9)*7*z,Y-q*h*1.25,(44-q*26)*z*Math.sin(Math.min(1,k*5)*1.57)*(k>.7?(1-k)/.3:1),{r:-1.57,p:i,a:.85})}g.restore()});
 if(el==='ice')fxAdd(700,k=>{if(k>.28&&k<.5)spray(X,Y-h*.4,3,C,{v:85,g:150,m:500,w:24,s:6})},(g,k)=>{for(let i=0;i<6;i++){const q=Math.min(1,Math.max(0,k*3.2-i*.16)),d=(i-2.5)*7*z;if(q<=0)continue;const v=k>.75?(1-k)*4:1;spr(g,'ice',X+d-(1-q)*46,Y-h*.28-(i%3)*8*z-(1-q)*105,26*z,{r:1.14+(i-2.5)*.05,a:v})}});
 if(el==='wood'||el==='earth')fxAdd(800,k=>{if(k<.2)spray(X,Y,2,C,{a:-1.57,sp:2,v:70,g:170,w:30*z,s:6})},(g,k)=>{[[-17,-3,.8],[15,-4,.85],[-6,2,1.1],[9,4,.75],[-24,4,.6]].forEach(([d,y,s],i)=>{const u=Math.min(1,Math.max(0,k*7-i*.5)),o=u<1?Math.sin(u*2.1)*1.16:1,v=k>.8?(1-k)*5:1;spr(g,el,X+d*z,Y+y,56*s*z,{base:1,sy:Math.max(.01,o*v),f:i%2?1:-1})})});
 if(el==='bolt')fxAdd(480,k=>{if(Math.random()<.5)spray(X,Y-4,4,C,{v:95,g:80,m:340,s:6})},(g,k)=>{if(Math.floor(k*8)%3===2)return;const r=rng(Math.floor(k*8)*31+a.u.i);g.save();g.globalCompositeOperation='lighter';for(let m=0;m<2;m++){const P=[];for(let i=0;i<=8;i++)P.push([X+(i<8?(r()-.5)*22*z+m*8:0),Y*i/8]);zig(g,P,C,(m?1.4:3)*z)}g.drawImage(dot(C[1]),X-34*z,Y-16*z,68*z,30*z);g.restore()});
 if(el==='water')fxAdd(700,k=>{if(k>.2)spray(X,Y-6,4,C,{a:-1.57,sp:1.5,v:105,g:200,m:560,w:24*z,s:7})},(g,k)=>{g.save();for(let i=0;i<4;i++){const u=Math.sin(Math.min(1,k*1.15)*3.14),n=i/4*P2+k*8;spr(g,'water',X+Math.cos(n)*15*z,Y-h*.1-u*h*(.35+i*.2),(34-i*3)*z*Math.max(.05,u),{p:i,a:.9})}g.strokeStyle=C[2];g.lineWidth=2.5*(1-k);g.beginPath();g.ellipse(X,Y,12+k*34*z,(12+k*34*z)*.28,0,0,P2);g.stroke();g.restore()})}
function bless(a,C){const X=a.x,Y=a.y;fxAdd(850,()=>{if(Math.random()<.6)spray(X,Y-6,1,C,{a:-1.57,sp:.4,v:36,g:-20,m:700,w:34,s:6})},(g,k)=>{g.save();g.globalCompositeOperation='lighter';for(const o of[0,.22]){const q=k-o;if(q<0)continue;g.globalAlpha=Math.sin(Math.min(1,q*1.25)*3.14);g.strokeStyle=C[2];g.lineWidth=2;g.beginPath();g.ellipse(X,Y-q*H(a)*1.1,20,6,0,0,P2);g.stroke()}g.restore()})}
const num=(a,s,c,big)=>nums.push({x:a.x+(Math.random()-.5)*14,y:a.y-H(a)-6,s:String(s),c,z:big?19:13,t:0});
const say=async(s,ms)=>{const e=$('bsay');if(!e)return;e.textContent=s;e.classList.add('on');const id=say.id=(say.id||0)+1;await wait(ms);if(say.id===id)e.classList.remove('on')};
async function replay(ev,el,skill){for(const e of ev){const a=A(e.i);if(!a)continue;if(e.hp!=null)a.st=e.st,a.sh=e.shield;
 if(e.t==='hit'){if(skill&&!e.burn){burst(a,el);await wait(170)}a.flash=1;a.hpTo=e.hp;num(a,e.d,e.burn?'#ffb060':e.e>1?'#ffe070':'#ffffff',e.crit);if(!a.busy)play(a,'hurt',280);spray(...mid(a),skill?12:8,FXC[el||'fire'],{v:75,m:380,s:7});if(!a.busy)fxAdd(240,k=>a.lift=Math.sin(k*3.14)*-4*a.face);shake=Math.max(shake,e.crit||skill?4:2);hold=skill||e.crit?60:35;await wait(skill?110:90)}
 else if(e.t==='heal'){a.hpTo=e.hp;num(a,'+'+e.d,'#b8f890');bless(a,GOOD);await wait(70)}
 else if(e.t==='st'&&e.good){bless(a,FXC[el||'water']);await wait(50)}
 else if(e.t==='ko'){a.hpTo=0;spray(...mid(a),26,['#ffffff','#d8d0f0','#a898c8'],{v:60,g:-30,m:800,s:10});play(a,'hurt',900);fx.push({t:0,d:520,up:k=>a.al=1-k,end(){a.dead=1}})}
 else if(e.t==='rev'){a.dead=0;a.al=1;a.hpTo=e.hp;bless(a,FXC.fire);num(a,t('rev'),'#ffd27a')}else if(e.t==='skip')num(a,t('skipT'),'#c8f4ff')}}
const focus=(a,z)=>{zoomTo=calm?1:z;zx=mix(a.x,VW/2,.45);zy=a.y-H(a)*.5};
async function perform(u,m){const a=A(u.i),s=u.sk,el=u.el,ev=act(b,u,m.skill,m.ti).filter(e=>e.t!=='act'),C=FXC[el],tgE=ev.find(e=>e.t==='hit'&&b.U[e.i].side!==u.side),tg=tgE?A(tgE.i):null;a.busy=1;
 if(m.skill){darkTo=.5;focus(a,1.22);say(L(s.n),950);play(a,'joy',620);a.loop=1;fxAdd(620,()=>{const[q,w]=mid(a),n=Math.random()*P2;parts.push({x:q+Math.cos(n)*34,y:w+Math.sin(n)*30,vx:-Math.cos(n)*72,vy:-Math.sin(n)*64,g:0,l:0,m:440,c:C[1],s:7})},(g,k)=>{g.save();g.globalCompositeOperation='lighter';const[q,w]=mid(a),z=a.sz*(.7+k*.5);g.globalAlpha=k*.6;g.drawImage(dot(C[0]),q-z/2,w-z/2,z,z);g.restore()});await wait(660);zoomTo=1}
 if(!tg){play(a,'attack',760);await wait(240);await replay(ev,el,m.skill);await wait(380)}
 else if(u.range==='ranged'||m.skill){play(a,'attack',820);await wait(285);if(!m.skill||s.to==='one')await shot(a,tg,el,m.skill);else{shake=a.boss?7:3;await wait(80)}await replay(ev,el,m.skill);await wait(260)}
 else{const gap=a.sz*.2+tg.sz*.24;walk(a);await tw(a,{x:tg.x-a.face*gap,y:tg.y+1},260);play(a,'attack',780);await wait(265);slash(tg,C,a.boss);if(a.id==='earth5'||a.boss)shake=6;await replay(ev,el);await wait(230);a.face*=-1;walk(a);await tw(a,{x:a.hx,y:a.hy},280);a.face*=-1}
 darkTo=0;a.busy=0;if(u.hp)idle(a);await wait(150)}

/* The stage, wave by wave */
async function walkIn(me,F){cur=null;ui(t('march'));const T=acts.filter(a=>!a.u.side&&!a.dead);T.forEach(walk);F.forEach(a=>{a.x=a.hx+VW;a.busy=1;idle(a)});scroll=80;await wait(1500);if(me!==run)return;
 const t0=F.map(a=>a.x);F.forEach(walk);await fxAdd(750,k=>F.forEach((a,i)=>a.x=mix(t0[i],a.hx,ease(k))));if(me!==run)return;scroll=0;T.forEach(idle);F.forEach(a=>{a.x=a.hx;a.busy=0;idle(a)})}
async function go(me){R=newRun(S,stageN);
 try{await loadAll(R)}catch{if(me===run)$('blp').textContent=t('loadE');return}if(me!==run)return;
 build();$('bload').classList.remove('on');lastT=performance.now();raf=requestAnimationFrame(tick);
 R.A.forEach(u=>acts.push(actor(u)));arrange(acts);const T=acts.slice();T.forEach(a=>{a.busy=1;a.x=-30-T.indexOf(a)*24;walk(a)});scroll=40;await Promise.all(T.map(a=>tw(a,{x:a.hx},1400,k=>k)));if(me!==run)return;T.forEach(a=>a.busy=0);
 let o=null;for(;;){b=nextWave(R);wave=R.w+1;const F=b.U.filter(u=>u.side).map(actor);arrange(F);acts=acts.filter(a=>!a.u.side);acts.push(...F);labels();const big=F.find(a=>a.boss);if(!big)say(t('waveN',wave),1300);await walkIn(me,F);if(me!==run)return;
  if(big){shake=8;darkTo=.35;focus(big,1.15);play(big,'attack',1000);await say(t('bossIn'),1100);if(me!==run)return;darkTo=0;zoomTo=1;idle(big)}
  aim=-1;while(!over(b)){const{u,ev}=next(b);await replay(ev);if(me!==run)return;if(!u||over(b))continue;cur=u;let m;
   if(u.side||S.auto){ui(t('acting',L(BY[u.id].n)));await wait(u.side?240:150);m=ai(b,u)}else{const ts=targets(b,u);if(!ts.some(x=>x.i===aim))aim=best(b,u).i;m=await new Promise(r=>{waiting=r;ui(t('aimT',L(BY[u.id].n)),1)});waiting=null;if(me!==run)return;m||=ai(b,u);ui(t('acting',L(BY[u.id].n)))}
   if(me!==run)return;await perform(u,m);if(me!==run)return}
  o=runOver(R);if(o!=='next')break;cur=null;await wait(500);if(me!==run)return;
  // Between waves: bad effects wear off and everyone standing heals 20%.
  for(const a of acts)if(!a.u.side&&a.u.hp){a.st=null;bless(a,GOOD)}}
 const win=o==='win';cur=null;ui('');if(win){acts.filter(a=>!a.u.side&&!a.dead).forEach(a=>{play(a,'joy',1000);a.loop=1});say(t('stClear'),1800);await wait(2000)}else{say(t('lose'),1400);await wait(1500)}if(me!==run)return;
 const res=settle(S,stageN,win);save();close();render();show(()=>endBox(stageN,win,res),{lock:1})}

/* Screen */
function ui(s,on){if(!root)return;$('bwho').textContent=s;const u=on&&cur;$('bat').disabled=$('bsk').disabled=!u;$('bdesc').textContent='';$('bat').textContent=t('atk');if(u){$('bsk').disabled=u.cd>0;$('bsk').innerHTML=L(u.sk.n)+(u.cd?`<small>${t('skr',u.cd)}</small>`:'');$('bdesc').textContent=skillText(u.sk)}else if(!cur)$('bsk').textContent=t('skill')}
function labels(){if(!root)return;document.documentElement.lang=S.lang?'th':'en';$('bn').textContent=stageN>15?t('fl',stageN-15):t('st',stageN);$('bwv').textContent=wave?t('waveN',wave):'';
 for(const[i,v,s]of[['bauto',S.auto,t('auto')],['bfast',S.fast,t('fast')]]){$(i).textContent=s;$(i).setAttribute('aria-pressed',!!v)}$('blang').textContent=S.lang?'English':'ภาษาไทย';$('bquit').textContent=t('quit');
 if(waiting)ui(t('aimT',L(BY[cur.id].n)),1);else if(cur)ui(t('acting',L(BY[cur.id].n)));else ui($('bwho').textContent)}
function draw(dt){const g=cx;g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.fillStyle='#16222f';g.fillRect(0,0,VW,VH);const sh=calm?0:shake;g.translate(VW/2,VH/2);g.scale(zoom,zoom);const px=mix(VW/2,zx,Math.min(1,(zoom-1)*5)),py=mix(VH/2,zy,Math.min(1,(zoom-1)*5)),mx=VW/2-VW/2/zoom,my=VH/2-VH/2/zoom;g.translate(-Math.max(VW/2-mx,Math.min(VW/2+mx,px))+(Math.random()-.5)*sh,-Math.max(VH/2-my,Math.min(VH/2+my,py))+(Math.random()-.5)*sh*.7);
 for(const[k,y,h,c]of layers){const o=-(cam*k)%TW;for(let X=o;X<VW+4;X+=TW)g.drawImage(c,0,0,c.width,c.height-2,X-.2,y,TW+.4,h+.6);if(!k&&VW>TW)g.drawImage(c,0,y,VW,h)}
 const Q=SCN[zone];if(amb.length<24)amb.push({x:Math.random()*VW,y:Math.random()*VH*.8,s:Math.random()*6,z:.5+Math.random()});for(const p of amb){p.s+=dt/900;p.y-=dt*(Q.amb==='bubble'?.013:.004)*p.z;p.x+=Math.sin(p.s)*.1-scroll*dt/1400*p.z;if(p.y<-4){p.y=VH*.8;p.x=Math.random()*VW}if(p.x<-5)p.x=VW+4;if(Q.amb==='bubble'){g.globalAlpha=.5;g.strokeStyle='#e8ffff';g.lineWidth=.5;g.beginPath();g.arc(p.x,p.y,1.8*p.z,0,P2);g.stroke();g.fillStyle='#ffffff';g.beginPath();g.arc(p.x-.6*p.z,p.y-.6*p.z,.4*p.z,0,P2);g.fill()}else{g.globalAlpha=.45+.45*Math.sin(p.s*3);const z=5*p.z;g.drawImage(dot(Q.c),p.x-z/2,p.y-z/2,z,z)}}g.globalAlpha=1;
 if(dark>.01){g.fillStyle=`rgba(12,14,34,${dark})`;g.fillRect(-50,-50,VW+100,VH+100)}
 const V=acts.filter(a=>!a.dead).sort((p,q)=>p.y-q.y);
 for(const a of V){const w=a.sz*.2;g.save();g.translate(a.x,a.y+1);g.scale(w*1.5,w*.42);g.globalAlpha=a.al*.5;g.fillStyle=rg(g,0,0,1,'#0a1020','#0a1020aa','#0a102000');g.beginPath();g.arc(0,0,1,0,P2);g.fill();g.restore();
  if(waiting&&(cur===a.u||aim===a.u.i)){const t_=aim===a.u.i;g.save();g.translate(a.x,a.y+1);g.scale(1,.32);g.strokeStyle=t_?'#ff7050':'#ffe08c';g.lineWidth=2.6;g.setLineDash([9,5]);g.lineDashOffset=clock/40;g.beginPath();g.arc(0,0,w*1.45+Math.sin(clock/220),0,P2);g.stroke();g.restore()}}
 for(const a of V){const q=a.loop?a.t/a.d%1:Math.min(.999,a.t/a.d),z=a.sz;g.save();g.globalAlpha=a.al*(far(a)?.38:1);g.translate(a.x+a.lift,a.y);g.scale(a.face,1);let d;
  if(a.flat){// A drawing has no frames, so it moves as a whole.
   let dx=0,dy=0,r=0,sx=1,sy=1;const s=Math.sin(q*P2);if(a.anim==='idle'){sy=1+s*.025;sx=1-s*.015}else if(a.anim==='walk'){dy=-Math.abs(s)*4;r=s*.06}else if(a.anim==='attack'){const k=Math.sin(Math.min(1,q*1.6)*Math.PI);dx=k*10;r=k*.18;sx=1+k*.06}else if(a.anim==='joy'){dy=-Math.abs(Math.sin(q*P2*2))*9}else if(a.anim==='hurt'){r=-.2;dx=-4}
   g.translate(dx,dy);g.rotate(r);g.scale(sx,sy);d=()=>g.drawImage(a.img,-z/2,-z*.753,z,z)}
  else{const[f0,n]=(a.boss?BA:AN)[a.anim],i=f0+Math.floor(q*n),C=a.boss?6:8,s=a.boss?360:224;d=()=>g.drawImage(a.img,i%C*s,Math.floor(i/C)*s,s,s,-z/2,-z*.753,z,z)}
  d();if(a.flash>0){g.globalCompositeOperation='lighter';g.globalAlpha=a.al*Math.min(1,a.flash);d()}g.restore()}
 for(const f of fx)f.draw?.(g,Math.min(1,f.t/f.d));g.save();g.globalCompositeOperation='lighter';for(const p of parts){const k=p.l/p.m,z=p.s*(1-k*.6);g.globalAlpha=1-k*k;g.drawImage(dot(p.c),p.x-z/2,p.y-z/2,z,z)}g.restore();
 if(b)for(const a of V){if(a.al<.9)continue;const w=a.boss?58:30,h=a.boss?5:4,X=a.x-w/2,Y=Math.max(8,a.y-H(a)-(a.boss?10:9)),Rr=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,Math.max(0,w),h,h/2);g.fill()};Rr(X-1,Y-1,w+2,h+2,'#101a28');const q=Math.max(0,a.hp/a.u.max*w);if(q>1)Rr(X,Y,q,h,lg(g,0,Y,0,Y+h,...(a.u.side?['#ff9878','#d8403c']:['#b4f07c','#4cac48'])));if(a.sh)Rr(X,Y,Math.min(w,a.sh/a.u.max*w),h*.4,'#d8f6ff');g.drawImage(dot(FXC[a.u.el][1]),X-8,Y-3,9,9);
  let i=0;for(const[s,c]of[['burn','#ff8c3c'],['stun','#8ce4ff'],['up','#ffd860'],['down','#b080f0'],['weak','#a8a8c0'],['taunt','#ff6850']])if(a.st?.[s]){g.fillStyle='#101a28';g.beginPath();g.arc(X+3+i*7,Y+h+5,3,0,P2);g.fill();g.fillStyle=c;g.beginPath();g.arc(X+3+i*7,Y+h+5,2.2,0,P2);g.fill();i++}}
 g.textAlign='center';g.lineJoin='round';for(const n of nums){const k=n.t/900,p=n.t<120?1+(1-n.t/120)*.7:1;g.globalAlpha=k>.75?(1-k)*4:1;g.font=`600 ${n.z*p}px Mitr,sans-serif`;g.lineWidth=4;g.strokeStyle='#1a2433';const Y=n.y-Math.min(16,n.t/20);g.strokeText(n.s,n.x,Y);g.fillStyle=n.c;g.fillText(n.s,n.x,Y)}g.globalAlpha=1;g.setTransform(K,0,0,K,0,0);
 if(b)for(let i=0;i<3;i++){g.fillStyle='#101a28cc';g.beginPath();g.roundRect(VW/2-25+i*17,5,15,6,3);g.fill();g.fillStyle=i+1<wave?'#8cd86c':i+1===wave?'#ffd27a':'#4c6074';g.beginPath();g.roundRect(VW/2-24+i*17,6,13,4,2);g.fill()}}
function tick(now){if(!root)return;let dt=Math.min(50,now-lastT);lastT=now;dt*=S.fast?2:1;if(hold>0){hold-=dt;dt*=.15}clock+=dt;cam+=scroll*dt/1000;shake=Math.max(0,shake-dt/50);dark+=(darkTo-dark)*Math.min(1,dt/110);zoom+=(zoomTo-zoom)*Math.min(1,dt/130);
 for(const a of acts){a.t+=dt;a.flash-=dt/110;a.hpTo??=a.u.hp;a.hp+=(a.hpTo-a.hp)*Math.min(1,dt/110);if(!a.loop&&a.t>=a.d&&!a.busy&&a.u.hp)idle(a)}
 for(const f of[...fx]){f.t+=dt;f.up&&f.up(Math.min(1,f.t/f.d))}const dn=fx.filter(f=>f.t>=f.d);fx=fx.filter(f=>f.t<f.d);dn.forEach(f=>f.end?.());
 for(const p of parts){p.l+=dt;p.vy+=p.g*dt/1000;p.x+=p.vx*dt/1000-scroll*dt/1000;p.y+=p.vy*dt/1000}parts=parts.filter(p=>p.l<p.m);nums.forEach(n=>n.t+=dt);nums=nums.filter(n=>n.t<900);
 const r=sleeps.filter(s=>s.t<=clock);sleeps=sleeps.filter(s=>s.t>clock);r.forEach(s=>s.r());draw(dt);raf=requestAnimationFrame(tick)}
const choose=k=>{if(waiting&&!(k&&cur.cd))waiting({skill:k,ti:aim})};
function close(){run++;waiting=null;cancelAnimationFrame(raf);ro?.disconnect();ro=null;root?.remove();root=null;b=R=cur=null;acts=[];fx=[];parts=[];nums=[];sleeps=[];document.removeEventListener('keydown',key1)}
function key1(e){if(e.key==='1')choose(false);if(e.key==='2')choose(true)}
// Opens the battle for stage n. Returns false when a battle is already open.
window.fight=n=>{if(root)return false;const me=++run;stageN=n;zone=n>15?3:Math.floor((n-1)/5);vari=n>15?n%5:(n-1)%5;
cam=scroll=dark=darkTo=shake=hold=0;zoom=zoomTo=1;wave=0;cur=null;aim=-1;amb=[];acts=[];fx=[];parts=[];nums=[];sleeps=[];b=null;
 root=document.createElement('div');root.className='bt';root.innerHTML=`<div class="btop"><b id="bn"></b><span id="bwv"></span><button id="bauto"></button><button id="bfast"></button><button id="blang"></button><button id="bquit"></button></div>
<div id="bview"><canvas id="bcv"></canvas><div id="bsay" aria-live="polite"></div><div id="bload" class="bov on"><h1>${n>15?t('fl',n-15):t('st',n)}</h1><p id="blp"></p></div></div>
<div id="bcmd"><p id="bwho"></p><div id="bbtns"><button id="bat"></button><button id="bsk"></button></div><p id="bdesc"></p></div>`;
 $('battle').append(root);cv=$('bcv');cx=cv.getContext('2d');labels();ui('');
 $('bat').onclick=()=>choose(false);$('bsk').onclick=()=>choose(true);
 $('bauto').onclick=()=>{S.auto=S.auto?0:1;save();labels();if(S.auto)waiting?.(null)};$('bfast').onclick=()=>{S.fast=S.fast?0:1;save();labels()};
 $('blang').onclick=()=>{S.lang=S.lang?0:1;save();labels();render()};$('bquit').onclick=()=>{close();render()};
 cv.onclick=e=>{if(!waiting)return;const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*VW,Y=(e.clientY-r.top)/r.height*VH,c=acts.filter(a=>a.u.side&&a.u.hp&&Math.abs(X-a.x)<a.sz*.26+4&&Y>a.y-H(a)-12&&Y<a.y+12).sort((p,q)=>Math.abs(X-p.x)-Math.abs(X-q.x))[0];if(!c)return;
  const why=blocked(b,cur,c.u);if(why){$('bdesc').textContent=why==='taunt'?t('noTaunt',L(BY[live(b,1).find(v=>v.taunt).id].n)):t('noBack');num(c,'✕','#ffb0a0');return}if(targets(b,cur).includes(c.u)){aim=c.u.i;c.flash=.6;$('bdesc').textContent=skillText(cur.sk)}};
 document.addEventListener('keydown',key1);let rz;ro=new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(build,80)});ro.observe($('bview'));
 go(me);return true};
window.inFight=()=>!!root;
})();
