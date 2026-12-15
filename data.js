// All game data lives here. Text is always [English, Thai].
const ELS=['fire','ice','wood','earth','bolt','water'];
const EL={
 fire:{n:['Fire','ไฟ'],b:'#ffe0ac',c:'#b93420'},
 ice:{n:['Ice','น้ำแข็ง'],b:'#ffffff',bg:'#c3e6f5',c:'#2f7fae'},
 wood:{n:['Wood','ไม้'],b:'#eaf6bf',c:'#3a7432'},
 earth:{n:['Earth','ดิน'],b:'#f5e3c0',c:'#774b2a'},
 bolt:{n:['Lightning','สายฟ้า'],b:'#ffe873',c:'#5535a8'},
 water:{n:['Water','น้ำ'],b:'#dcf3ff',c:'#1f57a0'}};
// In this circle each element beats the next two.
const beats=(x,y)=>{const d=(ELS.indexOf(y)-ELS.indexOf(x)+6)%6;return d===1||d===2};
const elMul=(x,y)=>beats(x,y)?1.5:beats(y,x)?.75:1;
const RAR=[
 {n:['Common','ธรรมดา'],p:45,m:1,c:'#8d93a1',sh:1,cost:10},
 {n:['Uncommon','ไม่ธรรมดา'],p:28,m:1.1,c:'#2f9e57',sh:2,cost:20},
 {n:['Rare','หายาก'],p:16,m:1.2,c:'#2b74dd',sh:5,cost:50},
 {n:['SR','SR'],p:7.5,m:1.35,c:'#9440d8',sh:15,cost:120},
 {n:['SSR','SSR'],p:3,m:1.5,c:'#d98a00',sh:40,cost:250},
 {n:['UR','UR'],p:.5,m:1.7,c:'#e0257a',sh:100,cost:600}];
const ROLE={A:{n:['Attacker','โจมตี'],s:[100,30,10,12]},T:{n:['Tank','แทงก์'],s:[160,18,22,8]},S:{n:['Support','ซัพพอร์ต'],s:[120,20,14,10]}};
// to: one|all enemies. team / self: effects on allies.
const SK={
 strike:{n:['Power Strike','ฟาดหนัก'],to:'one',pow:2,cd:3},
 sweep:{n:['Wide Sweep','กวาดรอบวง'],to:'all',pow:1.1,cd:3},
 burn:{n:['Scorch','เผาเกรียม'],to:'one',pow:1.3,burn:3,cd:3},
 freeze:{n:['Deep Freeze','แช่แข็ง'],to:'one',pow:1.1,stun:1,cd:4},
 pierce:{n:['Piercing Shot','ยิงทะลุเกราะ'],to:'one',pow:1.7,pierce:1,cd:3},
 drain:{n:['Life Drain','ดูดพลังชีวิต'],to:'one',pow:1.5,drain:.6,cd:3},
 guard:{n:['Stand Guard','ยืนปกป้อง'],self:{shield:.25,taunt:2},cd:3},
 mend:{n:['Mend','รักษา'],team:{heal:.2},cd:3},
 cheer:{n:['Cheer','ปลุกใจ'],team:{up:.25},cd:3},
 ward:{n:['Clear Ward','ม่านคุ้มภัย'],team:{shield:.13,cleanse:1},cd:3},
 sun:{n:['Solar Flare','เปลวสุริยะ'],to:'all',pow:1.4,burn:3,cd:4},
 phoenix:{n:['Rebirth','คืนชีพ'],team:{revive:.4,heal:.2,up:.2},cd:5},
 queen:{n:['Endless Winter','เหมันต์ไม่สิ้นสุด'],to:'all',pow:.9,stun:1,cd:5},
 zero:{n:['Absolute Zero','ศูนย์องศาสัมบูรณ์'],to:'all',pow:1.3,stun:1,cd:5},
 bloom:{n:['Full Bloom','บุปผาบานสะพรั่ง'],team:{heal:.35,cleanse:1},cd:3},
 world:{n:['Roots of the World','รากแห่งโลก'],team:{shield:.2,heal:.15},self:{taunt:2},cd:4},
 giant:{n:['Ancient Stomp','กระทืบบรรพกาล'],to:'all',pow:1.3,self:{shield:.3,taunt:2},cd:4},
 land:{n:['Raise the Land','ยกแผ่นดิน'],to:'all',pow:1.8,down:.3,self:{shield:.3,taunt:2},cd:4},
 storm:{n:['Eye of the Storm','ใจกลางพายุ'],to:'one',pow:3.2,pierce:1,cd:4},
 thunder:{n:['Heavenly Thunder','อัสนีสวรรค์'],to:'rand',hits:5,pow:1,pierce:1,cd:4},
 ocean:{n:['Tide of Grace','คลื่นแห่งเมตตา'],to:'all',pow:1,team:{heal:.22},cd:4},
 moon:{n:['Swallow the Moon','กลืนจันทรา'],to:'all',pow:1.5,drain:.5,team:{shield:.18},cd:4}};
