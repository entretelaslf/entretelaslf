alert('SCRIPT FUNCIONA')
const menuToggle=document.getElementById('menuToggle');
const mainNav=document.getElementById('mainNav');
menuToggle?.addEventListener('click',()=>mainNav.classList.toggle('open'));
mainNav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>mainNav.classList.remove('open')));
document.getElementById('year').textContent=new Date().getFullYear();

const $=id=>document.getElementById(id);
const money=value=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(Number(value)||0);
const whatsapp='https://wa.me/543416158838';
let products=[],categories=[],activeCategory=null,cart=[];
let supabase=null;
let db=null;
if(window.supabase?.createClient && window.SUPABASE_URL?.startsWith('http') && window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.includes('PEGAR_')){
  db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
}
function categoryName(slug){return categories.find(c=>c.slug===slug)?.name || ({'indumentaria':'Indumentaria','tazas-y-bebidas':'Tazas y bebidas','escolar-y-jardin':'Escolar y jardín','deportes':'Deportes','accesorios':'Accesorios','hogar-y-regalos':'Hogar y regalos','impresion-3d':'Impresión 3D'}[slug]||'Productos');}
function productCategory(p){return p.categories?.slug || categories.find(c=>c.id===p.category_id)?.slug || '';}
function safeText(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function filteredProducts(){return activeCategory?products.filter(p=>productCategory(p)===activeCategory):products;}
function renderCatalog(){
  const grid=$('productGrid'); if(!grid)return;
  const list=filteredProducts();
  $('catalogTitle').innerHTML=activeCategory?`${safeText(categoryName(activeCategory))} <em>— catálogo</em>`:'Nuestros <em>productos</em>';
  $('catalogBack').hidden=!activeCategory;
  if(!supabase){$('catalogStatus').textContent='El catálogo se activará cuando conectemos la tienda con Supabase.';grid.innerHTML='<div class="catalog-empty"><span>✳</span><h3>Muy pronto vas a encontrar acá nuestros productos</h3><p>Estamos preparando el catálogo para que puedas ver fotos, precios y opciones antes de comprar.</p></div>';return;}
  if(!list.length){$('catalogStatus').textContent=activeCategory?'Todavía no hay productos publicados en esta categoría.':'Todavía no hay productos publicados.';grid.innerHTML='<div class="catalog-empty"><span>✳</span><h3>Estamos preparando esta selección</h3><p>Pronto vas a poder ver los productos disponibles acá.</p></div>';return;}
  $('catalogStatus').textContent=`${list.length} ${list.length===1?'producto':'productos'}`;
  grid.innerHTML=list.map(p=>`<article class="product-card"><button class="product-open" data-product="${safeText(p.id)}" type="button"><div class="product-photo">${p.image_url?`<img src="${safeText(p.image_url)}" alt="${safeText(p.name)}" loading="lazy">`:'<span>ENTRETELAS L.F.</span>'}</div><div class="product-info"><small>${safeText(categoryName(productCategory(p)))}</small><h3>${safeText(p.name)}</h3><strong>${p.price!=null?money(p.price):safeText(p.price_label||'Consultar precio')}</strong></div></button><button class="quick-add" data-product="${safeText(p.id)}" type="button">Ver producto +</button></article>`).join('');
  grid.querySelectorAll('[data-product]').forEach(b=>b.addEventListener('click',()=>openProduct(b.dataset.product)));
}
async function loadCatalog(){
  if(!supabase){renderCatalog();return;}
  $('catalogStatus').textContent='Cargando productos…';
  alert('SCRIPT FUNCIONA');
  $('catalogStatus').textContent='Conectando con Supabase...';
  const [cr,pr]=await Promise.all([
    db.from('categories').select('*').eq('active',true).order('sort_order'),
    db.from('products').select('*, categories(name,slug)').eq('active',true).order('sort_order')
  ]);
 if(cr.error||pr.error){
  $('catalogStatus').textContent='Error: '+(cr.error?.message||pr.error?.message||'Error desconocido');
  console.error(cr.error,pr.error);
  return;
}
  categories=cr.data||[];products=pr.data||[];renderCatalog();
}
function openProduct(id){
  const p=products.find(x=>String(x.id)===String(id));if(!p)return;
  const variants=Array.isArray(p.variants)?p.variants:[];
  const variantOptions=variants.map(v=>typeof v==='string'?v:(v?.name||v?.label||v?.value||'')).filter(Boolean);
  $('modalProductContent').innerHTML=`<div class="modal-product-layout"><div class="modal-product-photo">${p.image_url?`<img src="${safeText(p.image_url)}" alt="${safeText(p.name)}">`:'<span>ENTRETELAS L.F.</span>'}</div><div class="modal-product-copy"><small>${safeText(categoryName(productCategory(p)))}</small><h2 id="modalProductName">${safeText(p.name)}</h2><strong class="modal-price">${p.price!=null?money(p.price):safeText(p.price_label||'Consultar precio')}</strong><p>${safeText(p.description||'Producto personalizado. Consultanos por opciones y disponibilidad.')}</p>${variantOptions.length?`<label class="variant-label" for="productVariant">Elegí una opción</label><select id="productVariant">${variantOptions.map(v=>`<option>${safeText(v)}</option>`).join('')}</select>`:''}<label class="variant-label" for="productQty">Cantidad</label><input id="productQty" type="number" min="1" max="99" value="1"><button class="button button-dark add-cart-button" id="addCartButton" type="button">Agregar al carrito</button></div></div>`;
  $('addCartButton').addEventListener('click',()=>{const qty=Math.max(1,Math.min(99,Number($('productQty').value)||1));const variant=$('productVariant')?.value||'';const key=`${p.id}|${variant}`;const existing=cart.find(i=>i.key===key);if(existing)existing.qty+=qty;else cart.push({key,id:p.id,name:p.name,price:Number(p.price)||0,priceLabel:p.price!=null?null:(p.price_label||'Consultar precio'),variant,qty});updateCart();$('productModal').hidden=true;openCart();});
  $('productModal').hidden=false;
}
function updateCart(){
  $('cartCount').textContent=cart.reduce((n,i)=>n+i.qty,0);
  $('cartItems').innerHTML=cart.length?cart.map(i=>`<div class="cart-line"><div><b>${safeText(i.name)}</b><small>${i.variant?safeText(i.variant)+' · ':''}${i.qty} un. · ${i.price?money(i.price*i.qty):safeText(i.priceLabel)}</small></div><button data-remove="${safeText(i.key)}" aria-label="Quitar ${safeText(i.name)}" type="button">×</button></div>`).join(''):'<p>Tu carrito está vacío.</p>';
  $('cartItems').querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{cart=cart.filter(i=>i.key!==b.dataset.remove);updateCart();}));
  const total=cart.reduce((n,i)=>n+i.price*i.qty,0);$('cartTotal').textContent=money(total);
  $('checkoutButton').disabled=!cart.length;
}
function openCart(){$('cartDrawer').classList.add('open');$('cartDrawer').setAttribute('aria-hidden','false');$('drawerScrim').hidden=false;}
function closeCart(){$('cartDrawer').classList.remove('open');$('cartDrawer').setAttribute('aria-hidden','true');$('drawerScrim').hidden=true;}
document.querySelectorAll('.category-card[data-category]').forEach(card=>card.addEventListener('click',()=>{activeCategory=card.dataset.category;renderCatalog();}));
$('catalogBack').addEventListener('click',()=>{activeCategory=null;renderCatalog();});
$('modalClose').addEventListener('click',()=>$('productModal').hidden=true);
$('productModal').addEventListener('click',e=>{if(e.target===$('productModal'))$('productModal').hidden=true;});
$('cartOpen').addEventListener('click',openCart);$('cartClose').addEventListener('click',closeCart);$('drawerScrim').addEventListener('click',closeCart);
$('checkoutButton').addEventListener('click',()=>{const lines=cart.map(i=>`• ${i.name}${i.variant?' ('+i.variant+')':''} x${i.qty} — ${i.price?money(i.price*i.qty):i.priceLabel}`).join('\n');const total=cart.reduce((n,i)=>n+i.price*i.qty,0);const msg=`¡Hola! Quiero realizar este pedido en Entretelas L.F.:\n\n${lines}\n\nTotal estimado: ${money(total)}\n\nQuisiera coordinar el pago y el envío. ¡Gracias!`;window.open(`${whatsapp}?text=${encodeURIComponent(msg)}`,'_blank','noopener');});
updateCart();loadCatalog();
