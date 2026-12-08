const products = [
  {id:1,name:'Osito Clásico',category:'Ositos',price:19.99,image:'assets/osito.jpg',description:'Un abrazo suave para cualquier día.',tag:'Favorito'},
  {id:2,name:'Conejita Aurora',category:'Conejitos',price:18.99,image:'assets/conejita.jpg',description:'Dulce, tierna y lista para abrazar.',tag:'Popular'},
  {id:3,name:'Stitch de Peluche',category:'Fantasia',price:24.99,image:'assets/peluche-azul.jpg',description:'Un compañero adorable y divertido.',tag:'Especial'},
  {id:4,name:'Kirby Peluche',category:'Fantasia',price:22.99,image:'assets/kirby.jpg',description:'Pequeño, redondito y encantador.',tag:'Nuevo'},
  {id:5,name:'Gatita Dulce',category:'Animalitos',price:21.99,image:'assets/gatita.jpg',description:'Una gatita con mucho estilo.',tag:''},
  {id:6,name:'Dino Amigable',category:'Fantasia',price:20.99,image:'assets/dinosaurio.jpg',description:'El dinosaurio más abrazable.',tag:''},
  {id:7,name:'Pingüino Kawaii',category:'Animalitos',price:17.99,image:'assets/pinguino.jpg',description:'Un amigo pequeño y muy suave.',tag:'Oferta'},
  {id:8,name:'Panda Tierno',category:'Animalitos',price:19.99,image:'assets/panda.jpg',description:'Ternura en blanco y negro.',tag:''}
];
const $ = (selector) => document.querySelector(selector);
const productGrid = $('#productGrid');
let cart = JSON.parse(localStorage.getItem('peluchelia-cart') || '[]');
let activeCategory = 'Todos';
let searchTerm = '';
let toastTimer;
const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value);

