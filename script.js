// ================================================================
// Urban Desi: the whole store in one file.
//  1. Data            2. Helpers          3. Panels and scrim
//  4. Views           5. Motion           6. Product cards
//  7. Search          8. Shop             9. Saved pieces
// 10. Quick view     11. Bag             12. Hero patterns
// 13. Small extras   14. Start-up
// ================================================================

// ---------------- 1. DATA ----------------

// WhatsApp number for orders, with country code and no + or spaces (for example "919876543210").
// TODO: replace with the business's real WhatsApp number. Until then the order links will not open a real chat.
const WHATSAPP_NUMBER = "919431214574";

// One object per product. To add a real product, copy a line and change it.
// category: exactly "Scarves", "Stoles" or "Dupattas".
// price: a number in rupees, or 0 until the price is confirmed.
// image: file name inside the images folder (for example "images/red-stole.jpg"), or "" until the photo is ready.
// inStock: true or false.   isNew: true puts the piece in New arrivals.
const products = [
  { id: 1, name: "Baby Pink Cotton Scarf",   category: "Scarves",  price: 499, image: "documents/pink dupatta.jpeg", colour: "Pink", fabric: "Cotton", description: "Pure Cotton Baby Pink Scarf", inStock: true, isNew: true },
  { id: 2, name: "Maroon Cotton Scarf",   category: "Scarves",  price: 499, image: "documents/maroon dupatta.jpeg", colour: "Maroon", fabric: "Cotton", description: "Pure Cotton Maroon Scarf", inStock: true, isNew: false },
  { id: 3, name: "Navy Blue Cotton Scarf",   category: "Scarves",  price: 499, image: "documents/blue dupatta.jpeg", colour: "Navy Blue", fabric: "Cotton", description: "Pure Cotton Navy Blue Scarf", inStock: true, isNew: true },
  { id: 4, name: "White Cotton Stole with Blue Pom Pom",   category: "Stoles",   price: 499, image: "documents/White with Blue Scarf.jpeg", colour: "White", fabric: "Cotton", description: "Pure Cotton White Stole with Blue Pom Pom", inStock: true, isNew: false },
  { id: 5, name: "White Cotton Stole with Pink Pom Pom",   category: "Stoles",   price: 499, image: "documents/White with Pink Scarf.jpeg", colour: "White", fabric: "Cotton", description: "Pure Cotton White Stole with Pink Pom Pom", inStock: true, isNew: false },
  { id: 6, name: "White Cotton Stole with Yellow Pom Pom",   category: "Stoles",   price: 499, image: "documents/White with Yellow Scarf.jpeg", colour: "White", fabric: "Cotton", description: "Pure Cotton White Stole with Yellow Pom Pom", inStock: true, isNew: false },
  { id: 7, name: "White Cotton Stole with Grey Pom Pom",   category: "Stoles",price: 499, image: "documents/White with Grey Scarf.jpeg", colour: "White", fabric: "Cotton", description: "Pure Cotton White Stole with Grey Pom Pom", inStock:true, isNew:false },
  { id: 8, name: "Sea Green Cotton Dupatta", category: "Dupattas", price: 599, image:"documents/Sea Blue Dupatta.jpeg", colour:"Sea Green", fabric:"Cotton", description:"Pure Cotton Sea Green Dupatta", inStock:true, isNew:false },
  { id: 9, name: "Yellow Cotton Dupatta", category: "Dupattas", price: 599, image: "documents/Yellow Dupatta.jpeg", colour: "Yellow", fabric: "Cotton", description: "Pure Cotton Yellow Dupatta", inStock: true, isNew: true },
  { id: 10, name: "Red Cotton Dupatta", category: "Dupattas", price: 599, image: "documents/Red Dupatta.jpeg", colour: "Red", fabric: "Cotton", description:"Pure Cotton Red Dupatta", inStock: true, isNew: false },
  { id: 11, name: "Pista Green Dupatta", category: "Dupattas", price: 599, image: "documents/Pista Green Dupatta.jpeg", colour:"Pista Green", fabric: "Cotton", description:"Pure Cotton Pista Green Dupatta", inStock: true, isNew: true }
];

// What the visitor has chosen so far. It lives in memory, so it resets when the page is refreshed.

