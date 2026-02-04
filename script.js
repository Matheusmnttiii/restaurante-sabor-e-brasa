// ====== CONFIG ======
// Troque para o número do WhatsApp do negócio (com DDI). Ex: Brasil 55 + DDD + número
const WHATS_PHONE = "5567999999999"; // <-- TROQUE AQUI

function formatBRL(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function buildWhatsLink(message) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${WHATS_PHONE}?text=${text}`;
}

// ====== MENU DATA ======
const menuItems = [
  { id: "g1", name: "Picanha na Brasa", desc: "Acompanha arroz, vinagrete e farofa.", price: 59.9, category: "grelhados" },
  { id: "g2", name: "Frango Grelhado", desc: "Peito suculento com molho da casa.", price: 34.9, category: "grelhados" },
  { id: "g3", name: "Costela BBQ", desc: "Cozimento lento, finalizada no fogo.", price: 52.9, category: "grelhados" },

  { id: "m1", name: "Lasanha Artesanal", desc: "Bolonhesa clássica com queijo gratinado.", price: 39.9, category: "massas" },
  { id: "m2", name: "Spaghetti ao Alho e Óleo", desc: "Simples, forte e perfeito.", price: 28.9, category: "massas" },

  { id: "e1", name: "Batata Rústica", desc: "Com páprica e maionese temperada.", price: 19.9, category: "entradas" },
  { id: "e2", name: "Bruschetta", desc: "Tomate, manjericão e azeite.", price: 18.9, category: "entradas" },

  { id: "b1", name: "Suco Natural", desc: "Laranja, limão ou maracujá.", price: 9.9, category: "bebidas" },
  { id: "b2", name: "Refrigerante Lata", desc: "350ml (consulte sabores).", price: 7.9, category: "bebidas" },
  { id: "b3", name: "Drink da Casa", desc: "Refrescante e equilibrado.", price: 22.9, category: "bebidas" },

  { id: "s1", name: "Pudim", desc: "Cremoso e com calda perfeita.", price: 12.9, category: "sobremesas" },
  { id: "s2", name: "Brownie", desc: "Com calda e toque de chocolate.", price: 14.9, category: "sobremesas" }
];

// ====== STATE ======
let activeCategory = "todos";
let query = "";
const cart = new Map(); // id -> qty

// ====== DOM ======
const menuGrid = document.getElementById("menuGrid");
const searchInput = document.getElementById("searchInput");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const clearCartBtn = document.getElementById("clearCart");

const btnWhatsHero = document.getElementById("btnWhatsHero");
const btnWhatsCart = document.getElementById("btnWhatsCart");
const contactWhats = document.getElementById("contactWhats");
const floatingWA = document.getElementById("floatingWA");

const leadName = document.getElementById("leadName");
const leadMsg = document.getElementById("leadMsg");
const sendLead = document.getElementById("sendLead");

const navToggle = document.querySelector(".navToggle");
const mobileNav = document.getElementById("mobileNav");

// ====== NAV MOBILE ======
navToggle?.addEventListener("click", () => {
  const expanded = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!expanded));
  mobileNav.hidden = expanded;
});

// ====== CATEGORY TABS ======
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");

    activeCategory = btn.dataset.category || "todos";
    renderMenu();
  });
});

// ====== SEARCH ======
searchInput?.addEventListener("input", (e) => {
  query = (e.target.value || "").trim().toLowerCase();
  renderMenu();
});

// ====== RENDER MENU ======
function getFilteredItems() {
  return menuItems.filter((item) => {
    const inCategory = activeCategory === "todos" ? true : item.category === activeCategory;
    const inQuery = query
      ? (item.name.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query))
      : true;
    return inCategory && inQuery;
  });
}

function renderMenu() {
  const items = getFilteredItems();

  if (!items.length) {
    menuGrid.innerHTML = `<div class="card"><div class="card__body"><h4>Nenhum item encontrado</h4><p class="muted">Tente outro termo ou categoria.</p></div></div>`;
    return;
  }

  menuGrid.innerHTML = items.map((item) => {
    const badge =
      item.category.charAt(0).toUpperCase() + item.category.slice(1);

    return `
      <article class="card">
        <div class="card__body">
          <div class="card__title">
            <h4>${item.name}</h4>
            <span class="badge">${badge}</span>
          </div>
          <p>${item.desc}</p>
          <div class="card__footer">
            <span class="price">${formatBRL(item.price)}</span>
            <button class="addBtn" type="button" data-add="${item.id}">Adicionar</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  // bind add buttons
  menuGrid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-add");
      if (!id) return;
      cart.set(id, (cart.get(id) || 0) + 1);
      renderCart();
    });
  });
}

