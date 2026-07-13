const CART_STORAGE_KEY = "amazon_clone_cart";

const formatPrice = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
};

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
  } catch (error) {
    console.warn("Failed to load cart from storage", error);
    return [];
  }
};

const saveCart = (cart) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateCartCount();
};

const getCartCount = (cart) => cart.reduce((sum, item) => sum + (item.quantity || 0), 0);

const updateCartCount = () => {
  const cart = loadCart();
  const count = getCartCount(cart);
  document.querySelectorAll("#cart-count").forEach((el) => {
    el.textContent = count;
  });
};

const getCartTotal = (cart) => {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

const saveAndRefreshCart = (cart) => {
  saveCart(cart);
  renderCartPage();
};

const addToCart = (product) => {
  if (!product.id || !product.name || Number.isNaN(product.price)) {
    console.warn("Invalid product data", product);
    return;
  }

  const cart = loadCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1,
    });
  }

  // save and refresh so cart page updates when adding from product pages
  saveAndRefreshCart(cart);
};

const renderCartPage = () => {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!container || !totalEl) return;

  const cart = loadCart();
  container.innerHTML = "";

  if (!cart.length) {
    container.innerHTML = `
      <div class="empty-cart">
        <p>Your cart is empty.</p>
      </div>
    `;
    totalEl.textContent = formatPrice(0);
    return;
  }

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-item-image">
        ${item.img ? `<img src="${item.img}" alt="${item.name}">` : ""}
      </div>
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)}</div>
        <div class="cart-item-quantity">
          <button class="quantity-btn" data-action="decrease" data-id="${item.id}">-</button>
          <span class="quantity-value">${item.quantity}</span>
          <button class="quantity-btn" data-action="increase" data-id="${item.id}">+</button>
        </div>
      </div>
      <div class="cart-item-actions">
        <button class="remove-btn" data-id="${item.id}">Remove</button>
      </div>
    `;

    container.appendChild(row);
  });

  totalEl.textContent = formatPrice(getCartTotal(cart));
};

const updateCartQuantity = (id, delta) => {
  const cart = loadCart();
  const item = cart.find((product) => product.id === id);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart.splice(cart.indexOf(item), 1);
  }

  saveAndRefreshCart(cart);
};

const removeFromCart = (id) => {
  const cart = loadCart().filter((product) => product.id !== id);
  saveAndRefreshCart(cart);
};

const initCartListeners = () => {
  const container = document.getElementById("cart-items");
  if (!container) return;

  container.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (button.classList.contains("remove-btn") && id) {
      removeFromCart(id);
      return;
    }

    if (action === "increase" && id) {
      updateCartQuantity(id, 1);
      return;
    }

    if (action === "decrease" && id) {
      updateCartQuantity(id, -1);
      return;
    }
  });
};

const initCheckout = () => {
  const checkoutButton = document.getElementById("checkout-btn");
  if (!checkoutButton) return;

  checkoutButton.addEventListener("click", () => {
    const cart = loadCart();
    if (!cart.length) {
      alert("Your cart is empty!");
      return;
    }
    alert("Proceeding to checkout...");
  });
};

const attachAddToCartHandlers = () => {
  document.body.addEventListener("click", (event) => {
    const button = event.target.closest("button.add-btn, button.add-to-cart");
    if (!button) return;

    const card = button.closest(".product-card");
    const id = button.dataset.id || card?.dataset.id;
    const name = button.dataset.name || card?.dataset.name || card?.querySelector("h3, .title")?.textContent?.trim();
    const priceText = button.dataset.price || card?.dataset.price || card?.querySelector(".price")?.textContent || "";
    const price = parseFloat(priceText.replace(/[^0-9.]/g, ""));
    const img = button.dataset.img || card?.querySelector("img")?.src || "";

    if (!id || !name || Number.isNaN(price)) {
      console.warn("Add to cart button missing product information", button, { id, name, priceText });
      return;
    }

    addToCart({ id, name, price, img });
  });
};

const initApp = () => {
  updateCartCount();
  attachAddToCartHandlers();

  if (document.body.classList.contains("cart-page")) {
    renderCartPage();
    initCartListeners();
    initCheckout();
  }
};

window.initApp = initApp;

// keep DOMContentLoaded behavior for the static pages too
window.addEventListener("DOMContentLoaded", () => {
  initApp();
});

// SPA navigation helper used by injected page scripts (signup/login redirects)
window.spaNavigate = function (target) {
  try {
    if (!target) return;
    // normalize: may be 'index.html', '/index.html', '/', '/cart', 'cart.html'
    if (target.endsWith('.html')) {
      const name = target.replace(/^.*\//, '').replace(/\.html$/, '');
      const route = name === 'index' ? '/' : '/' + name;
      history.pushState({}, '', route);
      window.dispatchEvent(new PopStateEvent('popstate'));
      return;
    }
    // already a path
    if (target.startsWith('/')) {
      history.pushState({}, '', target);
      window.dispatchEvent(new PopStateEvent('popstate'));
      return;
    }
    // fallback to location
    location.href = target;
  } catch (e) {
    console.error('spaNavigate failed', e);
    location.href = target;
  }
};

// Hero slider autoplay and controls
function initHeroSlider() {
  const slidesEl = document.getElementById('slides');
  const sliderRoot = document.getElementById('slider');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  const dotsEl = document.getElementById('slider-dots');
  if (!slidesEl || !sliderRoot) return;

  const slides = Array.from(slidesEl.children || []);
  let current = 0;
  let timer = null;
  const total = slides.length || 1;

  // ensure images are lazy/async
  slides.forEach(s => {
    const img = s.querySelector('img');
    if (img) { img.loading = img.loading || 'lazy'; img.decoding = img.decoding || 'async'; }
  });

  function renderDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    slides.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.className = 'dot';
      btn.setAttribute('aria-label', `Go to slide ${idx+1}`);
      btn.dataset.index = idx;
      btn.addEventListener('click', () => { goTo(idx); resetTimer(); });
      dotsEl.appendChild(btn);
    });
    updateDots();
  }

  function updateDots() {
    if (!dotsEl) return;
    Array.from(dotsEl.children).forEach((b, i) => b.classList.toggle('active', i === current));
  }

  function goTo(index) {
    current = (index + total) % total;
    slidesEl.style.transform = `translateX(-${current * 100}%)`;
    updateDots();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  if (nextBtn) nextBtn.addEventListener('click', (e) => { e.preventDefault(); next(); resetTimer(); });
  if (prevBtn) prevBtn.addEventListener('click', (e) => { e.preventDefault(); prev(); resetTimer(); });

  function startTimer() { stopTimer(); timer = setInterval(() => { next(); }, 4000); }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function resetTimer() { stopTimer(); startTimer(); }

  // Pause on hover
  sliderRoot.addEventListener('mouseenter', stopTimer);
  sliderRoot.addEventListener('mouseleave', startTimer);

  // initialize
  renderDots();
  goTo(0);
  startTimer();
}

// Initialize slider when DOM content is ready
document.addEventListener('DOMContentLoaded', () => {
  try { initHeroSlider(); } catch (e) { console.warn('Hero slider init failed', e); }
});

// expose for SPA page loader to call after injecting HTML
window.initHeroSlider = initHeroSlider;

// Replace broken product images with a lightweight SVG placeholder
(function () {
  const placeholder = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect fill='%23eee' width='100%25' height='100%25'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-size='20'>Image</text></svg>";

  function applyFallback() {
    document.querySelectorAll('.product-card img').forEach((img) => {
      img.loading = img.loading || 'lazy';
      img.decoding = img.decoding || 'async';
      img.addEventListener('error', function onErr() {
        if (img.src === placeholder) return;
        img.src = placeholder;
        img.style.objectFit = 'contain';
        img.removeEventListener('error', onErr);
      });
      // If already failed to load
      if (img.complete && img.naturalWidth === 0) {
        img.src = placeholder;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', applyFallback);
  // also run after a short delay for dynamically-inserted pages
  setTimeout(applyFallback, 500);
})();
