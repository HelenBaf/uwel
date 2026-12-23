// Original, responsive 2.5D vector artwork. Geometry corresponds to the game engine's existing slots.
import {equipment} from './engine.js';
let n=0;
const box=(x,y,w,h,fill,stroke='#16151b',r=3,sw=1.3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const disc=(x,y,r,fill,stroke='#17171b',sw=1.2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const path=(d,fill,stroke='none',sw=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
export function icon(id){
 const p='i'+(++n)+'-';
 const g=k=>'url(#'+p+k+')';
 const defs=`<defs>
 <linearGradient id="${p}metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f0f1f4"/><stop offset=".25" stop-color="#868b93"/><stop offset=".56" stop-color="#363a44"/><stop offset="1" stop-color="#777c8a"/></linearGradient>
 <linearGradient id="${p}dark" x1="0" y1="0" x2=".72" y2="1"><stop stop-color="#51535e"/><stop offset=".18" stop-color="#252933"/><stop offset=".68" stop-color="#12141b"/><stop offset="1" stop-color="#282832"/></linearGradient>
 <linearGradient id="${p}side" x1="0" x2="1"><stop stop-color="#16171e"/><stop offset="1" stop-color="#37323e"/></linearGradient>
 <linearGradient id="${p}wood" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f2ba6a"/><stop offset=".45" stop-color="#b56b2c"/><stop offset="1" stop-color="#60331d"/></linearGradient>
 <linearGradient id="${p}red" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fc6171"/><stop offset=".5" stop-color="#aa1f30"/><stop offset="1" stop-color="#621321"/></linearGradient>
 <linearGradient id="${p}screen" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#241942"/><stop offset=".5" stop-color="#10293a"/><stop offset="1" stop-color="#32485b"/></linearGradient>
 <radialGradient id="${p}cone"><stop stop-color="#b5b2b2"/><stop offset=".16" stop-color="#51535d"/><stop offset=".55" stop-color="#2b3038"/><stop offset=".86" stop-color="#080b11"/><stop offset="1" stop-color="#505258"/></radialGradient>
 <pattern id="${p}mesh" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx=".8" cy=".8" r=".46" fill="#87909a"/><circle cx="2.4" cy="2.5" r=".46" fill="#56606d"/></pattern>
 <pattern id="${p}foam" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0h9L4.5 4.5Z" fill="#515762"/><path d="M0 9V0l4.5 4.5Z" fill="#272a32"/><path d="M9 9H0l4.5-4.5Z" fill="#11151b"/><path d="M9 0v9l-4.5-4.5Z" fill="#353b45"/></pattern>
 </defs>`;
 let v='';
 switch(id){
 case 'panel':
 v=box(6,8,108,64,'#25242c','#77717e',4)+box(10,11,100,58,g('foam'),'#101017',2);
 for(let x=33;x<100;x+=25)v+=path(`M${x} 11v58`,'none','#0a0a0c',2);
 break;
 case 'trap':
 for(let x of [15,69]){v+=path(`M${x} 6h29l10 8v55l-10 8h-29Z`,g('side'),'#080a0d',1.5)+box(x,6,29,71,g('foam'),'#6b646e',2)+path(`M${x+29} 6l10 8v55l-10 8Z`,g('dark'),'#16151a',1);}
 break;
 case 'computer':
 v=path('M13 5h91l7 6v47l-7 6H13Z',g('side'),'#15151b')+box(7,3,100,61,g('dark'),'#777983',4)+box(11,7,92,50,g('screen'),'#11131a',2);
 for(let y=15;y<54;y+=7)v+=path(`M13 ${y}h88`,'none','#495b79',.4);
 for(let x=15;x<103;x+=10)v+=path(`M${x} 10v45`,'none','#446070',.3);
 v+=path('M13 37l5-3 4 11 4-22 5 9 5-16 5 24 6-11 5 7 4-15 5 16 5-7 5 11 5-21 6 15 6-10 5 7 6-2', 'none','#c99cf9',1.4);
 v+=path('M48 64h17l5 8H44Z',g('metal'),'#16171c')+box(30,72,54,4,g('metal'),'#22242b',1)+disc(57,61,1,'#77fcb4','#77fcb4',.5);
 break;
 case 'interface':
 v=path('M10 18l12-8h83l12 13v39l-12 7H10Z',g('red'),'#54212d')+box(9,24,103,38,'#1c2027','#ff455b',3);
 v+=disc(29,43,12,g('metal'),'#0f1117',1.7)+disc(29,43,8,'#111319','#6f767f',1)+disc(29,43,3,'#262831','#080a0d');
 for(let x of [52,74,92])v+=disc(x,43,x===74?8:6,g('dark'),'#777e88')+path(`M${x} 37v3`,'none','#d3d1d1',1.4);
 for(let x=45;x<103;x+=5)v+=disc(x,30,1.2,x<82?'#61ef9a':'#b7dd59','none',0);
 v+=path('M15 15h87','none','#ff8693',1.5);
 break;
 case 'mixer':
 v=path('M8 12l15-6h83l10 11v53H8Z',g('side'),'#0c0d11')+box(6,13,108,58,g('dark'),'#77747d',3);
 for(let i=0;i<8;i++){let x=14+i*12;v+=disc(x,21,3.2,i%3===0?'#e45564':'#a4adb8','#111319')+disc(x,30,2.9,i%2?'#757997':'#585b64','#14151a')+box(x-1.6,36,3.2,27,'#101118','#11131a',1)+box(x-4,43+(i%4)*4,8,6,g('metal'),'#17181e',1,.6);for(let j=0;j<5;j++)v+=path(`M${x+4} ${38+j*5}h2`,'none','#848793',.5);}
 v+=box(9,65,102,4,'#0b0e13','#0b0e13',1)+box(98,17,11,18,'#0c171b','#4c5357',1);
 for(let i=0;i<5;i++)v+=box(100,19+i*3,2,2,i<3?'#56f1a7':'#e4d059','none',0,0);
 break;
 case 'monitorL':case 'monitorR':
 v=path('M30 4h59l9 9v56l-10 8H23V12Z',g('side'),'#0b0d11',1.5)+box(19,3,70,74,g('dark'),'#63616b',4)+box(23,6,62,67,'#1b2028','#11131a',3);
 v+=disc(54,20,11,'#0c1016','#484d56',1.5)+disc(54,20,6,g('cone'),'#656975')+disc(54,50,21,'#10131a','#5e6069',2)+disc(54,50,16,g('cone'),'#15191e')+disc(54,50,4,'#191d24','#656974');
 for(let [cx,cy] of [[29,11],[79,11],[29,67],[79,67]])v+=disc(cx,cy,1.7,'#8c8b92','#111217',.6);
 v+=disc(79,70,1.8,'#5bff9e','#2d774a',.7)+`<text x="27" y="69" fill="#d4d5db" font-family="Arial" font-size="8" font-weight="bold">${id==='monitorL'?'L':'R'}</text>`;
 break;
 case 'headphones':
 v=path('M24 51V36a36 31 0 0 1 72 0v15','none','#0a0b0e',12)+path('M24 48V34a36 30 0 0 1 72 0v14','none',g('metal'),7)+path('M33 34a27 22 0 0 1 54 0','none','#30323a',7);
 v+=box(17,34,23,37,g('dark'),'#838591',9)+box(22,36,11,33,'#111217','#3d414b',5)+box(80,34,23,37,g('dark'),'#838591',9)+box(87,36,11,33,'#111217','#3d414b',5)+path('M96 70q1 6-8 8','none','#b4b4c2',1.8);
 break;
 case 'mic':
 v=path('M59 46v26m-20 4 20-4 21 4','none','#131419',6)+path('M59 46v26m-20 3 20-3 21 3','none',g('metal'),3)+box(50,27,18,28,g('metal'),'#21232a',4)+box(45,3,28,34,g('mesh'),'#c3c7cb',11,2)+path('M48 11h22M48 18h22M48 25h22','none','#a6aab1',.7)+path('M43 40l9 9h15l9-9','none','#676c78',2);
 break;
 case 'pop':
 v=path('M63 48q-8 18-28 28','none','#05070a',6)+path('M63 48q-8 18-28 28','none',g('metal'),2.8)+disc(65,29,25,g('dark'),'#a2a2ae',2)+disc(65,29,21,g('mesh'),'#101319',2)+path('M44 29h42M65 8v42','none','#797b84',.6);
 break;
 case 'midi':
 v=path('M7 9h101l8 8v49l-8 6H7Z',g('side'),'#101117')+box(4,10,111,57,g('dark'),'#777680',3)+box(9,15,100,13,'#11131b','#383945',1);
 for(let i=0;i<14;i++)v+=box(10+i*7,31,6.6,30,'#e8e7e4','#5b5963',.8,.65)+path(`M${10+i*7} 57h6.6`,'none','#a8a7a8',.8);
 for(let i=0;i<13;i++)if(![2,6,9].includes(i))v+=box(15+i*7,30,4.7,19,'#15171c','#07090d',.8,.65);
 for(let x=12;x<45;x+=8)v+=disc(x,21,2.6,'#a7abb5','#11141b');
 for(let x=55;x<102;x+=9)v+=box(x,18,6,6,'#755bb5','#a68fd8',1,.5);
 break;
 case 'guitar':
 v=path('M55 2h11v35c10-5 23-1 28 8 11 19-9 32-33 32S23 60 35 44c5-7 13-11 20-7Z',g('wood'),'#553019',1.5)+path('M38 48q-10 22 22 25 27-1 32-14','none','#f1c58b',1.5)+disc(60,49,10,'#1b1513','#e5b176',2)+disc(60,49,6,'#100d0c','#725131',.7)+box(55,4,11,44,'#65472e','#2c2116',1)+box(53,0,15,11,'#9c6a38','#30231b',2)+box(48,63,25,5,'#30221a','#17100c',2);
 for(let x=57;x<65;x+=1.7)v+=path(`M${x} 8v56`,'none','#f0dbad',.4);
 for(let y=14;y<44;y+=5)v+=path(`M55 ${y}h11`,'none','#c1a785',.7);
 v+=path('M72 40q9 6 10 14','none','#75401d',2);
 break;
 }
 return `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}<ellipse cx="60" cy="75" rx="44" ry="3.5" fill="#000" opacity=".3"/>${v}</svg>`;
}
export function roomSVG(r,assembled=false){
 const p='r'+(++n)+'-',g=k=>'url(#'+p+k+')';
 let light=r.light,mirror=r.mirror,theme=r.name.split(' ')[0].toLowerCase(),gold=theme==='gold',blue=theme==='blue',red=theme==='red';
 const wall=gold?'#68543b':blue?'#334a64':red?'#52333a':'#423554',highlight=gold?'#d6a168':blue?'#578bb8':red?'#a74d52':'#8766bf',floor=gold?'#655039':blue?'#333e52':red?'#4b3638':'#483e54';
 let out=`<svg viewBox="0 0 1000 600" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><defs>
 <linearGradient id="${p}wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${wall}"/><stop offset="1" stop-color="#16151c"/></linearGradient>
 <linearGradient id="${p}left" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${highlight}"/><stop offset=".35" stop-color="${wall}"/><stop offset="1" stop-color="#17151f"/></linearGradient>
 <linearGradient id="${p}right" x1="1" y1="0" x2="0" y2="1"><stop stop-color="${highlight}"/><stop offset=".4" stop-color="${wall}"/><stop offset="1" stop-color="#121018"/></linearGradient>
 <linearGradient id="${p}floor" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${floor}"/><stop offset=".8" stop-color="#201923"/><stop offset="1" stop-color="#151218"/></linearGradient>
 <radialGradient id="${p}ambient"><stop stop-color="${light}" stop-opacity=".55"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
 <linearGradient id="${p}desk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#998b9a"/><stop offset=".18" stop-color="${gold?'#9a7049':'#5c525f'}"/><stop offset="1" stop-color="${gold?'#64462d':'#342e3a'}"/></linearGradient>
 <linearGradient id="${p}metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#73717f"/><stop offset=".4" stop-color="#24242d"/><stop offset="1" stop-color="#08090e"/></linearGradient>
 <linearGradient id="${p}chair" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#504c61"/><stop offset=".35" stop-color="#262530"/><stop offset="1" stop-color="#080b10"/></linearGradient>
 <linearGradient id="${p}glass" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#0b1020"/><stop offset=".48" stop-color="#29394b"/><stop offset=".5" stop-color="#455165"/><stop offset="1" stop-color="#101827"/></linearGradient>
 <pattern id="${p}foam" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M0 0h15l-7.5 7.5Z" fill="#403e47"/><path d="M0 15V0l7.5 7.5Z" fill="#23232a"/><path d="M15 15H0l7.5-7.5Z" fill="#14141b"/><path d="M15 0v15l-7.5-7.5Z" fill="#2e3038"/></pattern>
 <pattern id="${p}slats" width="22" height="18" patternUnits="userSpaceOnUse"><rect width="22" height="18" fill="#18161a"/><rect x="2" width="13" height="18" fill="${gold?'#876443':highlight}"/><rect x="2" width="2" height="18" fill="#f9dde0" opacity=".13"/><rect x="15" width="2" height="18" fill="#000" opacity=".4"/></pattern>
 <pattern id="${p}carpet" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#24242e"/><circle cx="1" cy="2" r=".7" fill="#444452"/><circle cx="5" cy="5" r=".55" fill="#11131c"/></pattern>
 <filter id="${p}glow"><feGaussianBlur stdDeviation="7"/></filter>
 <filter id="${p}shadow"><feGaussianBlur stdDeviation="8"/></filter>
 <clipPath id="${p}floorClip"><path d="M0 374L245 327H755L1000 374V600H0Z"/></clipPath>
 </defs><rect width="1000" height="600" fill="#12121a"/><g ${mirror?'transform="translate(1000 0) scale(-1 1)"':''}>`;
 // Perspective shell
 out+=path('M0 0H1000L755 70H245Z','#15131d','#080810',2);
 out+=path('M0 0L245 70V327L0 374Z',g('left'),'#100f15',2);
 out+=path('M755 70L1000 0V374L755 327Z',g('right'),'#100f15',2);
 out+=box(245,70,510,257,g('wall'),'#17151b',0,2);
 out+=path('M0 374L245 327H755L1000 374V600H0Z',g('floor'),'#141219',2);
 // Layered flooring, seams and wood grain.
 out+=`<g clip-path="${g('floorClip')}">`;
 for(let i=-8;i<=8;i++){let x=500+i*65;out+=path(`M${500+(x-500)*.53} 326L${500+(x-500)*1.72} 600`,'none','#0b0911',2);out+=path(`M${500+(x-500)*.53+3} 326L${500+(x-500)*1.72+8} 600`,'none',highlight,.7);}
 for(let i=0;i<9;i++){let y=337+i*i*4.2;out+=path(`M0 ${y}H1000`,'none','#0d0c12',1.2);}
 for(let i=0;i<19;i++){let y=375+i*12,x=(i*123)%500;out+=path(`M${x} ${y}q80 -3 145 2`,'none',highlight,.45);}
 out+='</g>';
 // Room-specific architecture, leaving actual install positions free.
 if(gold||red){
 out+=path('M0 37l67 20v282L0 351Z',g('slats'),'#151317',2)+box(248,73,80,251,g('slats'),'#18151b',1)+box(672,73,80,251,g('slats'),'#18151b',1);
 }else{
 out+=path('M0 36l68 20v285L0 354Z',g('foam'),'#0b0c11',2)+box(249,73,87,251,g('foam'),'#0d0e13',2)+box(664,73,87,251,g('foam'),'#0d0e13',2);
 }
 // Studio window and wall accent (not installable equipment)
 out+=path('M782 90L969 35V270L782 311Z','#18151c','#5e5360',3)+path('M793 99L957 52V259L793 294Z',g('glass'),'#8b7b87',2)+path('M800 112L950 68M800 129L950 85','none','#a1a7bb',.8);
 out+=path('M786 94L786 303M963 43V265','none','#090a11',2.4);
 // Accent lighting and luminous strips
 out+=`<ellipse cx="500" cy="113" rx="450" ry="220" fill="${g('ambient')}" opacity=".7"/><ellipse cx="270" cy="285" rx="240" ry="150" fill="${g('ambient')}" opacity=".35"/>`;
 const leds=['M8 21L248 84H752L992 21','M14 360L247 318H753L986 360','M252 92V315','M748 92V315'];
 for(let d of leds)out+=`<path d="${d}" fill="none" stroke="${light}" stroke-width="12" opacity=".55" filter="${g('glow')}"/><path d="${d}" fill="none" stroke="${light}" stroke-width="3" opacity=".9"/><path d="${d}" fill="none" stroke="#ffedf6" stroke-width=".7" opacity=".7"/>`;
 // Empty mounting area for acoustic panels. Decorative inset, no equipment.
 out+=box(400,83,200,82,'#15151e','#756c7d',6,2)+box(407,90,186,68,'#27232f','#433a4b',4,.7);
 out+=path('M409 155h182','none','#87818d',.55);
 // Dark studio rug with edge stitching, ambient contact shadows.
 out+=path('M202 349H798L903 548H97Z',g('carpet'),'#17171e',3)+path('M214 357H786L887 540H113Z','none','#585363',1.5);
 out+=`<ellipse cx="500" cy="382" rx="325" ry="56" fill="#08080c" opacity=".8" filter="${g('shadow')}"/>`;
 // Thick custom console desk top and frame with chamfered corners.
 out+=path('M240 250H760L829 376H171Z',g('desk'),'#9b8998',2);
 out+=path('M171 376H829V392H171Z','#241e28','#171219',2);
 out+=path('M240 250h520l8 10H232Z','#b1a6b2','#726678',.7);
 out+=path('M193 392h26v93l-26 8ZM781 392h26v101l-26-8Z',g('metal'),'#6f6572',1.5);
 out+=path('M210 472L790 472V483H210Z','#27272e','#45414e',1);
 // desk insert and storage floating shelf
 out+=path('M259 272H741L787 358H213Z','#211f29','#6c6471',1.5)+path('M267 279H733L767 350H233Z','#2f2b36','#464050',.8);
 out+=path('M227 381H773','none',light,2);
 out+=`<path d="M234 381H766" fill="none" stroke="${light}" stroke-width="13" opacity=".65" filter="${g('glow')}"/>`;
 // Instrument table, stand & empty guitar cradle.
 out+=`<ellipse cx="245" cy="523" rx="172" ry="24" fill="#050609" opacity=".8" filter="${g('shadow')}"/>`;
 out+=path('M111 436H415L440 495H90Z',g('desk'),'#7a6979',1.5)+path('M90 495H440V505H90Z','#2a262e','#15131a',1)+path('M109 505h17v33h-17zM410 505h17v33h-17z',g('metal'),'#77707f',1);
 out+=path('M95 383v70m-20 0 20-14 20 14','none','#5b606b',4)+path('M74 454h42','none','#16161c',3);
 // Vocal booth outline, intentionally empty mic and filter positions
 out+=path('M813 159L914 132V357L813 369Z','#15141b','#a493a2',2)+path('M820 165L907 142V349L820 360Z',g('foam'),'#191820',1);
 out+=path('M819 165l91-26','none',light,2);
 out+=`<ellipse cx="858" cy="382" rx="60" ry="17" fill="#08090e" opacity=".75" filter="${g('shadow')}"/>`;
 out+=path('M831 368h56l14 20h-84Z','#33303a','#77717b',1.3);
 // Desk-chair silhouette with material highlights.
 out+=`<ellipse cx="500" cy="498" rx="65" ry="19" fill="#030408" opacity=".8" filter="${g('shadow')}"/>`;
 out+=path('M501 458v27m0 0-50 13m50-13 50 13m-50-13v20','none',g('metal'),5);
 for(let [x,y] of [[451,500],[551,500],[501,507]])out+=disc(x,y,5,'#15151b','#6e6875',1);
 out+=box(488,432,24,48,g('metal'),'#111217',7)+box(448,410,104,51,g('chair'),'#767182',14,2);
 out+=path('M441 420V381q0-17 17-17h84q17 0 17 17v39Z',g('chair'),'#77717f',2);
 out+=path('M456 371h88M452 398h96','none','#8a8093',.7);
 out+=path('M444 424h-15v-24m127 24h15v-24','none','#51515c',5);
 out+=path('M450 418h100','none',light,2);
 // Floor / edge treatment
 out+=path('M0 590H1000','none','#100d13',3);
 out+='</g>';
 if(assembled)for(let item of equipment){
   let x=mirror&&item.id!=='monitorL'&&item.id!=='monitorR'?100-item.x:item.x,y=item.y;
   let size=({panel:[188,92],trap:[92,110],computer:[130,93],interface:[114,64],mixer:[140,88],monitorL:[105,108],monitorR:[105,108],headphones:[82,75],mic:[90,115],pop:[70,70],midi:[145,82],guitar:[92,110]})[item.id]||[105,90];
   let [w,h]=size;let svg=icon(item.id).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
   out+=`<g transform="translate(${x*10-w/2} ${y*6-h/2}) scale(${w/120} ${h/80})">${svg}</g>`;
 }
 return out+'</svg>';
}
