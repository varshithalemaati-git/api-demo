const params = new URLSearchParams(location.search);
const file = params.get("file") || "mock-input.json";
const status = document.getElementById("status");
const grid = document.getElementById("grid");
const message = document.getElementById("message");
const cart = new Map();

// Pretend API: waits, then returns the data or an error
async function mockFetch(url) {
  await new Promise(done => setTimeout(done, 1500));
  if (params.get("mode") === "error") return { ok: false, status: 500 };
  return fetch(url);
}

function addText(parent, tag, text, className = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  parent.appendChild(el);
}

function addButton(parent, text, action) {
  const button = document.createElement("button");
  button.textContent = text;
  button.addEventListener("click", action);
  parent.appendChild(button);
  return button;
}

const missing = v => v === undefined || v === null || v === "";

function check(p, counts) {
  const issues = [];
  for (const k of ["product_id", "name", "category", "price", "stock"])
    if (missing(p[k])) issues.push("Missing " + k);
  if (!missing(p.price) && !(Number(p.price) >= 0)) issues.push("Invalid price");
  if (!missing(p.stock) && !(Number.isInteger(Number(p.stock)) && Number(p.stock) >= 0))
    issues.push("Invalid stock");
  if (counts[p.product_id] > 1) issues.push("Duplicate ID");
  return issues;
}

function addToCart(row, product) {
  const qty = cart.has(row) ? cart.get(row).qty : 0;
  if (qty >= Number(product.stock)) {
    message.textContent = "Only " + product.stock + " in stock";
    return;
  }
  cart.set(row, { product, qty: qty + 1 });
  message.textContent = "";
  showCart();
}

function decrease(row) {
  const item = cart.get(row);
  item.qty--;
  if (item.qty === 0) cart.delete(row);
  message.textContent = "";
  showCart();
}

function showCart() {
  const list = document.getElementById("cart-items");
  list.textContent = "";
  let subtotal = 0;
  cart.forEach((item, row) => {
    const p = item.product;
    subtotal += Number(p.price) * item.qty;
    const li = document.createElement("li");
    addText(li, "span", p.name + " (" + p.product_id + ", " + p.category + ") x " + item.qty + " ");
    addButton(li, "+", () => addToCart(row, p));
    addButton(li, "-", () => decrease(row));
    addButton(li, "Remove", () => { cart.delete(row); message.textContent = ""; showCart(); });
    list.appendChild(li);
  });
  document.getElementById("subtotal").textContent = subtotal.toFixed(2);
}

function showProducts(products) {
  const counts = {};
  products.forEach(p => counts[p.product_id] = (counts[p.product_id] || 0) + 1);

  products.forEach((p, row) => {
    const issues = check(p, counts);
    const card = document.createElement("article");
    card.className = issues.length ? "card invalid" : "card";
    const show = v => missing(v) ? "(missing)" : v;
    addText(card, "h2", show(p.name));
    addText(card, "p", "ID: " + show(p.product_id));
    addText(card, "p", "Category: " + show(p.category));
    addText(card, "p", "Price: " + show(p.price));
    addText(card, "p", "Stock: " + show(p.stock));
    issues.forEach(i => addText(card, "p", i, "warning"));

    const button = addButton(card, "Add to cart", () => addToCart(row, p));
    if (issues.some(i => i !== "Duplicate ID")) {
      button.disabled = true;
      button.textContent = "Unavailable";
    } else if (Number(p.stock) === 0) {
      button.disabled = true;
      button.textContent = "Out of stock";
    }
    grid.appendChild(card);
  });
}

async function load() {
  status.textContent = "Loading products...";
  try {
    const response = await mockFetch(file);
    if (!response.ok) throw new Error("Error " + response.status);
    const products = await response.json();
    if (!Array.isArray(products)) throw new Error("Data is not a list");
    if (products.length === 0) {
      status.textContent = "No products found.";
      return;
    }
    showProducts(products);
    status.textContent = products.length + " products shown";
  } catch (error) {
    status.textContent = "Could not load products (" + error.message + ")";
  }
}

load();