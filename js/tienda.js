const STORE_CONFIG = {
  brandName: "ICNOTL",
  whatsappNumber: "5215500000000",
  currency: "MXN"
};

const PRODUCTS = [
  {
    id: "cuachicqueh-tee",
    name: "CUACHICQUEH // RAPADO",
    tag: "Edición Guerrera",
    price: 549,
    lore: "Inspirada en la élite guerrera mexica que juraba no retroceder jamás en batalla. Estampado espalda completa en tinta cobre y hueso.",
    svg: `
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <circle cx="80" cy="80" r="66" stroke="#c85a32" stroke-width="1.5"/>
        <path d="M80 24L96 56H64L80 24Z" fill="#c85a32"/>
        <path d="M44 74H116L104 118H56L44 74Z" stroke="#f2efe9" stroke-width="2"/>
        <line x1="80" y1="56" x2="80" y2="136" stroke="#c9a25e" stroke-width="2"/>
        <circle cx="80" cy="94" r="10" fill="#0b0b0c" stroke="#c85a32" stroke-width="2"/>
      </svg>`
  },
  {
    id: "tezcatlipoca-tee",
    name: "ESPEJO HUMEANTE",
    tag: "Cosmogonía",
    price: 529,
    lore: "Tributo a Tezcatlipoca, señor del cielo nocturno y la obsidiana. Acabado negro profundo con gráfico geométrico de reflejo dual.",
    svg: `
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <rect x="34" y="34" width="92" height="92" transform="rotate(45 80 80)" stroke="#f2efe9" stroke-width="1.5"/>
        <circle cx="80" cy="80" r="34" fill="#141416" stroke="#c85a32" stroke-width="2.5"/>
        <path d="M62 80C62 70 70 62 80 62C90 62 98 70 98 80" stroke="#c9a25e" stroke-width="2"/>
        <path d="M52 118C62 106 98 106 108 118" stroke="#c85a32" stroke-width="1.5" stroke-dasharray="4 3"/>
      </svg>`
  },
  {
    id: "ocelotl-tee",
    name: "OCELOTL // NOCHE",
    tag: "Orden Jaguar",
    price: 549,
    lore: "Fuerza sigilosa y dominio nocturno. Composición minimalista frontal con emblema solar y textura inspirada en códices.",
    svg: `
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <polygon points="80,22 132,52 132,108 80,138 28,108 28,52" stroke="#c9a25e" stroke-width="1.5"/>
        <polygon points="80,44 108,80 80,116 52,80" stroke="#c85a32" stroke-width="2"/>
        <circle cx="68" cy="76" r="4" fill="#f2efe9"/>
        <circle cx="92" cy="76" r="4" fill="#f2efe9"/>
        <path d="M70 94L80 102L90 94" stroke="#f2efe9" stroke-width="2"/>
      </svg>`
  },
  {
    id: "quetzalcoatl-tee",
    name: "VIENTO Y SERPIENTE",
    tag: "Ehécatl",
    price: 569,
    lore: "Representación estilizada del movimiento del viento y la serpiente emplumada mediante trazos escalonados prehispánicos.",
    svg: `
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <circle cx="80" cy="80" r="60" stroke="#f2efe9" stroke-opacity="0.25" stroke-width="1.5"/>
        <path d="M40 95H65V65H95V95H120" stroke="#c85a32" stroke-width="3"/>
        <path d="M52 50H108" stroke="#c9a25e" stroke-width="2"/>
        <path d="M52 110H108" stroke="#c9a25e" stroke-width="2"/>
        <circle cx="80" cy="80" r="6" fill="#f2efe9"/>
      </svg>`
  },
  {
    id: "mictlan-tee",
    name: "SENDERO DE OBSIDIANA",
    tag: "Mictlán",
    price: 529,
    lore: "Inspirada en los nueve niveles del inframundo mexica y la dualidad entre la vida y el retorno a la tierra.",
    svg: `
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <path d="M80 20L125 80L80 140L35 80L80 20Z" stroke="#f2efe9" stroke-width="1.5"/>
        <path d="M80 42L108 80L80 118L52 80L80 42Z" stroke="#c85a32" stroke-width="2"/>
        <line x1="35" y1="80" x2="125" y2="80" stroke="#c9a25e" stroke-width="1.5"/>
        <circle cx="80" cy="80" r="8" fill="#c85a32"/>
      </svg>`
  },
  {
    id: "ollin-tee",
    name: "NAWI OLLIN // QUINTO SOL",
    tag: "Esencial",
    price: 499,
    lore: "El glifo del movimiento perpetuo que sostiene nuestra era. Corte limpio y versátil con sello pectoral en relieve.",
    svg: `
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <path d="M42 42L118 118M118 42L42 118" stroke="#c85a32" stroke-width="3"/>
        <rect x="62" y="62" width="36" height="36" fill="#141416" stroke="#f2efe9" stroke-width="2"/>
        <circle cx="80" cy="80" r="8" fill="#c9a25e"/>
      </svg>`
  }
];