function saveCart(){ localStorage.setItem('peluchelia-cart',JSON.stringify(cart)); }
function filteredProducts(){
  let list = products.filter(p => (activeCategory==='Todos'||p.category===activeCategory) && (p.name.toLowerCase().includes(searchTerm)||p.description.toLowerCase().includes(searchTerm)));
  const sort = $('#sortSelect').value;
  if(sort==='low') list.sort((a,b)=>a.price-b.price);
  if(sort==='high') list.sort((a,b)=>b.price-a.price);
  if(sort==='az') list.sort((a,b)=>a.name.localeCompare(b.name));
  return list;
}
function renderProducts(){
  const list=filteredProducts();
  productGrid.innerHTML=list.map(p=>`<article class="product-card">
    <div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy">${p.tag?`<span class="product-tag">${p.tag}</span>`:''}<button class="favorite-button" data-favorite="${p.id}" aria-label="Marcar ${p.name} como favorito">♡</button></div>
    <div class="product-info"><h3>${p.name}</h3><p class="product-description">${p.description}</p><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-button" data-add="${p.id}">＋ Agregar</button></div></div>
  </article>`).join('');
  $('#emptyState').hidden=list.length!==0;
  productGrid.hidden=list.length===0;
  $('#resultsText').textContent=`${list.length} ${list.length===1?'peluche disponible':'peluches disponibles'}`;
}
function addToCart(id){const found=cart.find(item=>item.id===id);if(found)found.quantity++;else cart.push({id,quantity:1});saveCart();renderCart();showToast('¡Peluche agregado al carrito! ♡');}
function changeQuantity(id,amount){const item=cart.find(i=>i.id===id);if(!item)return;item.quantity+=amount;if(item.quantity<=0)cart=cart.filter(i=>i.id!==id);saveCart();renderCart();}
function removeFromCart(id){cart=cart.filter(i=>i.id!==id);saveCart();renderCart();showToast('Producto eliminado del carrito');}
function renderCart(){
  const count=cart.reduce((sum,item)=>sum+item.quantity,0);
  const subtotal=cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.quantity,0);
  $('#cartCount').textContent=count;$('#drawerCount').textContent=`(${count})`;
  $('#cartItems').innerHTML=cart.map(item=>{const p=products.find(product=>product.id===item.id);return `<div class="cart-item"><img src="${p.image}" alt="${p.name}"><div><h4>${p.name}</h4><span class="item-price">${money(p.price*item.quantity)}</span><div class="quantity-control"><button data-quantity="${p.id}" data-change="-1" aria-label="Restar uno">−</button><span>${item.quantity}</span><button data-quantity="${p.id}" data-change="1" aria-label="Agregar uno">＋</button></div></div><button class="remove-item" data-remove="${p.id}" aria-label="Eliminar ${p.name}">×</button></div>`}).join('');
  $('#cartEmpty').hidden=count!==0;$('#cartSummary').hidden=count===0;$('#subtotal').textContent=money(subtotal);$('#total').textContent=money(subtotal);$('#checkoutTotal').textContent=money(subtotal);
}
function openCart(){ $('#cartDrawer').classList.add('open');$('#overlay').classList.add('visible');$('#cartDrawer').setAttribute('aria-hidden','false');document.body.style.overflow='hidden'; }
function closeCart(){ $('#cartDrawer').classList.remove('open');$('#overlay').classList.remove('visible');$('#cartDrawer').setAttribute('aria-hidden','true');document.body.style.overflow=''; }
function showToast(message){const toast=$('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2300);}

productGrid.addEventListener('click',event=>{
  const add=event.target.closest('[data-add]');if(add)addToCart(Number(add.dataset.add));
  const fav=event.target.closest('[data-favorite]');if(fav){fav.classList.toggle('is-favorite');fav.textContent=fav.classList.contains('is-favorite')?'♥':'♡';}
});
$('#cartItems').addEventListener('click',event=>{const quantity=event.target.closest('[data-quantity]');const remove=event.target.closest('[data-remove]');if(quantity)changeQuantity(Number(quantity.dataset.quantity),Number(quantity.dataset.change));if(remove)removeFromCart(Number(remove.dataset.remove));});
$('#searchInput').addEventListener('input',event=>{searchTerm=event.target.value.trim().toLowerCase();renderProducts();});
$('#categoryFilter').addEventListener('change',event=>{activeCategory=event.target.value;document.querySelectorAll('.category-card').forEach(btn=>btn.classList.toggle('selected',btn.dataset.category===activeCategory));renderProducts();});
$('#sortSelect').addEventListener('change',renderProducts);
document.querySelectorAll('.category-card').forEach(button=>button.addEventListener('click',()=>{activeCategory=button.dataset.category;$('#categoryFilter').value=activeCategory;document.querySelectorAll('.category-card').forEach(btn=>btn.classList.toggle('selected',btn===button));renderProducts();$('#catalogo').scrollIntoView({behavior:'smooth'});}));
$('#clearFilters').addEventListener('click',()=>{activeCategory='Todos';searchTerm='';$('#searchInput').value='';$('#categoryFilter').value='Todos';renderProducts();});
$('#openCart').addEventListener('click',openCart);$('#closeCart').addEventListener('click',closeCart);$('#overlay').addEventListener('click',closeCart);$('#continueShopping').addEventListener('click',()=>{closeCart();$('#catalogo').scrollIntoView({behavior:'smooth'});});
$('#menuToggle').addEventListener('click',()=>{const open=$('#mainNav').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open));});
document.querySelectorAll('.nav-link').forEach(link=>link.addEventListener('click',()=>{$('#mainNav').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false');}));
$('#checkoutButton').addEventListener('click',()=>{if(!cart.length)return;closeCart();$('#checkoutDialog').showModal();});
$('#closeCheckout').addEventListener('click',()=>$('#checkoutDialog').close());
$('#checkoutForm').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.currentTarget);const lines=cart.map(item=>{const p=products.find(product=>product.id===item.id);return `• ${p.name} x${item.quantity} — ${money(p.price*item.quantity)}`;}).join('\n');const total=cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.quantity,0);const message=`PEDIDO PELUCHELIA\n\nCliente: ${data.get('name')}\nTeléfono: ${data.get('phone')}\nDirección: ${data.get('address')}\nNotas: ${data.get('notes')||'Ninguna'}\n\nProductos:\n${lines}\n\nTOTAL: ${money(total)}\n\nPedido de demostración; pago pendiente de coordinación.`;const blob=new Blob([message],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='resumen-pedido-peluchelia.txt';a.click();URL.revokeObjectURL(url);$('#checkoutDialog').close();event.currentTarget.reset();cart=[];saveCart();renderCart();showToast('¡Resumen de pedido generado! ♡');});
$('#year').textContent=new Date().getFullYear();renderProducts();renderCart();
