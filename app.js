const $=id=>document.getElementById(id);
const options={cuisines:['Домашняя кухня','Итальянская','Азиатская','Средиземноморская','Мексиканская','Рыбные блюда'],flavors:['Нежный','Сливочный','Сырный','Пряный','Острый','Кисло-сладкий'],methods:['В духовке','На сковороде','В мультиварке','На пару','Без жарки','Быстрые блюда'],excluded:['Баклажаны','Кинза','Грибы','Оливки','Лук','Чеснок','Рыба','Морепродукты','Свинина','Орехи'],restrictions:['Нет ограничений','Без лактозы','Без глютена','Без орехов','Без яиц']};
const defaultSettings={store:'pyaterochka',days:7,budget:7000,time:30,novelty:'balanced',adults:2,children:1,childAge:8,childMenu:true,childSnack:true,cuisines:['Домашняя кухня','Итальянская','Рыбные блюда'],flavors:['Нежный','Сливочный','Сырный'],methods:['В духовке','На сковороде'],excluded:['Баклажаны','Кинза'],restrictions:['Нет ограничений'],customExcluded:[],pantry:[],leftovers:true,dietMode:'normal'};
let settings={...structuredClone(defaultSettings),...load('fm-settings',defaultSettings)};settings.adults=settings.adults??2;settings.children=settings.children??1;settings.childAge=settings.childAge??8;settings.childMenu=settings.childMenu!==false;settings.childSnack=settings.childSnack!==false;settings.store=settings.store||'pyaterochka';settings.pantry=settings.pantry||[];settings.customExcluded=settings.customExcluded||[];settings.leftovers=settings.leftovers!==false;
settings.dietMode=settings.dietMode||'normal';
['cuisines','flavors','methods','excluded','restrictions'].forEach(k=>{if(!Array.isArray(settings[k]))settings[k]=Array.isArray(defaultSettings[k])?[...defaultSettings[k]]:[];});let menu=load('fm-menu',[]), checked=load('fm-checked',[]);
let skippedMeals=load('fm-skipped-meals',{});
if(!skippedMeals||typeof skippedMeals!=='object')skippedMeals={};
const recipes=[
{id:201,name:'Гречневая каша на молоке',type:'Завтрак',time:15,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На плите',cost:95,breakfastSimple:true,ingredients:[['Гречневая крупа',150,'г'],['Молоко',400,'мл'],['Сливочное масло',15,'г']],steps:['Промойте гречку и сварите до мягкости.','Добавьте молоко и прогрейте 3–5 минут.','Подавайте с небольшим кусочком масла.']},
{id:202,name:'Бутерброды с сыром и колбасой',type:'Завтрак',time:7,cuisine:'Домашняя кухня',flavors:['Сырный'],method:'Без приготовления',cost:150,breakfastSimple:true,ingredients:[['Хлеб',4,'ломтик'],['Сыр',60,'г'],['Колбаса варёная',80,'г'],['Огурец',1,'шт']],steps:['Нарежьте сыр, колбасу и огурец.','Соберите бутерброды. При желании слегка подрумяньте хлеб.']},
{id:203,name:'Яичница с помидором',type:'Завтрак',time:10,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На сковороде',cost:130,breakfastSimple:true,ingredients:[['Яйцо',3,'шт'],['Помидор',1,'шт'],['Масло',5,'г'],['Хлеб',2,'ломтик']],steps:['Нарежьте помидор и слегка прогрейте на сковороде.','Добавьте яйца и готовьте до желаемой степени.']},
{id:204,name:'Овсяная каша на молоке',type:'Завтрак',time:10,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На плите',cost:80,breakfastSimple:true,ingredients:[['Овсяные хлопья',150,'г'],['Молоко',450,'мл'],['Сливочное масло',10,'г']],steps:['Залейте хлопья молоком и варите 5–7 минут.','Добавьте масло. По желанию подайте с ягодами или фруктом.']},

{id:1,name:'Сырники со сметаной и ягодами',type:'Завтрак',time:20,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На сковороде',cost:230,ingredients:[['Творог',400,'г'],['Яйцо',1,'шт'],['Мука',50,'г'],['Сметана',100,'г'],['Ягоды',100,'г']] ,steps:['Разомните творог и смешайте с яйцом и мукой.','Сформируйте сырники и обжарьте до золотистой корочки.','Подавайте со сметаной и ягодами.']},
{id:2,name:'Овсяная каша с яблоком',type:'Завтрак',time:12,breakfastSimple:true,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'Быстрые блюда',cost:100,ingredients:[['Овсяные хлопья',150,'г'],['Молоко',400,'мл'],['Яблоко',1,'шт'],['Мёд',15,'г']],steps:['Залейте хлопья молоком и варите 5–7 минут.','Добавьте нарезанное яблоко и мёд.']},
{id:3,name:'Запечённый омлет с сыром',type:'Завтрак',time:25,breakfastSimple:true,cuisine:'Домашняя кухня',flavors:['Сырный','Нежный'],method:'В духовке',cost:190,ingredients:[['Яйцо',4,'шт'],['Молоко',100,'мл'],['Сыр',80,'г'],['Помидор',1,'шт']],steps:['Взбейте яйца с молоком.','Добавьте сыр и помидор, запекайте 15–20 минут при 180 °C.']},
{id:4,name:'Паста с томатным соусом и сыром',type:'Обед',time:25,cuisine:'Итальянская',flavors:['Сырный'],method:'На сковороде',cost:280,ingredients:[['Паста',300,'г'],['Томаты',400,'г'],['Сыр',100,'г'],['Чеснок',1,'зубчик'],['Оливковое масло',15,'мл']],steps:['Отварите пасту.','Прогрейте томаты с маслом и чесноком.','Смешайте с пастой, посыпьте сыром.']},
{id:5,name:'Курица с картофелем в духовке',type:'Ужин',time:45,cuisine:'Домашняя кухня',flavors:['Пряный'],method:'В духовке',cost:520,ingredients:[['Куриное филе',600,'г'],['Картофель',700,'г'],['Морковь',2,'шт'],['Йогурт натуральный',100,'г']],steps:['Нарежьте курицу и овощи.','Смешайте с йогуртом и специями.','Запекайте около 35 минут при 190 °C.']},
{id:6,name:'Рыба с рисом и овощами',type:'Ужин',time:30,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'В духовке',cost:560,ingredients:[['Филе белой рыбы',500,'г'],['Рис',250,'г'],['Брокколи',300,'г'],['Лимон',1,'шт']],steps:['Приготовьте рис.','Рыбу и брокколи запекайте с лимоном 18–20 минут.']},
{id:7,name:'Суп с курицей и вермишелью',type:'Обед',time:35,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'В мультиварке',cost:300,ingredients:[['Курица',400,'г'],['Картофель',300,'г'],['Морковь',1,'шт'],['Вермишель',80,'г'],['Бульон/вода',1,'л']],steps:['Отварите курицу, добавьте овощи.','В конце добавьте вермишель и доведите до готовности.']},
{id:8,name:'Рисовая боул-миска с курицей',type:'Обед',time:25,cuisine:'Азиатская',flavors:['Кисло-сладкий'],method:'На сковороде',cost:390,ingredients:[['Куриное филе',400,'г'],['Рис',250,'г'],['Огурец',1,'шт'],['Морковь',1,'шт'],['Соевый соус',30,'мл']],steps:['Сварите рис.','Курицу обжарьте и приправьте соусом.','Разложите с нарезанными овощами.']},
{id:9,name:'Запеканка из картофеля и сыра',type:'Ужин',time:40,cuisine:'Домашняя кухня',flavors:['Сырный','Нежный'],method:'В духовке',cost:330,ingredients:[['Картофель',800,'г'],['Сыр',150,'г'],['Сметана',150,'г'],['Яйцо',2,'шт']],steps:['Нарежьте картофель тонко.','Смешайте сметану с яйцом, залейте картофель.','Посыпьте сыром и запекайте до готовности.']},
{id:10,name:'Блинчики с творогом',type:'Завтрак',time:30,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На сковороде',cost:260,ingredients:[['Мука',180,'г'],['Молоко',400,'мл'],['Яйцо',2,'шт'],['Творог',300,'г'],['Сметана',80,'г']],steps:['Смешайте тесто и испеките тонкие блинчики.','Заверните творожную начинку и прогрейте.']},
{id:11,name:'Лосось с овощами',type:'Ужин',time:30,cuisine:'Средиземноморская',flavors:['Нежный'],method:'В духовке',cost:750,ingredients:[['Филе лосося',450,'г'],['Кабачок',1,'шт'],['Помидор',2,'шт'],['Лимон',1,'шт']],steps:['Нарежьте овощи и выложите рядом с рыбой.','Добавьте лимон и запекайте 20 минут при 190 °C.']},
{id:12,name:'Тёплый салат с курицей и овощами',type:'Обед',time:20,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На сковороде',cost:340,ingredients:[['Куриное филе',350,'г'],['Салатные листья',120,'г'],['Помидор',2,'шт'],['Огурец',1,'шт'],['Йогурт натуральный',100,'г']],steps:['Обжарьте курицу до готовности.','Нарежьте овощи, смешайте с листьями и курицей.','Заправьте йогуртом.']},
{id:13,name:'Паста в сливочно-сырном соусе',type:'Обед',time:20,cuisine:'Итальянская',flavors:['Сливочный','Сырный'],method:'На сковороде',cost:350,ingredients:[['Паста',300,'г'],['Сливки',200,'мл'],['Сыр',120,'г'],['Шпинат',100,'г']],steps:['Отварите пасту.','Прогрейте сливки, сыр и шпинат.','Смешайте с пастой.']},
{id:14,name:'Творожный десерт с бананом',type:'Завтрак',time:8,breakfastSimple:true,cuisine:'Домашняя кухня',flavors:['Нежный','Сладковатый'],method:'Без жарки',cost:180,ingredients:[['Творог',350,'г'],['Банан',2,'шт'],['Йогурт натуральный',100,'г']],steps:['Разомните банан.','Смешайте с творогом и йогуртом.']},
{id:15,name:'Домашний куриный бульон с мясом и овощами',type:'Ужин',time:30,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На плите',cost:430,leftoverKey:'chicken-broth',leftoverTitle:'Часть бульона и курицы оставить на завтра',ingredients:[['Курица на кости',700,'г'],['Морковь',2,'шт'],['Лук',1,'шт'],['Вода',1800,'мл'],['Картофель',300,'г'],['Зелень',20,'г']],steps:['Залейте курицу водой, доведите до кипения и снимите пену.','Добавьте морковь и лук, варите до мягкости курицы.','Добавьте картофель и доведите до готовности.','На ужин подайте часть бульона с мясом и овощами. Остудите и уберите в холодильник оставшийся бульон и мясо для завтрашнего супа.']},
{id:16,name:'Суп на вчерашнем курином бульоне с вермишелью',type:'Обед',time:20,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На плите',cost:95,usesLeftover:'chicken-broth',leftoverTitle:'Используем бульон и мясо, приготовленные вчера',ingredients:[['Вермишель',80,'г'],['Картофель',200,'г'],['Зелень',15,'г']],steps:['Достаньте охлаждённый бульон и мясо из холодильника.','Доведите бульон до кипения, добавьте картофель и варите до мягкости.','Добавьте вермишель и мясо, прогрейте до полной готовности. Посыпьте зеленью.']},
{id:17,name:'Курица с овощами для ужина и завтрашнего обеда',type:'Ужин',time:45,cuisine:'Домашняя кухня',flavors:['Нежный','Пряный'],method:'В духовке',cost:570,leftoverKey:'roast-chicken',leftoverTitle:'Запечь курицу с запасом на завтрашний обед',ingredients:[['Куриное филе',850,'г'],['Картофель',600,'г'],['Морковь',2,'шт'],['Йогурт натуральный',120,'г']],steps:['Нарежьте курицу и овощи, смешайте с йогуртом и специями.','Запекайте при 190 °C до полной готовности.','Подайте часть на ужин. Остальную готовую курицу быстро охладите, уберите в холодильник и используйте завтра в тёплом салате.']},
{id:18,name:'Тёплый салат с курицей, оставшейся со вчера',type:'Обед',time:15,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На сковороде',cost:145,usesLeftover:'roast-chicken',leftoverTitle:'Используем готовую курицу со вчерашнего ужина',ingredients:[['Салатные листья',120,'г'],['Помидор',2,'шт'],['Огурец',1,'шт'],['Йогурт натуральный',100,'г']],steps:['Нарежьте готовую курицу, оставшуюся со вчера. При необходимости прогрейте до горячего состояния.','Нарежьте овощи и листья салата.','Смешайте с курицей и заправьте йогуртом.']},
{id:101,name:'Детские сырники',type:'Завтрак',time:15,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На сковороде',cost:85,childOnly:true,ingredients:[['Творог',120,'г'],['Яйцо',0.5,'шт'],['Мука',15,'г']],steps:['Смешайте творог, яйцо и муку.','Сформируйте небольшие сырники и приготовьте до полной готовности.']},
{id:102,name:'Овсяная каша с бананом',type:'Завтрак',time:10,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'Быстрые блюда',cost:55,childOnly:true,ingredients:[['Овсяные хлопья',35,'г'],['Молоко',150,'мл'],['Банан',0.5,'шт']],steps:['Сварите овсяные хлопья на молоке.','Добавьте мягкий банан.']},
{id:103,name:'Макароны с сыром',type:'Обед',time:15,cuisine:'Домашняя кухня',flavors:['Сырный','Нежный'],method:'На плите',cost:90,childOnly:true,ingredients:[['Паста',70,'г'],['Сыр',25,'г'],['Молоко',30,'мл']],steps:['Отварите макароны.','Добавьте немного молока и тёртый сыр, перемешайте.']},
{id:104,name:'Домашние куриные наггетсы с картофельным пюре',type:'Обед',time:30,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'В духовке',cost:160,childOnly:true,ingredients:[['Куриное филе',100,'г'],['Яйцо',0.25,'шт'],['Панировочные сухари',15,'г'],['Картофель',150,'г'],['Молоко',30,'мл']],steps:['Нарежьте курицу кусочками, слегка обмакните в яйцо и сухари.','Запеките до полной готовности.','Отварите картофель и приготовьте пюре.']},
{id:105,name:'Куриная котлета с рисом',type:'Ужин',time:30,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На сковороде',cost:145,childOnly:true,ingredients:[['Куриное филе',100,'г'],['Рис',45,'г'],['Яйцо',0.25,'шт']],steps:['Измельчите курицу, добавьте немного яйца и сформируйте котлету.','Приготовьте до полной готовности, подайте с рисом.']},
{id:106,name:'Сосиска с гречкой и огурцом',type:'Ужин',time:15,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'Быстрые блюда',cost:95,childOnly:true,ingredients:[['Сосиски',1,'шт'],['Гречка',45,'г'],['Огурец',0.5,'шт']],steps:['Сварите гречку.','Приготовьте сосиску согласно упаковке.','Подавайте с огурцом.']},
{id:107,name:'Запечённая курица с картофелем',type:'Ужин',time:30,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'В духовке',cost:150,childOnly:true,ingredients:[['Куриное филе',100,'г'],['Картофель',180,'г'],['Йогурт натуральный',20,'г']],steps:['Нарежьте курицу и картофель.','Добавьте немного йогурта и запеките до полной готовности.']}

];
function load(k,f){try{return JSON.parse(localStorage.getItem(k))??structuredClone(f)}catch{return structuredClone(f)}}function save(){localStorage.setItem('fm-settings',JSON.stringify(settings));localStorage.setItem('fm-menu',JSON.stringify(menu));localStorage.setItem('fm-checked',JSON.stringify(checked))}
function renderChips(id,key){
 const el=$(id);if(!el)return;el.replaceChildren();
 if(!Array.isArray(settings[key]))settings[key]=[];
 options[key].forEach(v=>{
  const selected=settings[key].includes(v),b=document.createElement('button');
  b.type='button';b.className='chip'+(selected?' active':'');
  b.textContent=v;b.setAttribute('aria-pressed',String(selected));
  b.addEventListener('click',ev=>{
   ev.preventDefault();ev.stopPropagation();
   const current=Array.isArray(settings[key])?[...settings[key]]:[];
   const isOn=current.includes(v);
   let next=isOn?current.filter(x=>x!==v):[...current,v];
   if(key==='restrictions'){
    if(v==='Нет ограничений'&&!isOn)next=['Нет ограничений'];
    else if(v!=='Нет ограничений')next=next.filter(x=>x!=='Нет ограничений');
   }
   settings[key]=next;save();renderChips(id,key);
  });
  el.append(b);
 });
}
function renderAllChips(){renderChips('cuisines','cuisines');renderChips('flavors','flavors');renderChips('methods','methods');renderChips('excluded','excluded');renderChips('restrictions','restrictions');settings.customExcluded.forEach(v=>{let b=document.createElement('button');b.className='chip active';b.textContent='× '+v;b.onclick=()=>{settings.customExcluded=settings.customExcluded.filter(x=>x!==v);save();renderAllChips()};$('excluded').append(b)})}
['days','budget','time','novelty','store'].forEach(id=>{$(id).value=settings[id];$(id).addEventListener('change',()=>{settings[id]=(id==='novelty'||id==='store')?$(id).value:Number($(id).value);save();if(id==='store'&&menu.length)makeMenu()})});
function renderDietModes(){const el=$('dietModes');if(!el)return;el.querySelectorAll('[data-diet]').forEach(b=>{const on=(settings.dietMode||'normal')===b.dataset.diet;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();settings.dietMode=b.dataset.diet;save();renderDietModes();if(menu.length)makeMenu()}})}

['adults','children','childAge'].forEach(id=>{if($(id)){$(id).value=settings[id]??(id==='adults'?2:id==='children'?0:8);$(id).addEventListener('change',()=>{settings[id]=Number($(id).value);if(id==='children')$('childAgeWrap').style.display=settings.children>0?'':'none';save();if(menu.length)makeMenu()})}});
if($('childMenu')){$('childMenu').checked=settings.childMenu!==false;$('childMenu').addEventListener('change',()=>{settings.childMenu=$('childMenu').checked;save();if(menu.length)makeMenu()})}
if($('childSnack')){$('childSnack').checked=settings.childSnack!==false;$('childSnack').addEventListener('change',()=>{settings.childSnack=$('childSnack').checked;save();if(menu.length)makeMenu()})}
if($('childAgeWrap'))$('childAgeWrap').style.display=Number(settings.children)>0?'':'none';

$('leftovers').checked=settings.leftovers;$('leftovers').addEventListener('change',()=>{settings.leftovers=$('leftovers').checked;save()});
$('pantry').value=(settings.pantry||[]).join(', ');
$('pantry').addEventListener('change',()=>{settings.pantry=$('pantry').value.split(',').map(x=>x.trim()).filter(Boolean);save();renderShopping()});
$('addIngredient').onclick=()=>{let v=$('customIngredient').value.trim();if(v&&!settings.customExcluded.includes(v)){settings.customExcluded.push(v);$('customIngredient').value='';save();renderAllChips()}};
function normalized(s){return s.toLowerCase().replace(/ё/g,'е')}
function isExcluded(recipe){let banned=[...settings.excluded,...settings.customExcluded];return recipe.ingredients.some(([name])=>banned.some(x=>normalized(name).includes(normalized(x))||normalized(x).includes(normalized(name))))}
function dietRestricted(recipe){
 const mode=settings.dietMode||'normal';if(mode==='normal')return false;
 const meat=['говядин','свинин','куриц','курин','индейк','утк','мяс','фарш','сосиск','колбас','бекон','ветчин','котлет','наггет','баранин','теля'];
 const fish=['рыб','лосос','семг','треск','минтай','хек','тунец','кревет','кальмар','морепродукт','икр'];
 const animal=['молок','творог','сыр','сметан','сливк','йогурт','кефир','масло сливоч','яйц','омлет','майонез','мед'];
 const names=recipe.ingredients.map(([n])=>normalized(n));
 if(mode==='meatless')return names.some(n=>meat.some(k=>n.includes(k)));
 if(mode==='strict')return names.some(n=>[...meat,...fish,...animal].some(k=>n.includes(k)));
 return false;
}
function restricted(recipe){let r=settings.restrictions;if(r.includes('Нет ограничений'))return false;const map={'Без лактозы':['молоко','сыр','творог','сметана','сливки','йогурт'],'Без глютена':['мука','паста','вермишель'],'Без орехов':['орех'],'Без яиц':['яйцо']};return recipe.ingredients.some(([n])=>r.some(x=>(map[x]||[]).some(y=>normalized(n).includes(y))))}
function score(r,used,remainingBudget,mealBudget){
  let s=0;
  if(settings.cuisines.includes(r.cuisine))s+=4;
  if(r.flavors.some(x=>settings.flavors.includes(x)))s+=3;
  if(settings.methods.includes(r.method))s+=3;
  if(settings.methods.includes('Быстрые блюда')&&r.time<=20)s+=2;
  if(settings.novelty==='familiar'&&used.has(r.id))s-=9;
  if(settings.novelty==='new'&&!used.has(r.id))s+=2.5;
  if(settings.novelty==='balanced'&&!used.has(r.id))s+=1.5;
  if(Number.isFinite(mealBudget)){
    const ratio=r.cost/Math.max(1,mealBudget);
    s-=Math.max(0,ratio-0.7)*3.2;
    if(r.cost>remainingBudget)s-=4+(r.cost-remainingBudget)/Math.max(1,remainingBudget);
  }
  return s+Math.random()*0.35;
}
function childAgeFactor(age){age=Number(age)||8;return age<=3?.35:age<=6?.5:age<=10?.6:age<=14?.8:1}
function familyScale(){return ((Number(settings.adults)||2)+(Number(settings.children)||0)*childAgeFactor(settings.childAge))/(2+childAgeFactor(8))}
function scaleRecipe(r,mult){return {...r,ingredients:r.ingredients.map(([n,q,u])=>[n,Number((q*mult).toFixed(2)),u]),cost:Math.round(r.cost*mult)}}
const childSnacks=[
 {id:'snack-yogurt',name:'Перекус: йогурт и банан',type:'Перекус',time:2,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'Без приготовления',cost:95,childOnly:true,ingredients:[['Йогурт натуральный',1,'шт'],['Банан',1,'шт']],steps:['Подайте йогурт и нарезанный банан.']},
 {id:'snack-sandwich',name:'Перекус: бутерброд с сыром',type:'Перекус',time:5,cuisine:'Домашняя кухня',flavors:['Сырный'],method:'Без приготовления',cost:75,childOnly:true,ingredients:[['Хлеб',2,'ломтик'],['Сыр',30,'г'],['Огурец',30,'г']],steps:['Соберите небольшой бутерброд, добавьте огурец.']},
 {id:'snack-pirozhok',name:'Перекус: готовый пирожок и напиток',type:'Перекус',time:2,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'Без приготовления',cost:100,childOnly:true,ingredients:[['Пирожок готовый',1,'шт'],['Кефир',200,'мл']],steps:['Возьмите готовый пирожок из магазина и подайте с кефиром.']},
 {id:'snack-fruit-yogurt',name:'Перекус: фрукт и творожок',type:'Перекус',time:2,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'Без приготовления',cost:90,childOnly:true,ingredients:[['Яблоко',1,'шт'],['Творожок детский',1,'шт']],steps:['Помойте фрукт и подайте с творожком.']}
];
function makeMenu(){
  let eligible=recipes.filter(r=>!r.childOnly&&r.time<=settings.time&&!isExcluded(r)&&!restricted(r)&&!dietRestricted(r)&&(!window.fmCatalogRecipeCoverage||window.fmCatalogRecipeCoverage(r)>0));
  if(window.fmCatalogRecipeCoverage)eligible.sort((a,b)=>window.fmCatalogRecipeCoverage(b)-window.fmCatalogRecipeCoverage(a));
  if(!eligible.length){$('menu').innerHTML='<div class="empty">Нет блюд с текущими ограничениями. Увеличьте время или измените предпочтения.</div>';menu=[];save();renderShopping();return}
  const budget=Number(settings.budget)||0, mealCount=settings.days*3;
  const mealBudget=budget>0?budget/mealCount:Infinity;
  let used=new Set(),usedCounts=new Map(),total=0;menu=[];
  const maxRecipeRepeats=2;
  const canRepeat=r=>(usedCounts.get(r.id)||0)<maxRecipeRepeats;
  const markUsed=r=>{used.add(r.id);usedCounts.set(r.id,(usedCounts.get(r.id)||0)+1)};
  // Planned leftovers: cook a larger base portion at dinner, then use it as the foundation of next day's lunch.
  const bases=eligible.filter(r=>r.leftoverKey&&eligible.some(f=>f.usesLeftover===r.leftoverKey&&f.type==='Обед'));
  const carryPlans=new Map(),basePlans=new Map();
  if(settings.leftovers&&settings.days>1&&bases.length){
    const slots=[0];if(settings.days>=5)slots.push(3);
    const plannedBaseIds=new Set();
    slots.filter(d=>d<settings.days-1).forEach(d=>{
      const base=bases.filter(r=>!plannedBaseIds.has(r.id)).sort((a,b)=>score(b,used,Infinity,mealBudget)-score(a,used,Infinity,mealBudget))[0];
      if(base){const follow=eligible.find(r=>r.usesLeftover===base.leftoverKey&&r.type==='Обед');if(follow){plannedBaseIds.add(base.id);basePlans.set(d,base);carryPlans.set(d+1,follow)}}
    });
  }
  for(let d=0;d<settings.days;d++){
    let day=[];
    for(const type of ['Завтрак','Обед','Ужин']){
      if((type==='Обед'||type==='Ужин')&&skippedMeals[d]?.includes(type))continue;
      let forced=type==='Обед'?carryPlans.get(d):type==='Ужин'?basePlans.get(d):null;
      let pool=forced?(canRepeat(forced)?[forced]:[]):eligible.filter(r=>r.type===type&&canRepeat(r));
      if(type==='Завтрак'&&!forced){
        const date=new Date();date.setDate(date.getDate()+d);
        const weekday=date.getDay(),isWeekend=weekday===0||weekday===6;
        if(!isWeekend){
          const simple=pool.filter(r=>r.breakfastSimple===true);
          if(simple.length)pool=simple;
        }
      }
      if(!pool.length)pool=eligible.filter(r=>r.type===type&&canRepeat(r));
      if(!pool.length)continue;
      const remaining=budget>0?Math.max(0,budget-total):Infinity;
      pool.sort((a,b)=>score(b,used,remaining,mealBudget)-score(a,used,remaining,mealBudget));
      const r=scaleRecipe(pool[0],familyScale());markUsed(r);total+=r.cost;
      day.push({...r,day:d+1,meal:type,plannedLeftover:!!(r.leftoverKey||r.usesLeftover)});
    }
    if(Number(settings.children)>0&&settings.childMenu!==false){
      for(const type of ['Завтрак','Обед','Ужин']){
        if((type==='Обед'||type==='Ужин')&&skippedMeals[d]?.includes(type))continue;
        const cp=recipes.filter(r=>r.childOnly&&r.type===type&&r.time<=settings.time&&!isExcluded(r)&&!restricted(r)&&!dietRestricted(r)&&(!window.fmCatalogRecipeCoverage||window.fmCatalogRecipeCoverage(r)>0));
        const childAvailable=cp.filter(r=>canRepeat(r));
        if(childAvailable.length){
          const ix=(d*2+(type==='Завтрак'?0:type==='Обед'?1:2))%childAvailable.length;
          const chosenChild=childAvailable[ix];markUsed(chosenChild);
          const childDish=scaleRecipe(chosenChild,Number(settings.children)||1);total+=childDish.cost;
          day.push({...childDish,day:d+1,meal:`Ребёнку · ${type}`,childOnly:true,plannedLeftover:false});
        }
      }
    }
    if(Number(settings.children)>0&&settings.childSnack!==false){
      const snackPool=childSnacks.filter(s=>!dietRestricted(s)&&canRepeat(s));
      if(snackPool.length){
        const snack=snackPool[d%snackPool.length];markUsed(snack);
        day.push({...scaleRecipe(snack,Number(settings.children)||1),day:d+1,meal:'Перекус ребёнку',childOnly:true,plannedLeftover:false});
      }
    }
    menu.push(day);
  }
  $('summary').textContent=budget>0&&total>budget
    ?`${settings.days} дней · ориентировочно ${total.toLocaleString('ru-RU')} ₽ (демо-цены). Выше бюджета на ${(total-budget).toLocaleString('ru-RU')} ₽ — попробуйте увеличить бюджет или сократить период.`
    :`${settings.days} дней · ${settings.adults||2} взрослых${Number(settings.children)>0?` · детей: ${settings.children}, возраст ${settings.childAge} лет`:''} · ориентировочно ${total.toLocaleString('ru-RU')} ₽. Магазин: ${$('store').selectedOptions[0].text}.`;
  save();renderMenu();renderShopping();
}
function renderMenu(){if(!menu.length)return;let html='';menu.forEach((day,i)=>{const skips=skippedMeals[i]||[];html+=`<article class="day"><h3>День ${i+1}</h3><div class="day-meal-controls"><span>Не планировать:</span><button type="button" class="skip-meal ${skips.includes('Обед')?'active':''}" data-day="${i}" data-type="Обед" aria-pressed="${skips.includes('Обед')}">Обед</button><button type="button" class="skip-meal ${skips.includes('Ужин')?'active':''}" data-day="${i}" data-type="Ужин" aria-pressed="${skips.includes('Ужин')}">Ужин</button></div>`;day.forEach(r=>{html+=`<div class="meal"><div class="mealtype">${r.meal}</div><div><div class="mealname">${r.name}${r.childOnly?'<span class="child-badge">Детское блюдо</span>':''}</div><div class="meta">${r.time} мин · ${r.method} · условно ${r.cost} ₽</div>${r.leftoverTitle?`<div class="meal-note">${r.leftoverTitle}</div>`:''}<details class="recipe"><summary>Рецепт и ингредиенты</summary><strong>Ингредиенты на семью</strong><ul>${r.ingredients.map(x=>`<li>${x[0]} — ${x[1]} ${x[2]}</li>`).join('')}</ul><strong>Приготовление</strong><ol>${r.steps.map(s=>`<li>${s}</li>`).join('')}</ol></details>${r.childOnly?'':'<button class="replace" data-id="'+r.id+'" data-day="'+i+'" data-meal="'+r.meal+'">Заменить блюдо</button>'}</div></div>`});html+='</article>'});$('menu').innerHTML=html;$('menu').querySelectorAll('.replace').forEach(b=>b.onclick=()=>replaceMeal(+b.dataset.day,b.dataset.meal,+b.dataset.id));
$('menu').querySelectorAll('.skip-meal').forEach(b=>b.onclick=()=>{const d=+b.dataset.day,t=b.dataset.type;skippedMeals[d]=skippedMeals[d]||[];skippedMeals[d]=skippedMeals[d].includes(t)?skippedMeals[d].filter(x=>x!==t):[...skippedMeals[d],t];localStorage.setItem('fm-skipped-meals',JSON.stringify(skippedMeals));makeMenu()})}
function replaceMeal(day,meal,id){
  const current=menu[day].find(x=>x.meal===meal);
  const oldId=current?.id;
  const counts=new Map();
  menu.flat().filter(x=>!x.childOnly&&x.id!==oldId).forEach(x=>counts.set(x.id,(counts.get(x.id)||0)+1));
  const pool=recipes.filter(r=>r.type===meal&&r.id!==oldId&&(counts.get(r.id)||0)<2&&r.time<=settings.time&&!isExcluded(r)&&!restricted(r)&&!dietRestricted(r)&&(!window.fmCatalogRecipeCoverage||window.fmCatalogRecipeCoverage(r)>0));
  if(!pool.length){alert('Не осталось подходящей замены без превышения лимита: одно блюдо — максимум 2 раза за план. Измените фильтры или период.');return}
  const picked=pool.sort((a,b)=>score(b,new Set()))[0];
  menu[day]=menu[day].map(x=>x.meal===meal?{...scaleRecipe(picked,familyScale()),day:x.day,meal:x.meal,plannedLeftover:!!(picked.leftoverKey||picked.usesLeftover)}:x);
  save();renderMenu();renderShopping()
}
function renderShopping(){if(!menu.length)return;let map=new Map();menu.flat().forEach(r=>r.ingredients.forEach(([name,q,u])=>{let key=name+'|'+u;if(!map.has(key))map.set(key,{name,q:0,u});map.get(key).q+=q}));let items=[...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru'));let pantry=(settings.pantry||[]).map(normalized);let html='<div class="shopping-list">';items.forEach((x,i)=>{let key=x.name+'|'+x.u;if(pantry.some(v=>v&&normalized(x.name).includes(v)))return;let ck=checked.includes(key);html+=`<label class="grocery ${ck?'checked':''}"><input type="checkbox" data-key="${key.replace(/"/g,'&quot;')}" ${ck?'checked':''}><span>${x.name} — ${Number(x.q.toFixed(2))} ${x.u}</span></label>`});html+='</div>';$('shoppingList').innerHTML=html;$('shoppingList').querySelectorAll('input').forEach(c=>c.onchange=()=>{let k=c.dataset.key;checked=c.checked?[...checked,k]:checked.filter(x=>x!==k);save();renderShopping()})}
$('generate').onclick=makeMenu;$('print').onclick=()=>window.print();$('clearChecked').onclick=()=>{checked=[];save();renderShopping()};$('reset').onclick=()=>{if(confirm('Сбросить настройки к первоначальным?')){settings=structuredClone(defaultSettings);menu=[];checked=[];save();location.reload()}};
renderAllChips();renderDietModes();if(menu.length){renderMenu();renderShopping();$('summary').textContent=`Сохранённое меню · ${menu.length} дней · магазин: ${$('store').selectedOptions[0].text}. Цены пока демонстрационные.`}
