const rows=[
['panel','Акустичні панелі',0,'Стіна за пультом','Панелі зі слатами','Студійний поролон', [0,2.85,-3.71]],
['trap','Бас-пастки',0,'Задній кут','Кутові бас-пастки','Дерев’яні бас-пастки', [-4.45,2.0,-3.42]],
['desk','Робочий стіл',0,'Центр контрольної зони','Дубовий стіл','Чорна консоль', [0,.65,-2.1]],
['computer','Комп’ютер',1,'Центр робочого столу','Широкий дисплей','Подвійний дисплей', [0,1.85,-2.55]],
['interface','Звукова карта',1,'Ліва секція столу','Срібний аудіоінтерфейс','Чорний аудіоінтерфейс', [-1.12,1.15,-1.75]],
['mixer','Мікшерний пульт',1,'Центральна секція','Аналогова консоль','Цифрова консоль', [.65,1.14,-1.7]],
['monitorL','Монітор L',2,'Ліва колонка','Black Studio L','Wood Studio L', [-2.05,1.93,-2.65]],
['monitorR','Монітор R',2,'Права колонка','Black Studio R','Wood Studio R', [2.05,1.93,-2.65]],
['headphones','Навушники',2,'Тримач на столі','Закриті навушники','Відкриті навушники', [2.05,1.25,-1.25]],
['mic','Мікрофон',3,'Вокальний кут','Конденсаторний мікрофон','Ламповий мікрофон', [3.4,1.78,1.0]],
['pop','Поп-фільтр',3,'Перед мікрофоном','Круглий поп-фільтр','Подвійний поп-фільтр', [3.4,1.76,1.46]],
['rug','Килим',3,'Вокальна зона на підлозі','Графітовий килим','Теплий текстиль', [3.1,.03,1.5]],
['midi','MIDI-клавіатура',4,'Інструментальна зона','49 клавіш','61 клавіша', [-3.4,1.02,1.15]],
['guitar','Гітара',4,'Стійка біля стіни','Електрогітара','Акустична гітара', [-4.0,.97,-.8]],
['chair','Крісло',4,'Перед робочим столом','Крісло продюсера','Шкіряне крісло', [0,.75,.05]],
['drums','Барабанна установка',5,'Барабанна зона','Класична акустична установка','Сучасна чорна установка',[3.7,.65,-2.5]],
['sofa','Диван',5,'Лаунж біля задньої стіни','Тканинний диван','Шкіряний диван',[-2.35,.48,3.35]],
['table','Журнальний стіл',5,'Перед диваном','Дерев’яний журнальний стіл','Скляний журнальний стіл',[-2.35,.4,2.05]]
];
export const equipment=rows.map(([id,name,stage,zone,a,b,pos])=>({id,name,stage,zone,variants:[a,b],pos}));
export const gallery=equipment.flatMap(e=>e.variants.map((name,v)=>({id:e.id+'-'+v,type:e.id,variant:v,name,stage:e.stage})));
export const stages=[
{name:'Акустика та меблі',hint:'Облаштуй стіну, кут і центральну робочу зону.'},
{name:'Робоче місце',hint:'Розташуй комп’ютер, звукову карту та мікшер.'},
{name:'Моніторинг',hint:'Ліва й права колонки симетрично; навушники на тримачі.'},
{name:'Запис вокалу',hint:'Постав мікрофон, поп-фільтр і килим у вокальній зоні.'},
{name:'Інструменти та комфорт',hint:'Постав клавіатуру, гітару та крісло.'},
{name:'Ритм і лаунж',hint:'Облаштуй барабанну зону, диван та стіл перед ним.'}];
export const maxErrors=10,maxReward=30;
export const blocks=[{name:'Підготовка та продакшн',stages:[0,1]},{name:'Моніторинг та вокал',stages:[2,3]},{name:'Інструменти й лаунж',stages:[4,5]}];
export function blockScore(state,i){let scores=blocks[i].stages.map(n=>state.scores[n]);return scores.some(v=>v===false)?false:scores.every(v=>v===true)?true:null}
export const rooms=[
{name:'Purple Room',desc:'Темний лофт із фіолетовим акцентом',light:'#9b5689',wall:'#3a302b',floor:'#d7b18b',mirror:false},
{name:'Red Room',desc:'Графітова контрольна кімната',light:'#a95345',wall:'#3c2e29',floor:'#d3aa7e',mirror:true},
{name:'Blue Room',desc:'Холодна електронна студія',light:'#5a7295',wall:'#38332e',floor:'#d3b38e',mirror:false},
{name:'Gold Room',desc:'Тепла студія з деревом',light:'#d8a467',wall:'#443329',floor:'#d7b18b',mirror:true}];
export function newGame(room=0){return{room,stage:0,errors:0,installed:[],variants:{},perfect:Array(stages.length).fill(true),scores:Array(stages.length).fill(null),status:'playing'}}
export function reward(state){return state.status==='lost'?0:blocks.reduce((n,_,i)=>n+(blockScore(state,i)===true?10:0),0)}
export function place(state,item,slot){
if(state.status!=='playing')return{state,message:'Гру завершено.',kind:'none'};
let g=gallery.find(x=>x.id===item)||gallery.find(x=>x.type===item),e=equipment.find(x=>x.id===g?.type),z=equipment.find(x=>x.id===slot);
if(!e||!z)return{state,message:'Обери предмет та місце.',kind:'none'};
if(state.installed.includes(slot))return{state,message:'Це місце вже зайняте.',kind:'none'};
if(state.installed.includes(e.id)&&e.id===slot)return{state,message:'Цей предмет уже розміщено.',kind:'none'};
let next={...state,installed:[...state.installed],variants:{...state.variants},perfect:[...state.perfect],scores:[...state.scores]};
if(e.id!==z.id||e.stage!==state.stage||z.stage!==state.stage){
next.errors++;next.perfect[next.stage]=false;
if(next.errors>=maxErrors){next.status='lost';return{state:next,message:'Десята помилка. Знижку не отримано.',kind:'error'};}
return{state:next,message:'Не зовсім. Перевір підказку та спробуй інше місце.',kind:'error'};}
next.installed.push(e.id);next.variants[e.id]=g.variant;
if(equipment.filter(x=>x.stage===state.stage).every(x=>next.installed.includes(x.id))){
next.scores[state.stage]=next.perfect[state.stage];if(next.stage===stages.length-1){next.status='won';return{state:next,message:'Студія обладнана! Заверши власний дизайн.',kind:'good',completed:true};}
let checkpoint=state.stage%2===1,nextBlock=Math.floor(state.stage/2);next.stage++;return{state:next,message:checkpoint?(blockScore(next,nextBlock)?'Блок пройдено без помилок! +10% у демо.':'Блок завершено. Бонус за цей блок втрачено.'):'Етап завершено. Наступний етап цього блоку.',kind:'good',completed:true};}
return{state:next,message:'Правильно! '+g.name+' на місці.',kind:'good'};}
export function creativity(d){return Number(d.chosenFurniture)+Number(d.chosenWall)+Number(d.chosenFloor)+Number(d.lightsTouched>=2)+Number(d.brand.trim().length>=2)}
export function choicesFor(slot,state,random=Math.random){
 const e=equipment.find(q=>q.id===slot);if(!e||e.stage!==state.stage||state.installed.includes(slot))return [];
 const correct=gallery.filter(q=>q.type===slot);
 const pool=gallery.filter(q=>q.type!==slot&&!state.installed.includes(q.type));
 const shuffle=arr=>{let a=[...arr];for(let i=a.length-1;i>0;i--){let j=Math.min(i,Math.floor(random()*(i+1)));[a[i],a[j]]=[a[j],a[i]]}return a};
 const distinct=shuffle(pool).filter((q,i,a)=>a.findIndex(z=>z.type===q.type)===i).slice(0,2);const fallback=shuffle(gallery.filter(q=>q.type!==slot&&!distinct.some(t=>t.type===q.type))).filter((q,i,a)=>a.findIndex(t=>t.type===q.type)===i);const distractors=[...distinct,...fallback].slice(0,2);
 return shuffle([...correct,...distractors]);
}
