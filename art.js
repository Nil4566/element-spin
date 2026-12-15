// Every character is drawn from small parts. To use picture files later, change sprite().
const K='#33203f';
const tri=(p,f)=>`<polygon points="${p}" fill="${f}" stroke="${f}" stroke-width="3" stroke-linejoin="round"/>`;
const pa=(d,f,s)=>`<path d="${d}" fill="${f||'none'}"${s?` stroke="${s[0]}" stroke-width="${s[1]}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const ci=(x,y,r,f,o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o?` opacity="${o}"`:''}/>`;
const el=(x,y,a,b,f,r)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${r?` transform="rotate(${r} ${x} ${y})"`:''}/>`;
const mir=s=>s+`<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
const WOOD='#8a5a35',STEEL='#c9d3df',GOLD='#ffc93c',RED='#e14b4b';
const bolt=(x,y,k,f)=>`<polygon transform="translate(${x} ${y}) scale(${k})" points="4,0 -5,10 0,10 -3,20 7,7 1,7" fill="${f}"/>`;
const leaf=(x,y,r,f)=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0q-8-9 0-18q8 9 0 18" fill="${f}"/>`;
// Parts drawn behind the body. m=main b=belly c=dark l=light accent
const BACK={
 bushy:(m,b)=>pa('M70 78Q98 78 93 48Q90 38 82 46Q84 62 66 68Z',m)+pa('M93 48Q90 38 82 46Q84 51 84 54Q90 54 93 48Z',b),
 tail:(m,b,c)=>pa('M72 78Q96 80 90 56',0,[c,6])+ci(90,55,5,b),
 wings:(m,b,c)=>mir(pa('M32 60Q6 34 4 52Q4 60 10 62Q6 70 16 72Q18 80 34 74Z',c)+pa('M32 62Q14 46 12 56Q14 66 33 70Z',m)),
 bat:(m,b,c)=>mir(pa('M34 62L14 26Q2 40 3 64Q10 56 15 64Q20 58 25 68Q30 64 34 72Z',c)+pa('M32 62L15 34Q9 44 9 56Q16 54 18 60Q24 58 32 66Z',b)),
 halo:()=>`<circle cx="50" cy="48" r="42" fill="none" stroke="${GOLD}" stroke-width="3.5" stroke-dasharray="3 9" stroke-linecap="round"/><circle cx="50" cy="48" r="36" fill="${GOLD}" opacity=".28"/>`,
 cape:(m,b,c)=>pa('M36 58L14 92H86L64 58Z',RED),
 fly:(m,b)=>mir(el(22,48,17,9,'#eaf6ff',28)+el(24,62,13,7,'#cfe8fb',-8)),
 spikes:(m,b,c)=>tri('32,36 24,22 40,30',c)+tri('50,28 50,12 60,28',c)+tri('68,36 78,24 62,30',c),
 shell:(m,b,c)=>el(50,56,36,30,c)+[[30,40],[50,33],[70,40],[20,58],[80,58]].map(p=>el(p[0],p[1],7,6,'#ffffff33')).join(''),
 swirl:(m,b,c)=>ci(66,46,23,c)+pa('M66 46q6-6 9 2q0 11-11 10q-14-3-11-16q6-13 20-8',0,['#f5e3c0',4]),
 long:(m,b,c)=>pa('M28 40Q22 80 30 82H70Q78 80 72 40Z',c),
 fishtail:(m,b,c)=>pa('M44 80Q60 96 74 84Q88 92 92 78Q80 74 72 80Z',c),
 flip:(m,b,c)=>mir(el(21,64,7,15,c,28)),
 lily:(m,b,c)=>el(50,88,40,8,'#3f8f4a'),
 bow:()=>pa('M82 34Q102 60 82 88',0,[WOOD,4])+pa('M82 34L82 88',0,['#fff',1.5])};
