// Shared model kit. Each character is one template plus #define switches and its own colours,
// so a new character is a short entry in CAST instead of a new shader.
// Materials: 1 skin, 2 outfit, 3 eye, 5 accent cloth, 6 element glow, 7 mouth, 9 gold, 12 leaf,
// 15 hair, 16 shoes, 17 metal, 18 trousers, 19 hat, 20 wood, 21 extra colour.
const KIT_COL=['SKIN','MAIN','ACC','HAIR','SHOE','METAL','PANTS','HAT','WOOD','EXTRA','BELLY','DARK'];
// Colours for every material, given in the kit's #defines.
const KIT_SKIN=`vec3 skin(float m,vec3 q,vec3 h,vec3 p){
 if(m==2.)return MAIN;if(m==15.)return HAIR;if(m==16.)return SHOE;if(m==17.)return METAL;if(m==18.)return PANTS;if(m==19.)return HAT;if(m==20.)return WOOD;if(m==21.)return EXTRA;
 vec3 c=SKIN;
#ifdef BELLYC
 c=mix(c,BELLY,belly(q,h));
#endif
#ifdef DARKC
 c=mix(c,DARK,marks(q,h));
#endif
 return mix(c,vec3(.95,.38,.3),.55*smoothstep(.1,.035,length((vec3(abs(h.x),h.yz)-CHEEK)*vec3(1,1.4,.5))));}
vec3 cloth(vec3 q){return ACC;}
`;