// What the visitor has chosen so far. It lives in memory, so it resets when the page is refreshed.
let cart = [];    // objects: { id, qty }
let saved = [];   // product ids
let filters = { category: "All", inStockOnly: false, savedOnly: false, min: "", max: "", query: "", sort: "featured" };
let gridCols = 3;
let lastFocus = null;
let quickViewProduct = null;
let quickViewQty = 1;
let galleryIndex = 0;

// ---------------- 2. HELPERS ----------------

function byId(id) {
  return document.getElementById(id);
}

function getProduct(id) {
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === id) {
      return products[i];
    }
  }
  return null;
}

function priceText(product) {
  if (product.price > 0) {
    return "Rs. " + product.price.toLocaleString("en-IN");
  }
  return "Price to be added";
}

function isSaved(id) {
  return saved.indexOf(id) !== -1;
}

function orFallback(text) {
  return text === "" ? "To be added" : text;
}

function tintClass(product) {
  return "tint-" + product.category.toLowerCase();
}

// Makes a small number "pop" by restarting its animation.
function bump(element) {
  element.classList.remove("bump");
  void element.offsetWidth;
  element.classList.add("bump");
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------- 3. PANELS AND SCRIM ----------------
// The bag, the menu and the search panel share one dark backdrop. Only one is open at a time.

const scrim = byId("scrim");
let openPanelEl = null;

function openPanel(panel, focusTarget) {
  closePanels(false);
  lastFocus = document.activeElement;
  panel.classList.add("open");
  panel.setAttribute("aria-hidden", "false");
  scrim.classList.add("show");
  openPanelEl = panel;
  focusTarget.focus();
}

function closePanels(restoreFocus) {
  if (openPanelEl === null) { return; }
  openPanelEl.classList.remove("open");
  openPanelEl.setAttribute("aria-hidden", "true");
  scrim.classList.remove("show");
  openPanelEl = null;
  byId("menu-button").setAttribute("aria-expanded", "false");
  if (restoreFocus && lastFocus) { lastFocus.focus(); }
}

scrim.addEventListener("click", function () { closePanels(true); });

byId("menu-button").addEventListener("click", function () {
  openPanel(byId("menu-drawer"), byId("menu-close"));
  byId("menu-button").setAttribute("aria-expanded", "true");
});
byId("menu-close").addEventListener("click", function () { closePanels(true); });

// ---------------- 4. VIEWS (Home, Shop, About, Contact) ----------------

const views = document.querySelectorAll(".view");
const viewLinks = document.querySelectorAll("[data-view]");
let currentView = "home";

// Shows one view and hides the others, then updates the menu and the page title.
function showView(name) {
  currentView = name;
  for (let i = 0; i < views.length; i++) {
    const isThis = views[i].id === "view-" + name;
    views[i].hidden = !isThis;
    if (isThis) {
      document.title = views[i].getAttribute("data-title");
    }
  }
  const navLinks = document.querySelectorAll("[data-nav]");
  for (let i = 0; i < navLinks.length; i++) {
    if (navLinks[i].getAttribute("data-nav") === name) {
      navLinks[i].setAttribute("aria-current", "page");
    } else {
      navLinks[i].removeAttribute("aria-current");
    }
  }
  closePanels(false);
  closeQuickView(false);
  window.scrollTo(0, 0);
}

// Every link or button with data-view changes the view when clicked.
for (let i = 0; i < viewLinks.length; i++) {
  viewLinks[i].addEventListener("click", function (event) {
    event.preventDefault();
    const view = viewLinks[i].getAttribute("data-view");
    if (view === "shop") {
      resetFilters();
      const category = viewLinks[i].getAttribute("data-category");
      const sort = viewLinks[i].getAttribute("data-sort");
      if (category !== null) { filters.category = category; }
      if (sort !== null) { filters.sort = sort; }
      syncFilterControls();
      renderShop();
    }
    showView(view);
  });
}

// ---------------- 5. MOTION ----------------

// Scroll reveal: elements with the class "reveal" rise into place when they scroll into view.
let revealObserver = null;
if ("IntersectionObserver" in window) {
  revealObserver = new IntersectionObserver(function (entries) {
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        entries[i].target.classList.add("visible");
        revealObserver.unobserve(entries[i].target);
      }
    }
  }, { threshold: 0.12 });
}

function reveal(element) {
  element.classList.add("reveal");
  if (revealObserver) {
    revealObserver.observe(element);
  } else {
    element.classList.add("visible");
  }
}

