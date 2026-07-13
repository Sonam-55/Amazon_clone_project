/**
 * Amazon Clone Shopping Cart System
 * Complete JavaScript implementation with localStorage persistence
 * 
 * Function API:
 * - getCart()              : retrieve cart from localStorage
 * - saveCart(cart)         : save cart to localStorage and update count
 * - addToCart(product)     : add/increment product in cart
 * - updateCartCount()      : update cart icon count display
 * - updateQuantity(id, qty): set exact quantity for product
 * - removeFromCart(id)     : remove product from cart
 * - renderCart()           : render cart items on cart page
 * - getCartTotal()         : calculate cart total price
 * - getCartItemCount()     : get total quantity of all items
 */

const CART_KEY = 'amazon_clone_cart';

/**
 * Retrieve cart from localStorage
 * @returns {Array} Array of cart items with {id, name, price, img, quantity}
 */
function getCart() {
  try {
    const cart = localStorage.getItem(CART_KEY);
    return cart ? JSON.parse(cart) : [];
  } catch (error) {
    console.error('Error loading cart:', error);
    return [];
  }
}

/**
 * Save cart to localStorage and update UI
 * @param {Array} cart - Cart items array
 */
function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  } catch (error) {
    console.error('Error saving cart:', error);
  }
}

/**
 * Add product to cart or increment quantity if exists
 * @param {Object} product - {id, name, price, img}
 */
function addToCart(product) {
  // Validate product data
  if (!product.id || !product.name || Number.isNaN(product.price)) {
    console.warn('Invalid product data:', product);
    return;
  }

  const cart = getCart();
  const existingItem = cart.find(item => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: parseFloat(product.price),
      img: product.img || '',
      quantity: 1
    });
  }

  saveCart(cart);
  console.log(`✓ Added "${product.name}" to cart`);
}

/**
 * Update cart item quantity
 * @param {string} productId - Product ID
 * @param {number} quantity - New quantity (removes item if <= 0)
 */
function updateQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find(i => i.id === productId);

  if (!item) return;

  if (quantity <= 0) {
    removeFromCart(productId);
  } else {
    item.quantity = quantity;
    saveCart(cart);
  }
}

/**
 * Remove product from cart completely
 * @param {string} productId - Product ID
 */
function removeFromCart(productId) {
  const cart = getCart().filter(item => item.id !== productId);
  saveCart(cart);
  console.log(`✓ Removed product "${productId}" from cart`);
}

/**
 * Update cart count display in header
 */
function updateCartCount() {
  const count = getCartItemCount();
  const countElements = document.querySelectorAll('#cart-count');
  countElements.forEach(el => {
    el.textContent = count;
  });
}

/**
 * Get total quantity of all items in cart
 * @returns {number} Total quantity
 */
function getCartItemCount() {
  const cart = getCart();
  return cart.reduce((total, item) => total + (item.quantity || 0), 0);
}

/**
 * Calculate cart total price
 * @returns {number} Total price
 */
function getCartTotal() {
  const cart = getCart();
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Format price to currency
 * @param {number} value - Price value
 * @returns {string} Formatted price string
 */
function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(value);
}

/**
 * Render cart items on cart page
 * Assumes HTML structure with:
 * - <div id="cart-items"></div>
 * - <div id="cart-total"></div>
 */