/* People: about three and a half heads tall, with shoulders, elbows and knees. The head is built at a larger size and scaled by HS. */
const KIT_HUM=`const vec3 EYX=vec3(.16,-.02,.385);
#ifdef BLUSH
const vec3 CHEEK=vec3(.27,-.16,.31);
#else
const vec3 CHEEK=vec3(9.);
#endif
const float LG=LGV;const float HS=.68;
vec3 hand(float s){float sw=s<0.?leg.x:leg.y;return mix(vec3(s*.33,.66,.05-sw*.3),s>0.?vec3(.36,1.32,.5):vec3(-.3,.98,.42),arm);}
vec3 LP(){return hand(1.)+vec3(0,.7,0);}
vec3 toHead(vec3 p){return (hrot(p-vec3(0,1.24,0))-vec3(0,.27,.02))/HS;}
float belly(vec3 q,vec3 h){return 0.;}float marks(vec3 q,vec3 h){return 0.;}
vec2 item(vec3 p){vec2 r=vec2(9.,20.);vec3 g=p-hand(1.);g.yz*=rt(mix(IREST,-1.9,arm));g.xy*=rt(-.12);
#ifdef SWORD
 r=U(r,vec2(cap(g,vec3(0,-.14,0),vec3(0,.06,0),.04,.04),20.));r=U(r,vec2(box(g-vec3(0,.09,0),vec3(.14,.03,.045),.015),9.));
 r=U(r,vec2(box(g-vec3(0,.5,0),vec3(.065-max(0.,g.y-.75)*.25,.4,.016),.012),17.));
#endif
#ifdef STAFF
 r=U(r,vec2(cap(g,vec3(0,-.55,0),vec3(0,.72,0),.036,.036),20.));r=U(r,vec2(length(g-vec3(0,.86,0))-.13,6.));
 r=U(r,vec2(length(vec2(length(g.xz)-.1,g.y-.74))-.03,9.));
#endif
#ifdef HAMMER
 r=U(r,vec2(cap(g,vec3(0,-.16,0),vec3(0,.5,0),.042,.042),20.));r=U(r,vec2(box(g-vec3(0,.6,0),vec3(.22,.12,.13),.035),17.));
#endif
#ifdef LADLE
 r=U(r,vec2(cap(g,vec3(0,-.12,0),vec3(0,.56,.02),.028,.028),17.));r=U(r,vec2(smax(length(g-vec3(0,.68,.1))-.15,g.y-.66,.02),17.));
#endif
#ifdef TORCH
 r=U(r,vec2(cap(g,vec3(0,-.18,0),vec3(0,.4,0),.045,.065),20.));r=U(r,vec2(length(vec2(length(g.xz)-.07,g.y-.4))-.025,9.));
 vec3 f=g-vec3(0,.44,0);f.x+=sin(f.y*7.-T*9.)*.04*f.y;float fl=cap(f,vec3(0,.02,0),vec3(0,.36+sin(T*11.)*.03,0),.13,.01);
 fl=smin(fl,cap(f,vec3(.06,.02,0),vec3(.13,.22+sin(T*8.)*.03,0),.07,.01),.05);r=U(r,vec2(fl*.85,6.));
#endif
#ifdef SHOVEL
 r=U(r,vec2(cap(g,vec3(0,-.3,0),vec3(0,.56,0),.036,.036),20.));r=U(r,vec2(el(g-vec3(0,.74,0),vec3(.13,.18,.035)),17.));
#endif
#ifdef PICK
 r=U(r,vec2(cap(g,vec3(0,-.22,0),vec3(0,.52,0),.04,.04),20.));
 r=U(r,vec2(min(cap(g,vec3(0,.56,0),vec3(.3,.46,0),.05,.015),cap(g,vec3(0,.56,0),vec3(-.3,.46,0),.05,.015)),17.));
#endif
#ifdef WRENCH
 r=U(r,vec2(box(g-vec3(0,.2,0),vec3(.04,.32,.02),.015),17.));vec3 k=g-vec3(0,.56,0);r=U(r,vec2(smax(length(k.xy)-.11,-box(k-vec3(0,.08,0),vec3(.045,.1,.1),.01),.01)+0.*k.z,17.));
 r.x=max(r.x,abs(g.z)-.035);
#endif
#ifdef ROD
 r=U(r,vec2(cap(g,vec3(0,-.25,0),vec3(0,1.15,.05),.035,.015),20.));r=U(r,vec2(length(g-vec3(.0,.95+sin(T*2.)*.03,.32))-.06,21.));
 r=U(r,vec2(cap(g,vec3(0,1.15,.05),vec3(0,.98+sin(T*2.)*.03,.32),.006,.006),17.));
#endif
#ifdef CONE
 g=p-hand(1.);r=U(r,vec2(cap(g,vec3(0,-.02,0),vec3(0,.24,0),.02,.1),20.));r=U(r,vec2(length(g-vec3(0,.32,0))-.11,21.));r=U(r,vec2(length(g-vec3(.0,.45,0))-.09,19.));
#endif
#ifdef BOW
 vec3 b=p-hand(-1.);float bw=abs(length(vec2(b.y,b.z+.22))-.5)-.028;bw=max(bw,abs(b.x)-.03);bw=max(bw,-(b.z+.02));r=U(r,vec2(bw,20.));
 r=U(r,vec2(cap(b,vec3(0,.44,.02),vec3(0,-.44,.02),.008,.008),17.));
#endif
 return r;}
vec2 chr(vec3 w){vec3 p=gP(w);float bd=length(p-vec3(0,1.,0))-1.75;if(bd>.4)return vec2(bd,1.);vec3 h=toHead(p),a=vec3(abs(h.x),h.yz);
 // torso: broad shoulders, narrow waist
 float sh_=smoothstep(.72,1.08,p.y);vec3 tq=p-vec3(0,.9,0);tq.z-=.02*sh_;
 float b=box(tq,vec3(.15+.08*sh_,.22,.1+.02*sh_),.075);
#ifdef ROBE
 vec3 q0=p;q0.z-=(leg.x*sign(-p.x)+leg.y*sign(p.x))*.08*smoothstep(.45,.05,p.y);float rb=cap(q0,vec3(0,.14,0),vec3(0,.9,0),.3,.16);rb=smax(rb,-(p.y-.06),.03);b=smin(b,rb,.08);
#elif defined(FISHTAIL)
 b=smin(b,cap(p,vec3(0,.62,0),vec3(0,.72,0),.17,.16),.06);
#else
 b=smin(b,box(p-vec3(0,.64,0),vec3(.16,.08,.1),.06),.05);
#endif
 vec2 r=vec2(b,2.);
 // neck
 r=U(r,vec2(cap(p,vec3(0,1.08,.0),vec3(0,1.28,.02),.075,.07),1.));
#ifdef BELT
 r=U(r,vec2(box(p-vec3(0,.68,0),vec3(.19,.035,.125),.03),5.));r=U(r,vec2(box(p-vec3(0,.68,.13),vec3(.055,.045,.02),.012),9.));
#endif
#ifdef APRON
 r=U(r,vec2(box(p-vec3(0,.66,.12),vec3(.18,.3,.015),.02),5.));
#endif
 for(int i=0;i<2;i++){float s=i==0?-1.:1.,sw=i==0?leg.x:leg.y;
#ifdef FISHTAIL
  if(i==0){vec3 t=p;float k=sin(T*2.)*.05;float tl=cap(t,vec3(0,.62,0),vec3(0,.3,-.1),.17,.13);tl=smin(tl,cap(t,vec3(0,.3,-.1),vec3(0,.12,-.45),.13,.06),.06);
   vec3 f=t-vec3(k,.1,-.55);float fn=max(el(f,vec3(.26,.06,.16)),-el(f-vec3(0,0,-.15),vec3(.15,.09,.09)));r=U(r,vec2(smin(tl,fn,.05),21.));}
#else
  vec3 hp_=vec3(s*.1,.6,0),ft=vec3(s*.12,.07+max(0.,sw)*.1,.03+sw*.28),kn=mix(hp_,ft,.5)+vec3(0,0,.05+abs(sw)*.06);
#ifndef ROBE
  float lg=smin(cap(p,hp_,kn,.085,.07),cap(p,kn,ft+vec3(0,.04,-.03),.07,.06),.03);r=U(r,vec2(lg,18.));
#endif
  r=U(r,vec2(box(p-ft-vec3(0,-.005,.045),vec3(.065,.045,.12),.04),16.));
#endif
  // arm: shoulder, elbow, hand
  vec3 hd=hand(s),sp_=vec3(s*.25,1.07,0),eb=mix(sp_,hd,.5)+vec3(s*.07,-.04,-.07+arm*.05*s);
  float sl=smin(cap(p,sp_,eb,.075,.06),cap(p,eb,mix(eb,hd,.8),.06,.055),.03);float bb=smin(r.y==2.?r.x:9.,sl,.05);if(bb<r.x)r=vec2(bb,2.);
#ifdef GLOVES
  r=U(r,vec2(length(p-hd)-.1,21.));
#else
  r=U(r,vec2(el(p-hd,vec3(.065,.075,.065)),1.));
#endif
 }
#ifdef CAPE
 vec3 cp=p-vec3(0,.66,-.16);cp.z-=sin(T*2.+p.y*3.)*.03*(1.1-p.y)-(1.05-p.y)*.14;r=U(r,vec2(box(cp,vec3(.26-.08*(p.y-.66),.42,.02),.02),5.));
#endif
 // head (built at size 1/HS): egg-shaped skull, narrower chin, ears, almond eyes, brows, nose, mouth
 vec2 g_=vec2(9.,1.);
 float sk=smin(el(h-vec3(0,.04,-.02),vec3(.41,.45,.43)),el(h-vec3(0,-.24,.1),vec3(.25,.2,.28)),.16);
 g_=U(g_,vec2(sk,1.));g_=U(g_,vec2(el(a-vec3(.41,-.05,-.02),vec3(.06,.1,.07)),1.));
 vec3 ey=a-EYX;ey.xy*=rt(-.12);g_=U(g_,vec2(el(ey,vec3(.07,mix(.052,.012,blink),.04)),3.));
 vec3 br=a-vec3(.16,.1,.38);br.xy*=rt(-.12-joy*.15);g_=U(g_,vec2(el(br,vec3(.085,.02,.03)),15.));
 g_=U(g_,vec2(cap(h,vec3(0,-.06,.42),vec3(0,-.12,.45),.022,.032),1.));
 vec3 hm=h;hm.y-=min(h.x*h.x,.02)*4.;g_=U(g_,vec2(el(hm-vec3(0,-.25-jaw*.02,.355),vec3(.06+jaw*.015,.01+jaw*.035,.03)),7.));
#ifndef BALD
 // hair: a cap with a fringe, side locks and strand grooves
 float hr_=el(h-vec3(0,.12,-.05),vec3(.46,.44,.47));hr_=smax(hr_,-el(h-vec3(0,-.16,.34),vec3(.44,.4,.36)),.04);
 for(int i=0;i<5;i++){float x=float(i)*.17-.34;hr_=smin(hr_,cap(h,vec3(x*.8,.36,.27),vec3(x+.05,.14-abs(x)*.25,.42),.09,.025),.05);}
 hr_=smin(hr_,cap(a,vec3(.36,.15,.12),vec3(.38,-.16,.16),.07,.03),.05);
 hr_+=.01*sin(atan(h.x,h.z)*16.)*smoothstep(-.1,.3,h.y);
#ifdef SPIKY
 for(int i=0;i<7;i++){float t=float(i)*.9-2.7;vec3 d=normalize(vec3(sin(t*.55),.75+.25*cos(t),-.35+.15*cos(t*1.7)));hr_=smin(hr_,cap(h,d*.32,d*.74+vec3(0,.05,0),.13,.01),.04);}
#endif
#ifdef LONG
 hr_=smin(hr_,cap(h,vec3(0,.1,-.25),vec3(0,-.75,-.28),.4,.22),.1);hr_=smin(hr_,cap(a,vec3(.36,0.,-.08),vec3(.32,-.62,-.1),.1,.05),.06);
#endif
#ifdef BOB
 hr_=smin(hr_,el(a-vec3(.36,-.18,-.04),vec3(.12,.24,.22)),.07);
#endif
#ifdef BUN
 hr_=smin(hr_,length(h-vec3(0,.48,-.25))-.18,.05);
#endif
 g_=U(g_,vec2(hr_*.9,15.));
#endif
#ifdef BEARD
 g_=U(g_,vec2(smax(el(h-vec3(0,-.3,.22),vec3(.27,.2,.18)),-el(hm-vec3(0,-.25,.4),vec3(.09,.035,.08)),.03),15.));g_=U(g_,vec2(el(a-vec3(.07,-.19,.38),vec3(.1,.03,.045)),15.));
#endif
 // hats
#ifdef HOOD
 float hd=el(h-vec3(0,.05,-.05),vec3(.58,.56,.54));hd=smin(hd,cap(h,vec3(0,.36,-.3),vec3(0,.40,-.72+sin(T*2.)*.02),.2,.03),.2);hd=smax(hd,-el(h-vec3(0,-.05,.46),vec3(.465,.45,.5)),.07);hd=smax(hd,-(h.y+.47),.06);g_=U(g_,vec2(hd,5.));
#endif
#ifdef MASK
 g_=U(g_,vec2(smax(el(h-vec3(0,-.13,.02),vec3(.49,.3,.46)),h.y+.08,.03),5.));
#endif
#ifdef BAND
 g_=U(g_,vec2(length(vec2(length(h.xz*vec2(1.,1.02))-.48,h.y-.2))-.045,5.));g_=U(g_,vec2(cap(h,vec3(.05,.2,-.47),vec3(.2,.05,-.62+sin(T*3.)*.03),.04,.03),5.));
#endif
#ifdef WIZARD
 g_=U(g_,vec2(el(h-vec3(0,.3,-.02),vec3(.74,.045,.74)),19.));vec3 wz=h-vec3(0,.3,-.02);wz.z+=wz.y*wz.y*.35;g_=U(g_,vec2(cap(wz,vec3(0),vec3(0,.7,0),.43,.02),19.));
 g_=U(g_,vec2(length(vec2(length(h.xz-vec2(0,-.02))-.42,h.y-.38))-.04,5.));
#endif
#ifdef CHEF
 g_=U(g_,vec2(smin(cap(h,vec3(0,.3,-.03),vec3(0,.44,-.03),.4,.4),el(h-vec3(0,.64,-.05),vec3(.5,.22,.48)),.12),19.));
#endif
#ifdef STRAW
 g_=U(g_,vec2(el(h-vec3(0,.3,0),vec3(.82,.04,.82)),19.));g_=U(g_,vec2(el(h-vec3(0,.43,-.02),vec3(.43,.22,.43)),19.));g_=U(g_,vec2(length(vec2(length(h.xz-vec2(0,-.02))-.42,h.y-.36))-.04,5.));
#endif
#ifdef CAP
 g_=U(g_,vec2(smax(el(h-vec3(0,.2,-.03),vec3(.52,.45,.52)),-(h.y-.17),.02),19.));g_=U(g_,vec2(el(h-vec3(0,.2,.46),vec3(.3,.03,.24)),19.));
#endif
#ifdef HELM
 float hl=smax(el(h-vec3(0,.12,-.02),vec3(.55,.53,.54)),-el(h-vec3(0,-.1,.42),vec3(.39,.33,.33)),.04);hl=smax(hl,-(h.y+.42),.04);g_=U(g_,vec2(hl,17.));
 g_=U(g_,vec2(cap(h,vec3(0,.55,.1),vec3(0,.66,-.4),.07,.04),21.));
#endif
#ifdef MINER
 g_=U(g_,vec2(smax(el(h-vec3(0,.2,-.02),vec3(.54,.44,.54)),-(h.y-.16),.02),19.));g_=U(g_,vec2(el(h-vec3(0,.17,0),vec3(.64,.03,.64)),19.));g_=U(g_,vec2(el(h-vec3(0,.43,.44),vec3(.1,.1,.06)),6.));
#endif
#ifdef PIRATE
 g_=U(g_,vec2(smin(el(h-vec3(0,.36,-.02),vec3(.66,.12,.52)),el(h-vec3(0,.48,-.04),vec3(.42,.2,.38)),.08),19.));g_=U(g_,vec2(el(h-vec3(0,.43,.4),vec3(.08,.07,.03)),21.));
#endif
#ifdef CROWN
 float cr=max(length(vec2(length(h.xz-vec2(0,-.03))-.33,0.))-.05,abs(h.y-.5)-.06);for(int i=0;i<5;i++){float t=float(i)*1.2566;cr=min(cr,cap(h,vec3(sin(t)*.33,.5,cos(t)*.33-.03),vec3(sin(t)*.36,.72,cos(t)*.36-.03),.06,.012));}
 g_=U(g_,vec2(cr,9.));g_=U(g_,vec2(length(h-vec3(0,.52,.33))-.055,6.));
#endif
#ifdef HALO
 g_=U(g_,vec2(length(vec2(length(h.xz-vec2(0,-.1))-.34,h.y-.82-sin(T*2.)*.02))-.035,9.));
#endif
#ifdef SPROUT
 vec3 l=h-vec3(0,.52,-.05);g_=U(g_,vec2(cap(l,vec3(0),vec3(0,.16,0),.03,.02),12.));for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 q=l-vec3(0,.16,0);q.x*=s;q.xy*=rt(-.5+sin(T*2.6)*.1*s);g_=U(g_,vec2(el(q-vec3(.15,.02,0),vec3(.17,.03,.09)),12.));}
#endif
#ifdef LEAVES
 for(int i=0;i<6;i++){float t=float(i)*1.05+.3;vec3 q=h-vec3(sin(t)*.42,.28+.08*cos(t*2.),cos(t)*.4-.05);q.xz*=rt(-t);q.yz*=rt(.6);g_=U(g_,vec2(el(q,vec3(.12,.03,.2)),12.));}
#endif
#ifdef FLOWER
 vec3 fl=h-vec3(.36,.3,.22);float pt=9.;for(int i=0;i<5;i++){float t=float(i)*1.2566;pt=min(pt,length(fl-vec3(sin(t)*.07,cos(t)*.07,0))-.06);}g_=U(g_,vec2(pt,21.));g_=U(g_,vec2(length(fl-vec3(0,0,.03))-.045,9.));
#endif
 r=U(r,vec2(g_.x*HS,g_.y));
 vec2 it=item(p);if(it.x<r.x)r=it;
 return r;}
`;

