{
const C=ICNOTL,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],m=n=>'$'+n.toLocaleString('es-MX'),K='icnotl-carrito';
const P=id=>C.productos.find(p=>p.id===id&&p.venta===true);
let car=[];try{car=(JSON.parse(localStorage.getItem(K))||[]).filter(i=>P(i.id)&&C.tallas.includes(i.talla)&&Number.isInteger(i.cantidad)&&i.cantidad>0&&i.cantidad<11)}catch{}
$('#modelos').innerHTML=C.productos.filter(p=>!p.venta).map(p=>`<article class="mo" id="${p.id}"><button data-ver="${p.id}" aria-label="Ampliar foto de ${p.nombre}"><img src="img/${p.id}.jpg" alt="${p.alt}" width="1200" height="1600" loading="lazy"></button><h3>${p.nombre}</h3><p>${p.frase}</p></article>`).join('');
if(!$('#modelos').children.length)$('#proximamente').hidden=true;
$('#lista').innerHTML=C.productos.filter(p=>p.venta).map(p=>`<article class="p" id="${p.id}"><div class="foto${p.tresd?` f-${p.tresd.fondo}`:''}"><img src="img/${p.id}.jpg" alt="${p.alt}" width="1200" height="1600">${p.tresd?`<svg class="cz" viewBox="251 65 301 288" aria-hidden="true"><use href="#corazon"/></svg><div class="e3" role="img" aria-label="${p.nombre} en 3D. ${p.alt}" hidden></div><p class="pista" aria-hidden="true">Arrastra para girarla</p>`:''}${p.detalle?`<div class="lados"><button aria-pressed="true" data-l="">Espalda</button><button aria-pressed="false" data-l="-detalle">Pecho</button>${p.tresd?'<button class="v3" aria-pressed="false" data-foto>Foto</button>':''}</div>`:''}</div><div><h3>${p.nombre}</h3><p class="precio">${m(p.precio)}</p><p>${p.frase}</p><ul>${(p.detalles||[]).map(d=>`<li>${d}</li>`).join('')}</ul><fieldset><legend>Talla</legend><div class="t">${C.tallas.map(t=>`<label><input type="radio" name="t-${p.id}" value="${t}"><span>${t}</span></label>`).join('')}</div></fieldset><button class="b" data-add="${p.id}">Agregar al carrito</button><p class="nota" role="status"></p></div></article>`).join('');
$('#entrega').textContent=C.entrega||'Te confirmamos la fecha de entrega por WhatsApp antes de que pagues.';
$('#envio').textContent=`El envío nacional cuesta ${m(C.envio)} por pedido, sin importar cuántas playeras lleves.`;
$('#medidas').innerHTML=C.medidas.length?`<table><tr><th>Talla</th><th>Ancho (cm)</th><th>Largo (cm)</th></tr>${C.medidas.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`:'<p>Pídenos las medidas por WhatsApp antes de confirmar tu pedido.</p>';
$('#priv').textContent=C.responsable?`Responsable: ${C.responsable}${C.domicilio?', '+C.domicilio:''}${C.correo?'. Contacto: '+C.correo:''}.`:'El responsable de tus datos es ICNOTL. Escríbenos por WhatsApp para cualquier duda.';
$('#redes').innerHTML=[['Instagram',C.instagram],['Facebook',C.facebook],['WhatsApp',C.whatsapp&&'https://wa.me/'+C.whatsapp],[C.correo,C.correo&&'mailto:'+C.correo]].filter(x=>x[1]).map(x=>`<a href="${x[1]}">${x[0]}</a>`).join('');
const sub=()=>car.reduce((s,i)=>s+P(i.id).precio*i.cantidad,0);
function pinta(){try{localStorage.setItem(K,JSON.stringify(car))}catch{}
 const n=car.reduce((s,i)=>s+i.cantidad,0);$('#n').textContent=n;$('#vacio').hidden=n>0;$('#tot').hidden=$('#f').hidden=!n;
 $('#lineas').innerHTML=car.map((i,k)=>{const p=P(i.id);return`<div class="l"><img src="img/${p.id}.jpg" alt=""><div><b>${p.nombre}</b><br>Talla ${i.talla}<div class="q"><button data-q="${k},-1" aria-label="Quitar una">−</button><b>${i.cantidad}</b><button data-q="${k},1" aria-label="Agregar una">+</button></div></div><span>${m(p.precio*i.cantidad)}</span></div>`}).join('');
 $('#tot').innerHTML=`<dt>Playeras</dt><dd>${m(sub())}</dd><dt>Envío</dt><dd>${m(C.envio)}</dd><dt class="g">Total</dt><dd class="g">${m(sub()+C.envio)}</dd>`}