// Header shrinks and the Top button appears once the page is scrolled.
const siteHeader = byId("site-header");
const toTop = byId("to-top");
window.addEventListener("scroll", function () {
  siteHeader.classList.toggle("scrolled", window.scrollY > 40);
  toTop.classList.toggle("show", window.scrollY > 700);
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  byId("thread").style.width = percent + "%";
});
toTop.addEventListener("click", function () { window.scrollTo(0, 0); });

// Tickers: copy the content once so the sideways loop has no gap.
const tracks = document.querySelectorAll(".marquee-track");
for (let i = 0; i < tracks.length; i++) {
  tracks[i].innerHTML = tracks[i].innerHTML + tracks[i].innerHTML;
}

// ---------------- 6. PRODUCT CARDS ----------------

// Builds one product card and returns it.
function createCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const photoWrap = document.createElement("div");
  photoWrap.className = "card-photo";

  // The photo is a button that opens the quick view popup.
  const photoButton = document.createElement("button");
  photoButton.type = "button";
  photoButton.className = "photo-button";
  photoButton.setAttribute("aria-label", "Quick view: " + product.name);
  const fill = document.createElement("div");
  fill.className = "photo-fill " + tintClass(product);
  if (product.image !== "") {
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = "";
    fill.appendChild(img);
  } else {
    const label = document.createElement("span");
    label.className = "photo-label";
    label.textContent = "Photo to be added";
    fill.appendChild(label);
  }
  photoButton.appendChild(fill);
  photoButton.addEventListener("click", function () { openQuickView(product); });
  photoWrap.appendChild(photoButton);

  // Badge: Sold out wins over New.
  if (!product.inStock || product.isNew) {
    const badge = document.createElement("span");
    badge.className = product.inStock ? "badge" : "badge badge-soldout";
    badge.textContent = product.inStock ? "New" : "Sold out";
    photoWrap.appendChild(badge);
  }

  // Save toggle.
  const save = document.createElement("button");
  save.type = "button";
  save.className = "save-button";
  save.setAttribute("data-id", product.id);
  save.addEventListener("click", function () { toggleSaved(product.id, save); });
  photoWrap.appendChild(save);

  // Quick add bar: slides up over the photo on hover.
  const quickAdd = document.createElement("button");
  quickAdd.type = "button";
  quickAdd.className = "quick-add";
  if (product.inStock) {
    quickAdd.textContent = "Quick add";
    quickAdd.addEventListener("click", function () { addToCart(product.id, 1); });
  } else {
    quickAdd.textContent = "Sold out";
    quickAdd.disabled = true;
  }
  photoWrap.appendChild(quickAdd);

  const info = document.createElement("div");
  info.className = "card-info";

  const category = document.createElement("span");
  category.className = "card-category";
  category.textContent = product.category;

  const name = document.createElement("button");
  name.type = "button";
  name.className = "card-name";
  name.textContent = product.name;
  name.addEventListener("click", function () { openQuickView(product); });

  const price = document.createElement("p");
  price.className = "card-price";
  price.textContent = priceText(product);

  info.appendChild(category);
  info.appendChild(name);
  info.appendChild(price);
  card.appendChild(photoWrap);
  card.appendChild(info);
  return card;
}

// Clears a container and fills it with a card for each product in the list.
function showCards(list, container) {
  container.innerHTML = "";
  for (let i = 0; i < list.length; i++) {
    const card = createCard(list[i]);
    card.style.transitionDelay = (i % 4) * 0.08 + "s";
    container.appendChild(card);
    reveal(card);
  }
  updateSaveButtons();
}

// Fills the home page carousel and the featured grid.
function renderHome() {
  const newOnes = [];
  const others = [];
  for (let i = 0; i < products.length; i++) {
    if (products[i].isNew) {
      newOnes.push(products[i]);
    } else {
      others.push(products[i]);
    }
  }
  showCards(newOnes, byId("new-carousel"));
  showCards(others.slice(0, 4), byId("featured-grid"));
}

// Sideways carousel arrows.
const carousel = byId("new-carousel");
byId("carousel-prev").addEventListener("click", function () {
  carousel.scrollBy({ left: -carousel.clientWidth * 0.8, behavior: "smooth" });
});
byId("carousel-next").addEventListener("click", function () {
  carousel.scrollBy({ left: carousel.clientWidth * 0.8, behavior: "smooth" });
});

// ---------------- 7. SEARCH ----------------

const searchPanel = byId("search-panel");
const searchInput = byId("search-input");
const searchResults = byId("search-results");