/* Four-legged animals, from the fox. */
const KIT_QUAD=`const vec3 EYX=vec3(.245,.015,.452);const vec3 CHEEK=vec3(.43,-.15,.36);const float LG=LGV;
vec3 toHead(vec3 p){p-=vec3(0,.93,.16);p.yz*=rt(hp);p.xz*=rt(hy);p.xy*=rt(hr);return p-vec3(0,.3,.1);}
vec3 tailQ(float t){
#ifdef TAILLOW
 return vec3(sin(T*2.2-t*2.)*.12*t+tail*t,.5-t*.38,-.4-t*.78);
#else
 return tailP(t);
#endif
}
vec3 LP(){return tailQ(1.)+vec3(0,.3,0);}
float belly(vec3 q,vec3 h){if(q.y>.86&&length(h)<.95){
#ifdef NOHEADBELLY
 return smoothstep(.05,-.05,h.y+.2)*smoothstep(-.1,.2,h.z);
#endif
float k=h.y+.10-.16*smoothstep(.08,.42,abs(h.x))+.07*smoothstep(.2,.0,abs(h.x));return smoothstep(.045,-.045,k)*smoothstep(-.12,.12,h.z);}return smoothstep(.05,-.03,length((q-vec3(0,.6,.42))*vec3(1.2,.85,.9))-.24);}
float marks(vec3 q,vec3 h){float m=0.;
#ifdef STRIPES
 if(q.y>.86&&length(h)<.95)m=step(h.z,.1)*smoothstep(.1,.35,sin(h.y*17.+abs(h.x)*2.))*step(.15,h.y);else m=smoothstep(.15,.4,sin(q.z*19.+abs(q.x)*3.))*step(.45,q.y)*step(q.z,.2);
#endif
#ifdef SPOTS
 vec3 s=q*5.;m=max(m,smoothstep(.32,.2,length(fract(s.xz+floor(s.y)*.37)-.5))*step(.5,q.y)*step(q.z,.25)*step(q.y,.95));
#endif
 return m;}
vec2 chr(vec3 w){vec3 p=gP(w);float bd=length(p-vec3(0,.95,0))-1.85;if(bd>.4)return vec2(bd,1.);
 vec3 h=toHead(p),a=vec3(abs(h.x),h.yz),s=vec3(abs(p.x),p.yz);
 float b=el(p-vec3(0,.56,-.06),vec3(.36,.36,.43)*BODYS);b=smin(b,el(p-vec3(0,.66,.16),vec3(.28,.28,.25)*BODYS),.2);vec2 r=vec2(b,1.);
 for(int i=0;i<4;i++){float sx=i%2==0?-1.:1.,z=i<2?.2:-.3,l=i==0?leg.x:i==1?leg.y:i==2?leg.z:leg.w;vec3 hpt=vec3(sx*.2,.42,z),ft=hpt+vec3(sx*.015,-.33*cos(l)+max(0.,-l)*.04,sin(l)*.34);float g=cap(p,hpt,ft,.15,.115);g=smin(g,el(p-ft-vec3(0,-.005,.05),vec3(.125,.09,.155)),.08);r.x=smin(r.x,g,.1);}
 float hd=el(h,vec3(.6,.5,.5)*HEADS);
#ifndef NOCHEEK
 hd=smin(hd,el(a-vec3(.4,-.16,.04),vec3(.27,.23,.25)),.2);
#endif

 hd=smin(hd,el(h-vec3(0,-.15,.44),SNT),.15);
#ifdef EARS_FOX
 vec3 e=a-vec3(.37,.4,-.04);e.xy*=rt(.3);float er=cap(e,vec3(0),vec3(0,.36,0),.2,.035);er=smax(er,-el(e-vec3(0,.1,.2),vec3(.115,.25,.12)),.05);hd=smin(hd,er,.1);
#endif
#ifdef EARS_ROUND
 float er=smax(el(a-vec3(.4,.4,-.02),vec3(.2,.2,.11)*EARS),-el(a-vec3(.4,.4,.1),vec3(.12,.12,.08)*EARS),.04);hd=smin(hd,er,.1);
#endif
 vec3 hm=h;hm.y-=min(h.x*h.x,.04)*4.5;float mo=el(hm-vec3(0,-.245-jaw*.03,.53),vec3(.085+jaw*.05,.012+jaw*.1,.13));hd=smax(hd,-mo,.02);
 r=vec2(smin(r.x,hd,.07),1.);
 r=U(r,vec2(el(hm-vec3(0,-.255-jaw*.06,.41),vec3(.1,.02+jaw*.055,.12)),7.));
 vec3 ey=a-EYX;ey.xz*=rt(-.42);r=U(r,vec2(el(ey,vec3(.083,mix(.118,.014,blink),.05)),3.));
 r=U(r,vec2(el(h-vec3(0,-.085,SNT.z+.19),vec3(.055,.04,.038)),4.));
#ifdef ANTLER
 for(int i=0;i<2;i++){float sx=i==0?-1.:1.;vec3 q=h-vec3(sx*.25,.38,-.05);q.x*=sx;float an=cap(q,vec3(0),vec3(.2,.45,-.05),.05,.035);an=min(an,cap(q,vec3(.1,.22,-.02),vec3(.3,.3,.05),.035,.02));an=min(an,cap(q,vec3(.18,.4,-.04),vec3(.08,.62,0),.035,.018));r=U(r,vec2(an,20.));}
#endif
#ifdef HORNS
 for(int i=0;i<2;i++){float sx=i==0?-1.:1.;vec3 q=h-vec3(sx*.24,.36,-.12);q.x*=sx;r=U(r,vec2(cap(q,vec3(0),vec3(.12,.36,-.22),.09,.015),19.));}
#endif
#ifdef SCARF
 vec3 c=p-vec3(0,.845,.1);c.yz*=rt(-.2);float q=length(vec2(length(c.xz*vec2(1.,1.05))-.285,c.y*.85))-.085;float kn=el(p-vec3(.2,.79,.39),vec3(.085,.08,.07));float sw=sin(T*3.)*.03;
 kn=smin(kn,cap(p,vec3(.2,.78,.4),vec3(.26+sw,.52,.47),.05,.075)+abs(p.z-.45)*.1,.04);r=U(r,vec2(smin(q,kn,.04),5.));
#endif
#ifdef SPIKES
 for(int i=0;i<5;i++){float k=float(i)/4.;vec3 o=vec3(0,.88-k*.22,.18-k*.62);r=U(r,vec2(cap(p,o,o+vec3(0,.2-k*.04,-.08),.09,.01),19.));}
#endif
#ifdef WINGS
 for(int i=0;i<2;i++){float sx=i==0?-1.:1.;vec3 q=p-vec3(sx*.26,.88,-.1);q.x*=sx;q.xy*=rt(-.5-sin(T*2.5)*.15-arm*.4);float wg=max(el(q-vec3(.5,.24,-.05),vec3(.58,.42,.04)),-el(q-vec3(.62,-.2,-.05),vec3(.5,.34,.1)));wg=max(wg,-el(q-vec3(.95,.1,-.05),vec3(.22,.16,.1)));r=U(r,vec2(wg,19.));r=U(r,vec2(cap(q,vec3(0),vec3(.98,.5,-.05),.06,.02),1.));}
#endif
#ifdef SHELL
 r=U(r,vec2(smax(el(p-vec3(0,.66,-.1),vec3(.5,.42,.58)),-(p.y-.4),.05),19.));
#endif
#ifdef CRYSTAL
 float x=oct(p-vec3(0,1.05,-.25),.13,2.2);vec3 k=p-vec3(-.15,.98,-.35);k.xy*=rt(-.45);x=min(x,oct(k,.1,1.9));k=p-vec3(.15,.98,-.15);k.xy*=rt(.45);x=min(x,oct(k,.1,1.9));r=U(r,vec2(x-.015,11.));
#endif
 float t=9.;vec3 o=tailQ(0.);
#ifdef TAIL_BUSHY
 for(int i=1;i<=5;i++){float k=float(i)/5.;vec3 n=tailQ(k);float rr=.09+.155*sin(min(1.,k*1.05)*2.35);float rp=.09+.155*sin(min(1.,(k-.2)*1.05)*2.35);t=smin(t,cap(p,o,n,rp,rr),.17);o=n;}
#else
 for(int i=1;i<=5;i++){float k=float(i)/5.;vec3 n=tailQ(k);t=smin(t,cap(p,o,n,TAILR*(1.-k*.6),TAILR*(1.-k*.75)),.04);o=n;}
#endif
 r=vec2(smin(r.x,t,.09),r.y);
#ifdef TAILFIRE
 vec3 f=p-o;f.x+=sin(f.y*6.-T*9.)*.05*smoothstep(0.,.5,f.y);float fl=cap(f,vec3(0,.04,0),vec3(0,.42+sin(T*11.)*.04,-.03),.17,.02);fl=smin(fl,cap(f,vec3(.08,.05,0),vec3(.17,.28+sin(T*8.)*.05,0),.09,.015),.06);r=U(r,vec2(fl*.85,6.));
#endif
#ifdef TAILBOLT
 vec3 f=p-o-vec3(0,.2,0);float z=min(min(cap(f,vec3(.05,.24,0),vec3(-.1,.02,0),.025,.05),cap(f,vec3(-.1,.02,0),vec3(.1,.03,0),.05,.05)),cap(f,vec3(.1,.03,0),vec3(-.04,-.22,0),.05,.015));r=U(r,vec2(z*.9,6.));
#endif
 return r;}
`;