const FRONT={
 fox:(m,b,c)=>mir(tri('28,42 24,14 45,33',m)+tri('30,36 28,22 39,33',c)),
 cat:(m,b,c)=>mir(tri('29,42 27,21 44,34',m)+tri('32,36 31,27 39,33',c)),
 bun:(m,b,c)=>mir(el(38,20,7,19,m,-8)+el(38,21,3.5,13,'#ffb6c4',-8)),
 mou:(m,b,c)=>mir(ci(27,37,10,m)+ci(27,37,6,'#ffc7cf')),
 antler:(m,b,c)=>mir(pa('M38 32Q28 22 30 8M32 21L20 16M30 14L38 8',0,[WOOD,4.5])),
 horns:()=>mir(pa('M36 34Q22 30 22 12Q32 18 44 30Z','#fff3d6')),
 crest:(m,b,c)=>pa('M46 36Q36 14 46 20Q48 4 54 18Q66 10 56 36Z',c),
 flame:()=>pa('M50 36Q32 28 44 8Q48 18 52 4Q68 22 50 36Z','#ff6a2b')+pa('M50 35Q41 29 48 18Q58 26 50 35Z',GOLD),
 beak:()=>pa('M43 59Q50 54 57 59Q50 69 43 59Z','#ffab2e'),
 whisk:()=>mir(pa('M30 62L16 59M30 66L17 69',0,[K,1.6])),
 spots:(m,b,c)=>ci(34,40,4,c)+ci(66,42,5,c)+ci(50,36,3.5,c),
 segs:(m,b,c)=>pa('M26 70Q50 82 74 70M30 79Q50 90 70 79',0,[c,2.5]),
 stripes:(m,b,c)=>pa('M50 34V44M41 36L43 43M59 36L57 43M24 60L32 62M76 60L68 62M25 70L32 70M75 70L68 70',0,[K,3.5]),
 stalk:(m,b,c)=>mir(pa('M42 38L36 22',0,[c,3.5])+ci(36,20,4.5,GOLD)),
 glow:()=>ci(50,76,15,'#ffee7a',.9)+ci(50,76,8,'#fffbd6'),
 frog:(m)=>mir(ci(33,36,10,m)+ci(33,35,5.5,'#fff')+ci(33,35,3,K)),
 fin:(m,b,c)=>pa('M38 36Q50 8 64 35Z',c)+mir(pa('M28 64L10 56Q10 72 28 76Z',c)),
 claws:(m,b,c)=>mir(pa('M26 66L14 56',0,[c,5])+ci(13,47,10,c)+tri('13,46 7,34 19,34','#fff6e0')),
 bubbles:()=>ci(14,24,5,'#ffffffaa')+ci(84,18,7,'#ffffffaa')+ci(90,34,3.5,'#ffffffaa'),
 spout:()=>pa('M50 32V18M50 18Q44 6 34 12M50 18Q56 6 66 12',0,['#bfe9ff',5]),
 moonmark:()=>pa('M55 38a8 8 0 1 0 3 12a7 7 0 0 1-3-12Z',GOLD),
 crystal:()=>tri('26,40 18,22 34,32','#c8f3ff')+tri('74,40 84,22 66,32','#8fdcf7')+tri('50,30 44,12 57,14','#e9fbff'),
 sprout:()=>pa('M50 34V22',0,['#3a7432',3.5])+leaf(50,23,-58,'#63b645')+leaf(50,23,58,'#8ad15c'),
 leaves:()=>[-66,-34,0,34,66].map((r,i)=>leaf(50+r*.3,33+Math.abs(r)*.09,r,i%2?'#4d9d3c':'#78c552')).join(''),
 flower:()=>[0,72,144,216,288].map(a=>`<circle cx="70" cy="25" r="4.5" fill="#ff8fb1" transform="rotate(${a} 70 31)"/>`).join('')+ci(70,31,4,GOLD),
 shroom:(m,b,c)=>pa('M16 46Q18 10 50 10Q82 10 84 46Q50 56 16 46Z',RED)+ci(36,28,6,'#fff')+ci(60,22,5,'#fff')+ci(68,38,6,'#fff')+ci(26,42,3.5,'#fff'),
 scarf:()=>pa('M27 70Q50 80 73 70V77Q50 87 27 77Z',RED)+pa('M62 78L66 94L74 91L70 76Z',RED),
 crown:()=>tri('33,28 31,10 42,19 50,6 58,19 69,10 67,28',GOLD)+ci(50,21,3,RED),
 wizard:()=>pa('M18 32Q50 22 82 32Q50 40 18 32ZM32 30L54 2L68 30Z','#4d2a5c')+ci(52,20,3.5,GOLD),
 chef:()=>pa('M34 30V20Q22 18 28 8Q36 0 43 6Q50-1 57 6Q68 0 72 9Q77 18 66 20V30Z','#fff',['#d9d4de',1.5]),
 hood:(m,b,c)=>pa('M26 52Q22 14 50 12Q78 14 74 52L69 50Q70 28 50 27Q30 28 31 50Z',c),
 helm:(m,b,c)=>pa('M28 42Q27 17 50 17Q73 17 72 42L64 38H36Z',STEEL,['#8593a5',2])+pa('M50 17Q52 4 66 6Q60 14 54 18Z',RED),
 miner:()=>pa('M27 35Q28 14 50 14Q72 14 73 35Z',GOLD)+pa('M24 35H76',0,['#d99a12',5])+ci(50,25,6,'#fffbe0'),
 pirate:()=>pa('M20 34Q30 8 50 12Q70 8 80 34Q50 24 20 34Z',K)+ci(50,21,4,'#fff')+pa('M34 44H48',0,[K,9]),
 straw:()=>pa('M14 34Q50 22 86 34Q50 44 14 34ZM32 32Q34 12 50 12Q66 12 68 32Z','#f0cf7a')+pa('M32 31Q50 25 68 31',0,[RED,4]),
 cap:()=>pa('M30 32Q30 14 50 14Q70 14 70 32Z','#ff8fb1')+pa('M30 33H80',0,['#e0668d',5]),
 tophat:()=>pa('M34 28V8H66V28ZM24 28H76V33H24Z',K)+pa('M34 24H66',0,[RED,4]),
 band:()=>pa('M31 35Q50 29 69 35',0,['#fff',5])+pa('M69 35L80 30M69 36L79 41',0,['#fff',4]),
 ninja:(m,b,c)=>pa('M29 40Q29 20 50 20Q71 20 71 40L69 38H31ZM31 50H69Q66 63 50 63Q34 63 31 50Z',c)+pa('M71 34L84 28M71 36L83 40',0,[GOLD,4]),
 spiky:(m,b,c)=>tri('30,42 22,22 36,27 38,10 48,22 58,8 61,24 78,20 70,42 60,32 40,32',c),
 long:(m,b,c)=>pa('M28 46Q26 19 50 19Q74 19 72 46Q68 32 54 28Q42 36 28 46Z',c),
 short:(m,b,c)=>pa('M30 42Q28 20 50 20Q72 20 70 42Q62 30 50 33Q38 30 30 42Z',c),
 beard:()=>pa('M33 50Q34 74 50 78Q66 74 67 50Q58 58 50 55Q42 58 33 50Z','#f1ece4'),
 antenna:()=>pa('M50 30V14',0,[K,3.5])+ci(50,12,6,RED),
 gloves:()=>ci(20,66,11,RED)+ci(80,66,11,RED)+ci(17,62,3,'#ffb0a6')+ci(77,62,3,'#ffb0a6'),
 bolt:()=>bolt(14,22,1.3,GOLD)+bolt(86,20,1.3,GOLD),
 torch:()=>pa('M82 86V56',0,[WOOD,6])+pa('M82 56Q68 48 78 30Q82 38 86 26Q98 44 82 56Z','#ff6a2b')+ci(82,48,5,GOLD),
 sword:()=>pa('M82 74L90 26',0,[STEEL,7])+pa('M74 71L89 75',0,[GOLD,5])+pa('M81 75L79 87',0,[WOOD,5]),
 hammer:()=>pa('M82 88V46',0,[WOOD,6])+`<rect x="66" y="32" width="32" height="18" rx="3" fill="#7d8794"/>`,
 staff:(m,b,c)=>pa('M84 90V36',0,[WOOD,5])+ci(84,30,9,c)+ci(81,27,3,'#fff'),
 ladle:()=>pa('M82 86V42',0,[STEEL,5])+pa('M72 36H92Q92 48 82 48Q72 48 72 36Z','#9aa6b5'),
 cone:()=>tri('82,82 74,60 90,60','#e2a85c')+ci(82,54,9,'#ff9fbd')+ci(82,43,7,'#fff6de'),
 shovel:()=>pa('M84 34V70',0,[WOOD,5])+pa('M75 68H93V80Q84 92 75 80Z','#9aa6b5'),
 pick:()=>pa('M82 88V40',0,[WOOD,5])+pa('M62 46Q82 28 98 48',0,['#9aa6b5',7]),
 wrench:()=>pa('M82 84V50',0,['#9aa6b5',7])+pa('M74 36V46H90V36',0,['#9aa6b5',6]),
 rod:()=>pa('M78 86L92 18',0,[WOOD,4])+pa('M92 18V54',0,['#fff',1.5])+ci(92,57,4,RED)};
