# TechStore - Beginner E-Commerce Website

A simple, beginner-friendly e-commerce website for electronics and laptops built with vanilla HTML, CSS, and JavaScript.

## Features

- 🛒 Shopping cart functionality
- 📱 Responsive design (works on mobile and desktop)
- 💾 Cart data saved to localStorage (persists between page refreshes)
- 🎨 Clean, modern UI
- 📦 12 pre-loaded electronic products

## Project Structure

```
beginner-ecommerce/
├── index.html      # Main HTML page
├── style.css       # All styles
├── script.js       # All JavaScript functionality
├── package.json    # Project configuration
└── README.md       # This file
```

## How to Run

### Option 1: Direct Open (Simplest)
Just open `index.html` in your web browser by double-clicking it.

### Option 2: Using a Local Server
1. Make sure you have Node.js installed
2. Open terminal/command prompt in this folder
3. Run: `npm start`
4. Open the URL shown in your browser (usually http://localhost:3000)

### Option 3: Using VS Code Live Server
1. Install the "Live Server" extension in VS Code 
2. Right-click on `index.html`
3. Select "Open with Live Server"

## How It Works

### HTML (index.html)
- Contains the structure of the website
- Header with navigation and cart button
- Hero section with welcome message
- Products section (products are loaded by JavaScript)
- About and Contact sections
- Cart modal (popup) for viewing cart items

### CSS (style.css)
- Styles all elements on the page
- Uses a clean color scheme (blue, white, gray)
- Responsive design with media queries
- Animations for hover effects and notifications

### JavaScript (script.js)
- Contains product data (array of 12 products)
- Handles adding/removing items from cart
- Updates cart count and total price
- Saves cart to localStorage
- Handles checkout (demo only)

## Key Functions

| Function | Description |
|----------|-------------|
| `renderProducts()` | Displays all products on the page |
| `addToCart(id)` | Adds a product to the cart |
| `removeFromCart(id)` | Removes a product from the cart |
| `updateQuantity(id, change)` | Increases or decreases item quantity |
| `updateCart()` | Updates cart display and totals |
| `saveCartToStorage()` | Saves cart to browser's localStorage |
| `loadCartFromStorage()` | Loads saved cart from localStorage |

## Customization Ideas

### Add More Products
Edit the `products` array in `script.js`:

```javascript
const products = [
    // ... existing products ...
    {
        id: 13,
        name: "New Product",
        price: 999.99,
        description: "Product description here",
        emoji: "📦"
    }
];
```

### Change Colors
Edit the colors in `style.css`. Main colors used:
- Primary: `#3498db` (blue)
- Secondary: `#2c3e50` (dark blue)
- Accent: `#e74c3c` (red)
- Success: `#27ae60` (green)

### Change Font
Edit the `font-family` in `style.css` under the `body` selector.

## Learning Resources

If you're new to web development, here are some resources:

- [MDN Web Docs](https://developer.mozilla.org/) - Comprehensive documentation
- [W3Schools](https://www.w3schools.com/) - Beginner tutorials
- [freeCodeCamp](https://www.freecodecamp.org/) - Free coding courses

## License

MIT License - Feel free to use this for learning and personal projects!