// [rarity, English, Thai, role, skill, drawing parts, body colour?]
const ROWS={
fire:[[0,'Ember Fox','จิ้งจอกถ่าน','A','burn'],[0,'Torch Kid','เด็กคบเพลิง','S','cheer'],[0,'Flame Chick','ลูกไก่ไฟ','T','guard'],
 [1,'Lava Gecko','กิ้งก่าลาวา','T','guard'],[1,'Wok Chef','พ่อครัวไฟแรง','S','mend'],
 [2,'Blaze Swordsman','นักดาบเพลิง','A','strike'],[2,'Blacksmith','ช่างตีเหล็ก','T','guard'],
 [3,'Flame Witch','แม่มดเพลิง','A','sweep'],[4,'Sun Dragon','มังกรสุริยะ','A','sun'],[5,'Eternal Phoenix','ฟีนิกซ์นิรันดร์','S','phoenix']],
ice:[[0,'Snow Penguin','เพนกวินหิมะ','T','guard'],[0,'Frost Bunny','กระต่ายน้ำค้าง','A','strike'],[0,'Snow Doll','ตุ๊กตาหิมะ','S','ward'],
 [1,'Seal Pup','แมวน้ำ','T','guard'],[1,'Ice Cream Seller','คนขายไอติม','S','mend'],
 [2,'Winter Archer','นักธนูเหมันต์','A','pierce'],[2,'Ice Knight','อัศวินน้ำแข็ง','T','freeze'],
 [3,'Polar Wolf','หมาป่าขั้วโลก','A','freeze'],[4,'Snow Queen','ราชินีหิมะ','A','queen'],[5,'Zero Dragon','มังกรศูนย์องศา','A','zero']],
wood:[[0,'Little Mushroom','เห็ดน้อย','S','mend'],[0,'Leaf Deer','กวางใบไม้','A','strike'],[0,'Tea Worm','หนอนใบชา','T','guard'],
 [1,'Lily Frog','กบใบบัว','T','drain'],[1,'Gardener','คนสวน','S','mend'],
 [2,'Forest Hunter','พรานป่า','A','pierce'],[2,'Herbalist','หมอสมุนไพร','S','ward'],
 [3,'Dryad','นางไม้','A','drain'],[4,'Verdant Goddess','เทพพฤกษา','S','bloom'],[5,'World Tree','ต้นไม้โลก','T','world']],
earth:[[0,'Digger Mole','ตุ่นนักขุด','A','strike'],[0,'Stone Turtle','เต่าหิน','T','guard'],[0,'Pebble Snail','หอยทากกรวด','S','ward'],
 [1,'Armadillo','อาร์มาดิลโล','T','guard'],[1,'Miner','คนงานเหมือง','A','pierce'],
 [2,'Golem','โกเลม','T','sweep'],[2,'Mountain Boxer','นักมวยภูผา','A','strike'],
 [3,'Clay General','แม่ทัพดินเผา','T','sweep'],[4,'Ancient Giant','ยักษ์บรรพกาล','T','giant'],[5,'Continent Maker','ผู้สร้างทวีป','T','land']],
bolt:[[0,'Static Mouse','หนูประจุ','A','strike'],[0,'Spark Bird','นกสายฟ้า','A','pierce'],[0,'Firefly','หิ่งห้อย','S','cheer'],
 [1,'Electric Eel','ปลาไหลไฟฟ้า','T','guard'],[1,'Mini Robot','หุ่นยนต์จิ๋ว','T','guard'],
 [2,'Thunder Ninja','นินจาอัสนี','A','strike'],[2,'Electrician','วิศวกรไฟฟ้า','S','cheer'],
 [3,'Thunder Tiger','เสืออัสนี','A','sweep'],[4,'Storm Lord','จ้าวพายุ','A','storm'],[5,'Thunder God','เทพอัสนีบาต','A','thunder']],
water:[[0,'Bubble Crab','ปูฟองสบู่','T','guard'],[0,'Jellyfish','แมงกะพรุน','S','mend'],[0,'Goldfish','ปลาทอง','A','strike'],
 [1,'River Otter','นากแม่น้ำ','A','drain'],[1,'Fisher','ชาวประมง','S','mend'],
 [2,'Pirate','โจรสลัด','A','sweep'],[2,'Tide Priest','นักบวชธารา','S','mend'],
 [3,'Mermaid','นางเงือก','S','cheer'],[4,'Ocean Goddess','เทพีมหาสมุทร','S','ocean'],[5,'Moon Whale','วาฬกลืนจันทรา','T','moon']]};