const face=(y,sp=10,beak)=>el(50-sp,y,3.6,4.6,K)+el(50+sp,y,3.6,4.6,K)+ci(51.4-sp,y-1.8,1.4,'#fff')+ci(51.4+sp,y-1.8,1.4,'#fff')+(beak?'':pa(`M46 ${y+6}Q50 ${y+10} 54 ${y+6}`,0,[K,2]));
const BASE={
 ani:(m,b,c,P)=>el(40,87,7,4.5,c)+el(60,87,7,4.5,c)+el(50,61,28,27,m)+el(50,72,17,14,b)+pa('M30 78Q50 98 70 78Q64 88 50 88Q36 88 30 78Z','#33203f1f')+el(38,43,8,4,'#ffffff55',-25)+face(54,11,P.includes('beak')),
 hum:(m,b,c)=>el(42,89,7,4,K)+el(58,89,7,4,K)+pa('M36 58Q24 80 27 88Q50 94 73 88Q76 80 64 58Z',m)+pa('M44 60H56L58 90H42Z','#ffffff3d')+pa('M30 76Q50 82 70 76',0,[c,3.5])+mir(ci(27,74,5,'#ffd9bd'))+ci(50,42,21,'#ffe0c7')+face(46,9),
 blk:(m,b,c)=>`<rect x="32" y="78" width="13" height="13" rx="4" fill="${c}"/><rect x="55" y="78" width="13" height="13" rx="4" fill="${c}"/><rect x="10" y="50" width="16" height="28" rx="7" fill="${c}"/><rect x="74" y="50" width="16" height="28" rx="7" fill="${c}"/><rect x="24" y="30" width="52" height="53" rx="13" fill="${m}"/><rect x="33" y="62" width="34" height="13" rx="5" fill="${b}"/><path d="M28 40Q30 34 40 34" stroke="#ffffff77" stroke-width="4" fill="none" stroke-linecap="round"/>`+face(48,11),
 snow:(m,b,c)=>ci(50,70,21,m)+el(50,82,17,7,'#33203f18')+ci(50,44,17,m)+pa('M30 68L12 56M70 68L88 56',0,[WOOD,4])+ci(50,82,2.4,K)+face(43,7)+tri('50,47 50,51 60,50','#ff9a3d'),
 jelly:(m,b,c)=>[30,40,50,60,70].map((x,i)=>pa(`M${x} 56q${i%2?7:-7} 10 0 18t0 16`,0,[i%2?c:m,5])).join('')+pa('M18 58Q16 18 50 16Q84 18 82 58Q74 64 66 58Q58 64 50 58Q42 64 34 58Q26 64 18 58Z',m)+el(36,30,9,5,'#ffffff77',-30)+face(44,11),
 tree:(m,b,c)=>pa('M34 90Q42 74 38 50H62Q58 74 66 90Q50 84 34 90Z',m)+ci(28,38,18,'#4d9d3c')+ci(72,38,18,'#4d9d3c')+ci(50,26,22,'#6cbb4a')+ci(42,18,6,'#96d86c')+face(62,7)};
