/**
 * AMAZON CLONE - SHOPPING CART SYSTEM
 * Complete, production-ready JavaScript shopping cart
 * 
 * Fixes:
 * ✓ Quantity increments correctly (no duplicates)
 * ✓ Cart persists via localStorage
 * ✓ Real-time updates across all pages
 * ✓ Handles unlimited products
 * ✓ Full debugging logs
 */

const STORAGE_KEY = 'amazon_clone_cart';
const DEBUG = true; // Set to false to hide console logs
let handlersAttached = false; // FLAG TO PREVENT DUPLICATE EVENT LISTENERS

/**
 * Log helper for debugging
 */
function log(title, data) {
  if (DEBUG) {
    console.log(`🛒 CART: ${title}`, data);
  }
}

/**
 * Get the current cart from localStorage
 * @returns {Array} Cart items array
 */
function getCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const cart = saved ? JSON.parse(saved) : [];
    log('GET_CART', cart);
    return cart;
  } catch (error) {
    console.error('❌ Error reading cart:', error);
    return [];
  }
}

/**
 * Save cart to localStorage
 * @param {Array} cart - Items array to save
 */
function saveCart(cart) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    log('SAVE_CART', cart);
    updateCartCount(); // Update UI immediately
  } catch (error) {
    console.error('❌ Error saving cart:', error);
  }
}

/**
 * Add product to cart OR increment if already exists
 * This is the core function that MUST handle duplicates
 * @param {Object} product - {id, name, price, img}
 */
function addToCart(product) {
  // Validate product
  if (!product.id || !product.name || product.price === undefined) {
    console.error('❌ INVALID PRODUCT:', product);
    return false;
  }

  log('ADD_TO_CART - START', product);

  // Get current cart
  const cart = getCart();
  log('CART_BEFORE_ADD', cart);

  // Check if product already exists
  const existingItem = cart.find(item => item.id === product.id);

  if (existingItem) {
    // PRODUCT EXISTS: INCREMENT QUANTITY
    log('PRODUCT_EXISTS - INCREMENTING', { id: product.id, oldQty: existingItem.quantity });
    existingItem.quantity = (existingItem.quantity || 1) + 1;
    log('PRODUCT_EXISTS - NEW_QTY', existingItem.quantity);
  } else {
    // PRODUCT NEW: ADD TO CART
    log('PRODUCT_NEW - ADDING', product);
    cart.push({
      id: product.id,
      name: product.name,
      price: parseFloat(product.price),
      img: product.img || '',
      quantity: 1
    });
  }

  // Save to localStorage
  log('CART_AFTER_ADD', cart);
  saveCart(cart);

  log('ADD_TO_CART - COMPLETE', { product: product.name, quantity: existingItem ? existingItem.quantity : 1 });
  return true;
}

/**
 * Update quantity for a specific product
 * @param {string} productId - Product ID
 * @param {number} newQuantity - New quantity value
 */
function updateQuantity(productId, newQuantity) {
  log('UPDATE_QUANTITY', { productId, newQuantity });

  const cart = getCart();
  const item = cart.find(i => i.id === productId);

  if (!item) {
    console.warn(`⚠ Product not found: ${productId}`);
    return;
  }

  if (newQuantity <= 0) {
    removeFromCart(productId);
  } else {
    item.quantity = newQuantity;
    saveCart(cart);
    log('QUANTITY_UPDATED', { productId, quantity: newQuantity });
  }
}

/**
 * Remove a product from cart completely
 * @param {string} productId - Product ID to remove
 */
function removeFromCart(productId) {
  log('REMOVE_FROM_CART', productId);

  const cart = getCart();
  const newCart = cart.filter(item => item.id !== productId);

  saveCart(newCart);
  log('REMOVED - NEW_CART', newCart);
}

/**
 * Get total quantity of all items
 * @returns {number}
 */
function getCartItemCount() {
  const cart = getCart();
  const count = cart.reduce((total, item) => total + (item.quantity || 1), 0);
  return count;
}

/**
 * Update cart count display in header
 */