const CH=ELS.flatMap(el=>ROWS[el].map((r,i)=>({id:el+i,el,r:r[0],n:[r[1],r[2]],role:r[3],sk:r[4]})));
// Bows, staffs, spells and breath reach the back row. Everyone else fights up close.
const RANGED='fire7 fire8 fire9 ice5 ice8 ice9 wood0 wood5 wood6 wood7 wood8 bolt1 bolt2 bolt8 bolt9 water6 water7 water8'.split(' ');
CH.forEach(c=>c.range=RANGED.includes(c.id)?'ranged':'melee');
const RANGE={melee:['Melee','ตีใกล้'],ranged:['Ranged','ตีไกล']},ROWN=[['Front row','แถวหน้า'],['Back row','แถวหลัง']];
const BY=Object.fromEntries(CH.map(c=>[c.id,c]));
const BOSS=[
 {id:'b0',el:'wood',n:['Elder Mushroom','เห็ดผู้เฒ่า'],role:'T',sk:'sun',r:3,range:'ranged'},
 {id:'b1',el:'ice',n:['Frost Emperor','จักรพรรดิเหมันต์'],role:'S',sk:'queen',r:4,range:'melee'},
 {id:'b2',el:'bolt',n:['Storm Tiger','พยัคฆ์พายุ'],role:'A',sk:'thunder',r:5,range:'melee'}];
BOSS.forEach(b=>BY[b.id]=b);
const ZONE=[{n:['Whisper Forest','ป่ากระซิบ']},{n:['Sunken City','เมืองใต้น้ำ']},{n:['Sky City','เมืองลอยฟ้า']},{n:['Endless Tower','หอคอยไร้สิ้นสุด']}];
const STAGE=[['wood0'],['wood1','earth0'],['earth1','wood3'],['wood4','earth4','wood5'],['wood2','b0'],
 ['water0','ice1'],['water2','ice0','water1'],['ice3','water3','ice4'],['water5','ice5','water6'],['ice6','b1'],
 ['bolt1','fire0','bolt2'],['fire3','bolt5','fire4'],['bolt4','fire5','bolt6'],['fire6','bolt7','fire7'],['fire8','b2','bolt6']];