/* Round animals and birds, from the penguin. */
const KIT_ROUND=`const vec3 EYX=vec3(.185,.05,.325);const vec3 CHEEK=vec3(.29,-.1,.28);const float LG=LGV;vec3 LP(){return vec3(0,1.75,0);}
vec3 toHead(vec3 p){return hrot(p-vec3(0,.9,0))-vec3(0,.28,.02);}
float belly(vec3 q,vec3 h){float a=abs(h.x);float f=min(length((vec2(a,h.y)-vec2(.16,.02))/vec2(1.,1.12))-.215,length((h.xy-vec2(0,-.17))/vec2(1.5,1.))-.16);float b=length((q.xy-vec2(0,.46))/vec2(.86,1.))-.37;
#ifdef FACEMASK
 float k=h.y>-.3?min(f,b+.03):b;
#else
 float k=b;
#endif
 return smoothstep(.015,-.015,k)*smoothstep(0.,.08,q.z);}
float marks(vec3 q,vec3 h){return 0.;}
vec2 chr(vec3 w){vec3 p=gP(w);float bd=length(p-vec3(0,.85,0))-1.5;if(bd>.4)return vec2(bd,1.);vec3 h=toHead(p),a=vec3(abs(h.x),h.yz);
 float b=el(p-vec3(0,.56,0),vec3(.5,.52,.45)*BODYS);b=smin(b,el(h,vec3(.45,.41,.4)),.22);vec2 r=vec2(b,1.);
#ifdef TAILF
 r.x=smin(r.x,el(p-vec3(0,.3,-.45),vec3(.14,.08,.2)),.14);
#endif
 for(int i=0;i<2;i++){float s=i==0?-1.:1.,sw=i==0?leg.x:leg.y;
#ifdef ARMS
  vec3 q=p-vec3(s*.44,.82,.02);q.x*=s;q.yz*=rt(sw*.5);q.xy*=rt(-.38-arm*1.9-sin(T*2.4)*.05);r.x=smin(r.x,el(q-vec3(.03,-.22,0),vec3(.075,.29,.16)),.06);
#endif
#ifdef BIGWINGS
  {vec3 q=p-vec3(s*.36,.86,-.1);q.x*=s;q.xy*=rt(-.65-arm*.9-sin(T*2.4)*.15);q.xz*=rt(-.35);float wg=el(q-vec3(.32,0,0),vec3(.36,.1,.22));for(int j=0;j<4;j++){float k=float(j);wg=smin(wg,el(q-vec3(.5+k*.13,-.02-k*.02,-.12-k*.05),vec3(.24,.05,.08)),.04);}r=U(r,vec2(wg,1.));for(int j=0;j<4;j++){float k=float(j);r=U(r,vec2(el(q-vec3(.48+k*.13,-.06,-.2-k*.06),vec3(.25,.04,.07)),21.));}}
#endif
#ifdef CLAWS
  {vec3 q=p-vec3(s*.5,.62,.2);q.x*=s;q.xy*=rt(-.3-arm*1.);float cl=smax(el(q-vec3(.18,.12,0),vec3(.2,.16,.12)),-el(q-vec3(.3,.15,0),vec3(.14,.05,.2)),.03);r=U(r,vec2(smin(cl,cap(q,vec3(0),vec3(.1,.06,0),.07,.07),.05),1.));}
#endif
#ifndef NOFEET
  vec3 f=p-vec3(s*.2,.06+max(0.,sw)*.16,.12+sw*.3);float ft=el(f,vec3(.16,.07,.2));ft=smin(ft,el(f-vec3(.08,0,.13),vec3(.06,.05,.09)),.04);ft=smin(ft,el(f-vec3(-.08,0,.13),vec3(.06,.05,.09)),.04);r=U(r,vec2(ft,16.));
#endif
 }
#ifdef BEAK
 r=U(r,vec2(min(el(h-vec3(0,-.055,.41),vec3(.12,.05,.13)),el(h-vec3(0,-.1-jaw*.07,.38),vec3(.09,.035,.1))),16.));if(jaw>.1)r=U(r,vec2(el(h-vec3(0,-.09,.36),vec3(.07,.02+jaw*.04,.09)),7.));
#else
 vec3 hm=h;hm.y-=min(h.x*h.x,.02)*5.;r=U(r,vec2(el(hm-vec3(0,-.13-jaw*.02,.39),vec3(.05+jaw*.02,.011+jaw*.04,.03)),7.));
#endif
#ifdef FROGEYES
 r.x=smin(r.x,el(a-vec3(.2,.3,.18),vec3(.15,.15,.14)),.08);r=U(r,vec2(eye(h-vec3(0,.28,-.05),EYX,vec3(.07,.1,.05)),3.));
#else
 r=U(r,vec2(eye(h,EYX,vec3(.07,.1,.05)),3.));
#endif
#ifdef CREST
 for(int i=0;i<3;i++){float k=float(i)-1.;vec3 q=h-vec3(k*.06,.36,.02-abs(k)*.06);q.xy*=rt(k*.5);q.yz*=rt(-.35);float c=cap(q,vec3(0),vec3(0,.3-abs(k)*.08,-.05),.07,.015);r=U(r,vec2(c,CRESTM));}
#endif
#ifdef BUNNY
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 q=h-vec3(s*.17,.3,-.05);q.x*=s;q.xy*=rt(-.25);q.yz*=rt(.25+sin(T*2.)*.05);r.x=smin(r.x,el(q-vec3(0,.3,0),vec3(.11,.32,.07)),.05);}
#endif
#ifdef ROUNDEARS
 r.x=smin(r.x,el(a-vec3(.3,.3,-.05),vec3(.14,.14,.07)),.05);
#endif
#ifdef WHISK
 for(int i=0;i<3;i++){float k=float(i)-1.;r=U(r,vec2(cap(a,vec3(.12,-.08+k*.03,.4),vec3(.42,-.05+k*.08,.38),.008,.006),17.));}
#endif
#ifdef SCARF
 vec3 c=p-vec3(0,.86,.02);c.yz*=rt(-.1);float q=length(vec2(length(c.xz)-.375,c.y*.8))-.085;float sw=sin(T*3.)*.03;q=smin(q,cap(p,vec3(-.22,.82,.4),vec3(-.28+sw,.52,.5),.06,.085)+abs(p.z-.45)*.1,.05);r=U(r,vec2(q,5.));
#endif
#ifdef TAILFAN
 for(int i=0;i<5;i++){float k=float(i)-2.;vec3 q=p-vec3(0,.4,-.4);q.xy*=rt(k*.32);q.yz*=rt(.6+sin(T*2.)*.06);r=U(r,vec2(el(q-vec3(0,.05,-.38),vec3(.08,.05,.36)),21.));}
#endif
#ifdef HALO
 r=U(r,vec2(length(vec2(length(h.xz-vec2(0,-.05))-.3,h.y-.75-sin(T*2.)*.02))-.035,9.));
#endif
#ifdef FLAMEHEAD
 vec3 f=(h-vec3(0,.3,-.06))/FLAMES;f.x+=sin(f.y*14.-T*9.)*.03*smoothstep(0.,.25,f.y);f.z+=cos(f.y*10.-T*7.)*.025*smoothstep(0.,.25,f.y);float fl=cap(f,vec3(0,.02,0),vec3(0,.3+sin(T*11.)*.025,-.02),.135,.01);fl=smin(fl,cap(f,vec3(.06,.03,0),vec3(.14,.2+sin(T*8.+1.)*.03,0),.07,.008),.04);fl=smin(fl,cap(f,vec3(-.06,.03,0),vec3(-.13,.17+sin(T*9.+2.)*.03,.02),.07,.008),.04);fl*=FLAMES*.85;r=U(r,vec2(fl*.85,6.));
#endif
 return r;}
`;