function matchesQuery(product, text) {
  return product.name.toLowerCase().includes(text) || product.category.toLowerCase().includes(text);
}

// Draws up to six matching products in the search panel.
function renderSearchResults() {
  const text = searchInput.value.trim().toLowerCase();
  searchResults.innerHTML = "";
  if (text === "") { return; }

  let found = 0;
  for (let i = 0; i < products.length && found < 6; i++) {
    if (!matchesQuery(products[i], text)) { continue; }
    const product = products[i];
    const row = document.createElement("button");
    row.type = "button";
    row.className = "search-result";

    const thumb = document.createElement("span");
    thumb.className = "search-thumb " + tintClass(product);

    const words = document.createElement("span");
    const name = document.createElement("span");
    name.className = "search-name";
    name.textContent = product.name;
    const meta = document.createElement("span");
    meta.className = "search-meta";
    meta.textContent = product.category + ", " + priceText(product);
    words.appendChild(name);
    words.appendChild(meta);

    row.appendChild(thumb);
    row.appendChild(words);
    row.addEventListener("click", function () {
      closePanels(false);
      openQuickView(product);
    });
    searchResults.appendChild(row);
    found = found + 1;
  }
  if (found === 0) {
    const none = document.createElement("p");
    none.textContent = "No pieces match that search.";
    searchResults.appendChild(none);
  }
}

// Shows all matches in the shop.
function runSearch(text) {
  resetFilters();
  filters.query = text.trim();
  syncFilterControls();
  renderShop();
  showView("shop");
}

byId("search-button").addEventListener("click", function () {
  openPanel(searchPanel, searchInput);
});
byId("search-close").addEventListener("click", function () { closePanels(true); });
searchInput.addEventListener("input", renderSearchResults);
byId("search-form").addEventListener("submit", function (event) {
  event.preventDefault();
  runSearch(searchInput.value);
});
byId("search-all").addEventListener("click", function () { runSearch(searchInput.value); });

const chips = document.querySelectorAll("[data-query]");
for (let i = 0; i < chips.length; i++) {
  chips[i].addEventListener("click", function () {
    searchInput.value = chips[i].getAttribute("data-query");
    renderSearchResults();
  });
}

// ---------------- 8. SHOP ----------------

const shopGrid = byId("shop-grid");
const shopEmpty = byId("shop-empty");
const resultCount = byId("result-count");
const sortSelect = byId("sort-select");
const filterInStock = byId("filter-instock");
const filterSaved = byId("filter-saved");
const filterMin = byId("filter-min");
const filterMax = byId("filter-max");
const pills = document.querySelectorAll("#category-pills .chip-button");
const gridButtons = document.querySelectorAll(".grid-button");
const searchChip = byId("search-chip");

function resetFilters() {
  filters = { category: "All", inStockOnly: false, savedOnly: false, min: "", max: "", query: "", sort: "featured" };
}

// Makes the controls on the page match the filters object.
function syncFilterControls() {
  for (let i = 0; i < pills.length; i++) {
    pills[i].setAttribute("aria-pressed", pills[i].getAttribute("data-category") === filters.category ? "true" : "false");
  }
  filterInStock.checked = filters.inStockOnly;
  filterSaved.checked = filters.savedOnly;
  filterMin.value = filters.min;
  filterMax.value = filters.max;
  sortSelect.value = filters.sort;
}

// Returns the products that pass every filter, in the chosen order.
function getFilteredProducts() {
  const query = filters.query.toLowerCase();
  const priceFilterOn = filters.min !== "" || filters.max !== "";
  const min = filters.min === "" ? 0 : Number(filters.min);
  const max = filters.max === "" ? Infinity : Number(filters.max);
  const result = [];

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    if (filters.category !== "All" && p.category !== filters.category) { continue; }
    if (filters.inStockOnly && !p.inStock) { continue; }
    if (filters.savedOnly && !isSaved(p.id)) { continue; }
    if (query !== "" && !matchesQuery(p, query)) { continue; }
    // Pieces without a price yet are left out only when a price filter is switched on.
    if (priceFilterOn && (p.price === 0 || p.price < min || p.price > max)) { continue; }
    result.push(p);
  }

  if (filters.sort === "price-low") {
    result.sort(function (a, b) { return a.price - b.price; });
  } else if (filters.sort === "price-high") {
    result.sort(function (a, b) { return b.price - a.price; });
  } else if (filters.sort === "name-az") {
    result.sort(function (a, b) { return a.name.localeCompare(b.name); });
  } else if (filters.sort === "name-za") {
    result.sort(function (a, b) { return b.name.localeCompare(a.name); });
  } else if (filters.sort === "new") {
    result.sort(function (a, b) { return Number(b.isNew) - Number(a.isNew); });
  }
  return result;
}