const selectedSizes = {};
PRODUCTS.forEach(p => { selectedSizes[p.id] = "M"; });

const SIZES = ["S", "M", "L", "XL"];
const MAX_QTY = 99;

// Lo guardado en el navegador no es de confianza: solo se aceptan producto, talla
// y cantidad válidos. El nombre y el precio salen siempre de PRODUCTS.
function loadCart() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem("mexica_brand_cart"));
  } catch (e) {
    return [];
  }
  if (!Array.isArray(saved)) return [];

  const items = new Map();
  saved.forEach(entry => {
    const product = PRODUCTS.find(p => p.id === entry?.id);
    const qty = Math.min(MAX_QTY, Math.floor(Number(entry?.qty)));
    if (!product || !SIZES.includes(entry.size) || !(qty > 0)) return;
    const key = `${product.id}_${entry.size}`;
    items.set(key, { key, id: product.id, name: product.name, price: product.price, size: entry.size, qty });
  });
  return [...items.values()];
}

let cart = loadCart();

const productsGrid = document.getElementById("productsGrid");
const cartCountEl = document.getElementById("cartCount");
const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const whatsappOrderBtn = document.getElementById("whatsappOrderBtn");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileNav = document.getElementById("mobileNav");
const toastEl = document.getElementById("toast");

function formatMXN(amount) {
  return `$${amount.toLocaleString("es-MX")} MXN`;
}

let toastTimeout;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

function saveCart() {
  try {
    localStorage.setItem("mexica_brand_cart", JSON.stringify(cart));
  } catch (e) {
    // Sin almacenamiento disponible el carrito sigue funcionando en esta visita.
  }
}