function sprite(id,cls=''){if(MODEL.has(id))return `<img class="sp face ${cls}" src="faces/${id}.webp" alt="" draggable="false">`;const c=BY[id],e=EL[c.el],[k,...P]=c.art.split(' '),m=c.col||e.a,a=[m,e.b,e.c,P];
 return `<svg class="sp ${cls}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="93" rx="30" ry="4.5" fill="#33203f2e"/>${P.map(p=>BACK[p]?.(...a)||'').join('')}${BASE[k](...a)}${P.map(p=>FRONT[p]?.(...a)||'').join('')}</svg>`}
const elIcon=(e,s=22)=>{const g={fire:pa('M12 21Q3 18 7 9Q10 12 11 3Q22 11 17 18Q15 21 12 21Z','#fff'),ice:pa('M12 3V21M4.200 7.500L19.800 16.500M4.200 16.500L19.800 7.500',0,['#fff',2.6]),wood:pa('M5 19Q3 5 19 5Q20 20 7 17M5 20L13 11','#fff',[EL.wood.c,1.6]),earth:pa('M3 19L10 6L14 12L16 9L21 19Z','#fff'),bolt:pa('M14 2L5 13H11L9 22L19 10H13Z','#fff'),water:pa('M12 3Q20 12 19 16Q17 21 12 21Q7 21 5 16Q4 12 12 3Z','#fff')}[e];
 return `<svg class="eli" width="${s}" height="${s}" viewBox="-3 -3 30 30" role="img" aria-label="${L(EL[e].n)}"><circle cx="12" cy="12" r="14.500" fill="${EL[e].c}"/><g transform="translate(2.400 2.400) scale(.8)">${g}</g></svg>`};
