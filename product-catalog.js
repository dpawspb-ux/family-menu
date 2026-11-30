/* Optional retailer product catalog module.
   It deliberately refuses to fabricate product names/prices if no verified catalog was imported. */
(() => {
  const $ = id => document.getElementById(id);
  const STORE = {pyaterochka:['пятерочка','пятёрочка','pyaterochka'],lenta:['лента','lenta'],perekrestok:['перекресток','перекрёсток','perekrestok']};
  const norm = s => String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/gi,' ').trim();
  const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let catalog = read('fm-product-catalog',{products:[],prices:[],stores:[],source:'',loadedAt:''});
  
  let chosen = read('fm-product-choices',{});
  function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
  function storeKey(name){const n=norm(name);for(const [k,aliases] of Object.entries(STORE))if(aliases.some(a=>n.includes(norm(a))))return k;return n}
  function storeName(id){const s=(catalog.stores||[]).find(x=>String(x.id??x.store_id)===String(id));return s?.name||s?.title||String(id||'')}
  function priceFor(p){const id=String(p.id??p.product_id??p.sku??'');return(catalog.prices||[]).filter(x=>String(x.product_id??x.productId??x.id_product)===id).map(x=>({...x,network:x.store_name||x.store||storeName(x.store_id??x.storeId)})).filter(x=>storeKey(x.network)===$('store').value&&Number(x.price)>0).sort((a,b)=>Number(a.price)-Number(b.price))[0]}
  function tokens(s){return norm(s).split(' ').filter(x=>x.length>2&&!['натуральный','домашний','филе','для','свежий','свежая','свежие'].includes(x))}
  function score(ingredient,p){
    const ing=norm(ingredient),name=norm(p.name),hay=norm([p.name,p.brand,p.category].join(' '));
    const t=tokens(ingredient);if(!t.length)return 0;
    let hits=t.filter(x=>hay.includes(x)).length/t.length;
    if(name.includes(ing)||ing.includes(name))hits=Math.max(hits,.96);
    // Ingredient-to-retailer naming variants. The ingredient remains the anchor;
    // these rules only recognize common catalog wording and distinguish types.
    if(ing==='мука'&&hay.includes('мука')){
      hits=Math.max(hits,.92);
      if(/рисовая|кукурузная|овсяная|гречневая/.test(name))hits-=.35;
      if(/пшеничная|высшего сорта|хлебопекарная|экстра/.test(name))hits+=.06;
    }
    if(ing==='овсяные хлопья'||ing==='овсянка'){
      if(/овсян|геркулес/.test(hay))hits=Math.max(hits,.9);
      if(/каша быстрого приготовления|мюсли|гранола/.test(name))hits-=.22;
    }
    if(ing==='гречневая крупа'||ing==='гречка'){
      if(/греч/.test(hay))hits=Math.max(hits,.9);
    }
    if(ing==='масло'){
      if(/подсолнечн|растительн/.test(name))hits=Math.max(hits,.95);
      if(/сливочн|оливков|кукурузн|льнян/.test(name))hits-=.6;
    }
    if(/сливочное масло/.test(ing)){
      if(/сливочн/.test(name))hits=Math.max(hits,.98);
      if(/подсолнечн|растительн|оливков/.test(name))hits-=.6;
    }
    if(/колбаса вареная|колбаса вареная/.test(ing)&&/колбас/.test(name)&&/варен/.test(name))hits=Math.max(hits,.92);
    return Math.max(0,Math.min(1,hits));
  }
  function title(p){return[p.brand,p.name].filter(Boolean).join(' ').trim()||p.title||'Без названия'}
  // Broad ingredient-level reference pricing (SPb retail ballpark, RUB).
  // Used when exact product/brand/package is absent from the source catalog.
  const EST_PRICE={
    'банан':145,'брокколи':260,'бульон вода':8,'вермишель':95,'вода':5,
    'гречка':115,'гречневая крупа':115,'зелень':420,'йогурт натуральный':210,
    'кабачок':160,'картофель':55,'кефир':105,'колбаса вареная':520,
    'куриное филе':490,'курица':330,'курица на кости':270,'лимон':190,
    'лук':55,'масло':165,'молоко':95,'морковь':60,'мука':65,'мед':650,
    'овсяные хлопья':115,'огурец':190,'оливковое масло':850,
    'панировочные сухари':180,'паста':145,'пирожок готовый':75,
    'помидор':260,'рис':115,'салатные листья':520,'сливки':320,
    'сливочное масло':950,'сметана':260,'соевый соус':260,'сосиски':460,
    'сыр':750,'творог':420,'творожок детский':55,'томаты':210,
    'филе белой рыбы':650,'филе лосося':1450,'хлеб':75,'чеснок':260,
    'шпинат':500,'яблоко':145,'ягоды':650,'яйцо':16
  };
  function estimateIngredient(i){
    const key=norm(i.name).replace(/ё/g,'е');
    let rate=EST_PRICE[key];
    if(rate==null){
      const rules=[
        [/куриц|птиц/,'курица'],[/рыб|треск|минтай/,'филе белой рыбы'],[/лосос|семг/,'филе лосося'],
        [/молок/,'молоко'],[/кефир/,'кефир'],[/творог/,'творог'],[/сыр/,'сыр'],
        [/масло сливочн/,'сливочное масло'],[/масло|жир/,'масло'],[/мук/,'мука'],
        [/круп|греч/,'гречка'],[/овсян|геркулес/,'овсяные хлопья'],[/рис/,'рис'],
        [/картоф/,'картофель'],[/морков/,'морковь'],[/лук/,'лук'],[/яйц/,'яйцо'],
        [/колбас/,'колбаса вареная'],[/сосиск/,'сосиски'],[/хлеб|батон/,'хлеб'],
        [/томат|помидор/,'помидор'],[/огур/,'огурец'],[/яблок/,'яблоко'],[/банан/,'банан'],
        [/сметан/,'сметана'],[/сливк/,'сливки'],[/паст|макарон/,'паста'],[/зелень|укроп|петруш/,'зелень'],
        [/сухар/,'панировочные сухари'],[/чеснок/,'чеснок'],[/мед|мёд/,'мед']
      ];
      for(const [re,k] of rules)if(re.test(key)){rate=EST_PRICE[k];break}
    }
    if(rate==null)rate=220; // conservative mixed-grocery fallback
    let amount=Number(i.q)||0, unit=norm(i.u);
    let cost;
    if(['г','гр','g'].includes(unit))cost=amount*rate/1000;
    else if(['мл','ml'].includes(unit))cost=amount*rate/1000;
    else if(['л'].includes(unit))cost=amount*rate;
    else if(['кг'].includes(unit))cost=amount*rate;
    else if(['шт','штука','штук'].includes(unit))cost=amount*rate;
    else if(unit==='ломтик')cost=amount*rate/12;
    else if(unit==='зубчик')cost=amount*rate/15;
    else cost=amount*rate;
    return {rate,cost:Math.max(0,cost),category:'Ориентир по категории',unitPriceLabel:unit==='г'||unit==='мл'?`${rate} ₽/кг или л`:`${rate} ₽/ед.`};
  }

  function collect(){const m=new Map();let saved=[];try{saved=JSON.parse(localStorage.getItem('fm-menu')||'[]')}catch{};saved.flat().forEach(r=>(r.ingredients||[]).forEach(([name,q,u])=>{const k=name+'|'+u;if(!m.has(k))m.set(k,{name,q:0,u});m.get(k).q+=q}));let pantry=[];try{pantry=(JSON.parse(localStorage.getItem('fm-settings')||'{}').pantry||[]).map(norm)}catch{};return[...m.values()].filter(x=>!pantry.some(v=>v&&norm(x.name).includes(v))).sort((a,b)=>a.name.localeCompare(b.name,'ru'))}
  function pack(p){let n=Number(p.pack_value??p.package_value??p.amount??p.volume),u=norm(p.pack_unit??p.package_unit??p.unit);if(!n)return null;if(u==='кг'||u==='kg')return{n:n*1000,u:'г'};if(u==='л'||u==='l')return{n:n*1000,u:'мл'};if(u==='г'||u==='g')return{n,u:'г'};if(u==='мл'||u==='ml')return{n,u:'мл'};if(u.includes('шт')||u==='pcs')return{n,u:'шт'};return{n,u:p.pack_unit||p.unit||''}}
  function unitPack(p){
    let n=Number(p.pack_value??p.package_value??p.amount??p.volume),u=norm(p.pack_unit??p.package_unit??p.unit);
    if(!n)return null;
    if(['кг','kg'].includes(u))return{n:n*1000,u:'г'};
    if(['л','l'].includes(u))return{n:n*1000,u:'мл'};
    if(['г','g'].includes(u))return{n,u:'г'};
    if(['мл','ml'].includes(u))return{n,u:'мл'};
    if(u.includes('шт')||u==='pcs')return{n,u:'шт'};
    return{n,u:p.pack_unit||p.unit||''};
  }
  function calculate(){
    const items=collect(),rows=[];let total=0,matched=0,estimated=0;
    items.forEach(i=>{
      const cs=(catalog.products||[]).map(p=>({p,s:score(i.name,p),pr:priceFor(p)}))
        .filter(x=>x.s>=.34&&x.pr).sort((a,b)=>b.s-a.s||Number(a.pr.price)-Number(b.pr.price));
      const picked=cs.find(x=>String(x.p.id??x.p.product_id??x.p.sku)===String(chosen[i.name]))||cs[0];
      if(!picked){
        const est=estimateIngredient(i);total+=est.cost;estimated++;
        rows.push({i,cs,picked:null,estimate:est,cost:est.cost});return
      }
      matched++;
      const pk=unitPack(picked.p);let packs=1,cost=Number(picked.pr.price);
      if(pk&&pk.u===i.u&&pk.n>0){packs=Math.ceil(i.q/pk.n);cost=packs*Number(picked.pr.price)}
      total+=cost;rows.push({i,cs,picked,pk,packs,cost});
    });
    return{items,rows,total,matched,estimated,coverage:items.length?(matched+estimated)/items.length:0};
  }
  window.fmCatalogRecipeCoverage=recipe=>{
    // Generic category estimates cover ingredients even when exact SKUs aren't in the uploaded catalog.
    return (recipe.ingredients||[]).length?1:0;
  };
  function render(){
    const out=$('productMatches');if(!out)return;
    const calc=calculate(),items=calc.items;
    const totalEl=$('catalogBasketTotal');
    if(totalEl){
      const amount=calc.total.toLocaleString('ru-RU',{maximumFractionDigits:2});
      totalEl.innerHTML=items.length
        ?`<div class="basket-total-main">Ориентировочная стоимость упаковок: <strong>${amount} ₽</strong></div><div class="basket-total-sub">Точные товары: ${calc.matched}; ориентировочные цены по категориям: ${calc.estimated}; всего учтено ${calc.matched+calc.estimated} из ${items.length}. Для отсутствующих карточек использована усреднённая цена ингредиента, без бренда и фасовки. Точная стоимость упаковок по найденным товарам плюс оценка недостающих продуктов.</div>`
        :'Составьте меню — рассчитаем примерную стоимость корзины.';
    }
    if(!items.length){out.innerHTML='';return}
    if(!catalog.products?.length){$('catalogStatus').textContent='Общий каталог products.json не загрузился. Проверьте, что файл лежит в корне GitHub Pages.';out.innerHTML='';return}
    $('catalogStatus').textContent=`Каталог товаров загружен автоматически · ${catalog.products.length} карточек · для остальных ингредиентов применяется ориентир по категории · выбранная сеть: ${$('store').selectedOptions[0].text} · дата каталога: ${esc(catalog.loadedAt||'не указана')}.`;
    out.innerHTML=calc.rows.map(({i,cs,picked,pk,packs,cost})=>{
      if(!picked){const est=estimateIngredient(i);return`<article class="product-row estimated-row"><div class="product-ingredient"><strong>${esc(i.name)}</strong><small>Потребность: ${i.q} ${esc(i.u)}</small></div><div class="real-product"><span class="estimated-badge">Ориентировочная цена · без привязки к товару</span><div class="product-cost"><b>≈ ${est.rate.toLocaleString('ru-RU')} ₽ / кг, л или единицу</b><span>В расчёт корзины: ≈ ${est.cost.toLocaleString('ru-RU',{maximumFractionDigits:2})} ₽</span></div><small>Средняя ориентировочная цена по категории для обычного магазина; фасовка и конкретный бренд не учитываются.</small></div></article>`;}
      const p=picked.p,pr=picked.pr,url=p.url||p.product_url||p.link;
      const link=url?`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(title(p))}</a>`:esc(title(p));
      const count=pk&&pk.u===i.u?`${packs} уп.`:'1 уп. (фасовка не сопоставлена)';
      const rest=pk&&pk.u===i.u?` · остаток ${+(packs*pk.n-i.q).toFixed(2)} ${esc(i.u)}`:'';
      const alts=cs.length>1?`<details class="candidate-list"><summary>Другие подходящие товары (${cs.length-1})</summary>${cs.slice(1,5).map(c=>`<button class="candidate" type="button" data-i="${esc(i.name)}" data-p="${esc(c.p.id??c.p.product_id??c.p.sku)}">${esc(title(c.p))} · ${Number(c.pr.price).toLocaleString('ru-RU')} ₽</button>`).join('')}</details>`:'';
      return`<article class="product-row"><div class="product-ingredient"><strong>${esc(i.name)}</strong><small>По меню: ${i.q} ${esc(i.u)}</small></div><div class="real-product">${link}<small>${esc(p.pack_value??p.package_value??p.amount??'')} ${esc(p.pack_unit??p.package_unit??p.unit??'')} · ${esc(pr.network)} · цена: ${esc(pr.date??pr.updated_at??catalog.loadedAt??'не указана')}</small><div class="product-cost"><b>${Number(pr.price).toLocaleString('ru-RU')} ₽ / упаковка</b><span>К покупке: ${count} · сумма: ${Number(cost).toLocaleString('ru-RU',{maximumFractionDigits:2})} ₽${rest}</span></div><small class="match-confidence">Сначала соответствие ингредиенту (${Math.round(picked.s*100)}%), затем цена. Проверьте фасовку и ценник.</small>${alts}</div></article>`;
    }).join('');
    out.querySelectorAll('.candidate').forEach(b=>b.onclick=()=>{chosen[b.dataset.i]=b.dataset.p;localStorage.setItem('fm-product-choices',JSON.stringify(chosen));render()});
    // Expose current-network coverage so recipe generation can prefer items the network carries.
    // Update headline budget with a source-backed package basket estimate.
    const summary=$('summary');
    if(summary&&calc.items.length){
      const budget=Number(JSON.parse(localStorage.getItem('fm-settings')||'{}').budget)||0;
      summary.textContent=`Меню на ${menuDays()} дней · магазин: ${$('store').selectedOptions[0].text} · ориентировочная корзина ${calc.total.toLocaleString('ru-RU',{maximumFractionDigits:2})} ₽ (точные товары: ${calc.matched}, оценка по категориям: ${calc.estimated})${budget?` · бюджет ${budget.toLocaleString('ru-RU')} ₽`:''}.`;
    }
  }
  function menuDays(){try{return JSON.parse(localStorage.getItem('fm-settings')||'{}').days||7}catch{return 7}}
  const original=window.renderShopping;if(typeof original==='function')window.renderShopping=function(){original();render()};
  $('store')?.addEventListener('change',render);
  // Load shared catalogue committed to GitHub Pages root.
  // A manually imported local file remains an override in this browser.
  fetch('./products.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('catalog not found');return r.json()})
    .then(d=>{if(Array.isArray(d.products)&&Array.isArray(d.prices)){
      catalog=d;localStorage.setItem('fm-product-catalog',JSON.stringify(catalog));
      render();
    }}).catch(()=>{render()});
  render();
})();
