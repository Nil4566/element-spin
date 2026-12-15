
{const c=document.getElementById('c'),g=c.getContext('webgl2',{antialias:false,preserveDrawingBuffer:false});const fail=m=>{document.getElementById('no').style.display='grid';if(m)console.error(m)};

const M=[
 ['fire','จิ้งจอกถ่าน','ไฟ',['#ff9040','#ffe080','#fff6d8'],['#1a2a3a','#4a5a68','#b87858','#f0dcb8'],['#46565f','#1f3034'],['#2b4f2b','#3a3335']],
 ['ice','เพนกวินหิมะ','น้ำแข็ง',['#5cb4d8','#b8ecf8','#ffffff'],['#1c3048','#56748c','#a8b8c8','#eaf2f4'],['#6c8698','#34505f'],['#c4d6de','#5c7486']],
 ['wood','เห็ดน้อย','ไม้',['#78b050','#d0e890','#f8ffd8'],['#16302e','#3c6054','#a0a860','#e8ecc0'],['#34584a','#16302a'],['#34562a','#4a3828']],
 ['earth','โกเลม','ดิน',['#e09030','#ffd070','#fff4d0'],['#3a2c30','#84604c','#d89858','#f8dca0'],['#7a5844','#3e2c28'],['#8a6c42','#54402f']],
 ['bolt','เสืออัสนี','สายฟ้า',['#a080ff','#f0e070','#ffffff'],['#1c1838','#4a3c70','#a06888','#e8d8f0'],['#443a66','#211c38'],['#4c4468','#332c48']],
 ['water','นักบวชธารา','น้ำ',['#3c9ce0','#90dcf4','#f0ffff'],['#12303e','#2c6474','#78a8a0','#dcf0e4'],['#2c5c68','#123440'],['#a08c5c','#4c5458']]];
const lin=h=>[1,3,5].map(i=>(parseInt(h.substr(i,2),16)/255)**1.57);
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const PR={};let prog=null,loc={},hero='fire',ok=false;const ld=document.getElementById('ld');
if(g){g.bindVertexArray(g.createVertexArray());g.getExtension('KHR_parallel_shader_compile')}else fail();
function begin(id){if(PR[id])return PR[id];const p=g.createProgram(),sh=[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,GL_PRE+GL_CH[id]+GL_POST]].map(([t,s])=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);g.attachShader(p,o);return o});g.linkProgram(p);return PR[id]={p,sh,loc:{}}}
const EXT=0x91B1;
function use(id){hero=id;const m=M.find(m=>m[0]===id);document.getElementById('nm').textContent=m[1]+' · ธาตุ'+m[2];document.querySelectorAll('#p button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===id));if(!g)return;begin(id);ok=false;ld.classList.add('on')}
function ready(){const o=PR[hero];if(g.getExtension('KHR_parallel_shader_compile')&&!g.getProgramParameter(o.p,EXT))return false;
 if(!g.getProgramParameter(o.p,g.LINK_STATUS)){fail(hero+': '+g.getShaderInfoLog(o.sh[1])+g.getProgramInfoLog(o.p));return false}
 prog=o.p;loc=o.loc;g.useProgram(prog);const m=M.find(m=>m[0]===hero),U3=(n,h)=>g.uniform3fv(un(n),lin(h));m[3].forEach((h,i)=>g.uniform3fv(un('E'+i),lin(h).map(v=>v*[1.05,1.2,1.3][i])));m[4].forEach((h,i)=>U3('K'+i,h));m[5].forEach((h,i)=>U3('H'+i,h));m[6].forEach((h,i)=>U3('G'+i,h));g.uniform3f(un('MN'),.36,.4,.17);ok=true;ld.classList.remove('on');return true}
const un=n=>loc[n]??=g.getUniformLocation(prog,n);
document.getElementById('p').innerHTML=M.map(m=>`<button data-h="${m[0]}"><img src="${m[0]}.jpg" alt="">${m[2]}</button>`).join('');
let q=1,yaw=.55,pit=.16,vy=0,drag=null,act='idle',at=0,last=0,slow=0,tm=0;const P={};
const set=a=>{act=a;at=0;document.querySelectorAll('#b button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===a))};
document.querySelectorAll('#b button').forEach(b=>b.onclick=()=>set(b.dataset.a));document.querySelectorAll('#p button').forEach(b=>b.onclick=()=>{use(b.dataset.h);at=0});
c.onpointerdown=e=>{drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!drag)return;vy=(drag[0]-e.clientX)*.009;yaw+=vy;pit=Math.max(-.02,Math.min(.75,pit+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY]};c.onpointerup=c.onpointercancel=()=>drag=null;
const S=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},N=Math.sin;
function pose(t,a){const o={bob:N(t*2.4)*.012,hp:N(t*2.4+.6)*.03,hy:N(t*.7)*.16,hr:N(t*.9)*.05,jaw:0,blink:0,tail:N(t*1.7)*.12,squash:N(t*2.4)*.012,fire:0,arm:0,pos:[0,0,0],leg:[0,0,0,0]};const b=t%3.4;o.blink=b<.18?N(b/.18*Math.PI):0;
 if(a==='walk'){const w=t*8.5;o.leg=[N(w)*.52,-N(w)*.52,-N(w)*.52,N(w)*.52];o.bob=Math.abs(N(w))*.07;o.squash=-N(w*2)*.02;o.hp=N(w*2)*.05;o.hy=N(w)*.05;o.hr=N(w)*.06;o.tail=N(w)*.2}
 if(a==='attack'){const k=at%2.1,c=S(0,.35,k)*(1-S(.4,.55,k)),l=S(.4,.58,k)*(1-S(1.35,1.75,k));o.pos=[0,N(S(.4,.75,k)*Math.PI)*.25,-c*.22+l*.35];o.squash=c*.16-l*.04;o.hp=-c*.32+l*.2;o.arm=Math.max(c*.75,hero==='earth'?S(.1,.4,k)*(1-S(.42,.56,k))*1.1+S(.42,.56,k)*(1-S(1.35,1.75,k))*.42:l);o.jaw=S(.45,.6,k)*(1-S(1.25,1.45,k));o.leg=[c*.3-l*.5,c*.3-l*.5,-c*.2+l*.45,-c*.2+l*.45];o.fire=k>.55&&k<1.4?(k-.55)/.85:0;o.hy=o.hr=0;o.tail=N(t*9)*.12}
 if(a==='joy'){const w=at*6.2,j=Math.abs(N(w));o.pos=[0,j*.34,0];o.squash=(1-j)*.1-.03;o.hr=N(w)*.2;o.hp=-.12;o.hy=0;o.blink=.92;o.jaw=.55;o.arm=.75+.25*N(w*2);o.leg=[-j*.5,-j*.5,j*.5,j*.5];o.tail=N(w*2)*.3}return o}
function draw(now){const dt=Math.min(.06,(now-last)/1000);last=now;tm+=dt;at+=dt;if(!drag){yaw+=vy;vy*=.93}
 slow=slow*.94+(dt>.03?1:0)*.06;if(slow>.7&&q>.4){q-=.12;slow=.2}
 const W=innerWidth,H=innerHeight,k=Math.min(devicePixelRatio||1,1.6)*q*Math.min(1,900/Math.max(W,H)/Math.min(devicePixelRatio||1,1.6)*1.25),w=Math.round(W*k),h=Math.round(H*k);if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.viewport(0,0,w,h);
 if(!ok&&!ready())return;const o=pose(tm,act);for(const n in o){const r=Math.min(1,dt*14);P[n]=n==='fire'||P[n]==null?o[n]:Array.isArray(o[n])?o[n].map((v,i)=>P[n][i]+(v-P[n][i])*r):P[n]+(o[n]-P[n])*r;const v=P[n];Array.isArray(v)?v.length===3?g.uniform3fv(un(n),v):g.uniform4fv(un(n),v):g.uniform1f(un(n),v)}
 g.uniform2f(un('R'),w,h);g.uniform1f(un('T'),tm);g.uniform1f(un('yaw'),yaw);g.uniform1f(un('pit'),pit);g.drawArrays(g.TRIANGLES,0,3)}
const loop=n=>{draw(n);requestAnimationFrame(loop)};set('idle');use('fire');
window.__shot=(h,a,t,y)=>{use(h);for(let i=0;i<999&&!ready();i++);set(a);at=t;tm=1+t;yaw=y;for(const n in P)delete P[n];last=performance.now();draw(last)};
if(g&&!location.hash.includes('still'))requestAnimationFrame(n=>{last=n;loop(n)})}
