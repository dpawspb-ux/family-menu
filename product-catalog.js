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
    const items=collect(),rows=[];let total=0,matched=0;
    items.forEach(i=>{
      const cs=(catalog.products||[]).map(p=>({p,s:score(i.name,p),pr:priceFor(p)}))
        .filter(x=>x.s>=.34&&x.pr).sort((a,b)=>b.s-a.s||Number(a.pr.price)-Number(b.pr.price));
      const picked=cs.find(x=>String(x.p.id??x.p.product_id??x.p.sku)===String(chosen[i.name]))||cs[0];
      if(!picked){rows.push({i,cs,picked:null,amount:null});return}
      matched++;
      const pk=unitPack(picked.p);let packs=1,cost=Number(picked.pr.price);
      if(pk&&pk.u===i.u&&pk.n>0){packs=Math.ceil(i.q/pk.n);cost=packs*Number(picked.pr.price)}
      total+=cost;rows.push({i,cs,picked,pk,packs,cost});
    });
    return{items,rows,total,matched,coverage:items.length?matched/items.length:0};
  }
  window.fmCatalogRecipeCoverage=recipe=>{
    const ins=recipe.ingredients||[];if(!ins.length)return 0;if(!catalog.products?.length)return 1;
    const available=ins.filter(([name])=>(catalog.products||[]).some(prod=>score(name,prod)>=.34&&priceFor(prod))).length;
    return available/ins.length;
  };
  function render(){
    const out=$('productMatches');if(!out)return;
    const calc=calculate(),items=calc.items;
    const totalEl=$('catalogBasketTotal');
    if(totalEl){
      const amount=calc.total.toLocaleString('ru-RU',{maximumFractionDigits:2});
      totalEl.innerHTML=items.length
        ?`<div class="basket-total-main">Ориентировочная стоимость упаковок: <strong>${amount} ₽</strong></div><div class="basket-total-sub">Подобрано ${calc.matched} из ${items.length} ингредиентов для сети ${esc($('store').selectedOptions[0].text)}. ${calc.matched<items.length?'По непокрытым позициям цена не добавлена.':''} Считаем целые упаковки, это оценка покупки, не стоимость съеденной порции.</div>`
        :'Составьте меню — рассчитаем примерную стоимость корзины.';
    }
    if(!items.length){out.innerHTML='';return}
    if(!catalog.products?.length){$('catalogStatus').textContent='Общий каталог products.json не загрузился. Проверьте, что файл лежит в корне GitHub Pages.';out.innerHTML='';return}
    $('catalogStatus').textContent=`Каталог загружен автоматически · ${catalog.products.length} товарных позиций · выбранная сеть: ${$('store').selectedOptions[0].text} · дата каталога: ${esc(catalog.loadedAt||'не указана')}.`;
    out.innerHTML=calc.rows.map(({i,cs,picked,pk,packs,cost})=>{
      if(!picked)return`<article class="product-row"><div><strong>${esc(i.name)}</strong><small>Потребность: ${i.q} ${esc(i.u)}</small></div><span class="match-muted">В каталоге выбранной сети подходящий товар не найден</span></article>`;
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
      summary.textContent=`Меню на ${menuDays()} дней · магазин: ${$('store').selectedOptions[0].text} · ориентировочная корзина ${calc.total.toLocaleString('ru-RU',{maximumFractionDigits:2})} ₽ (${calc.matched}/${calc.items.length} позиций с ценой)${budget?` · бюджет ${budget.toLocaleString('ru-RU')} ₽`:''}.`;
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
