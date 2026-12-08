const menu = [
  { id: 1, name: "Margherita", desc: "Rajčata, mozzarella, bazalka", price: 189, img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=300&q=80" },
  { id: 2, name: "Diavola", desc: "Salám, chilli, mozzarella", price: 219, img: "https://images.unsplash.com/photo-1566843972142-a7fcb70de5a2?auto=format&fit=crop&w=300&q=80" },
  { id: 3, name: "Pesto Verde", desc: "Bazalkové pesto, rukola", price: 229, img: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=300&q=80" },
  { id: 4, name: "Tiramisu", desc: "Domácí, mascarpone, káva", price: 129, img: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=300&q=80" }
];

const state = {
  role: "customer",
  basket: {},
  orderState: "menu",
  orders: [],
  nextOrderId: 24820,
  activeOrderId: null,
  capacityBusy: true,
  courierAccepted: false,
  delivered: false,
  rated: false,
  paymentError: false
};

const app = document.querySelector("#app");
const toastRegion = document.querySelector("#toast-region");

function formatPrice(value) {
  return new Intl.NumberFormat("cs-CZ").format(value) + " Kč";
}

function basketItems() {
  return menu.filter(item => state.basket[item.id]).map(item => ({ ...item, qty: state.basket[item.id] }));
}

function basketTotal() {
  return basketItems().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function activeOrder() {
  return state.orders.find(order => order.id === state.activeOrderId);
}

function orderAge(order) {
  const minutes = Math.max(0, Math.floor((Date.now() - order.createdAt) / 60000));
  return minutes === 0 ? "právě přijato" : `přijato před ${minutes} min`;
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  toastRegion.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function payHandler(event) {
  const pay = event.currentTarget;
  pay.textContent = "Ověřování…";
  pay.disabled = true;
  setTimeout(() => {
    const order = {
      id: state.nextOrderId++,
      customerName: "Jana Nováková",
      items: basketItems().map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      status: "received",
      createdAt: Date.now()
    };
    state.orders.unshift(order);
    state.activeOrderId = order.id;
    state.courierAccepted = false;
    state.delivered = false;
    state.rated = false;
    document.querySelector("#modal-backdrop")?.remove();
    state.orderState = "tracking";
    state.basket = {};
    render();
    showToast("Platba přijata. Objednávka byla odeslána do kuchyně.");
  }, 700);
}

function customerView() {
  if (state.orderState !== "tracking") return menuView();
  const order = activeOrder();
  if (!order) return menuView();
  return `
    <section class="page">
      <div class="page-heading">
        <div>
          <p class="eyebrow">Aktuální objednávka</p>
          <h1>Doručení jídla</h1>
        </div>
        <button class="secondary-button" type="button" id="new-order-button">Nová objednávka</button>
      </div>
      <div class="tracking-layout">
        <article class="card tracking-card">
          <div class="order-status">
            <div>
              <p class="subtitle" style="margin:0 0 5px">Objednávka #${order.id}</p>
              <h2>${state.delivered ? "Objednávka doručena" : state.courierAccepted ? "Kurýr je na cestě" : "Hledáme kurýra"}</h2>
            </div>
            <span class="status-badge ${state.delivered ? "" : "warning"}">${state.delivered ? "Doručeno" : "Aktuální stav"}</span>
          </div>
          <div class="job-items">${order.items.map(item => `${item.qty}× ${item.name}`).join(" · ")}</div>
          ${timeline()}
          <div class="eta-map">
            <span class="map-label restaurant">Pizza Emilia</span>
            <span class="map-label customer">Vaše adresa</span>
            <div class="route-line"></div>
            <div class="courier-pin">●</div>
            <div class="eta-overlay">
              <strong>${state.delivered ? "Hotovo" : "18–25 min"}</strong>
              <span>${state.delivered ? "Děkujeme za objednávku" : "Odhadované doručení"}</span>
            </div>
          </div>
        </article>
        <aside class="card side-panel">
          <h3>Kurýr</h3>
          <div class="courier-row">
            <img class="courier-avatar" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80" alt="" />
            <div class="courier-info">
              <strong>${state.courierAccepted ? "Tomáš Novák" : "Přiřazuje se…"}</strong>
              <span>${state.courierAccepted ? "Na cestě k restauraci" : "Hledáme nejbližšího kurýra"}</span>
            </div>
            ${state.courierAccepted ? `<button class="icon-button" type="button" aria-label="Zavolat">☎</button>` : ""}
          </div>
          <h3 style="margin-top:20px">Aktuality</h3>
          <div class="notification-list">
            ${state.delivered ? '<div class="notification-row"><i></i><div>Doručení potvrzeno<span>Doručeno před chvílí</span></div></div>' : ""}
            ${state.capacityBusy ? '<div class="notification-row"><i></i><div>Kuchyně má vyšší vytížení<span>Čas se prodloužil o 5 min</span></div></div>' : ""}
            <div class="notification-row"><i></i><div>Platba byla přijata<span>Za chvíli přebíráme objednávku</span></div></div>
          </div>
          ${state.delivered && !state.rated ? `
            <button class="primary-button green" type="button" id="rate-button" style="margin-top:18px">Ohodnotit objednávku</button>
          ` : ""}
          ${state.rated ? `<div class="capacity" style="background:var(--green-soft);color:var(--green)">Děkujeme za hodnocení!</div>` : ""}
        </aside>
      </div>
    </section>`;
}

function timeline() {
  const stages = [
    ["1", "Potvrzeno"],
    ["2", "Připraveno"],
    ["3", "Vyzvednuto"],
    ["4", "Na cestě"],
    ["5", "Doručeno"]
  ];
  let activeIndex = state.delivered ? 4 : state.courierAccepted ? 3 : 1;
  return `<div class="timeline">${stages.map((stage, index) => `
    <div class="timeline-step ${index < activeIndex ? "done" : index === activeIndex ? "active" : ""}">
      <span class="timeline-dot">${index < activeIndex ? "✓" : stage[0]}</span>
      <span>${stage[1]}</span>
    </div>`).join("")}</div>`;
}

function menuView() {
  const items = basketItems();
  const total = basketTotal();
  return `
    <section class="page">
      <div class="page-heading">
        <div>
          <p class="eyebrow">Doručení na Václavské náměstí</p>
          <h1>Co máte chuť?</h1>
        </div>
      </div>
      <div class="customer-layout">
        <article class="card restaurant-card">
          <div class="restaurant-cover"><span class="open-pill">Otevřeno</span></div>
          <div class="restaurant-body">
            <h2>Pizza Emilia</h2>
            <div class="restaurant-meta">
              <span class="rating">★ 4.8</span><span>Italská kuchyně</span><span>20–30 min</span>
            </div>
            <div class="menu-grid">${menu.map(item => `
              <div class="menu-item">
                <img src="${item.img}" alt="${item.name}" />
                <div>
                  <div class="menu-item-name">${item.name}</div>
                  <div class="menu-item-desc">${item.desc}</div>
                  <div class="price">${formatPrice(item.price)}</div>
                </div>
                <button class="add-button" type="button" data-add="${item.id}" aria-label="Přidat ${item.name}">+</button>
              </div>`).join("")}</div>
          </div>
        </article>
        <aside class="card order-card">
          <h2>Vaše objednávka</h2>
          <div class="basket-list">${items.length ? items.map(item => `
            <div class="basket-row">
              <button class="qty" type="button" data-remove="${item.id}" aria-label="Odebrat">${item.qty}</button>
              <span>${item.name}</span><strong>${formatPrice(item.price * item.qty)}</strong>
            </div>`).join("") : `<div class="basket-empty">Košík je prázdný<br />Přidejte si položky z nabídky</div>`}</div>
          ${items.length ? `
            <div class="summary-row"><span>Mezisoučet</span><strong>${formatPrice(total)}</strong></div>
            <div class="summary-row"><span>Doručení</span><strong>49 Kč</strong></div>
            <div class="summary-row total"><span>Celkem</span><span>${formatPrice(total + 49)}</span></div>
            <div class="address-box"><div class="address-label">Doručit na</div><div class="address-value">Václavské náměstí 28, Praha 1</div></div>
          ` : ""}
          <button class="primary-button" type="button" id="checkout-button" ${items.length ? "" : "disabled"}>Pokračovat k platbě</button>
        </aside>
      </div>
    </section>`;
}

function restaurantView() {
  const activeOrders = state.orders.length;
  return `
    <section class="page">
      <div class="page-heading"><div><p class="eyebrow">Provoz restaurace</p><h1>Objednávky kuchyně</h1></div></div>
      <div class="ops-layout">
        <aside class="card ops-sidebar">
          <h3>Pizza Emilia</h3>
          <div class="capacity">Vytížení: špička · 82 % kapacity</div>
          <div class="stat-grid">
            <div class="stat"><strong>${activeOrders}</strong><span>Aktivní</span></div>
            <div class="stat"><strong>18 min</strong><span>Průměrně</span></div>
          </div>
        </aside>
        <div class="ops-main">
          ${state.orders.length ? state.orders.map(order => `
            <article class="card job-card">
              <div class="job-header">
                <div><h3>Objednávka #${order.id}</h3><div class="job-number">${orderAge(order)} · ${order.customerName}</div></div>
                <span class="status-badge ${order.status === "packed" ? "" : "warning"}">${order.status === "received" ? "Nová objednávka" : order.status === "preparing" ? "V přípravě" : "Zabalená"}</span>
              </div>
              <div class="job-items">${order.items.map(item => `${item.qty}× ${item.name}`).join(" · ")}</div>
              <div class="job-actions">
                ${order.status === "received" ? `<button class="primary-button green" type="button" data-order-action="prepare" data-order-id="${order.id}" style="width:auto;padding:0 18px">Připravit jídlo</button>` : ""}
                ${order.status === "preparing" ? `<button class="secondary-button" type="button" data-order-action="pack" data-order-id="${order.id}">Zabalit jídlo</button>` : ""}
              </div>
            </article>
          `).join("") : `<article class="card job-card"><p class="subtitle">Zatím nemáte žádné objednávky.</p></article>`}
          ${state.courierAccepted ? `
            <article class="card job-card">
              <h3>Vyzvednutí kurýrem</h3>
              <div class="courier-offer">
                <span class="avatar">TN</span>
                <div><strong>Tomáš Novák</strong><span>Přijal zakázku</span></div>
                <span class="status-badge">Potvrzeno</span>
              </div>
            </article>` : `
            <article class="card job-card"><h3>Kurýr se přiřazuje</h3><p class="subtitle">Systém vyhledává nejbližšího dostupného kurýra.</p></article>`}
        </div>
      </div>
    </section>`;
}

function courierView() {
  const order = activeOrder() || state.orders[0];
  return `
    <section class="page">
      <div class="page-heading"><div><p class="eyebrow">Pracovní režim</p><h1>${state.delivered ? "Zakázka dokončena" : "Nová zakázka"}</h1></div></div>
      <div class="ops-layout">
        <aside class="card ops-sidebar">
          <h3>Váš stav</h3>
          <div class="capacity" style="background:var(--green-soft);color:var(--green)">Dostupný</div>
          <div class="stat-grid"><div class="stat"><strong>4.9</strong><span>Hodnocení</span></div><div class="stat"><strong>18</strong><span>Dnes doručeno</span></div></div>
        </aside>
        <div class="ops-main">
          ${state.delivered ? `
            <article class="card job-card"><h3>Doručeno</h3><p class="subtitle">Objednávka #${order.id} byla předána zákazníkovi.</p></article>
          ` : state.courierAccepted ? `
            <article class="card job-card">
              <div class="job-header"><div><h3>Objednávka #${order.id}</h3><div class="job-number">Pizza Emilia → Václavské náměstí 28</div></div><span class="status-badge">Přijato</span></div>
              <div class="job-items">${order.items.map(item => `${item.qty}× ${item.name}`).join(" · ")}</div>
              <div class="job-actions">
                <button class="secondary-button" type="button" id="pickup-button">Potvrdit vyzvednutí</button>
                <button class="primary-button green" type="button" id="deliver-button" style="width:auto;padding:0 18px">Potvrdit doručení</button>
              </div>
            </article>
          ` : `
            <article class="card job-card">
              <div class="job-header"><div><h3>Nabídka zakázky</h3><div class="job-number">1,2 km · odhad 18–25 min</div></div><span class="status-badge warning">Nová nabídka</span></div>
              <div class="job-items">Pizza Emilia → Václavské náměstí 28<br />Odhadovaná odměna: 95 Kč</div>
              <div class="courier-offer">
                <div><strong>Objednávka #${order.id}</strong><span>Rozhodněte se do 20 sekund</span></div>
                <div class="job-actions">
                  <button class="secondary-button" type="button" id="reject-button">Odmítnout</button>
                  <button class="primary-button green" type="button" id="accept-button" style="width:auto;padding:0 18px">Přijmout</button>
                </div>
              </div>
            </article>`}
        </div>
      </div>
    </section>`;
}

function checkoutModal() {
  const total = basketTotal() + 49;
  return `<div class="modal-backdrop" id="modal-backdrop">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <h2 id="checkout-title">Potvrzení a platba</h2>
      <p>Platba bude zpracována přes bezpečnou platební bránu.</p>
      <div class="payment-row"><span><strong>•••• 4242</strong><br /><small style="color:var(--muted)">Platební karta</small></span><strong>${formatPrice(total)}</strong></div>
      <div class="modal-actions">
        <button class="secondary-button" type="button" id="cancel-payment">Zrušit</button>
        <button class="primary-button" type="button" id="pay-button">Zaplatit</button>
      </div>
    </div>
  </div>`;
}

function ratingModal() {
  return `<div class="modal-backdrop" id="modal-backdrop">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="rating-title">
      <h2 id="rating-title">Jak proběhlo doručení?</h2>
      <p>Vaše hodnocení pomůže zlepšit službu.</p>
      <div style="display:flex;justify-content:center;gap:8px;margin:20px 0" id="stars">
        ${[1,2,3,4,5].map(n => `<button type="button" data-star="${n}" style="border:0;background:none;font-size:30px;color:#d3a32c">★</button>`).join("")}
      </div>
      <button class="primary-button green" type="button" id="submit-rating">Odeslat hodnocení</button>
    </div>
  </div>`;
}

function render() {
  app.innerHTML = state.role === "customer" ? customerView() : state.role === "restaurant" ? restaurantView() : courierView();
  document.querySelectorAll(".role-button").forEach(button => {
    button.classList.toggle("active", button.dataset.role === state.role);
  });
  bindEvents();
}

function bindEvents() {
  document.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", () => {
    const id = Number(button.dataset.add);
    state.basket[id] = (state.basket[id] || 0) + 1;
    render();
  }));
  document.querySelectorAll("[data-remove]").forEach(button => button.addEventListener("click", () => {
    const id = Number(button.dataset.remove);
    state.basket[id] -= 1;
    if (state.basket[id] <= 0) delete state.basket[id];
    render();
  }));
  const checkout = document.querySelector("#checkout-button");
  if (checkout) checkout.addEventListener("click", () => {
    app.insertAdjacentHTML("beforeend", checkoutModal());
    bindEvents();
  });
  const cancelPayment = document.querySelector("#cancel-payment");
  if (cancelPayment) cancelPayment.addEventListener("click", () => document.querySelector("#modal-backdrop")?.remove());
  const pay = document.querySelector("#pay-button");
  if (pay) pay.onclick = payHandler;
  const newOrder = document.querySelector("#new-order-button");
  if (newOrder) newOrder.addEventListener("click", () => {
    state.orderState = "menu";
    state.basket = {};
    render();
  });
  const accept = document.querySelector("#accept-button");
  if (accept) accept.addEventListener("click", () => {
    state.courierAccepted = true;
    render();
    showToast("Zakázka přijata kurýrem Tomášem.");
  });
  const reject = document.querySelector("#reject-button");
  if (reject) reject.addEventListener("click", () => {
    render();
    showToast("Nabídka odmítnuta. Hledáme dalšího kurýra.");
  });
  const pickup = document.querySelector("#pickup-button");
  if (pickup) pickup.addEventListener("click", () => showToast("Vyzvednutí potvrzeno."));
  const deliver = document.querySelector("#deliver-button");
  if (deliver) deliver.addEventListener("click", () => {
    state.delivered = true;
    render();
    showToast("Doručení potvrzeno. Zákazník může objednávku ohodnotit.");
  });
  document.querySelectorAll("[data-order-action]").forEach(button => button.addEventListener("click", () => {
    const order = state.orders.find(item => item.id === Number(button.dataset.orderId));
    if (!order) return;
    if (button.dataset.orderAction === "prepare" && order.status === "received") {
      order.status = "preparing";
      render();
      showToast(`Objednávka #${order.id} je v přípravě.`);
    } else if (button.dataset.orderAction === "pack" && order.status === "preparing") {
      order.status = "packed";
      render();
      showToast(`Objednávka #${order.id} je zabalená a připravená k předání.`);
    }
  }));
  const rate = document.querySelector("#rate-button");
  if (rate) rate.addEventListener("click", () => {
    app.insertAdjacentHTML("beforeend", ratingModal());
    bindEvents();
  });
  document.querySelectorAll("[data-star]").forEach(star => star.addEventListener("click", () => {
    const value = Number(star.dataset.star);
    document.querySelectorAll("[data-star]").forEach(s => s.style.color = Number(s.dataset.star) <= value ? "#d3a32c" : "#dedad2");
  }));
  const submitRating = document.querySelector("#submit-rating");
  if (submitRating) submitRating.addEventListener("click", () => {
    state.rated = true;
    document.querySelector("#modal-backdrop")?.remove();
    render();
  });
}

document.querySelectorAll(".role-button").forEach(button => button.addEventListener("click", () => {
  state.role = button.dataset.role;
  render();
}));

render();