function renderProducts() {
  productsGrid.innerHTML = PRODUCTS.map(product => {
    const currentSize = selectedSizes[product.id];
    const sizeButtonsHTML = SIZES.map(size => `
      <button
        type="button"
        class="size-btn ${size === currentSize ? "active" : ""}"
        data-product-id="${product.id}"
        data-size="${size}"
        aria-label="Seleccionar talla ${size}"
      >${size}</button>
    `).join("");

    return `
      <article class="product-card">
        <div class="product-artwork">
          <span class="product-tag">${product.tag}</span>
          ${product.svg}
        </div>
        <div class="product-body">
          <div class="product-top">
            <h3 class="product-title">${product.name}</h3>
            <span class="product-price">${formatMXN(product.price)}</span>
          </div>
          <p class="product-lore">${product.lore}</p>

          <div class="size-selector-wrap">
            <span class="size-label">Talla:</span>
            <div class="size-options">${sizeButtonsHTML}</div>
          </div>

          <button type="button" class="add-to-cart-btn" data-add-id="${product.id}">
            Agregar al carrito
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const size = selectedSizes[productId] || "M";
  const key = `${product.id}_${size}`;
  const existingItem = cart.find(item => item.key === key);

  if (existingItem) {
    existingItem.qty = Math.min(MAX_QTY, existingItem.qty + 1);
  } else {
    cart.push({
      key,
      id: product.id,
      name: product.name,
      price: product.price,
      size,
      qty: 1
    });
  }

  saveCart();
  updateCartUI();
  showToast(`Agregado: ${product.name} (Talla ${size})`);
}

function changeQuantity(key, delta) {
  const index = cart.findIndex(item => item.key === key);
  if (index === -1) return;

  cart[index].qty = Math.min(MAX_QTY, cart[index].qty + delta);
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }

  saveCart();
  updateCartUI();
}

function updateCartUI() {
  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

  cartCountEl.textContent = totalItems;
  cartSubtotalEl.textContent = formatMXN(subtotal);
  whatsappOrderBtn.disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <p>Tu carrito está vacío.</p>
        <p style="font-size: 0.82rem; margin-top: 0.4rem;">Explora la colección y elige tu talla.</p>
      </div>
    `;
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <div class="cart-item-meta">Talla: <strong>${item.size}</strong> · ${formatMXN(item.price)} c/u</div>
      </div>
      <div class="cart-item-controls">
        <button type="button" class="qty-btn" data-qty-key="${item.key}" data-delta="-1" aria-label="Restar unidad">-</button>
        <span class="qty-value">${item.qty}</span>
        <button type="button" class="qty-btn" data-qty-key="${item.key}" data-delta="1" aria-label="Sumar unidad">+</button>
      </div>
    </div>
  `).join("");
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartOverlay.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartOverlay.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function sendWhatsAppOrder() {
  if (cart.length === 0) return;

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const lines = cart.map(item =>
    `• ${item.qty}x ${item.name} (Talla ${item.size}) — ${formatMXN(item.price * item.qty)}`
  );

  const message = [
    `Hola *${STORE_CONFIG.brandName}*, me gustaría realizar el siguiente pedido:`,
    ``,
    ...lines,
    ``,
    `*Subtotal:* ${formatMXN(subtotal)}`,
    `Quedo atento para confirmar disponibilidad y costo de envío. ¡Gracias!`
  ].join("\n");

  const encodedText = encodeURIComponent(message);
  const waUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodedText}`;
  window.open(waUrl, "_blank", "noopener,noreferrer");
}

productsGrid.addEventListener("click", (e) => {
  const sizeBtn = e.target.closest(".size-btn");
  if (sizeBtn) {
    const productId = sizeBtn.dataset.productId;
    const size = sizeBtn.dataset.size;
    selectedSizes[productId] = size;

    const parent = sizeBtn.parentElement;
    parent.querySelectorAll(".size-btn").forEach(btn => btn.classList.remove("active"));
    sizeBtn.classList.add("active");
    return;
  }

  const addBtn = e.target.closest(".add-to-cart-btn");
  if (addBtn) {
    addToCart(addBtn.dataset.addId);
  }
});

cartItemsContainer.addEventListener("click", (e) => {
  const qtyBtn = e.target.closest(".qty-btn");
  if (qtyBtn) {
    const key = qtyBtn.dataset.qtyKey;
    const delta = parseInt(qtyBtn.dataset.delta, 10);
    changeQuantity(key, delta);
  }
});

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
whatsappOrderBtn.addEventListener("click", sendWhatsAppOrder);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cartDrawer.classList.contains("is-open")) {
    closeCart();
  }
});

mobileMenuBtn.addEventListener("click", () => {
  const isOpen = mobileNav.classList.toggle("is-open");
  mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".mobile-link").forEach(link => {
  link.addEventListener("click", () => {
    mobileNav.classList.remove("is-open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("currentYear").textContent = new Date().getFullYear();
renderProducts();
updateCartUI();