$('#ver').onclick=e=>{if(e.target.id==='ver'||e.target.closest('.x'))$('#ver').close()};
// Playera 3D: se carga al acercarse a cada producto. Si el equipo no puede con ella, se quedan las fotos.
const G=new Map(),marca=(a,b)=>a.querySelectorAll('.lados button').forEach(x=>x.setAttribute('aria-pressed',x===b));
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
 const a=e.target,p=P(a.id),f=a.querySelector('.foto'),c=a.querySelector('.e3');
 const sin=()=>{G.delete(a.id);f.classList.remove('lista','con3d');c.hidden=true;c.replaceChildren();marca(a,a.querySelector('[data-l=""]'));const i=a.querySelector('img');i.src=`img/${p.id}.jpg`;i.alt=p.alt};
 c.addEventListener('sin3d',sin);c.hidden=false;
 try{const{monta}=await import('./playera3d.js');
  const g=await monta(c,{base:'img/3d/',...p.tresd},{quieta:matchMedia('(prefers-reduced-motion:reduce)').matches,alGirar:l=>{if(f.classList.contains('lista'))marca(a,a.querySelector(l==='pecho'?'[data-l="-detalle"]':'[data-l=""]'))}});
  G.set(a.id,g);f.classList.add('con3d','lista')}catch{sin()}}),{rootMargin:'250px'});
 $$('.p').forEach(a=>{if(P(a.id).tresd)io.observe(a)})}
const abre=()=>{const d=$('#car');if(!d.open)d.showModal()};
$('#abre').onclick=()=>{$('#msg').textContent='';abre()};$('#cierra').onclick=()=>$('#car').close();$('#car').onclick=e=>{if(e.target.id==='car')e.target.close()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ver){const p=C.productos.find(x=>x.id===b.dataset.ver),d=$('#ver'),i=d.querySelector('img');i.src=`img/${p.id}.jpg`;i.alt=p.alt;d.querySelector('span').textContent=p.nombre;d.showModal()}
 if('l'in b.dataset||'foto'in b.dataset){const a=b.closest('.p'),f=a.querySelector('.foto'),p=P(a.id),im=a.querySelector('img'),g=G.get(a.id),l=b.dataset.l||'';
  if(g&&!('foto'in b.dataset)){f.classList.add('lista');g.ir(l?'pecho':'espalda')}
  else{if(g)f.classList.remove('lista');im.src=`img/${p.id}${l}.jpg`;im.alt=l?`Estampado del pecho de ${p.nombre}`:p.alt}
  marca(a,b)}
 if(b.dataset.add){const id=b.dataset.add,a=b.closest('.p'),t=a.querySelector('input:checked'),o=a.querySelector('.nota');if(!t){o.className='nota err';o.textContent='Elige una talla.';return}o.textContent='';const y=car.find(i=>i.id===id&&i.talla===t.value);if(y)y.cantidad=Math.min(10,y.cantidad+1);else car.push({id,talla:t.value,cantidad:1});$('#msg').textContent='';pinta();abre()}
 if(b.dataset.q){const[k,d]=b.dataset.q.split(',').map(Number);car[k].cantidad=Math.min(10,car[k].cantidad+d);if(car[k].cantidad<1)car.splice(k,1);pinta()}});
$('#pedir').onclick=()=>{
 if(!car.length)return;
 const t=['Hola, ICNOTL. Quiero hacer este pedido:','',...car.map(i=>`• ${i.cantidad} x ${P(i.id).nombre}, talla ${i.talla}: ${m(P(i.id).precio*i.cantidad)}`),'',`Envío: ${m(C.envio)}`,`Total: ${m(sub()+C.envio)}`,'','¿Me confirman disponibilidad, entrega y forma de pago?'].join('\n');
 window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`,'_blank','noopener,noreferrer')};
pinta();
const q=new URLSearchParams(location.search);
const ir=C.productos.find(p=>p.id===q.get('p'));if(ir)document.getElementById(ir.id).scrollIntoView();else if(location.hash.length>1){const a=document.getElementById(location.hash.slice(1));if(a)a.scrollIntoView()}
const v=$('video');if(!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play().catch(()=>{});
}
