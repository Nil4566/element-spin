// Shapes are written as distance functions, then drawn by the graphics card.
const GL_PRE="#version 300 es\nprecision highp float;\nuniform vec2 R;uniform float arm,T,yaw,pit,bob,hp,hy,hr,jaw,blink,tail,squash,fire,joy;uniform vec3 pos;uniform vec4 leg;uniform vec3 E0,E1,E2,K0,K1,K2,K3,H0,H1,G0,G1;uniform vec3 MN;out vec4 O;\nfloat smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}\nfloat smax(float a,float b,float k){return -smin(-a,-b,k);}\nmat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}\nfloat el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}\nfloat cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}\nvec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}\nfloat box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}\nfloat oct(vec3 p,float s,float l){p=abs(p);p.y/=l;return (p.x+p.y+p.z-s)*.5;}\nvec3 gP(vec3 p){p-=pos;p.y-=bob;p.y/=1.-squash;p.xz/=1.+squash*.5;return p;}\nfloat on(){return smoothstep(0.,.12,fire)*smoothstep(1.,.85,fire);}\nvec3 hrot(vec3 p){p.yz*=rt(hp);p.xz*=rt(hy);p.xy*=rt(hr);return p;}\nfloat eye(vec3 h,vec3 E,vec3 r){vec3 a=vec3(abs(h.x),h.yz)-E;a.xz*=rt(-.42);return el(a,vec3(r.x,mix(r.y,.014,blink),r.z));}\nvec3 tailP(float t){float s=sin(T*2.2-t*2.)*.1*t+tail*t;return vec3(s*1.3,.5+t*.3+t*t*.62,-.42-sin(t*2.5)*.52);}\n",GL_POST="vec2 map(vec3 p){vec2 r=chr(p);float a=atan(p.x,p.z),l=length(p.xz),rk=1.42+.05*sin(a*5.)+.03*sin(a*9.+1.);vec2 d=vec2(l-rk+max(0.,-p.y-.1)*.55,abs(p.y+.3)-.3);float g=min(max(d.x,d.y),0.)+length(max(d+.1,0.))-.1;return U(r,vec2(g*.8,8.));}\nvec3 nor(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}\nfloat sha(vec3 p,vec3 l){float r=1.,t=.04;for(int i=0;i<22;i++){float d=map(p+l*t).x;r=min(r,7.*d/t);t+=clamp(d,.03,.22);if(r<.01||t>3.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}\nvec3 sky(vec2 u){vec3 c=mix(K0,K1,smoothstep(.75,-.45,u.y));c=mix(c,K2,smoothstep(.15,-.6,u.y)*.55);float m=length(u-MN.xy);c=mix(c,K3,smoothstep(MN.z,MN.z-.008,m)*.85);c+=K3*exp(-m*4.)*.22;\n for(int i=0;i<3;i++){float k=float(i),y=-.12-k*.13+sin(u.x*(2.2+k)+k*2.)*.07+sin(u.x*(5.+k*2.)+k)*.025;c=mix(c,mix(H0,H1,k*.5),smoothstep(.004,-.004,u.y-y));}return c;}\nvoid main(){vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y*.82);vec3 ta=vec3(0,.8,0);float cy=cos(pit),D=7.2;vec3 ro=ta+D*vec3(sin(yaw)*cy,sin(pit),cos(yaw)*cy),f=normalize(ta-ro),rr=normalize(cross(f,vec3(0,1,0))),up=cross(rr,f),rd=normalize(f*3.5+rr*u.x+up*u.y);\n vec3 bg=sky(u*.62),col=bg;float t=4.6,px=2./min(R.x,R.y*.82)/3.5,cov=0.,tt=-1.,m=0.,gl=0.;float best=9.,bt=0.;\n for(int i=0;i<90;i++){vec3 p=ro+rd*t;vec2 d=map(p);if(d.y==6.||d.y==10.)gl+=exp(-max(d.x,0.)*6.)*.035;float q=d.x/(px*t);if(q<best){best=q;bt=t;}if(d.x<.0009){tt=t;m=d.y;break;}t+=d.x*.92;if(t>10.5)break;}\n float edge=1.;if(tt<0.&&best<1.){tt=bt;m=map(ro+rd*bt).y;edge=1.-best;}\n if(tt>0.){vec3 p=ro+rd*tt,n=nor(p),q=gP(p),h=toHead(q);vec3 c=vec3(.80,.275,.085);float sp=.12,gs=18.,em=0.;\n  if(m==1.||m==2.||m==14.||m==15.)c=skin(m,q,h,p);\n  else if(m==3.){vec3 a=vec3(abs(h.x),h.yz);c=mix(vec3(.028,.012,.02),vec3(.36,.13,.05),smoothstep(.03,-.1,a.y)*.8);vec2 k=vec2(h.x-sign(h.x)*EYX.x,h.y-EYX.y+.015);float w=smoothstep(.036,.026,length(k-vec2(.028,.058)))+smoothstep(.02,.012,length(k-vec2(-.03,-.045)))*.7;em=w*(1.-blink);sp=.6;gs=60.;}\n  else if(m==4.){c=vec3(.05,.02,.03);sp=.7;gs=40.;}\n  else if(m==5.)c=cloth(q);\n  else if(m==9.)c=vec3(.75,.34,.07);\n  else if(m==11.){c=mix(E0,E1,.5+.5*n.y)*.8;sp=.9;gs=50.;em=pow(1.-max(dot(n,-rd),0.),2.)*.35;}\n  else if(m==12.){c=mix(vec3(.10,.26,.07),vec3(.34,.52,.14),smoothstep(0.,.7,q.y));sp=.2;}\n  else if(m==13.){c=mix(vec3(.2,.15,.12),vec3(.46,.36,.26),smoothstep(0.,.8,q.y));}\n  else if(m==7.)c=vec3(.5,.09,.1);\n  else if(m==8.){c=mix(G1,G0,smoothstep(-.14,-.05,p.y+.03*sin(atan(p.x,p.z)*14.)));c*=.92+.08*sin(p.x*9.)*sin(p.z*8.+p.x*3.);sp=.02;}\n  if(m==6.||m==10.){float y=m==6.?.4:clamp((h.z-.5)*.75,0.,1.);float fr=max(dot(n,-rd),0.);col=mix(E0,E1,pow(fr,1.3));col=mix(col,E2,smoothstep(.75,1.,fr)*(1.-y));}\n  else{vec3 L=normalize(vec3(sin(yaw-.65)*1.,1.15,cos(yaw-.65)*1.)),B=normalize(vec3(-sin(yaw-.5),.5,-cos(yaw-.5)));float df=dot(n,L),s=sha(p+n*.012,L),wr=clamp(df*.75+.25,0.,1.);float ao=1.;for(int i=1;i<4;i++){float k=.07*float(i);ao-=(k-map(p+n*k).x)*(1.5/float(i));}ao=clamp(ao,.25,1.);\n   vec3 li=vec3(1.75,1.5,1.22)*wr*mix(.22,1.,s)+vec3(.34,.42,.58)*(.55+.45*n.y)*ao+vec3(.38,.2,.12)*(.5-.5*n.y)*ao;vec3 fp=LP()+pos+vec3(0,bob,0)-p;float fd=dot(fp,fp);li+=E1*LG*max(dot(n,normalize(fp))*.7+.3,0.)/(1.+fd*5.);if(fire>.01)li+=E1*max(n.z*.6+.4,0.)*smoothstep(0.,.2,fire)*smoothstep(1.,.7,fire)*.5;\n   float rim=pow(1.-max(dot(n,-rd),0.),3.);col=c*li*mix(ao,1.,.3);col+=rim*vec3(.55,.62,.75)*.3*ao*(.5+.5*max(dot(n,B),0.)*2.)*(m==8.?.3:1.);col+=sp*pow(max(dot(n,normalize(L-rd)),0.),gs)*s*vec3(1.,.93,.8);col=mix(col,vec3(1.35),clamp(em,0.,1.));}\n  col=mix(bg,col,edge);}\n col+=E0*gl*.55;\n for(int i=0;i<9;i++){float k=float(i),l=fract(T*.16+k*.37);vec2 q=vec2(sin(k*7.3+T*.4)*.95,-.75+l*1.7);col+=E1*.8*smoothstep(.013,.003,length(u-q))*sin(l*3.14)*.8;}\n col=col/(col*.32+.82);O=vec4(pow(clamp(col,0.,1.),vec3(.4545*1.42)),1.);}\n";
const GL_CH={
fire:`#define SNT vec3(.22,.145,.2)
const vec3 EYX=vec3(.245,.015,.452);const float LG=1.;
vec3 toHead(vec3 p){p-=vec3(0,.93,.16);p.yz*=rt(hp);p.xz*=rt(hy);p.xy*=rt(hr);return p-vec3(0,.3,.1);}
vec3 LP(){return tailP(1.)+vec3(0,.3,0);}
vec2 chr(vec3 w){vec3 p=gP(w);float bd=length(p-vec3(0,.95,0))-1.75;if(bd>.4&&fire<.01)return vec2(bd,1.);
 vec3 h=toHead(p),a=vec3(abs(h.x),h.yz),s=vec3(abs(p.x),p.yz);
 float b=el(p-vec3(0,.56,-.06),vec3(.36,.36,.43));b=smin(b,el(p-vec3(0,.66,.16),vec3(.28,.28,.25)),.2);
 vec2 r=vec2(b,1.);
 for(int i=0;i<4;i++){float sx=i%2==0?-1.:1.,z=i<2?.2:-.3,l=i==0?leg.x:i==1?leg.y:i==2?leg.z:leg.w;vec3 hpt=vec3(sx*.2,.42,z),ft=hpt+vec3(sx*.015,-.33*cos(l)+max(0.,-l)*.04,sin(l)*.34);float g=cap(p,hpt,ft,.15,.115);g=smin(g,el(p-ft-vec3(0,-.005,.05),vec3(.125,.09,.155)),.08);float k=smin(r.x,g,.1);r=vec2(k,r.y);}
 // head
 float hd=el(h,vec3(.6,.5,.5));hd=smin(hd,el(a-vec3(.4,-.16,.04),vec3(.27,.23,.25)),.2);
 hd=smin(hd,cap(a,vec3(.5,-.13,.02),vec3(.7,-.18,-.04),.11,.025),.12);
 hd=smin(hd,el(h-vec3(0,-.15,.44),SNT),.15);

#ifndef TIGER
 hd=smin(hd,cap(h,vec3(0,.44,.12),vec3(.05,.63,.2),.1,.02),.1);hd=smin(hd,cap(h,vec3(-.08,.43,.12),vec3(-.15,.56,.2),.08,.02),.08);
#endif

#ifdef TIGER
 float er=smax(el(a-vec3(.4,.4,-.02),vec3(.2,.2,.11)),-el(a-vec3(.4,.4,.1),vec3(.12,.12,.08)),.04);
#else
 vec3 e=a-vec3(.37,.4,-.04);e.xy*=rt(.3);float er=cap(e,vec3(0),vec3(0,.36,0),.2,.035);er=smax(er,-el(e-vec3(0,.1,.2),vec3(.115,.25,.12)),.05);

#endif
 hd=smin(hd,er,.1);
 vec3 hm=h;hm.y-=min(h.x*h.x,.04)*4.5;float mo=el(hm-vec3(0,-.245-jaw*.03,.53),vec3(.085+jaw*.05,.012+jaw*.1,.13));hd=smax(hd,-mo,.02);
 r=vec2(smin(r.x,hd,.07),1.);
 r=U(r,vec2(el(hm-vec3(0,-.255-jaw*.06,.41),vec3(.1,.02+jaw*.055,.12)),7.));
 vec3 ey=a-vec3(.245,.015,.452);ey.xz*=rt(-.42);r=U(r,vec2(el(ey,vec3(.083,mix(.118,.014,blink),.05)),3.));
 r=U(r,vec2(el(h-vec3(0,-.085,.635),vec3(.055,.04,.038)),4.));
 // scarf
 vec3 c=p-vec3(0,.845,.1);c.yz*=rt(-.2);float q=length(vec2(length(c.xz*vec2(1.,1.05))-.285,c.y*.85))-.085;float kn=el(p-vec3(.2,.79,.39),vec3(.085,.08,.07));float sw=sin(T*3.)*.03;
 kn=smin(kn,cap(p,vec3(.2,.78,.4),vec3(.26+sw,.52,.47),.05,.075)+abs(p.z-.45)*.1,.04);r=U(r,vec2(smin(q,kn,.04),5.));
 // tail
 float t=9.;vec3 o=tailP(0.);
#ifdef TIGER
 for(int i=1;i<=5;i++){vec3 n=tailP(float(i)/5.);t=smin(t,cap(p,o,n,.1,.1),.04);o=n;}
#else
for(int i=1;i<=5;i++){float k=float(i)/5.;vec3 n=tailP(k);float rr=.09+.155*sin(min(1.,k*1.05)*2.35);float rp=.09+.155*sin(min(1.,(k-.2)*1.05)*2.35);t=smin(t,cap(p,o,n,rp,rr),.17);o=n;}
#endif
 r=vec2(smin(r.x,t,.09),r.x<t?r.y:(t<r.x?1.:r.y));

#ifdef TIGER
 vec3 f=p-o-vec3(0,.3,0);f.xz*=rt(T*1.5);float z=min(min(cap(f,vec3(.05,.34,0),vec3(-.13,.02,0),.03,.07),cap(f,vec3(-.13,.02,0),vec3(.13,.04,0),.07,.07)),cap(f,vec3(.13,.04,0),vec3(-.05,-.32,0),.07,.02));r=U(r,vec2(z*.9,6.));
 if(fire>.01){float x=9.;vec3 A=vec3(0,-.2,.6);float sd=floor(T*16.);for(int i=0;i<6;i++){float k=float(i+1)/6.;vec3 B=vec3(sin(sd*7.+k*31.)*.2,-.2+cos(sd*5.+k*47.)*.17,.6+k*1.25);x=min(x,cap(h,A,B,.055,.045));if(i==2||i==4)x=min(x,cap(h,B,B+vec3(sin(sd+k*9.)*.34,cos(sd*3.+k)*.3,.2),.035,.008));A=B;}x=mix(.5,x,on());if(x<r.x)r=vec2(x*.85,10.);}
#else
 vec3 f=p-o;f.x+=sin(f.y*6.-T*9.)*.05*smoothstep(0.,.5,f.y);f.z+=cos(f.y*5.-T*7.)*.04*smoothstep(0.,.5,f.y);
 float fl=cap(f,vec3(0,.04,0),vec3(0,.52+sin(T*11.)*.04,-.03),.235,.02);fl=smin(fl,cap(f,vec3(.1,.05,0),vec3(.22,.36+sin(T*8.+1.)*.05,0),.12,.015),.07);fl=smin(fl,cap(f,vec3(-.1,.05,0),vec3(-.2,.28+sin(T*9.+2.)*.05,.03),.12,.015),.07);r=U(r,vec2(fl*.85,6.));
 if(fire>.01){float x=9.;for(int i=0;i<6;i++){float k=fract(fire*1.4+float(i)/6.);float g=(.06+.27*k)*smoothstep(1.,.55,k)*smoothstep(0.,.15,fire)*smoothstep(1.,.8,fire);x=smin(x,length(h-vec3(sin(T*13.+float(i)*2.)*.1*k,-.2+sin(T*11.+float(i)*3.)*.1*k,.65+k*1.02))-g,.16);}if(x<r.x)r=vec2(x*.8,10.);}

#endif
 return r;}
vec3 skin(float m,vec3 q,vec3 h,vec3 p){vec3 c=vec3(.80,.275,.085);bool hh=q.y>.86&&length(h)<.95;float cream=0.;if(hh){float k=h.y+.10-.16*smoothstep(.08,.42,abs(h.x))+.07*smoothstep(.2,.0,abs(h.x));cream=smoothstep(.045,-.045,k)*smoothstep(-.12,.12,h.z);vec3 a=vec3(abs(h.x),h.yz);vec3 e=a-vec3(.37,.4,-.04);e.xy*=rt(.3);
     c=mix(c,vec3(.95,.48,.15),smoothstep(.12,.5,h.y)*smoothstep(.2,.0,abs(h.x))*.8);c=mix(c,vec3(.85,.36,.32),smoothstep(.02,-.04,el(e-vec3(0,.1,.16),vec3(.11,.25,.13))));c=mix(c,vec3(.15,.07,.09),smoothstep(.22,.32,e.y));c=mix(c,vec3(.95,.79,.58),cream);c=mix(c,vec3(.95,.36,.28),.6*smoothstep(.12,.04,length((a-vec3(.43,-.15,.36))*vec3(1,1.5,.6))));}
   else{cream=smoothstep(.05,-.03,length((q-vec3(0,.6,.42))*vec3(1.2,.85,.9))-.24);c=mix(c,vec3(.95,.79,.58),cream);if(abs(q.x)<.42&&q.z>-.55&&q.y<.5)c=mix(c,vec3(.15,.07,.09),smoothstep(.25,.17,q.y-(.0)));vec3 tp=tailP(1.);c=mix(c,vec3(1.,.62,.2),smoothstep(.62,.2,length(q-tp)));}return c;}
vec3 cloth(vec3 q){vec3 c=mix(vec3(.04,.30,.34),vec3(.07,.42,.44),.5+.5*sin(q.y*22.));return mix(c,vec3(.9,.66,.28),smoothstep(.565,.555,q.y)*step(.1,q.x)*smoothstep(.5,.51,q.y));}
`,
ice:`const vec3 EYX=vec3(.185,.05,.325);const float LG=.35;vec3 LP(){return vec3(0,1.75,0);}
vec3 toHead(vec3 p){return hrot(p-vec3(0,.9,0))-vec3(0,.28,.02);}
vec2 chr(vec3 w){vec3 p=gP(w);float bd=length(p-vec3(0,.85,0))-1.2;if(bd>.4&&fire<.01)return vec2(bd,1.);vec3 h=toHead(p);
 float b=el(p-vec3(0,.56,0),vec3(.5,.52,.45));b=smin(b,el(h,vec3(.45,.41,.4)),.22);b=smin(b,el(p-vec3(0,.3,-.45),vec3(.14,.08,.2)),.14);vec2 r=vec2(b,1.);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.,sw=i==0?leg.x:leg.y;vec3 q=p-vec3(s*.44,.82,.02);q.x*=s;q.yz*=rt(sw*.5);q.xy*=rt(-.38-arm*1.9-sin(T*2.4)*.05);r.x=smin(r.x,el(q-vec3(.03,-.22,0),vec3(.075,.29,.16)),.06);
  vec3 f=p-vec3(s*.2,.06+max(0.,sw)*.16,.12+sw*.3);float ft=el(f,vec3(.16,.07,.2));ft=smin(ft,el(f-vec3(.08,0,.13),vec3(.06,.05,.09)),.04);ft=smin(ft,el(f-vec3(-.08,0,.13),vec3(.06,.05,.09)),.04);r=U(r,vec2(ft,9.));}
 r=U(r,vec2(min(el(h-vec3(0,-.055,.41),vec3(.12,.05,.13)),el(h-vec3(0,-.1-jaw*.07,.38),vec3(.09,.035,.1))),9.));if(jaw>.1)r=U(r,vec2(el(h-vec3(0,-.09,.36),vec3(.07,.02+jaw*.04,.09)),7.));
 r=U(r,vec2(eye(h,EYX,vec3(.07,.1,.05)),3.));
 vec3 c=p-vec3(0,.86,.02);c.yz*=rt(-.1);float q=length(vec2(length(c.xz)-.375,c.y*.8))-.085;float sw=sin(T*3.)*.03;q=smin(q,cap(p,vec3(-.22,.82,.4),vec3(-.28+sw,.52,.5),.06,.085)+abs(p.z-.45)*.1,.05);r=U(r,vec2(q,5.));
 float x=oct(h-vec3(0,.5,-.02),.13,2.2);vec3 k=h-vec3(-.15,.42,-.04);k.xy*=rt(-.45);x=min(x,oct(k,.1,1.9));k=h-vec3(.15,.42,-.04);k.xy*=rt(.45);x=min(x,oct(k,.1,1.9));r=U(r,vec2(x-.015,11.));
 if(fire>.01){float z=9.;for(int i=0;i<5;i++){float a=float(i)-2.,t=clamp(fire*1.7-abs(a)*.12,0.,1.);vec3 d=p-vec3(a*.36*(.75+t),1.05+abs(a)*-.06+.25*sin(t*3.14),.55+t*1.05);d.yz*=rt(1.35);d.xy*=rt(a*.22);z=min(z,oct(d,.12*smoothstep(0.,.2,t)*smoothstep(1.,.85,fire)+.001,2.6));}r=U(r,vec2(z-.01,11.));}
 return r;}
vec3 skin(float m,vec3 q,vec3 h,vec3 p){vec3 c=vec3(.085,.17,.27),W=vec3(.90,.92,.90);float a=abs(h.x);float f=min(length((vec2(a,h.y)-vec2(.16,.02))/vec2(1.,1.12))-.215,length((h.xy-vec2(0,-.17))/vec2(1.5,1.))-.16);float b=length((q.xy-vec2(0,.46))/vec2(.86,1.))-.37;float k=h.y>-.3?min(f,b+.03):b;c=mix(c,W,smoothstep(.015,-.015,k)*smoothstep(0.,.08,q.z));c=mix(c,vec3(.95,.45,.42),.6*smoothstep(.085,.03,length((vec3(a,h.yz)-vec3(.29,-.1,.28))*vec3(1,1.4,.5))));return c;}
vec3 cloth(vec3 q){return mix(vec3(.55,.09,.10),vec3(.68,.16,.14),.5+.5*sin(q.y*30.+q.x*9.));}
`,
wood:`const vec3 EYX=vec3(.155,.0,.30);const float LG=.0;vec3 LP(){return vec3(0,2.,0);}
vec3 toHead(vec3 p){return p-vec3(0,.62,.05);}
vec3 toCap(vec3 p){return (hrot(p-vec3(0,.86,0))-vec3(0,.21,-.03))/.86;}
vec2 chr(vec3 w){vec3 p=gP(w);float bd=length(p-vec3(0,.85,0))-1.15;if(bd>.4&&fire<.01)return vec2(bd,1.);vec3 h=toHead(p),c=toCap(p);
 float b=smin(el(p-vec3(0,.42,0),vec3(.4,.34,.37)),el(p-vec3(0,.72,0),vec3(.36,.34,.33)),.2);vec2 r=vec2(b,1.);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.,sw=i==0?leg.x:leg.y;vec3 sh=vec3(s*.33,.5,.06),hd=sh+mix(vec3(s*.14,-.16,.08-sw*.2),vec3(s*.2,.2,.12),arm);r.x=smin(r.x,cap(p,sh,hd,.085,.095),.05);vec3 f=p-vec3(s*.17,.08+max(0.,sw)*.15,.06+sw*.3);r=U(r,vec2(el(f,vec3(.15,.095,.19)),14.));}
 float d=el(c,vec3(.80,.60,.80));d=smax(d,-el(c-vec3(0,-.34,0),vec3(.78,.36,.78)),.09);d=smin(d,el(c-vec3(.06,.5,-.03),vec3(.2,.2,.2)),.25);r=U(r,vec2(d*.78,2.));
 float sw=sin(T*2.6)*.1;vec3 l=c-vec3(.08,.68,-.03);float st=cap(l,vec3(0),vec3(0,.12,0),.03,.022);for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 q=l-vec3(0,.12,0);q.x*=s;q.xy*=rt(-.5+sw*s);q.xz*=rt(.25);float lf=el(q-vec3(.16,.03-q.x*q.x*1.1,0),vec3(.18,.03,.095));st=min(st,lf);}r=U(r,vec2(st*.7,12.));
 r=U(r,vec2(eye(h,EYX,vec3(.062,.092,.045)),3.));vec3 hm=h;hm.y-=min(h.x*h.x,.02)*5.;r=U(r,vec2(el(hm-vec3(0,-.115-jaw*.02,.33),vec3(.05+jaw*.02,.012+jaw*.045,.03)),7.));
 if(fire>.01){float z=9.;for(int i=0;i<7;i++){float a=float(i)/7.*6.28+.4,t=clamp(fire*4.-float(i)*.16,0.,1.)*smoothstep(1.,.85,fire);vec2 o=vec2(sin(a),cos(a))*(.95+.12*sin(float(i)*5.));vec3 q=p-vec3(o.x,-.1,o.y);q.xz*=rt(float(i));q.x-=sin(q.y*4.)*.07;z=smin(z,cap(q,vec3(0),vec3(0,.12+.62*t,0),.1*t+.001,.012),.04);}r=U(r,vec2(z*.8,12.));}
 return r;}
vec3 skin(float m,vec3 q,vec3 h,vec3 p){vec3 C=toCap(q);if(m==14.)return vec3(.26,.14,.08);if(m==2.){vec3 d=normalize(C/vec3(.8,.6,.8));vec3 c=mix(vec3(.46,.065,.06),vec3(.72,.15,.085),smoothstep(-.1,.8,d.y));float s=9.;s=min(s,length(d-normalize(vec3(.35,.55,.8)))-.2);s=min(s,length(d-normalize(vec3(-.6,.4,.7)))-.17);s=min(s,length(d-normalize(vec3(-.12,.95,.35)))-.17);s=min(s,length(d-normalize(vec3(.95,.35,.15)))-.2);s=min(s,length(d-normalize(vec3(-.9,.5,-.25)))-.19);s=min(s,length(d-normalize(vec3(.35,.5,-.85)))-.2);s=min(s,length(d-normalize(vec3(-.35,.3,-.95)))-.15);s=min(s,length(d-normalize(vec3(-.14,.22,1.)))-.1);c=mix(c,vec3(.95,.86,.70),smoothstep(.02,-.01,s));float in_=step(length(C.xz),.74)*smoothstep(.02,-.02,el(C-vec3(0,-.34,0),vec3(.80,.385,.80)));return mix(c,vec3(.80,.66,.48)*(.82+.18*sin(atan(C.x,C.z)*46.)),in_);}
 vec3 c=mix(vec3(.74,.60,.43),vec3(.93,.82,.64),smoothstep(.15,.6,q.y));return mix(c,vec3(.95,.42,.32),.6*smoothstep(.08,.03,length((vec3(abs(h.x),h.yz)-vec3(.235,-.085,.25))*vec3(1,1.4,.5))));}
vec3 cloth(vec3 q){return vec3(.2);}
`,
earth:`const vec3 EYX=vec3(.2,.0,.335);const float LG=.25;vec3 LP(){return vec3(0,1.6,-.3);}
vec3 toHead(vec3 p){p=hrot((p-vec3(0,.5,0))*1.)+vec3(0,.5,0);return p-vec3(0,.92,.02);}
vec2 chr(vec3 w){vec3 p=gP(w);float bd=length(p-vec3(0,.85,0))-1.35;if(bd>.4&&fire<.01)return vec2(bd,1.);vec3 h=toHead(p);float nz=sin(p.x*9.+1.)*sin(p.y*8.)*sin(p.z*9.+2.)*.012;
 vec2 r=vec2(box(h+vec3(0,.04,0),vec3(.52+h.y*-.1,.46,.38),.22)+nz,1.);r.x=smin(r.x,box(h-vec3(0,.16,.33),vec3(.36,.07,.08),.06),.06);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.,sw=i==0?leg.x:leg.y;r=U(r,vec2(box(p-vec3(s*.25,.19+max(0.,sw)*.14,sw*.3),vec3(.19,.2,.21),.11)+nz,15.));
  vec3 q=p-vec3(s*.63,.86,.02);q.x*=s;q.yz*=rt(-sw*.6-arm*2.5);q.xy*=rt(.1);r=U(r,vec2(length(q-vec3(.04,0,0))-.19+nz,15.));r=U(r,vec2(box(q-vec3(.13,-.36,.03),vec3(.2,.24,.2),.13)+nz,1.));}
 float ms=el(h-vec3(0,.40,-.02),vec3(.5,.13,.36));ms=smin(ms,el(h-vec3(.3,.33,.3),vec3(.17,.13,.1)),.1);ms=smin(ms,el(h-vec3(-.36,.28,.28),vec3(.1,.17,.1)),.1);ms+=sin(p.x*26.)*sin(p.y*24.)*sin(p.z*25.)*.012;r=U(r,vec2(ms*.85,14.));
 float g=oct(h-vec3(.16,.62,-.12),.16,2.);vec3 k=h-vec3(-.06,.56,-.15);k.xy*=rt(-.45);g=min(g,oct(k,.12,1.9));k=h-vec3(.38,.52,-.1);k.xy*=rt(.55);g=min(g,oct(k,.1,1.8));r=U(r,vec2(g-.015,11.));
 r=U(r,vec2(eye(h,EYX,vec3(.075,.1,.06)),3.));vec3 hm=h;hm.y-=min(h.x*h.x,.02)*4.;r=U(r,vec2(el(hm-vec3(0,-.15-jaw*.03,.365),vec3(.065+jaw*.03,.013+jaw*.05,.03)),7.));
 if(fire>.01){float z=9.;for(int i=0;i<7;i++){float a=(float(i)-3.)*.42,t=clamp(fire*4.5-abs(float(i)-3.)*.25,0.,1.)*smoothstep(1.,.85,fire);vec3 q=p-vec3(sin(a)*.92,-.15,cos(a)*.92-.08);q.xz*=rt(-a);q.yz*=rt(-.3);z=min(z,cap(q,vec3(0),vec3(0,.12+(.62-abs(a)*.18)*t,0),.15*t+.001,.03*t+.001)+nz);}r=U(r,vec2(z*.85,13.));}
 return r;}
vec3 skin(float m,vec3 q,vec3 h,vec3 p){if(m==14.)return mix(vec3(.10,.22,.07),vec3(.30,.44,.14),.5+.5*sin(q.x*13.)*sin(q.z*12.));vec3 c=mix(vec3(.36,.29,.23),vec3(.56,.46,.35),smoothstep(.1,1.2,q.y));if(m==15.)c*=.74;c*=.93+.07*sin(q.x*21.+sin(q.y*17.)*2.)*sin(q.z*19.+q.y*11.);
 if(m==1.&&abs(q.x)<.55&&q.y>.45){float cr=abs(h.x+.36+.05*sign(sin(h.y*26.)))-.008;cr=max(cr,abs(h.y+.22)-.12);c=mix(c,c*.4,smoothstep(.012,0.,cr)*step(0.,h.z));c=mix(c,vec3(.88,.42,.28),.5*smoothstep(.1,.035,length((vec3(abs(h.x),h.yz)-vec3(.34,-.11,.35))*vec3(1,1.4,.5))));}return c;}
vec3 cloth(vec3 q){return vec3(.2);}
`,
bolt:`#define TIGER
#define SNT vec3(.23,.14,.12)
const vec3 EYX=vec3(.245,.015,.452);const float LG=1.;
vec3 toHead(vec3 p){p-=vec3(0,.93,.16);p.yz*=rt(hp);p.xz*=rt(hy);p.xy*=rt(hr);return p-vec3(0,.3,.1);}
vec3 LP(){return tailP(1.)+vec3(0,.3,0);}
vec2 chr(vec3 w){vec3 p=gP(w);float bd=length(p-vec3(0,.95,0))-1.75;if(bd>.4&&fire<.01)return vec2(bd,1.);
 vec3 h=toHead(p),a=vec3(abs(h.x),h.yz),s=vec3(abs(p.x),p.yz);
 float b=el(p-vec3(0,.56,-.06),vec3(.36,.36,.43));b=smin(b,el(p-vec3(0,.66,.16),vec3(.28,.28,.25)),.2);
 vec2 r=vec2(b,1.);
 for(int i=0;i<4;i++){float sx=i%2==0?-1.:1.,z=i<2?.2:-.3,l=i==0?leg.x:i==1?leg.y:i==2?leg.z:leg.w;vec3 hpt=vec3(sx*.2,.42,z),ft=hpt+vec3(sx*.015,-.33*cos(l)+max(0.,-l)*.04,sin(l)*.34);float g=cap(p,hpt,ft,.15,.115);g=smin(g,el(p-ft-vec3(0,-.005,.05),vec3(.125,.09,.155)),.08);float k=smin(r.x,g,.1);r=vec2(k,r.y);}
 // head
 float hd=el(h,vec3(.6,.5,.5));hd=smin(hd,el(a-vec3(.4,-.16,.04),vec3(.27,.23,.25)),.2);
 hd=smin(hd,cap(a,vec3(.5,-.13,.02),vec3(.7,-.18,-.04),.11,.025),.12);
 hd=smin(hd,el(h-vec3(0,-.15,.44),SNT),.15);

#ifndef TIGER
 hd=smin(hd,cap(h,vec3(0,.44,.12),vec3(.05,.63,.2),.1,.02),.1);hd=smin(hd,cap(h,vec3(-.08,.43,.12),vec3(-.15,.56,.2),.08,.02),.08);
#endif

#ifdef TIGER
 float er=smax(el(a-vec3(.4,.4,-.02),vec3(.2,.2,.11)),-el(a-vec3(.4,.4,.1),vec3(.12,.12,.08)),.04);
#else
 vec3 e=a-vec3(.37,.4,-.04);e.xy*=rt(.3);float er=cap(e,vec3(0),vec3(0,.36,0),.2,.035);er=smax(er,-el(e-vec3(0,.1,.2),vec3(.115,.25,.12)),.05);

#endif
 hd=smin(hd,er,.1);
 vec3 hm=h;hm.y-=min(h.x*h.x,.04)*4.5;float mo=el(hm-vec3(0,-.245-jaw*.03,.53),vec3(.085+jaw*.05,.012+jaw*.1,.13));hd=smax(hd,-mo,.02);
 r=vec2(smin(r.x,hd,.07),1.);
 r=U(r,vec2(el(hm-vec3(0,-.255-jaw*.06,.41),vec3(.1,.02+jaw*.055,.12)),7.));
 vec3 ey=a-vec3(.245,.015,.452);ey.xz*=rt(-.42);r=U(r,vec2(el(ey,vec3(.083,mix(.118,.014,blink),.05)),3.));
 r=U(r,vec2(el(h-vec3(0,-.085,.635),vec3(.055,.04,.038)),4.));
 // scarf
 vec3 c=p-vec3(0,.845,.1);c.yz*=rt(-.2);float q=length(vec2(length(c.xz*vec2(1.,1.05))-.285,c.y*.85))-.085;float kn=el(p-vec3(.2,.79,.39),vec3(.085,.08,.07));float sw=sin(T*3.)*.03;
 kn=smin(kn,cap(p,vec3(.2,.78,.4),vec3(.26+sw,.52,.47),.05,.075)+abs(p.z-.45)*.1,.04);r=U(r,vec2(smin(q,kn,.04),5.));
 // tail
 float t=9.;vec3 o=tailP(0.);
#ifdef TIGER
 for(int i=1;i<=5;i++){vec3 n=tailP(float(i)/5.);t=smin(t,cap(p,o,n,.1,.1),.04);o=n;}
#else
for(int i=1;i<=5;i++){float k=float(i)/5.;vec3 n=tailP(k);float rr=.09+.155*sin(min(1.,k*1.05)*2.35);float rp=.09+.155*sin(min(1.,(k-.2)*1.05)*2.35);t=smin(t,cap(p,o,n,rp,rr),.17);o=n;}
#endif
 r=vec2(smin(r.x,t,.09),r.x<t?r.y:(t<r.x?1.:r.y));

#ifdef TIGER
 vec3 f=p-o-vec3(0,.3,0);f.xz*=rt(T*1.5);float z=min(min(cap(f,vec3(.05,.34,0),vec3(-.13,.02,0),.03,.07),cap(f,vec3(-.13,.02,0),vec3(.13,.04,0),.07,.07)),cap(f,vec3(.13,.04,0),vec3(-.05,-.32,0),.07,.02));r=U(r,vec2(z*.9,6.));
 if(fire>.01){float x=9.;vec3 A=vec3(0,-.2,.6);float sd=floor(T*16.);for(int i=0;i<6;i++){float k=float(i+1)/6.;vec3 B=vec3(sin(sd*7.+k*31.)*.2,-.2+cos(sd*5.+k*47.)*.17,.6+k*1.25);x=min(x,cap(h,A,B,.055,.045));if(i==2||i==4)x=min(x,cap(h,B,B+vec3(sin(sd+k*9.)*.34,cos(sd*3.+k)*.3,.2),.035,.008));A=B;}x=mix(.5,x,on());if(x<r.x)r=vec2(x*.85,10.);}
#else
 vec3 f=p-o;f.x+=sin(f.y*6.-T*9.)*.05*smoothstep(0.,.5,f.y);f.z+=cos(f.y*5.-T*7.)*.04*smoothstep(0.,.5,f.y);
 float fl=cap(f,vec3(0,.04,0),vec3(0,.52+sin(T*11.)*.04,-.03),.235,.02);fl=smin(fl,cap(f,vec3(.1,.05,0),vec3(.22,.36+sin(T*8.+1.)*.05,0),.12,.015),.07);fl=smin(fl,cap(f,vec3(-.1,.05,0),vec3(-.2,.28+sin(T*9.+2.)*.05,.03),.12,.015),.07);r=U(r,vec2(fl*.85,6.));
 if(fire>.01){float x=9.;for(int i=0;i<6;i++){float k=fract(fire*1.4+float(i)/6.);float g=(.06+.27*k)*smoothstep(1.,.55,k)*smoothstep(0.,.15,fire)*smoothstep(1.,.8,fire);x=smin(x,length(h-vec3(sin(T*13.+float(i)*2.)*.1*k,-.2+sin(T*11.+float(i)*3.)*.1*k,.65+k*1.02))-g,.16);}if(x<r.x)r=vec2(x*.8,10.);}

#endif
 return r;}
vec3 skin(float m,vec3 q,vec3 h,vec3 p){vec3 c=vec3(.84,.50,.13),K=vec3(.11,.06,.17),W=vec3(.95,.87,.70);
 if(q.y>.86&&length(h)<.95){vec3 a=vec3(abs(h.x),h.yz);float k=h.y+.1-.16*smoothstep(.08,.42,a.x)+.07*smoothstep(.2,0.,a.x);
  float st=max(smoothstep(.028,.016,abs(a.x-.17+.0*h.y))*step(.2,h.y),smoothstep(.035,.02,a.x)*step(.14,h.y))*step(-.1,h.z);st=max(st,smoothstep(.03,.018,abs(a.y-.02+(a.x-.5)*.35))*step(.45,a.x));st=max(st,smoothstep(.03,.018,abs(a.y+.12+(a.x-.5)*.3))*step(.47,a.x));st=max(st,step(h.z,-.12)*smoothstep(.1,.35,sin(h.y*17.+a.x*2.)));
  c=mix(c,W,smoothstep(.045,-.045,k)*smoothstep(-.12,.12,h.z));c=mix(c,W,smoothstep(.13,.11,length((a-vec3(.2,.17,.42))*vec3(1.,1.5,.4)))*.8);c=mix(c,K,st);c=mix(c,vec3(.85,.40,.36),smoothstep(.02,-.02,el(a-vec3(.4,.4,.1),vec3(.12,.12,.09))));c=mix(c,K,smoothstep(-.05,-.09,h.z)*smoothstep(.3,.36,h.y)*step(.24,a.x));c=mix(c,vec3(.95,.42,.32),.55*smoothstep(.12,.04,length((a-vec3(.43,-.15,.36))*vec3(1,1.5,.6))));}
 else{float cr=smoothstep(.05,-.03,length((q-vec3(0,.6,.42))*vec3(1.2,.85,.9))-.24);c=mix(c,K,smoothstep(.1,.4,sin(q.z*19.+abs(q.x)*3.))*step(.5,q.y)*step(q.z,.16)*(1.-cr));c=mix(c,W,cr);if(q.z<-.5)c=mix(vec3(.84,.50,.13),K,smoothstep(.1,.4,sin(q.y*21.+q.z*9.)));if(abs(q.x)<.42&&q.z>-.55&&q.y<.5)c=mix(c,W,smoothstep(.22,.15,q.y));}
 return c;}
vec3 cloth(vec3 q){return mix(vec3(.22,.10,.42),vec3(.34,.17,.58),.5+.5*sin(q.y*22.));}
`,
water:`const vec3 EYX=vec3(.165,-.03,.395);const float LG=.5;
vec3 hand(float s){float sw=s<0.?leg.x:leg.y;return mix(vec3(s*.56,.50,.14-sw*.26),s>0.?vec3(.58,.98,.34):vec3(-.42,.86,.42),arm);}
vec3 LP(){return hand(1.)+vec3(.02,.95,.04);}
vec3 toHead(vec3 p){return hrot(p-vec3(0,.84,0))-vec3(0,.40,.03);}
vec2 chr(vec3 w){vec3 p=gP(w);float bd=length(p-vec3(0,.95,0))-1.5;if(bd>.4&&fire<.01)return vec2(bd,1.);vec3 h=toHead(p);float wv=sin(atan(p.x,p.z)*7.+T*1.5)*.018*smoothstep(.6,.1,p.y);
 vec3 q0=p;q0.z-=(leg.x*sign(-p.x)+leg.y*sign(p.x))*.1*smoothstep(.5,.1,p.y);float b=cap(q0,vec3(0,.27,0),vec3(0,.74,0),.39,.21)+wv;b=smax(b,-(p.y-.11),.05);vec2 r=vec2(b,2.);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.,sw=i==0?leg.x:leg.y;r=U(r,vec2(el(p-vec3(s*.17,.07+max(0.,sw)*.12,.1+sw*.32),vec3(.12,.085,.18)),14.));vec3 hd=hand(s),sh=vec3(s*.2,.76,.02);r.x=r.x;float sl=cap(p,sh,mix(sh,hd,.84),.095,.15);float bb=smin(r.y==2.?r.x:9.,sl,.06);if(bb<r.x)r=vec2(bb,2.);r=U(r,vec2(length(p-hd)-.095,1.));}
 float cape=el(p-vec3(0,.78,0),vec3(.36,.17,.32));r=U(r,vec2(cape,5.));r=U(r,vec2(length(p-vec3(0,.76,.335))-.055,9.));
 r=U(r,vec2(el(h-vec3(0,-.02,.02),vec3(.47,.43,.43)),1.));
 float hr_=el(h-vec3(.13,.27,.27),vec3(.3,.14,.19));hr_=smin(hr_,el(h-vec3(-.26,.2,.27),vec3(.15,.2,.15)),.05);hr_=smin(hr_,el(vec3(abs(h.x),h.yz)-vec3(.41,-.05,.12),vec3(.08,.26,.13)),.05);r=U(r,vec2(hr_,15.));
 float hd=el(h-vec3(0,.05,-.05),vec3(.58,.56,.54));hd=smin(hd,cap(h,vec3(0,.36,-.3),vec3(0,.40,-.72+sin(T*2.)*.02),.2,.03),.2);hd=smax(hd,-el(h-vec3(0,-.05,.46),vec3(.465,.45,.5)),.07);hd=smax(hd,-(h.y+.47),.06);r=U(r,vec2(hd,5.));
 r=U(r,vec2(eye(h,EYX,vec3(.066,.1,.045)),3.));vec3 hm=h;hm.y-=min(h.x*h.x,.02)*5.;r=U(r,vec2(el(hm-vec3(0,-.19-jaw*.02,.415),vec3(.045+jaw*.02,.011+jaw*.04,.03)),7.));
 vec3 g=p-hand(1.);float sf=cap(g,vec3(0,-.45,0),vec3(.02,.68,.03),.034,.034);vec3 k=g-vec3(.02,.92,.04);float rg=length(vec2(length(k.xy)-.21,k.z))-.035;rg=smax(rg,-(k.y*-1.+.12)*1.,.02);r=U(r,vec2(sf,14.));r=U(r,vec2(max(rg,k.y-.12),9.));float dr=length(k-vec3(0,sin(T*2.4)*.02,0))-.125;dr=smin(dr,cap(k,vec3(0,.08,0),vec3(0,.25+sin(T*2.4)*.02,0),.08,.01),.06);r=U(r,vec2(dr,6.));
 if(fire>.01){float t=clamp(fire*1.25,0.,1.);vec3 c=p-vec3(0,1.02+.2*sin(t*3.14),.75+t*.85);c.xy*=rt(T*5.);float z=length(c)-(.09+.25*smoothstep(0.,.45,fire))*on()+sin(c.x*13.+T*8.)*sin(c.y*12.)*sin(c.z*13.)*.025;for(int i=0;i<3;i++){float a=float(i)*2.09+T*7.;z=smin(z,length(p-vec3(sin(a)*.42,1.02+cos(a)*.42,.62+t*.8))-.075*on(),.12);}r=U(r,vec2(z*.8,10.));}
 return r;}
vec3 skin(float m,vec3 q,vec3 h,vec3 p){if(m==14.)return vec3(.24,.14,.09);if(m==15.)return mix(vec3(.15,.09,.07),vec3(.32,.19,.13),smoothstep(0.,.4,h.y));if(m==2.){vec3 c=mix(vec3(.52,.62,.68),vec3(.80,.85,.84),smoothstep(.1,.8,q.y));c=mix(c,vec3(.78,.55,.2),smoothstep(.012,0.,abs(q.y-.2)-.022));c=mix(c,vec3(.10,.28,.46),smoothstep(.012,0.,abs(q.x)-.075)*step(0.,q.z)*step(.22,q.y));vec3 a=q-hand(sign(q.x));if(length(a)<.17)c=mix(c,vec3(.78,.55,.2),smoothstep(.16,.145,length(a)));return c;}
 vec3 c=vec3(.88,.60,.44);return mix(c,vec3(.92,.34,.28),.5*smoothstep(.1,.035,length((vec3(abs(h.x),h.yz)-vec3(.285,-.135,.32))*vec3(1,1.4,.5))));}
vec3 cloth(vec3 q){vec3 h=toHead(q);vec3 c=mix(vec3(.04,.16,.30),vec3(.09,.29,.45),smoothstep(.6,1.6,q.y));float e=el(h-vec3(0,-.05,.46),vec3(.51,.495,.55));return mix(c,vec3(.78,.55,.2),smoothstep(.025,.0,e)*step(0.,h.y+.46)*step(.1,h.z));}
`};