/* One character = template + switches + colours (sRGB hex). */
const CAST={
 fire1:{t:'hum',d:'BOB BELT TORCH',c:{SKIN:'#f2c4a0',MAIN:'#e0663a',ACC:'#5a3424',HAIR:'#7a3a22',SHOE:'#5a3424',METAL:'#c9d3df',PANTS:'#6a4a3a',HAT:'#fff',WOOD:'#8a5a35',EXTRA:'#fff'},lg:.9},
 fire2:{t:'round',d:'BEAK FLAMEHEAD TAILF ARMS',x:'#define BODYS vec3(1.08,.86,1.05)\n#define FLAMES 1.7',c:{SKIN:'#ffd65a',SHOE:'#f08a2a',ACC:'#f08a2a',MAIN:'#ffc23d',HAIR:'#f08a2a',METAL:'#fff',PANTS:'#fff',HAT:'#fff',WOOD:'#8a5a35',EXTRA:'#ff8a3a',BELLY:'#fff1c2'},bc:1,lg:.8},
 fire3:{t:'quad',d:'SPIKES SPOTS TAILLOW NOHEADBELLY NOCHEEK',x:'#define SNT vec3(.26,.13,.36)\n#define HEADS vec3(.82,.76,.9)\n#define BODYS vec3(1.05,.85,1.15)\n#define TAILR .2',c:{SKIN:'#e0583a',BELLY:'#ffcf7a',DARK:'#ffb03a',HAT:'#ffcf5a',ACC:'#fff',MAIN:'#fff',HAIR:'#fff',SHOE:'#fff',METAL:'#fff',PANTS:'#fff',WOOD:'#fff',EXTRA:'#fff'},bc:1,dc:1,lg:0},
 fire4:{t:'hum',d:'SHORT CHEF LADLE APRON BELT',c:{SKIN:'#f2c4a0',MAIN:'#f6f2ea',ACC:'#e45a3a',HAIR:'#3a2a22',SHOE:'#3a2a2a',METAL:'#c9d3df',PANTS:'#3c3c4c',HAT:'#ffffff',WOOD:'#8a5a35',EXTRA:'#fff'},lg:0,x:'#define IREST .45'},
 fire5:{t:'hum',d:'SPIKY BELT SWORD',c:{SKIN:'#f2c4a0',MAIN:'#d8402c',ACC:'#3a2a3a',HAIR:'#e0442a',SHOE:'#3a2a2a',METAL:'#dfe6ee',PANTS:'#3a3448',HAT:'#fff',WOOD:'#5a3424',EXTRA:'#fff'},lg:0},
 fire6:{t:'hum',d:'SHORT BEARD BAND HAMMER APRON',c:{SKIN:'#e8b490',MAIN:'#8a5a44',ACC:'#5a3a2c',HAIR:'#6a3422',SHOE:'#3a2a2a',METAL:'#8a96a6',PANTS:'#4c3c34',HAT:'#fff',WOOD:'#8a5a35',EXTRA:'#fff'},lg:0,x:'#define IREST .9'},
 fire7:{t:'hum',d:'LONG WIZARD STAFF ROBE',c:{SKIN:'#f6d0b0',MAIN:'#7d2b3f',ACC:'#f0a03a',HAIR:'#e86a3a',SHOE:'#3a2030',METAL:'#fff',PANTS:'#fff',HAT:'#5a1e34',WOOD:'#6a4030',EXTRA:'#fff'},lg:.9},
 fire8:{t:'quad',d:'HORNS SPIKES WINGS TAILFIRE NOCHEEK',x:'#define SNT vec3(.3,.16,.34)\n#define HEADS vec3(.9,.86,.95)\n#define BODYS vec3(1.1)\n#define TAILR .17',c:{SKIN:'#f39a1f',BELLY:'#ffe2a0',DARK:'#fff',HAT:'#c4521e',ACC:'#fff',MAIN:'#fff',HAIR:'#fff',SHOE:'#fff',METAL:'#fff',PANTS:'#fff',WOOD:'#fff',EXTRA:'#fff'},bc:1,lg:1},
 fire9:{t:'round',d:'BEAK BIGWINGS TAILFAN HALO FLAMEHEAD',x:'#define BODYS vec3(.85,.92,.88)\n#define FLAMES 1.5',c:{SKIN:'#ef4b2f',SHOE:'#ffb03a',ACC:'#fff',MAIN:'#fff',HAIR:'#fff',METAL:'#fff',PANTS:'#fff',HAT:'#fff',WOOD:'#fff',EXTRA:'#ffb03a',BELLY:'#ffd27a'},bc:1,lg:1}
};
const KIT_T={hum:KIT_HUM,quad:KIT_QUAD,round:KIT_ROUND};
const kitLin=h=>{h=h.length===4?'#'+[1,2,3].map(i=>h[i]+h[i]).join(''):h;return [1,3,5].map(i=>((parseInt(h.substr(i,2),16)/255)**1.57).toFixed(3))};
function kitBuild(id){const s=CAST[id];let src='';
 for(const k of s.d.split(' '))src+=`#define ${k}\n`;if(s.bc)src+='#define BELLYC\n';if(s.dc)src+='#define DARKC\n';
 for(const k of KIT_COL)src+=`#define ${k} vec3(${kitLin(s.c[k]||'#ffffff').join(',')})\n`;
 src+=(s.x||'')+'\n#ifndef SNT\n#define SNT vec3(.22,.145,.2)\n#endif\n#ifndef HEADS\n#define HEADS vec3(1.)\n#endif\n#ifndef BODYS\n#define BODYS vec3(1.)\n#endif\n#ifndef TAILR\n#define TAILR .1\n#endif\n#ifndef EARS\n#define EARS 1.\n#endif\n#ifndef CRESTM\n#define CRESTM 15.\n#endif\n#ifndef IREST\n#define IREST -.25\n#endif\n#ifndef FLAMES\n#define FLAMES 1.\n#endif\n';
 return src+KIT_T[s.t].replace('LGV',(s.lg??0).toFixed(2))+KIT_SKIN}
for(const id in CAST)GL_CH[id]=kitBuild(id);
// The first six models were written by hand under element names; give them their character ids too.
Object.assign(GL_CH,{fire0:GL_CH.fire,ice0:GL_CH.ice,wood0:GL_CH.wood,earth5:GL_CH.earth,bolt7:GL_CH.bolt,water6:GL_CH.water});