// Redraws the shop: the grid, the count and the search chip.
function renderShop() {
  const list = getFilteredProducts();
  showCards(list, shopGrid);
  shopGrid.hidden = list.length === 0;
  shopEmpty.hidden = list.length !== 0;
  resultCount.textContent = list.length + (list.length === 1 ? " piece" : " pieces");

  if (filters.query !== "") {
    byId("search-chip-text").textContent = "Search: " + filters.query;
    searchChip.hidden = false;
  } else {
    searchChip.hidden = true;
  }
}

for (let i = 0; i < pills.length; i++) {
  pills[i].addEventListener("click", function () {
    filters.category = pills[i].getAttribute("data-category");
    syncFilterControls();
    renderShop();
  });
}
filterInStock.addEventListener("change", function () { filters.inStockOnly = filterInStock.checked; renderShop(); });
filterSaved.addEventListener("change", function () { filters.savedOnly = filterSaved.checked; renderShop(); });
filterMin.addEventListener("input", function () { filters.min = filterMin.value; renderShop(); });
filterMax.addEventListener("input", function () { filters.max = filterMax.value; renderShop(); });
sortSelect.addEventListener("change", function () { filters.sort = sortSelect.value; renderShop(); });

function clearAll() {
  resetFilters();
  syncFilterControls();
  renderShop();
}
byId("filter-clear").addEventListener("click", clearAll);
byId("empty-clear").addEventListener("click", clearAll);
byId("search-chip-clear").addEventListener("click", function () {
  filters.query = "";
  renderShop();
});

// The filter panel slides open and closed.
const filterToggle = byId("filter-toggle");
filterToggle.addEventListener("click", function () {
  const open = byId("filter-panel").classList.toggle("open");
  filterToggle.setAttribute("aria-expanded", open ? "true" : "false");
});

// Grid size buttons: 2, 3 or 4 pieces per row.
for (let i = 0; i < gridButtons.length; i++) {
  gridButtons[i].addEventListener("click", function () {
    gridCols = Number(gridButtons[i].getAttribute("data-cols"));
    shopGrid.className = "product-grid grid-" + gridCols;
    for (let j = 0; j < gridButtons.length; j++) {
      gridButtons[j].setAttribute("aria-pressed", j === i ? "true" : "false");
    }
  });
}

// ---------------- 9. SAVED PIECES ----------------

// Updates every Save button on the page to match the saved list.
function updateSaveButtons() {
  const buttons = document.querySelectorAll(".save-button");
  for (let i = 0; i < buttons.length; i++) {
    const id = Number(buttons[i].getAttribute("data-id"));
    const on = isSaved(id);
    buttons[i].textContent = on ? "\u2665" : "\u2661";
    buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
    buttons[i].setAttribute("aria-label", (on ? "Remove from saved: " : "Save: ") + getProduct(id).name);
  }
  byId("saved-count").textContent = saved.length;
}

function toggleSaved(id, button) {
  const index = saved.indexOf(id);
  if (index === -1) {
    saved.push(id);
  } else {
    saved.splice(index, 1);
  }
  updateSaveButtons();
  bump(byId("saved-count"));
  if (filters.savedOnly) {
    renderShop();
  } else {
    bump(button);
  }
}

function showSaved() {
  resetFilters();
  filters.savedOnly = true;
  syncFilterControls();
  byId("filter-panel").classList.add("open");
  filterToggle.setAttribute("aria-expanded", "true");
  renderShop();
  showView("shop");
}
byId("saved-button").addEventListener("click", showSaved);
byId("menu-saved").addEventListener("click", showSaved);

// ---------------- 10. QUICK VIEW POPUP ----------------

const qvOverlay = byId("qv-overlay");

function updateQuickViewLink() {
  const message = "Hello Urban Desi, I would like to order: " + quickViewProduct.name + " x " + quickViewQty;
  byId("qv-order").href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
}