function renderCart() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');

  if (!container || !totalEl) {
    console.warn('Cart container or total element not found');
    return;
  }

  const cart = getCart();
  container.innerHTML = '';

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart" style="text-align:center;padding:40px;color:#666;">
        <p style="font-size:18px;margin-bottom:20px;">Your cart is empty</p>
        <a href="index.html" class="btn primary" style="display:inline-block;padding:10px 20px;background:#FF9900;color:#fff;text-decoration:none;border-radius:4px;">Continue Shopping</a>
      </div>
    `;
    totalEl.textContent = formatPrice(0);
    return;
  }

  // Render each cart item
  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.style.cssText = `
      display: grid;
      grid-template-columns: 100px 1fr 150px 100px;
      gap: 15px;
      padding: 15px;
      border: 1px solid #ddd;
      border-radius: 4px;
      margin-bottom: 10px;
      align-items: center;
    `;
    row.innerHTML = `
      <div class="cart-item-image">
        ${item.img ? `<img src="${item.img}" alt="${item.name}" style="width:100%;height:auto;max-height:100px;object-fit:contain;">` : '<div style="width:100px;height:100px;background:#f0f0f0;border-radius:4px;"></div>'}
      </div>
      <div class="cart-item-details">
        <div class="cart-item-name" style="font-weight:600;margin-bottom:5px;">${item.name}</div>
        <div class="cart-item-price" style="color:#FF9900;font-weight:600;">${formatPrice(item.price)}</div>
      </div>
      <div class="cart-item-quantity">
        <button class="qty-btn qty-decrease" data-id="${item.id}" style="width:30px;height:30px;padding:0;cursor:pointer;">−</button>
        <span class="quantity-value" style="display:inline-block;width:40px;text-align:center;font-weight:600;">${item.quantity}</span>
        <button class="qty-btn qty-increase" data-id="${item.id}" style="width:30px;height:30px;padding:0;cursor:pointer;">+</button>
      </div>
      <div class="cart-item-actions">
        <div style="margin-bottom:10px;font-weight:600;">${formatPrice(itemTotal)}</div>
        <button class="remove-btn" data-id="${item.id}" style="width:100%;padding:8px;background:#dc3545;color:white;border:none;border-radius:4px;cursor:pointer;">Remove</button>
      </div>
    `;
    container.appendChild(row);
  });

  // Attach event listeners
  container.querySelectorAll('.qty-increase').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      const cart = getCart();
      const item = cart.find(i => i.id === id);
      if (item) {
        item.quantity += 1;
        saveCart(cart);
        renderCart();
      }
    });
  });

  container.querySelectorAll('.qty-decrease').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      updateQuantity(id, getCart().find(i => i.id === id).quantity - 1);
      renderCart();
    });
  });

  container.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      removeFromCart(e.target.dataset.id);
      renderCart();
    });
  });

  // Update total
  totalEl.innerHTML = `
    <div style="font-size:20px;font-weight:700;color:#FF9900;">
      Cart Total: ${formatPrice(getCartTotal())}
    </div>
  `;
}

/**
 * Attach "Add to Cart" handlers to all product cards
 * Works with data-* attributes on buttons or cards
 */
function attachAddToCartHandlers() {
  document.body.addEventListener('click', (e) => {
    const btn = e.target.closest('button.add-btn, button.add-to-cart');
    if (!btn) return;

    // Get product data from button or parent card
    const card = btn.closest('.product-card, .card, .section-card');
    const id = btn.dataset.id || card?.dataset.id;
    const name = btn.dataset.name || card?.dataset.name || card?.querySelector('h3, .title')?.textContent?.trim();
    const priceText = btn.dataset.price || card?.dataset.price || card?.querySelector('.price')?.textContent || '';
    const price = parseFloat(priceText.replace(/[^\d.]/g, ''));
    const img = btn.dataset.img || card?.querySelector('img')?.src || '';

    if (!id || !name || Number.isNaN(price)) {
      console.warn('Missing product info:', { id, name, price, img });
      return;
    }

    addToCart({ id, name, price, img });
    
    // Visual feedback
    const originalText = btn.textContent;
    btn.textContent = '✓ Added!';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = originalText;
      btn.disabled = false;
    }, 1500);
  });
}

/**
 * Initialize cart system
 * Call this on page load and after HTML injection
 */
function initCart() {
  updateCartCount();
  attachAddToCartHandlers();

  // If on cart page, render it
  if (document.body.classList.contains('cart-page')) {
    renderCart();
  }
}

// Auto-initialize on DOM ready
document.addEventListener('DOMContentLoaded', initCart);

// Expose globally for manual init after HTML injection (SPA)
window.initCart = initCart;
window.getCart = getCart;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.renderCart = renderCart;
window.getCartTotal = getCartTotal;
window.getCartItemCount = getCartItemCount;