const ITART={sword:FRONT.sword(),bow:BACK.bow(),fang:pa('M66 30H98L94 42Q92 74 80 86Q70 70 68 42Z','#f0dfb4')+pa('M64 26H100V38H64Z',RED),rune:FRONT.staff(0,0,'#9440d8'),star:pa('M82 74L90 26',0,[GOLD,8])+pa('M72 70L91 76',0,[RED,6])+pa('M81 76L79 88',0,[WOOD,5])};
function itemArt(id){const g={...ITART,leather:pa('M30 24L42 18Q50 26 58 18L70 24L64 80H36Z','#b5713b')+pa('M50 26V78',0,['#774b2a',3]),iron:pa('M28 22Q50 12 72 22V48Q70 76 50 86Q30 76 28 48Z',STEEL)+pa('M50 18V84M29 46H71',0,['#8593a5',5]),spike:tri('28,30 14,20 30,44','#8593a5')+tri('72,30 86,20 70,44','#8593a5')+pa('M30 24Q50 14 70 24L64 82H36Z','#59677a')+tri('50,34 42,56 58,56',STEEL),bubble:ci(50,50,32,'#8ed4ff')+ci(38,36,8,'#fff',.8)+ci(62,64,5,'#fff',.6),royal:pa('M26 20Q50 8 74 20V48Q72 78 50 90Q28 78 26 48Z',GOLD)+pa('M34 27Q50 19 66 27V48Q64 68 50 77Q36 68 34 48Z',RED),feather:pa('M22 84Q34 24 78 14Q84 58 36 68Z','#bfe9ff')+pa('M20 88L66 28',0,['#4a9cc9',4]),clover:ci(38,36,15,'#57b347')+ci(62,36,15,'#57b347')+ci(38,58,15,'#6cc95a')+ci(62,58,15,'#6cc95a')+pa('M50 50Q52 76 62 88',0,['#3a7432',5]),bell:pa('M22 70Q32 62 32 42Q34 20 50 20Q66 20 68 42Q68 62 78 70Z',GOLD)+ci(50,77,8,'#b87a0a')+ci(50,17,5,'#b87a0a'),prism:tri('50,14 18,74 50,64','#ff8fb1')+tri('50,14 82,74 50,64','#8fdcf7')+tri('18,74 82,74 50,64',GOLD),ash:pa('M26 50H74Q76 86 50 86Q24 86 26 50Z','#6b4a7a')+FRONT.flame().replace('<path','<path transform="translate(0 16)"').replace(/<path d="M50 35/,'<path transform="translate(0 16)" d="M50 35')}[id];
 return `<svg class="ia" viewBox="${IT[id].s==='w'?'52 18 60 76':'8 8 84 84'}" aria-hidden="true">${g}</svg>`}
// Battle backdrops: forest, sunken city, sky city, tower
function scene(z){const S=(a,b,x)=>`<svg class="scene" viewBox="0 0 800 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky${z}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="520" fill="url(#sky${z})"/>${x}</svg>`;
 const tr=(x,y,k,f,g)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0L-5-90H7L11 0Z" fill="#6b4630"/><circle cx="-30" cy="-100" r="38" fill="${f}"/><circle cx="32" cy="-104" r="40" fill="${f}"/><circle cx="0" cy="-140" r="46" fill="${g}"/></g>`;
 const cl=(x,y,k,o=1)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff" opacity="${o}"><circle cx="-40" r="26"/><circle cx="-6" cy="-16" r="36"/><circle cx="36" cy="-4" r="28"/><rect x="-64" y="2" width="128" height="24" rx="12"/></g>`;
 const tw=(x,y,w,h,f,g)=>`<g transform="translate(${x} ${y})"><rect y="${-h}" width="${w}" height="${h}" fill="${f}"/><rect x="${w*.66}" y="${-h}" width="${w*.34}" height="${h}" fill="#33203f22"/><path d="M-8 ${-h}Q${w/2} ${-h-w*1.100} ${w+8} ${-h}Z" fill="${g}"/><path d="M${w*.28} ${-h*.45}v-18a${w*.14} ${w*.14} 0 0 1 ${w*.28} 0v18Z" fill="#33203f66"/></g>`;
 if(z===0)return S('#bfeaf0','#f3f7c8',ci(640,90,44,'#fff6bd')+cl(180,90,.9,.8)+pa('M0 300Q200 190 400 280T800 250V520H0Z','#a5d58a')+[60,190,330,520,660,770].map((x,i)=>tr(x,330+i%2*14,.75,'#6fb65c','#86c96e')).join('')+pa('M0 350Q220 300 430 350T800 335V520H0Z','#7fc063')+tr(40,430,1.300,'#418d49','#55a557')+tr(764,424,1.350,'#418d49','#55a557')+pa('M0 440Q300 400 800 440V520H0Z','#5ea650'));
 if(z===1)return S('#4fb6d8','#164b86',[120,330,560].map(x=>`<polygon points="${x},0 ${x+70},0 ${x+10},520 ${x-130},520" fill="#ffffff16"/>`).join('')+tw(90,420,70,180,'#4b93b8','#3b7aa5')+tw(250,420,96,250,'#579fc0','#4286ad')+tw(470,420,80,200,'#4b93b8','#3b7aa5')+tw(620,420,110,270,'#579fc0','#4286ad')+pa('M0 400Q250 360 480 400T800 385V520H0Z','#2f76a4')+[40,70,740,700].map((x,i)=>pa(`M${x} 460q-22-40 0-80t0-80`,0,[i%2?'#3fb08c':'#2c8f7a',12])).join('')+pa('M0 450Q360 410 800 455V520H0Z','#d9c68e')+[[200,120,8],[222,86,5],[600,170,9],[580,130,5],[400,70,6]].map(p=>ci(...p,'#ffffff77')).join(''));
 if(z===2)return S('#ff9f7a','#ffe3a8',ci(400,240,90,'#fff2c4')+cl(120,120,1,.7)+cl(690,90,1.100,.7)+tw(150,400,60,190,'#d8809a','#8f4d8e')+tw(240,400,84,260,'#e8959f','#a2588f')+tw(500,400,90,280,'#e8959f','#a2588f')+tw(612,400,62,180,'#d8809a','#8f4d8e')+pa('M90 396H720Q640 480 400 490Q170 480 90 396Z','#b9688f')+[0,110,230,350,470,590,700,800].map((x,i)=>cl(x,440+i%2*16,1.500)).join('')+`<rect y="455" width="800" height="65" fill="#fff"/>`);
 return S('#2b1d55','#8b4a94',[...Array(26)].map((_,i)=>ci(i*211%800,i*97%260,1.500+i%3,'#fff',.8)).join('')+ci(620,100,46,'#ffe9b0')+tw(320,470,160,350,'#5b3a7d','#3e2762')+tw(120,470,80,200,'#4a2f6e','#33215a')+tw(610,470,90,230,'#4a2f6e','#33215a')+pa('M0 440Q400 400 800 440V520H0Z','#3a2459'))}