// Shows photo number "index" in the gallery. Until real photos arrive these are coloured placeholders.
function showGalleryPhoto(index) {
  galleryIndex = index;
  const main = byId("qv-main");
  main.className = "gallery-main " + (index === 0 ? tintClass(quickViewProduct) : index === 1 ? "tint-sand" : "tint-lime");
  main.innerHTML = "";
  if (quickViewProduct.image !== "") {
    const img = document.createElement("img");
    img.src = quickViewProduct.image;
    img.alt = quickViewProduct.name;
    main.appendChild(img);
  } else {
    const label = document.createElement("span");
    label.className = "photo-label";
    label.textContent = "Photo " + (index + 1) + " to be added";
    main.appendChild(label);
  }
  const thumbs = byId("qv-thumbs").children;
  for (let i = 0; i < thumbs.length; i++) {
    thumbs[i].setAttribute("aria-pressed", i === index ? "true" : "false");
  }
}

function openQuickView(product) {
  quickViewProduct = product;
  quickViewQty = 1;
  lastFocus = document.activeElement;

  // Thumbnails: three placeholders for now. With a real photo there is nothing to switch between.
  const thumbBox = byId("qv-thumbs");
  thumbBox.innerHTML = "";
  if (product.image === "") {
    for (let i = 0; i < 3; i++) {
      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.className = "thumb " + (i === 0 ? tintClass(product) : i === 1 ? "tint-sand" : "tint-lime");
      thumb.textContent = i + 1;
      thumb.setAttribute("aria-label", "Show photo " + (i + 1));
      thumb.addEventListener("click", function () { showGalleryPhoto(i); });
      thumbBox.appendChild(thumb);
    }
  }
  showGalleryPhoto(0);

  byId("qv-name").textContent = product.name;
  byId("qv-category").textContent = product.category;
  byId("qv-price").textContent = priceText(product);
  byId("qv-desc").textContent = product.description === "" ? "Description to be added." : product.description;
  byId("qv-colour").textContent = orFallback(product.colour);
  byId("qv-fabric").textContent = orFallback(product.fabric);
  byId("qv-qty").textContent = quickViewQty;

  const add = byId("qv-add");
  add.disabled = !product.inStock;
  add.textContent = product.inStock ? "Add to bag" : "Sold out";

  updateQuickViewLink();
  qvOverlay.hidden = false;
  byId("qv-close").focus();
}

function closeQuickView(restoreFocus) {
  if (qvOverlay.hidden) { return; }
  qvOverlay.hidden = true;
  if (restoreFocus && lastFocus) { lastFocus.focus(); }
}

byId("qv-close").addEventListener("click", function () { closeQuickView(true); });
// Clicking the dark area outside the popup also closes it.
qvOverlay.addEventListener("click", function (event) {
  if (event.target === qvOverlay) { closeQuickView(true); }
});
byId("qv-minus").addEventListener("click", function () {
  if (quickViewQty > 1) {
    quickViewQty = quickViewQty - 1;
    byId("qv-qty").textContent = quickViewQty;
    updateQuickViewLink();
  }
});
byId("qv-plus").addEventListener("click", function () {
  quickViewQty = quickViewQty + 1;
  byId("qv-qty").textContent = quickViewQty;
  updateQuickViewLink();
});
byId("qv-add").addEventListener("click", function () {
  const id = quickViewProduct.id;
  const qty = quickViewQty;
  closeQuickView(false);
  addToCart(id, qty);
});

// ---------------- 11. BAG ----------------

const cartDrawer = byId("cart-drawer");
const cartList = byId("cart-list");
const cartEmpty = byId("cart-empty");
const cartTotal = byId("cart-total");
const cartError = byId("cart-error");
const cartNext = byId("cart-next");
const sendLink = byId("send-order");
const buyerName = byId("buyer-name");
const buyerPhone = byId("buyer-phone");
const buyerAddress = byId("buyer-address");
const buyerCity = byId("buyer-city");
const buyerPin = byId("buyer-pin");
const buyerNote = byId("buyer-note");

// Step 1 shows the bag, step 2 shows the delivery details. The bar at the top follows along.
function showCartStep(step) {
  byId("cart-panel-1").hidden = step !== 1;
  byId("cart-panel-2").hidden = step !== 2;
  byId("step-1").className = "done";
  byId("step-2").className = step >= 2 ? "done" : "";
  byId("step-3").className = step >= 3 ? "done" : "";
}

function openCart() {
  showCartStep(1);
  openPanel(cartDrawer, byId("cart-close"));
}