// ====== CART ======
function renderCart() {
  const entries = Array.from(cart.entries());

  if (!entries.length) {
    cartItems.innerHTML = `<p class="muted">Adicione itens para aparecerem aqui.</p>`;
    cartTotal.textContent = formatBRL(0);
    updateWhatsButtons();
    return;
  }

  let total = 0;

  cartItems.innerHTML = entries.map(([id, qty]) => {
    const item = menuItems.find((x) => x.id === id);
    if (!item) return "";
    const sub = item.price * qty;
    total += sub;

    return `
      <div class="cartItem">
        <div class="cartItem__left">
          <strong>${item.name}</strong>
          <small>${formatBRL(item.price)} • Subtotal: ${formatBRL(sub)}</small>
        </div>
        <div class="qtyTools">
          <button class="qtyBtn" type="button" data-dec="${id}">-</button>
          <span class="qty">${qty}</span>
          <button class="qtyBtn" type="button" data-inc="${id}">+</button>
        </div>
      </div>
    `;
  }).join("");

  cartTotal.textContent = formatBRL(total);

  cartItems.querySelectorAll("[data-inc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-inc");
      if (!id) return;
      cart.set(id, (cart.get(id) || 0) + 1);
      renderCart();
    });
  });

  cartItems.querySelectorAll("[data-dec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-dec");
      if (!id) return;
      const next = (cart.get(id) || 0) - 1;
      if (next <= 0) cart.delete(id);
      else cart.set(id, next);
      renderCart();
    });
  });

  updateWhatsButtons();
}

clearCartBtn?.addEventListener("click", () => {
  cart.clear();
  renderCart();
});

// ====== WHATSAPP INTEGRATION ======
function buildOrderMessage() {
  const entries = Array.from(cart.entries());
  if (!entries.length) return "Olá! Quero informações sobre o cardápio do Sabor & Brasa.";

  const lines = [];
  lines.push("Olá! Quero fazer um pedido no *Sabor & Brasa*:");
  lines.push("");

  let total = 0;
  for (const [id, qty] of entries) {
    const item = menuItems.find((x) => x.id === id);
    if (!item) continue;
    const sub = item.price * qty;
    total += sub;
    lines.push(`• ${qty}x ${item.name} — ${formatBRL(sub)}`);
  }

  lines.push("");
  lines.push(`*Total:* ${formatBRL(total)}`);
  lines.push("");
  lines.push("Pode confirmar disponibilidade e taxa de entrega?");

  return lines.join("\n");
}

function updateWhatsButtons() {
  const msg = buildOrderMessage();
  const link = buildWhatsLink(msg);

  btnWhatsHero.href = buildWhatsLink("Olá! Quero ver o cardápio e fazer um pedido no Sabor & Brasa.");
  btnWhatsCart.href = link;
  contactWhats.href = buildWhatsLink("Olá! Gostaria de informações/uma reserva no Sabor & Brasa.");
  floatingWA.href = btnWhatsHero.href;
}

sendLead?.addEventListener("click", () => {
  const name = (leadName.value || "").trim();
  const msg = (leadMsg.value || "").trim();

  const finalMsg =
    `Olá! Meu nome é ${name || "—"}. ${msg || "Quero reservar/pedir no Sabor & Brasa."}`;

  window.open(buildWhatsLink(finalMsg), "_blank", "noopener");
});

// ====== INIT ======
renderMenu();
renderCart();
updateWhatsButtons();