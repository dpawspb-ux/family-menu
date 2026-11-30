const $=id=>document.getElementById(id);
const options={cuisines:['Домашняя кухня','Итальянская','Азиатская','Средиземноморская','Мексиканская','Рыбные блюда'],flavors:['Нежный','Сливочный','Сырный','Пряный','Острый','Кисло-сладкий'],methods:['В духовке','На сковороде','В мультиварке','На пару','Без жарки','Быстрые блюда'],excluded:['Баклажаны','Кинза','Грибы','Оливки','Лук','Чеснок','Рыба','Морепродукты','Свинина','Орехи'],restrictions:['Нет ограничений','Без лактозы','Без глютена','Без орехов','Без яиц']};
const defaultSettings={days:7,budget:7000,time:30,novelty:'balanced',cuisines:['Домашняя кухня','Итальянская','Рыбные блюда'],flavors:['Нежный','Сливочный','Сырный'],methods:['В духовке','На сковороде'],excluded:['Баклажаны','Кинза'],restrictions:['Нет ограничений'],customExcluded:[],pantry:[]};
let settings={...structuredClone(defaultSettings),...load('fm-settings',defaultSettings)};settings.pantry=settings.pantry||[];settings.customExcluded=settings.customExcluded||[];let menu=load('fm-menu',[]), checked=load('fm-checked',[]);
const recipes=[
{id:1,name:'Сырники со сметаной и ягодами',type:'Завтрак',time:20,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'На сковороде',cost:230,ingredients:[['Творог',400,'г'],['Яйцо',1,'шт'],['Мука',50,'г'],['Сметана',100,'г'],['Ягоды',100,'г']] ,steps:['Разомните творог и смешайте с яйцом и мукой.','Сформируйте сырники и обжарьте до золотистой корочки.','Подавайте со сметаной и ягодами.']},
{id:2,name:'Овсяная каша с яблоком',type:'Завтрак',time:12,cuisine:'Домашняя кухня',flavors:['Нежный'],method:'Быстрые блюда',cost:100,ingredients:[['Овсяные хлопья',150,'г'],['Молоко',400,'мл'],['Яблоко',1,'шт'],['Мёд',15,'г']],steps:['Залейте хлопья молоком и варите 5–7 минут.','Добавьте нарезанное яблоко и мёд.']},
{id:3,name:'Запечённый омлет с сыром',type:'Завтрак',time:25,cuisine:'Домашняя кухня',flavors:['Сырный','Нежный'],method:'В духовке',cost:190,ingredients:[['Яйцо',4,'шт'],['Молоко',100,'мл'],['Сыр',80,'г'],['Помидор',1,'шт']],steps:['Взбейте яйца с молоком.','Добавьте сыр и помидор, запекайте 15–20 минут при 180 °C.']},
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
{id:14,name:'Творожный десерт с бананом',type:'Завтрак',time:8,cuisine:'Домашняя кухня',flavors:['Нежный','Сладковатый'],method:'Без жарки',cost:180,ingredients:[['Творог',350,'г'],['Банан',2,'шт'],['Йогурт натуральный',100,'г']],steps:['Разомните банан.','Смешайте с творогом и йогуртом.']}
];
function load(k,f){try{return JSON.parse(localStorage.getItem(k))??structuredClone(f)}catch{return structuredClone(f)}}function save(){localStorage.setItem('fm-settings',JSON.stringify(settings));localStorage.setItem('fm-menu',JSON.stringify(menu));localStorage.setItem('fm-checked',JSON.stringify(checked))}
function renderChips(id,key){const el=$(id);el.innerHTML='';options[key].forEach(v=>{let b=document.createElement('button');b.className='chip '+(settings[key].includes(v)?'active':'');b.textContent=v;b.type='button';b.onclick=()=>{settings[key]=settings[key].includes(v)?settings[key].filter(x=>x!==v):[...settings[key],v];if(key==='restrictions'&&v==='Нет ограничений'&&settings[key].includes(v))settings[key]=[v];if(key==='restrictions'&&v!=='Нет ограничений')settings[key]=settings[key].filter(x=>x!=='Нет ограничений');save();renderChips(id,key)};el.append(b)})}
function renderAllChips(){renderChips('cuisines','cuisines');renderChips('flavors','flavors');renderChips('methods','methods');renderChips('excluded','excluded');renderChips('restrictions','restrictions');settings.customExcluded.forEach(v=>{let b=document.createElement('button');b.className='chip active';b.textContent='× '+v;b.onclick=()=>{settings.customExcluded=settings.customExcluded.filter(x=>x!==v);save();renderAllChips()};$('excluded').append(b)})}
['days','budget','time','novelty'].forEach(id=>{$(id).value=settings[id];$(id).addEventListener('change',()=>{settings[id]=id==='novelty'?$(id).value:Number($(id).value);save()})});
$('pantry').value=(settings.pantry||[]).join(', ');
$('pantry').addEventListener('change',()=>{settings.pantry=$('pantry').value.split(',').map(x=>x.trim()).filter(Boolean);save();renderShopping()});
$('addIngredient').onclick=()=>{let v=$('customIngredient').value.trim();if(v&&!settings.customExcluded.includes(v)){settings.customExcluded.push(v);$('customIngredient').value='';save();renderAllChips()}};
function normalized(s){return s.toLowerCase().replace(/ё/g,'е')}
function isExcluded(recipe){let banned=[...settings.excluded,...settings.customExcluded];return recipe.ingredients.some(([name])=>banned.some(x=>normalized(name).includes(normalized(x))||normalized(x).includes(normalized(name))))}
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
function makeMenu(){
  let eligible=recipes.filter(r=>r.time<=settings.time&&!isExcluded(r)&&!restricted(r));
  if(!eligible.length){$('menu').innerHTML='<div class="empty">Нет блюд с текущими ограничениями. Увеличьте время или измените предпочтения.</div>';menu=[];save();renderShopping();return}
  const budget=Number(settings.budget)||0, mealCount=settings.days*3;
  const mealBudget=budget>0?budget/mealCount:Infinity;
  let used=new Set(),total=0;menu=[];
  for(let d=0;d<settings.days;d++){
    let day=[];
    for(const type of ['Завтрак','Обед','Ужин']){
      let pool=eligible.filter(r=>r.type===type&&!used.has(r.id));
      if(!pool.length)pool=eligible.filter(r=>r.type===type);
      const remaining=budget>0?Math.max(0,budget-total):Infinity;
      pool.sort((a,b)=>score(b,used,remaining,mealBudget)-score(a,used,remaining,mealBudget));
      const r=pool[0];used.add(r.id);total+=r.cost;day.push({...r,day:d+1,meal:type});
    }
    menu.push(day);
  }
  $('summary').textContent=budget>0&&total>budget
    ?`${settings.days} дней · ориентировочно ${total.toLocaleString('ru-RU')} ₽. Выше бюджета на ${(total-budget).toLocaleString('ru-RU')} ₽ — попробуйте увеличить бюджет или сократить период. Цены демонстрационные.`
    :`${settings.days} дней · 2 взрослых и ребёнок 8 лет · ориентировочно ${total.toLocaleString('ru-RU')} ₽. Цены демонстрационные.`;
  save();renderMenu();renderShopping();
}
function renderMenu(){if(!menu.length)return;let html='';menu.forEach((day,i)=>{html+=`<article class="day"><h3>День ${i+1}</h3>`;day.forEach(r=>{html+=`<div class="meal"><div class="mealtype">${r.meal}</div><div><div class="mealname">${r.name}</div><div class="meta">${r.time} мин · ${r.method} · условно ${r.cost} ₽</div><details class="recipe"><summary>Рецепт и ингредиенты</summary><strong>Ингредиенты на семью</strong><ul>${r.ingredients.map(x=>`<li>${x[0]} — ${x[1]} ${x[2]}</li>`).join('')}</ul><strong>Приготовление</strong><ol>${r.steps.map(s=>`<li>${s}</li>`).join('')}</ol></details><button class="replace" data-id="${r.id}" data-day="${i}" data-meal="${r.meal}">Заменить блюдо</button></div></div>`});html+='</article>'});$('menu').innerHTML=html;$('menu').querySelectorAll('.replace').forEach(b=>b.onclick=()=>replaceMeal(+b.dataset.day,b.dataset.meal,+b.dataset.id))}
function replaceMeal(day,meal,id){let blocked=new Set(menu.flat().filter(x=>x.id!==id).map(x=>x.id));let pool=recipes.filter(r=>r.type===meal&&r.id!==id&&!blocked.has(r.id)&&r.time<=settings.time&&!isExcluded(r)&&!restricted(r));if(!pool.length)pool=recipes.filter(r=>r.type===meal&&r.id!==id&&r.time<=settings.time&&!isExcluded(r)&&!restricted(r));if(!pool.length){alert('Нет подходящей замены. Попробуйте изменить фильтры.');return}menu[day]=menu[day].map(x=>x.meal===meal?pool.sort((a,b)=>score(b,new Set()))[0]:x);save();renderMenu();renderShopping()}
function renderShopping(){if(!menu.length)return;let map=new Map();menu.flat().forEach(r=>r.ingredients.forEach(([name,q,u])=>{let key=name+'|'+u;if(!map.has(key))map.set(key,{name,q:0,u});map.get(key).q+=q}));let items=[...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru'));let pantry=(settings.pantry||[]).map(normalized);let html='<div class="shopping-list">';items.forEach((x,i)=>{let key=x.name+'|'+x.u;if(pantry.some(v=>v&&normalized(x.name).includes(v)))return;let ck=checked.includes(key);html+=`<label class="grocery ${ck?'checked':''}"><input type="checkbox" data-key="${key.replace(/"/g,'&quot;')}" ${ck?'checked':''}><span>${x.name} — ${Number(x.q.toFixed(2))} ${x.u}</span></label>`});html+='</div>';$('shoppingList').innerHTML=html;$('shoppingList').querySelectorAll('input').forEach(c=>c.onchange=()=>{let k=c.dataset.key;checked=c.checked?[...checked,k]:checked.filter(x=>x!==k);save();renderShopping()})}
$('generate').onclick=makeMenu;$('print').onclick=()=>window.print();$('clearChecked').onclick=()=>{checked=[];save();renderShopping()};$('reset').onclick=()=>{if(confirm('Сбросить настройки к первоначальным?')){settings=structuredClone(defaultSettings);menu=[];checked=[];save();location.reload()}};
renderAllChips();if(menu.length){renderMenu();renderShopping();$('summary').textContent=`Сохранённое меню · ${menu.length} дней · 2 взрослых и ребёнок 8 лет`}