// Adds a product to the bag (or raises its quantity) and opens the drawer.
function addToCart(id, qty) {
  let found = false;
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === id) {
      cart[i].qty = cart[i].qty + qty;
      found = true;
    }
  }
  if (!found) {
    cart.push({ id: id, qty: qty });
  }
  renderCart();
  bump(byId("cart-count"));
  openCart();
}

function changeCartQty(index, change) {
  cart[index].qty = cart[index].qty + change;
  if (cart[index].qty < 1) {
    cart.splice(index, 1);
  }
  renderCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  renderCart();
}

// Redraws the bag list, the header count and the total.
function renderCart() {
  cartList.innerHTML = "";
  let items = 0;
  let total = 0;
  let allPriced = true;

  for (let i = 0; i < cart.length; i++) {
    const product = getProduct(cart[i].id);
    items = items + cart[i].qty;
    if (product.price > 0) {
      total = total + product.price * cart[i].qty;
    } else {
      allPriced = false;
    }

    const li = document.createElement("li");
    li.className = "cart-item";

    const thumb = document.createElement("div");
    thumb.className = "cart-thumb " + tintClass(product);

    const details = document.createElement("div");
    const name = document.createElement("span");
    name.className = "cart-item-name";
    name.textContent = product.name;
    const price = document.createElement("p");
    price.className = "card-price";
    price.textContent = priceText(product);

    const row = document.createElement("div");
    row.className = "qty-row";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.className = "qty-button";
    minus.textContent = "-";
    minus.setAttribute("aria-label", "One less " + product.name);
    minus.addEventListener("click", function () { changeCartQty(i, -1); });

    const qty = document.createElement("span");
    qty.className = "qty-number";
    qty.textContent = cart[i].qty;

    const plus = document.createElement("button");
    plus.type = "button";
    plus.className = "qty-button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "One more " + product.name);
    plus.addEventListener("click", function () { changeCartQty(i, 1); });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "link-button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove " + product.name + " from bag");
    remove.addEventListener("click", function () { removeFromCart(i); });

    row.appendChild(minus);
    row.appendChild(qty);
    row.appendChild(plus);
    row.appendChild(remove);
    details.appendChild(name);
    details.appendChild(price);
    details.appendChild(row);
    li.appendChild(thumb);
    li.appendChild(details);
    cartList.appendChild(li);
  }

  byId("cart-count").textContent = items;
  cartNext.disabled = cart.length === 0;
  if (cart.length === 0) {
    cartEmpty.hidden = false;
    cartTotal.textContent = "";
  } else {
    cartEmpty.hidden = true;
    cartTotal.textContent = allPriced ? "Total: Rs. " + total.toLocaleString("en-IN") : "The total will be confirmed on WhatsApp.";
  }
  updateSendLink();
}

// Writes the bag and the delivery details into the WhatsApp link.
function updateSendLink() {
  let text = "Hello Urban Desi, I would like to order:\n";
  for (let i = 0; i < cart.length; i++) {
    text = text + "- " + getProduct(cart[i].id).name + " x " + cart[i].qty + "\n";
  }
  text = text + "\nName: " + buyerName.value;
  text = text + "\nPhone: " + buyerPhone.value;
  text = text + "\nAddress: " + buyerAddress.value;
  text = text + "\nCity: " + buyerCity.value;
  text = text + "\nPIN code: " + buyerPin.value;
  if (buyerNote.value !== "") {
    text = text + "\nNote: " + buyerNote.value;
  }
  sendLink.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
}

const orderFields = [buyerName, buyerPhone, buyerAddress, buyerCity, buyerPin, buyerNote];
for (let i = 0; i < orderFields.length; i++) {
  orderFields[i].addEventListener("input", function () {
    cartError.textContent = "";
    updateSendLink();
  });
}

byId("order-form").addEventListener("submit", function (event) { event.preventDefault(); });

// Checks the details before the link is allowed to open WhatsApp.
sendLink.addEventListener("click", function (event) {
  let problem = "";
  if (cart.length === 0) {
    problem = "Add at least one piece to your bag first.";
  } else if (buyerName.value.trim() === "") {
    problem = "Please enter your name.";
  } else if (buyerPhone.value.trim().length < 10) {
    problem = "Please enter a 10-digit mobile number.";
  } else if (buyerAddress.value.trim() === "") {
    problem = "Please enter your address.";
  } else if (buyerCity.value.trim() === "") {
    problem = "Please enter your city.";
  } else if (buyerPin.value.trim().length !== 6 || isNaN(buyerPin.value)) {
    problem = "Please enter a 6-digit PIN code.";
  }

  if (problem !== "") {
    event.preventDefault();
    cartError.textContent = problem;
  } else {
    cartError.textContent = "";
    showCartStep(3);
  }
});

