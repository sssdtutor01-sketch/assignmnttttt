// ---- Product data (dummy) ----
const PRODUCTS = [
  { id: 1, name: "Classic Dorayaki", emoji: "🥞", price: 199, desc: "Doraemon's #1 favourite — fluffy pancakes with red bean paste." },
  { id: 2, name: "Blue Robot Cake", emoji: "🎂", price: 649, desc: "Blueberry sponge shaped like everyone's favourite cat robot." },
  { id: 3, name: "Anywhere Door Cake", emoji: "🚪", price: 749, desc: "Pink velvet gateway to a world of sweetness." },
  { id: 4, name: "Bell Cupcakes (x4)", emoji: "🔔", price: 299, desc: "Golden vanilla cupcakes with a jingle of caramel." },
  { id: 5, name: "Memory Bread Loaf", emoji: "🍞", price: 249, desc: "Sweet milk bread — eat it and never forget the taste!" },
  { id: 6, name: "Gadget Pocket Tart", emoji: "🥧", price: 399, desc: "A fruit tart hiding surprising berry gadgets inside." },
  { id: 7, name: "Time Machine Roll", emoji: "🍥", price: 349, desc: "Swiss roll spun through the fourth dimension." },
  { id: 8, name: "Dorami Strawberry Cake", emoji: "🍓", price: 599, desc: "Yellow sponge with fresh strawberries, Dorami style." }
];

// ---- State ----
let cart = {}; // { id: qty }

// ---- Render products ----
const productsEl = document.getElementById("products");
function renderProducts() {
  productsEl.innerHTML = PRODUCTS.map(p => `
    <div class="card">
      <div class="emoji">${p.emoji}</div>
      <div class="info">
        <h3>${p.name}</h3>
        <p class="desc">${p.desc}</p>
        <div class="row">
          <span class="price">₹${p.price}</span>
          <button class="add-btn" data-id="${p.id}">Add +</button>
        </div>
      </div>
    </div>
  `).join("");
}

// ---- Cart logic ----
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  updateCart();
  openCart();
}
function changeQty(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  updateCart();
}
function cartCount() {
  return Object.values(cart).reduce((a, b) => a + b, 0);
}
function cartTotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = PRODUCTS.find(x => x.id == id);
    return sum + p.price * qty;
  }, 0);
}

const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");

function updateCart() {
  cartCountEl.textContent = cartCount();
  cartTotalEl.textContent = "₹" + cartTotal();

  const ids = Object.keys(cart);
  if (ids.length === 0) {
    cartItemsEl.innerHTML = `<p class="cart-empty">Your cart is empty 🐱<br>Add some cakes!</p>`;
    return;
  }
  cartItemsEl.innerHTML = ids.map(id => {
    const p = PRODUCTS.find(x => x.id == id);
    const qty = cart[id];
    return `
      <div class="cart-item">
        <div class="ci-emoji">${p.emoji}</div>
        <div class="ci-info">
          <h4>${p.name}</h4>
          <div class="ci-price">₹${p.price} × ${qty} = ₹${p.price * qty}</div>
        </div>
        <div class="qty">
          <button data-minus="${p.id}">−</button>
          <span>${qty}</span>
          <button data-plus="${p.id}">+</button>
        </div>
      </div>
    `;
  }).join("");
}

// ---- Drawer open/close ----
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
}
function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
}

// ---- Checkout modal ----
const modalOverlay = document.getElementById("modalOverlay");
const orderMsg = document.getElementById("orderMsg");
function checkout() {
  if (cartCount() === 0) {
    alert("Your cart is empty! Add some tasty cakes first. 🎂");
    return;
  }
  const total = cartTotal();
  const count = cartCount();
  orderMsg.textContent = `Your ${count} item(s) worth ₹${total} are on the way through the Anywhere Door! 🚪`;
  modalOverlay.classList.add("open");
  cart = {};
  updateCart();
  closeCart();
}
function closeModal() {
  modalOverlay.classList.remove("open");
}

// ---- Event listeners ----
document.addEventListener("click", (e) => {
  const t = e.target;
  if (t.dataset.id) addToCart(t.dataset.id);
  if (t.dataset.plus) changeQty(t.dataset.plus, 1);
  if (t.dataset.minus) changeQty(t.dataset.minus, -1);
});
document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("cartOverlay").addEventListener("click", closeCart);
document.getElementById("checkoutBtn").addEventListener("click", checkout);
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("modalOk").addEventListener("click", closeModal);

// ---- Init ----
renderProducts();
updateCart();
