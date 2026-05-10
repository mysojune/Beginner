// Product data - list of electronics and laptops
const products = [
    {
        id: 1,
        name: "MacBook Pro 16\"",
        price: 2499.99,
        description: "Powerful laptop with M3 Max chip, 16GB RAM, 512GB SSD",
        emoji: "💻"
    },
    {
        id: 2,
        name: "Dell XPS 15",
        price: 1799.99,
        description: "Premium laptop with Intel i7, 16GB RAM, 1TB SSD",
        emoji: "💻"
    },
    {
        id: 3,
        name: "iPhone 15 Pro",
        price: 999.99,
        description: "Latest smartphone with A17 Pro chip, 256GB storage",
        emoji: "📱"
    },
    {
        id: 4,
        name: "Samsung Galaxy S24",
        price: 899.99,
        description: "Flagship phone with AI features, 128GB storage",
        emoji: "📱"
    },
    {
        id: 5,
        name: "iPad Pro 12.9\"",
        price: 1099.99,
        description: "Powerful tablet with M2 chip, 256GB WiFi",
        emoji: "📟"
    },
    {
        id: 6,
        name: "Sony WH-1000XM5",
        price: 349.99,
        description: "Premium noise-canceling wireless headphones",
        emoji: "🎧"
    },
    {
        id: 7,
        name: "Apple Watch Ultra 2",
        price: 799.99,
        description: "Advanced smartwatch for adventure and fitness",
        emoji: "⌚"
    },
    {
        id: 8,
        name: "Nintendo Switch OLED",
        price: 349.99,
        description: "Gaming console with vibrant OLED screen",
        emoji: "🎮"
    },
    {
        id: 9,
        name: "Canon EOS R6",
        price: 2499.99,
        description: "Professional mirrorless camera, 20MP full-frame",
        emoji: "📷"
    },
    {
        id: 10,
        name: "Samsung 55\" 4K TV",
        price: 799.99,
        description: "Smart TV with Crystal UHD display and HDR",
        emoji: "📺"
    },
    {
        id: 11,
        name: "Dyson V15 Vacuum",
        price: 749.99,
        description: "Cordless vacuum with laser dust detection",
        emoji: "🧹"
    },
    {
        id: 12,
        name: "Kindle Paperwhite",
        price: 139.99,
        description: "E-reader with 6.8\" display and adjustable warm light",
        emoji: "📖"
    }
];

// Cart array to store added items
let cart = [];

// DOM Elements
const productGrid = document.getElementById('productGrid');
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

// Initialize the application
function init() {
    renderProducts();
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
                <p class="price">$${product.price.toFixed(2)}</p>
                <button class="add-to-cart" onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// Add item to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    
    if (!product) return;

    // Check if item already exists in cart
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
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
    
    if (!item) return;

    item.quantity += change;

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
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = totalPrice.toFixed(2);

    // Render cart items
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.emoji} ${item.name}</h4>
                    <p class="item-price">$${item.price.toFixed(2)}</p>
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
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('Your cart is empty!');
            return;
        }

        const total = cartTotal.textContent;
        alert(`Thank you for your purchase!\nTotal: $${total}\n\nThis is a demo. No actual payment will be processed.`);
        
        // Clear cart after checkout
        cart = [];
        updateCart();
        saveCartToStorage();
        cartModal.classList.remove('active');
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
`;
document.head.appendChild(style);

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);