// m = stat bonuses in percent unless noted. spd is flat.
const SLOTN={w:['Weapon','อาวุธ'],a:['Armor','เกราะ'],c:['Charm','เครื่องราง']};
const ITEMS=[
 {id:'sword',s:'w',q:0,n:['Training Sword','ดาบฝึกหัด'],m:{atk:8}},
 {id:'bow',s:'w',q:0,n:['Hunter Bow','ธนูนายพราน'],m:{atk:5,crit:6}},
 {id:'fang',s:'w',q:1,n:['Bat Fang','เขี้ยวค้างคาว'],m:{atk:8,ls:10}},
 {id:'rune',s:'w',q:1,n:['Rune Wand','คทารูน'],m:{atk:6,sk:20}},
 {id:'star',s:'w',q:2,n:['Star Blade','ดาบดารา'],m:{atk:20,crit:10}},
 {id:'leather',s:'a',q:0,n:['Leather Vest','เสื้อหนัง'],m:{hp:10}},
 {id:'iron',s:'a',q:0,n:['Iron Plate','เกราะเหล็ก'],m:{def:18}},
 {id:'spike',s:'a',q:1,n:['Spiked Mail','เกราะหนาม'],m:{hp:8,refl:18}},
 {id:'bubble',s:'a',q:1,n:['Bubble Cloak','ผ้าคลุมฟองสบู่'],m:{hp:6,sh:15}},
 {id:'royal',s:'a',q:2,n:['Royal Guard','เกราะราชองครักษ์'],m:{hp:22,def:20}},
 {id:'feather',s:'c',q:0,n:['Swift Feather','ขนนกว่องไว'],m:{spd:3}},
 {id:'clover',s:'c',q:0,n:['Lucky Clover','โคลเวอร์นำโชค'],m:{crit:9}},
 {id:'bell',s:'c',q:1,n:['Healer Bell','กระดิ่งผู้รักษา'],m:{heal:30,hp:6}},
 {id:'prism',s:'c',q:1,n:['Element Prism','ปริซึมธาตุ'],m:{adv:25}},
 {id:'ash',s:'c',q:2,n:['Phoenix Ash','เถ้าฟีนิกซ์'],m:{hp:8,rev:40}}];
const IT=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const QUAL=[{c:'#8d93a1',p:60,sell:30},{c:'#2b74dd',p:30,sell:60},{c:'#d98a00',p:10,sell:150}];
const BUFF=[
 {id:'atk',m:{atk:5},n:['Sharp Edge','คมกล้า']},{id:'hp',m:{hp:6},n:['Big Heart','ใจแกร่ง']},{id:'def',m:{def:7},n:['Thick Skin','หนังหนา']},
 {id:'spd',m:{spd:1},n:['Light Feet','เท้าเบา']},{id:'crit',m:{crit:3},n:['Keen Eye','ตาไว']},{id:'sk',m:{sk:7},n:['Deep Focus','สมาธิลึก']},
 {id:'sh',m:{sh:4},n:['First Guard','ตั้งการ์ดก่อน']},{id:'ls',m:{ls:2},n:['Second Wind','ฮึดสู้']},{id:'adv',m:{adv:6},n:['Element Sage','ปราชญ์แห่งธาตุ']},
 {id:'heal',m:{heal:10},n:['Warm Hands','มืออุ่น']},{id:'coin',m:{coin:8},n:['Gold Nose','จมูกทอง']}];
const MOD={atk:['ATK','พลังโจมตี'],hp:['HP','พลังชีวิต'],def:['DEF','พลังป้องกัน'],spd:['Speed','ความเร็ว'],crit:['Crit chance','โอกาสคริติคอล'],ls:['Life steal','ดูดเลือด'],sk:['Skill damage','ดาเมจสกิล'],refl:['Reflect damage','สะท้อนดาเมจ'],sh:['Starting shield','โล่ตอนเริ่ม'],heal:['Healing given','พลังฮีล'],adv:['Damage with element advantage','ดาเมจเมื่อชนะธาตุ'],rev:['Revive once with HP','คืนชีพ 1 ครั้งด้วยเลือด'],coin:['Stage coins','เหรียญจากด่าน']};
