/* Optional retailer product catalog module.
   It deliberately refuses to fabricate product names/prices if no verified catalog was imported. */
(() => {
  const $ = id => document.getElementById(id);
  const STORE = {pyaterochka:['пятерочка','пятёрочка','pyaterochka'],lenta:['лента','lenta'],perekrestok:['перекресток','перекрёсток','perekrestok']};
  const norm = s => String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/gi,' ').trim();
  const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let catalog = read('fm-product-catalog',{products:[],prices:[],stores:[],source:'',loadedAt:''});
  let userCatalog = read('fm-product-catalog-user',null);
  let chosen = read('fm-product-choices',{});
  function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
  function storeKey(name){const n=norm(name);for(const [k,aliases] of Object.entries(STORE))if(aliases.some(a=>n.includes(norm(a))))return k;return n}
  function storeName(id){const s=(catalog.stores||[]).find(x=>String(x.id??x.store_id)===String(id));return s?.name||s?.title||String(id||'')}
  function priceFor(p){const id=String(p.id??p.product_id??p.sku??'');return(catalog.prices||[]).filter(x=>String(x.product_id??x.productId??x.id_product)===id).map(x=>({...x,network:x.store_name||x.store||storeName(x.store_id??x.storeId)})).filter(x=>storeKey(x.network)===$('store').value&&Number(x.price)>0).sort((a,b)=>Number(a.price)-Number(b.price))[0]}
  function tokens(s){return norm(s).split(' ').filter(x=>x.length>2&&!['натуральный','домашний','филе','для','свежий','свежая','свежие'].includes(x))}
  function score(ingredient,p){const t=tokens(ingredient),hay=norm([p.name,p.brand,p.category].join(' '));return t.length?t.filter(x=>hay.includes(x)).length/t.length:0}
  function title(p){return[p.brand,p.name].filter(Boolean).join(' ').trim()||p.title||'Без названия'}
  function collect(){const m=new Map();let saved=[];try{saved=JSON.parse(localStorage.getItem('fm-menu')||'[]')}catch{};saved.flat().forEach(r=>(r.ingredients||[]).forEach(([name,q,u])=>{const k=name+'|'+u;if(!m.has(k))m.set(k,{name,q:0,u});m.get(k).q+=q}));let pantry=[];try{pantry=(JSON.parse(localStorage.getItem('fm-settings')||'{}').pantry||[]).map(norm)}catch{};return[...m.values()].filter(x=>!pantry.some(v=>v&&norm(x.name).includes(v))).sort((a,b)=>a.name.localeCompare(b.name,'ru'))}
  function pack(p){let n=Number(p.pack_value??p.package_value??p.amount??p.volume),u=norm(p.pack_unit??p.package_unit??p.unit);if(!n)return null;if(u==='кг'||u==='kg')return{n:n*1000,u:'г'};if(u==='л'||u==='l')return{n:n*1000,u:'мл'};if(u==='г'||u==='g')return{n,u:'г'};if(u==='мл'||u==='ml')return{n,u:'мл'};if(u.includes('шт')||u==='pcs')return{n,u:'шт'};return{n,u:p.pack_unit||p.unit||''}}
  function render(){const out=$('productMatches');if(!out)return;const items=collect();if(!items.length){out.innerHTML='';return}
    if(!catalog.products?.length){$('catalogStatus').textContent='Каталог не подключён. Импортируйте файл с проверенными товарами и ценами выбранной сети. До этого показываем ингредиенты, не выдумывая бренды и стоимость.';out.innerHTML=items.map(x=>`<div class="product-row"><div><strong>${esc(x.name)}</strong><small>Потребность: ${x.q} ${esc(x.u)}</small></div><span class="match-muted">Реальный товар не найден</span></div>`).join('');return}
    $('catalogStatus').textContent=`Импортировано товаров: ${catalog.products.length} · магазин: ${$('store').selectedOptions[0].text} · источник: ${esc(catalog.source||'не указан')} · дата данных: ${esc(catalog.loadedAt||'не указана')}.`;
    out.innerHTML=items.map(i=>{let cs=catalog.products.map(p=>({p,s:score(i.name,p),pr:priceFor(p)})).filter(x=>x.s>=.5&&x.pr).sort((a,b)=>b.s-a.s||a.pr.price-b.pr.price).slice(0,5);let picked=cs.find(x=>String(x.p.id??x.p.product_id??x.p.sku)===String(chosen[i.name]))||cs[0];if(!picked)return`<div class="product-row"><div><strong>${esc(i.name)}</strong><small>Потребность: ${i.q} ${esc(i.u)}</small></div><span class="match-muted">Подходящего товара для выбранной сети нет</span></div>`;
      const p=picked.p,pr=picked.pr,pk=pack(p),url=p.url||p.product_url||p.link;let count='—',sum='—',rest='';if(pk&&pk.u===i.u&&pk.n>0){const n=Math.ceil(i.q/pk.n);count=n+' уп.';sum=(n*Number(pr.price)).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽';rest=` · остаток ${+(n*pk.n-i.q).toFixed(2)} ${esc(i.u)}`}
      const link=url?`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(title(p))}</a>`:esc(title(p));
      const alts=cs.length>1?`<details class="candidate-list"><summary>Другие товары (${cs.length-1})</summary>${cs.slice(1).map(c=>`<button class="candidate" type="button" data-i="${esc(i.name)}" data-p="${esc(c.p.id??c.p.product_id??c.p.sku)}">${esc(title(c.p))} · ${Number(c.pr.price).toLocaleString('ru-RU')} ₽</button>`).join('')}</details>`:'';
      return`<article class="product-row"><div class="product-ingredient"><strong>${esc(i.name)}</strong><small>По рецепту: ${i.q} ${esc(i.u)}</small></div><div class="real-product">${link}<small>${esc(p.pack_value??p.package_value??p.amount??'')} ${esc(p.pack_unit??p.package_unit??p.unit??'')} · ${esc(pr.network)} · дата цены: ${esc(pr.date??pr.updated_at??catalog.loadedAt??'не указана')}</small><div class="product-cost"><b>${Number(pr.price).toLocaleString('ru-RU')} ₽ за упаковку</b><span>К покупке: ${count} · сумма: ${sum}${rest}</span></div><small class="match-confidence">Сначала совпадение товара (${Math.round(picked.s*100)}%), цена — только внутри подходящих кандидатов. Проверьте фасовку.</small>${alts}</div></article>`}).join('');
    out.querySelectorAll('.candidate').forEach(b=>b.onclick=()=>{chosen[b.dataset.i]=b.dataset.p;localStorage.setItem('fm-product-choices',JSON.stringify(chosen));render()});
  }
  $('catalogFile')?.addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{let txt;if(f.name.toLowerCase().endsWith('.gz')){if(!('DecompressionStream' in window))throw Error('браузер не умеет распаковать gzip; распакуйте архив на компьютере и выберите JSON');const stream=f.stream().pipeThrough(new DecompressionStream('gzip'));txt=await new Response(stream).text()}else txt=await f.text();const d=JSON.parse(txt),products=d.products||d.items||d.goods;if(!Array.isArray(products))throw Error('в файле нет массива products');catalog={products,prices:d.prices||d.offers||[],stores:d.stores||[],source:d.source||d.provider||f.name,loadedAt:d.loadedAt||d.date||new Date().toLocaleDateString('ru-RU')};localStorage.setItem('fm-product-catalog',JSON.stringify(catalog));
      localStorage.setItem('fm-product-catalog-user',JSON.stringify(catalog));userCatalog=catalog;chosen={};localStorage.setItem('fm-product-choices','{}');render()}catch(err){$('catalogStatus').textContent='Не удалось импортировать: '+err.message}});
  $('downloadCatalogTemplate')?.addEventListener('click',()=>{const d={source:'Источник / лицензия',loadedAt:'YYYY-MM-DD',stores:[{id:'store-id',name:'Пятёрочка'}],products:[{id:'product-id',name:'Точное название товара',brand:'Бренд',pack_value:900,pack_unit:'мл',category:'Молоко',url:'https://example.com/product'}],prices:[{product_id:'product-id',store_id:'store-id',price:129.9,date:'YYYY-MM-DD'}]};const u=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='family-menu-product-catalog-template.json';a.click();URL.revokeObjectURL(u)});
  const original=window.renderShopping;if(typeof original==='function')window.renderShopping=function(){original();render()};
  $('store')?.addEventListener('change',render);
  // Load shared catalogue committed to GitHub Pages root.
  // A manually imported local file remains an override in this browser.
  fetch('./products.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('catalog not found');return r.json()})
    .then(d=>{if(Array.isArray(d.products)&&Array.isArray(d.prices)){
      catalog=d;localStorage.setItem('fm-product-catalog',JSON.stringify(catalog));
      if(userCatalog)catalog=userCatalog;
      render();
    }}).catch(()=>{if(userCatalog)catalog=userCatalog;render()});
  render();
})();