byId("cart-button").addEventListener("click", openCart);
byId("cart-close").addEventListener("click", function () { closePanels(true); });
byId("cart-continue").addEventListener("click", function () { closePanels(true); });
cartNext.addEventListener("click", function () { showCartStep(2); });
byId("cart-back").addEventListener("click", function () { showCartStep(1); });

// Escape closes whichever popup is open.
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeQuickView(true);
    closePanels(true);
  }
});

// ---------------- 12. HERO PATTERNS ----------------
// Clicking a pattern button swaps the woven pattern on the hero panel.

// Optional photos. Put the picture in the images folder and write its path here, for example "images/hero.jpg".
// Leave "" to keep the woven pattern (hero) or the big words (story band).
const HERO_IMAGE = "";
const STORY_IMAGE = "";

// The patterns in the hero. For each one:
//   name:     the label shown on the button and on the cloth
//   cls:      which woven pattern to draw (do not change this)
//   category: which kind of piece the "Shop ..." link opens: "Scarves", "Stoles" or "Dupattas". Change this to suit the business.
const patterns = [
  { key: "stripes", name: "Stripes", cls: "weave-stripes", category: "Scarves" },
  { key: "check",   name: "Check",   cls: "weave-plaid",   category: "Stoles" },
  { key: "border",  name: "Border",  cls: "weave-border",  category: "Dupattas" },
  { key: "dots",    name: "Dots",    cls: "weave-dots",    category: "Dupattas" }
];

const heroWeave = byId("hero-weave");
const weaveName = byId("weave-name");
const weaveLink = byId("weave-link");
const swatchRow = byId("swatch-row");
const swatchButtons = [];

// Shows pattern number "index" on the cloth and points the Shop link at its category.
function applyPattern(index) {
  heroWeave.className = "weave weave-hero drifting cw-meadow " + patterns[index].cls;
  weaveName.textContent = patterns[index].name;
  weaveLink.setAttribute("data-category", patterns[index].category);
  weaveLink.textContent = "Shop " + patterns[index].category.toLowerCase();
  for (let i = 0; i < swatchButtons.length; i++) {
    swatchButtons[i].setAttribute("aria-pressed", i === index ? "true" : "false");
  }
}

for (let i = 0; i < patterns.length; i++) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "swatch";
  button.textContent = patterns[i].name;
  button.addEventListener("click", function () { applyPattern(i); });
  swatchRow.appendChild(button);
  swatchButtons.push(button);
}

// ---------------- 13. SMALL EXTRAS ----------------

// FAQ: each answer slides open by changing its height.
const questions = document.querySelectorAll(".faq-question");
for (let i = 0; i < questions.length; i++) {
  questions[i].addEventListener("click", function () {
    const answer = questions[i].nextElementSibling;
    const open = questions[i].getAttribute("aria-expanded") === "true";
    questions[i].setAttribute("aria-expanded", open ? "false" : "true");
    answer.style.maxHeight = open ? "0px" : answer.scrollHeight + "px";
    questions[i].lastElementChild.textContent = open ? "+" : "-";
  });
}

// ---------------- 14. START-UP ----------------

// Elements already written in the HTML that should rise into view as they scroll in.
const staticReveals = document.querySelectorAll(".reveal");
for (let i = 0; i < staticReveals.length; i++) {
  if (revealObserver) {
    revealObserver.observe(staticReveals[i]);
  } else {
    staticReveals[i].classList.add("visible");
  }
}

// Optional photos replace the pattern or the big words.
if (HERO_IMAGE !== "") {
  const heroPhoto = document.createElement("img");
  heroPhoto.src = HERO_IMAGE;
  heroPhoto.alt = "Urban Desi";
  heroWeave.appendChild(heroPhoto);
}
if (STORY_IMAGE !== "") {
  const storyPhoto = document.createElement("img");
  storyPhoto.src = STORY_IMAGE;
  storyPhoto.alt = "Urban Desi";
  byId("story-art").innerHTML = "";
  byId("story-art").appendChild(storyPhoto);
}

applyPattern(1);
renderHome();
renderShop();
renderCart();
showView("home");