function updateCartCount() {
  const count = getCartItemCount();
  const elements = document.querySelectorAll('#cart-count');
  
  elements.forEach(el => {
    el.textContent = count;
  });

  log('UPDATE_CART_COUNT', { count, elementsUpdated: elements.length });
}

/**
 * Get total price of all items in cart
 * @returns {number}
 */
function getCartTotal() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  return total;
}

/**
 * Format price as INR currency
 * @param {number} value - Price value
 * @returns {string} Formatted price
 */
function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
}

/**
 * Render cart page with all items
 */
function renderCart() {
  const container = document.getElementById('cart-items');
  const totalElement = document.getElementById('cart-total');

  if (!container || !totalElement) {
    console.warn('⚠ Cart page elements not found');
    return;
  }

  const cart = getCart();
  log('RENDER_CART', { itemCount: cart.length });

  container.innerHTML = '';

  // Empty cart message
  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 60px 20px; color: #666;">
        <h3 style="font-size: 24px; margin-bottom: 20px;">Your cart is empty</h3>
        <a href="/" style="
          display: inline-block;
          padding: 12px 30px;
          background-color: #FF9900;
          color: white;
          text-decoration: none;
          border-radius: 4px;
          font-weight: bold;
        ">Continue Shopping</a>
      </div>
    `;
    totalElement.textContent = 'Total: ' + formatPrice(0);
    return;
  }

  // Render each item
  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    const itemDiv = document.createElement('div');
    itemDiv.className = 'cart-item';
    itemDiv.style.cssText = `
      display: grid;
      grid-template-columns: 120px 1fr 150px 120px;
      gap: 20px;
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 4px;
      margin-bottom: 15px;
      align-items: center;
      background: #fafafa;
    `;

    itemDiv.innerHTML = `
      <!-- Product Image -->
      <div style="text-align: center;">
        ${item.img ? `<img src="${item.img}" alt="${item.name}" style="max-width: 100%; max-height: 120px; object-fit: contain;">` : '<div style="width: 120px; height: 120px; background: #e0e0e0; border-radius: 4px;"></div>'}
      </div>

      <!-- Product Info -->
      <div>
        <div style="font-weight: 600; font-size: 16px; margin-bottom: 8px;">${item.name}</div>
        <div style="color: #FF9900; font-weight: 700; font-size: 18px;">${formatPrice(item.price)}</div>
      </div>

      <!-- Quantity Controls -->
      <div style="display: flex; align-items: center; justify-content: center; gap: 10px;">
        <button class="qty-decrease" data-id="${item.id}" style="
          width: 36px;
          height: 36px;
          border: 1px solid #ddd;
          background: white;
          font-size: 18px;
          cursor: pointer;
          border-radius: 3px;
        ">−</button>
        <span style="font-weight: 600; min-width: 40px; text-align: center; font-size: 16px;">${item.quantity}</span>
        <button class="qty-increase" data-id="${item.id}" style="
          width: 36px;
          height: 36px;
          border: 1px solid #ddd;
          background: white;
          font-size: 18px;
          cursor: pointer;
          border-radius: 3px;
        ">+</button>
      </div>

      <!-- Subtotal & Remove -->
      <div style="text-align: right;">
        <div style="font-weight: 700; font-size: 18px; margin-bottom: 10px;">${formatPrice(itemTotal)}</div>
        <button class="remove-item" data-id="${item.id}" style="
          width: 100%;
          padding: 8px;
          background: #dc3545;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 600;
        ">Remove</button>
      </div>
    `;

    container.appendChild(itemDiv);
  });

  // Attach event listeners with stopPropagation to prevent bubbling
  container.querySelectorAll('.qty-increase').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // PREVENT BUBBLING
      e.preventDefault();
      const id = e.target.dataset.id;
      const cart = getCart();
      const item = cart.find(i => i.id === id);
      if (item) {
        updateQuantity(id, item.quantity + 1);
        renderCart(); // Re-render to show changes
      }
    });
  });

  container.querySelectorAll('.qty-decrease').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // PREVENT BUBBLING
      e.preventDefault();
      const id = e.target.dataset.id;
      const cart = getCart();
      const item = cart.find(i => i.id === id);
      if (item) {
        updateQuantity(id, item.quantity - 1);
        renderCart(); // Re-render to show changes
      }
    });
  });

  container.querySelectorAll('.remove-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // PREVENT BUBBLING
      e.preventDefault();
      removeFromCart(e.target.dataset.id);
      renderCart(); // Re-render to show changes
    });
  });

  // Update total
  const total = getCartTotal();
  totalElement.innerHTML = `<strong style="font-size: 24px; color: #FF9900;">Total: ${formatPrice(total)}</strong>`;
  log('CART_TOTAL', total);
}

/**
 * Attach click handlers to all "Add to Cart" buttons
 * 
 * FIX: Use handlersAttached flag to prevent duplicate listeners
 * Only attach ONCE, even if called multiple times
 */
function attachAddToCartHandlers() {
  // GUARD: Exit if already attached
  if (handlersAttached) {
    log('HANDLERS_SKIPPED', 'Already attached - preventing duplicate');
    return;
  }

  log('ATTACHING_ADD_TO_CART_HANDLERS', 'First time - adding single listener');

  document.addEventListener('click', (e) => {
    // Match any button with class "add-btn" or "add-to-cart"
    const btn = e.target.closest('button.add-btn, button.add-to-cart');
    if (!btn) return;

    // PREVENT BUBBLING AND DEFAULT BEHAVIOR
    e.stopPropagation();
    e.preventDefault();

    // Get product info from button data attributes OR parent card
    const card = btn.closest('.card, .product-card, .section-card');
    
    const id = btn.dataset.id || card?.dataset.id;
    const name = btn.dataset.name || card?.dataset.name || card?.querySelector('h3, .title')?.textContent?.trim();
    const priceText = btn.dataset.price || card?.dataset.price || card?.querySelector('.price')?.textContent || '';
    const price = parseFloat(priceText.replace(/[^\d.]/g, ''));
    const img = btn.dataset.img || card?.querySelector('img')?.src || '';

    // Validate all fields exist
    if (!id || !name || isNaN(price)) {
      console.error('❌ Missing product data:', { id, name, price, img });
      return;
    }

    log('ADD_BTN_CLICKED', { id, name, price });
    // Add to cart - should increment by exactly 1
    const success = addToCart({ id, name, price, img });

    if (success) {
      // Visual feedback
      const originalText = btn.textContent;
      btn.textContent = '✓ Added!';
      btn.disabled = true;

      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
      }, 1500);
    }
  });

  // MARK: Handlers are now attached
  handlersAttached = true;
  log('HANDLERS_ATTACHED', '✓ Single listener active - ready for clicks');
}

/**
 * Initialize the footer "Back to top" button
 */
function initBackToTop() {
  const backTopButton = document.querySelector('.back-top');
  if (!backTopButton) return;

  backTopButton.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/**
 * Initialize cart system (call on page load)
 */
function initCart() {
  // GLOBAL GUARD: Prevent double initialization across page loads or duplicate includes
  if (window.__amazonCartInitialized) {
    log('INIT_SKIPPED', 'Cart already initialized (global guard)');
    return;
  }
  window.__amazonCartInitialized = true;

  log('INIT_CART', 'Initializing cart system');
  
  // Update cart count on all pages
  updateCartCount();
  
  // Attach handlers to all add-to-cart buttons
  attachAddToCartHandlers();

  // Setup footer back-to-top button if present
  initBackToTop();

  // If on cart page, render it
  if (document.body.classList.contains('cart-page') || document.body.className.includes('cart')) {
    renderCart();
  }

  log('INIT_CART', 'Cart system ready!');
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCart);
} else {
  initCart();
}

// Expose globally
window.getCart = getCart;
window.saveCart = saveCart;
window.addToCart = addToCart;
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.getCartItemCount = getCartItemCount;
window.getCartTotal = getCartTotal;
window.renderCart = renderCart;
window.updateCartCount = updateCartCount;
window.initCart = initCart;
window.formatPrice = formatPrice;

log('CART_SYSTEM', '✓ All functions loaded and exposed globally');
