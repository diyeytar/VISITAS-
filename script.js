
const qs=s=>document.querySelector(s);
const qsa=s=>document.querySelectorAll(s);
const MAX_BUSINESSES=30;
let state={clientName:'',clientExt:'591',clientPhone:'',clientDatetime:'',currentBusinessId:null,tempProducts:[],businesses:[],cart:[]};

document.addEventListener('DOMContentLoaded',()=>{loadBusinesses();bindUI();showScreen('screen-start');renderBizCards();});

function bindUI(){
  qs('#btn-start').addEventListener('click',onStart);
  qs('#btn-add-business').addEventListener('click',()=>showScreen('screen-create'));
  qs('#btn-open-add').addEventListener('click',()=>showScreen('screen-create'));
  qs('#btn-save-biz').addEventListener('click',saveBusiness);
  qs('#btn-add-prod').addEventListener('click',addTempProduct);
  qs('#btn-clear-prods').addEventListener('click',()=>{state.tempProducts=[];renderTempProducts();});
  qs('#filter-type').addEventListener('change',renderBizCards);
  qs('#filter-name').addEventListener('input',renderBizCards);
  qsa('button[data-target]').forEach(b=>b.addEventListener('click',e=>showScreen(e.currentTarget.dataset.target)));
  qs('#btn-clear-cart').addEventListener('click',()=>{state.cart=[];renderCart();});
  qs('#btn-chat-owner').addEventListener('click',confirmAndChatOwner);
  qs('#client-phone').addEventListener('input',()=>{qs('#btn-add-business').style.display=qs('#client-phone').value?'inline-block':'none';});
}

function showScreen(id){qsa('.screen').forEach(s=>s.classList.remove('active'));qs('#'+id).classList.add('active');}
function onStart(){const n=qs('#client-name').value.trim(),p=qs('#client-phone').value.trim(),d=qs('#client-datetime').value;if(!n||!p||!d)return alert('Complete todos los campos');state.clientName=n;state.clientPhone=p;state.clientDatetime=d;showScreen('screen-search');renderBizCards();}
function loadBusinesses(){try{state.businesses=JSON.parse(localStorage.getItem('biz')||'[]');}catch(e){state.businesses=[];}}
function saveBusinessesToStorage(){localStorage.setItem('biz',JSON.stringify(state.businesses));}
function addTempProduct(){const n=qs('#prod-name').value.trim(),pr=qs('#prod-price').value.trim(),f=qs('#prod-img').files[0];if(!n||!pr)return alert('Complete nombre y precio');if(f){const r=new FileReader();r.onload=()=>{state.tempProducts.push({name:n,price:pr,img:r.result});renderTempProducts();};r.readAsDataURL(f);}else{state.tempProducts.push({name:n,price:pr,img:''});renderTempProducts();}qs('#prod-name').value='';qs('#prod-price').value='';qs('#prod-img').value='';}
function renderTempProducts(){const c=qs('#prod-list-temp');c.innerHTML='';state.tempProducts.forEach(p=>{const d=document.createElement('div');d.className='card';d.innerHTML=`<img src="${p.img||'https://via.placeholder.com/200?text='+encodeURIComponent(p.name)}"><strong>${p.name}</strong><div>${p.price} Bs</div>`;c.appendChild(d);});}
function saveBusiness(){loadBusinesses();if(state.businesses.length>=MAX_BUSINESSES)return alert('Límite máximo alcanzado');const t=qs('#biz-type').value.trim(),n=qs('#biz-name').value.trim(),w=qs('#biz-wa').value.trim(),wx=qs('#biz-wa-ext').value.trim()||'591',m=qs('#biz-map').value.trim(),f=qs('#biz-bg-file').files[0];if(!t||!n||!w)return alert('Complete tipo, nombre y WhatsApp');if(f){const r=new FileReader();r.onload=()=>{pushBusiness({type:t,name:n,wa:w,waext:wx,mapLink:m,bg:r.result,products:state.tempProducts.slice()});};r.readAsDataURL(f);}else pushBusiness({type:t,name:n,wa:w,waext:wx,mapLink:m,bg:'',products:state.tempProducts.slice()});}
function pushBusiness(b){b.id='b'+Date.now();state.businesses.push(b);saveBusinessesToStorage();state.tempProducts=[];renderTempProducts();alert('Negocio guardado');showScreen('screen-search');renderBizCards();}
function renderBizCards(){loadBusinesses();const c=qs('#biz-cards');c.innerHTML='';const tf=qs('#filter-type').value,nf=qs('#filter-name').value.trim().toLowerCase();const l=state.businesses.filter(b=>(!tf||b.type===tf)&&(!nf||(b.name||'').toLowerCase().includes(nf)));if(l.length===0)return c.innerHTML='<div class="card"><p>No hay negocios aún.</p></div>';l.forEach(b=>{const d=document.createElement('div');d.className='card';const img=b.bg||(b.products[0]&&b.products[0].img)||`https://via.placeholder.com/200?text=${encodeURIComponent(b.name)}`;d.innerHTML=`<div style="width:100%;height:200px;background:url('${img}') center/cover;border-radius:10px"></div><h4>${b.name}</h4><p class='muted'>${b.type}</p>`;d.addEventListener('click',()=>openBusiness(b.id));c.appendChild(d);});}
function openBusiness(id){const b=state.businesses.find(x=>x.id===id);if(!b)return alert('Negocio no encontrado');state.currentBusinessId=id;qs('#biz-title').textContent=b.name;qs('#biz-type').textContent=b.type;qs('#biz-map-text').textContent=b.mapLink||'';qs('#biz-bg').style.backgroundImage=`url('${b.bg}')`;const pl=qs('#products-list');pl.innerHTML='';b.products.forEach(p=>{const d=document.createElement('div');d.className='card';d.innerHTML=`<img src="${p.img||'https://via.placeholder.com/200?text='+encodeURIComponent(p.name)}"><strong>${p.name}</strong><div>${p.price} Bs</div>`;d.addEventListener('click',()=>{state.cart.push(p);renderCart();});pl.appendChild(d);});renderCart();showScreen('screen-products');}
function renderCart(){const u=qs('#cart-items');u.innerHTML='';let t=0;state.cart.forEach(p=>{const li=document.createElement('li');li.textContent=`${p.name} - ${p.price} Bs`;u.appendChild(li);t+=parseFloat(p.price);});qs('#cart-total').textContent=t.toFixed(2)+' Bs';}
function confirmAndChatOwner(){const b=state.businesses.find(x=>x.id===state.currentBusinessId);if(!b)return alert('Seleccione un negocio');if(state.cart.length===0)return alert('No hay productos seleccionados');let msg=`Hola! Pedido desde Visitas de Negocios de Copacabana:%0ACliente: ${state.clientName}%0ANegocio: ${b.name}%0AProductos:`;state.cart.forEach(p=>msg+=`%0A- ${p.name}: ${p.price} Bs`);window.open(`https://wa.me/${b.waext}${b.wa}?text=${msg}`,'_blank');}
