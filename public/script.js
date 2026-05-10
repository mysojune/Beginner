// API Configuration
const API_BASE_URL = '/api';

// Cart array to store added items
let cart = [];
let products = [];

// DOM Elements
const productGrid = document.getElementById('productGrid');
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

// API Functions
async function fetchProducts() {
  try {
    const response = await fetch(`${API_BASE_URL}/products`);
    const result = await response.json();
    
    if (result.data) {
      products = result.data;
      renderProducts();
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    showNotification('Failed to load products. Please refresh the page.');
  }
}

async function createOrder(orderData) {
  try {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    });
    
    const result = await response.json();
    
    if (result.error) {
      throw new Error(result.error.message);
    }
    
    return result.data;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
}

// Initialize the application
async function init() {
  await fetchProducts();
  setupEventListeners();
  loadCartFromStorage();
}

// Render all products to the page
function renderProducts() {
  productGrid.innerHTML = products.map(product => `
    <div class="product-card" data-id="${product.id}">
      <div class="product-image">${product.emoji}</div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p class="description">${product.description}</p>
        <p class="price">$${parseFloat(product.price).toFixed(2)}</p>
        <p class="stock">Stock: ${product.stock}</p>
        <button class="add-to-cart" onclick="addToCart(${product.id})" ${product.stock === 0 ? 'disabled' : ''}>
          ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  `).join('');
}

// Add item to cart
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  
  if (!product) return;

  if (product.stock === 0) {
    showNotification(`${product.name} is out of stock!`);
    return;
  }

  // Check if item already exists in cart
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    if (existingItem.quantity >= product.stock) {
      showNotification(`Maximum stock reached for ${product.name}`);
      return;
    }
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      emoji: product.emoji,
      quantity: 1
    });
  }

  updateCart();
  saveCartToStorage();
  showNotification(`${product.name} added to cart!`);
}

// Remove item from cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCart();
  saveCartToStorage();
}

// Update item quantity
function updateQuantity(productId, change) {
  const item = cart.find(item => item.id === productId);
  const product = products.find(p => p.id === productId);
  
  if (!item || !product) return;

  const newQuantity = item.quantity + change;

  // Check stock limit
  if (newQuantity > product.stock) {
    showNotification(`Only ${product.stock} available in stock`);
    return;
  }

  item.quantity = newQuantity;

  // Remove item if quantity reaches 0
  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  updateCart();
  saveCartToStorage();
}

// Update cart display and totals
function updateCart() {
  // Update cart count
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalItems;

  // Update cart total
  const totalPrice = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
  cartTotal.textContent = totalPrice.toFixed(2);

  // Render cart items
  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.emoji} ${item.name}</h4>
          <p class="item-price">$${parseFloat(item.price).toFixed(2)}</p>
        </div>
        <div class="cart-item-controls">
          <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
          <span class="quantity">${item.quantity}</span>
          <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
          <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
      </div>
    `).join('');
  }
}

// Show notification message
function showNotification(message) {
  // Create notification element
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background-color: #27ae60;
    color: white;
    padding: 15px 25px;
    border-radius: 5px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    z-index: 1001;
    animation: slideIn 0.3s ease-out;
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);

  // Remove notification after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'fadeOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Save cart to localStorage
function saveCartToStorage() {
  localStorage.setItem('techstore_cart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCartFromStorage() {
  const savedCart = localStorage.getItem('techstore_cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
    updateCart();
  }
}

// Setup event listeners
function setupEventListeners() {
  // Open cart modal
  cartBtn.addEventListener('click', () => {
    cartModal.classList.add('active');
  });

  // Close cart modal
  closeCart.addEventListener('click', () => {
    cartModal.classList.remove('active');
  });

  // Close cart when clicking outside
  cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) {
      cartModal.classList.remove('active');
    }
  });

  // Checkout button
  checkoutBtn.addEventListener('click', async () => {
    if (cart.length === 0) {
      showNotification('Your cart is empty!');
      return;
    }

    try {
      // Prepare order data
      const orderData = {
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity
        }))
      };

      // Create order via API
      const order = await createOrder(orderData);
      
      const total = cartTotal.textContent;
      alert(`Thank you for your purchase!\nOrder ID: ${order.id}\nTotal: $${total}\n\nYour order has been placed successfully!`);
      
      // Clear cart after successful checkout
      cart = [];
      updateCart();
      saveCartToStorage();
      cartModal.classList.remove('active');
      
      // Refresh products to update stock
      await fetchProducts();
    } catch (error) {
      showNotification(`Checkout failed: ${error.message}`);
    }
  });

  // Smooth scrolling for navigation links
  document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes fadeOut {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
  
  .stock {
    color: #7f8c8d;
    font-size: 0.85em;
    margin: 5px 0;
  }
  
  .add-to-cart:disabled {
    background-color: #95a5a6;
    cursor: not-allowed;
  }
`;
document.head.appendChild(style);

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);