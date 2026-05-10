const express = require('express');
const cors = require('cors');
const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// SQLite database instance
let db = null;
const dbPath = path.join(__dirname, 'database.sqlite');

// Initialize database
async function initDatabase() {
  const SQL = await initSqlJs();
  
  // Load existing database or create new one
  try {
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      db = new SQL.Database(fileBuffer);
      console.log('Loaded existing database');
    } else {
      db = new SQL.Database();
      console.log('Created new database');
    }
  } catch (err) {
    db = new SQL.Database();
    console.log('Created new database (error loading existing)');
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      emoji TEXT,
      stock INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT,
      customer_email TEXT,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  // Seed initial products if table is empty
  const productCount = db.exec('SELECT COUNT(*) as count FROM products');
  if (productCount.length === 0 || productCount[0].values[0][0] === 0) {
    const products = [
      { name: 'MacBook Pro 16"', price: 2499.99, description: 'Powerful laptop with M3 Max chip, 16GB RAM, 512GB SSD', emoji: '💻', stock: 10 },
      { name: 'Dell XPS 15', price: 1799.99, description: 'Premium laptop with Intel i7, 16GB RAM, 1TB SSD', emoji: '💻', stock: 15 },
      { name: 'iPhone 15 Pro', price: 999.99, description: 'Latest smartphone with A17 Pro chip, 256GB storage', emoji: '📱', stock: 25 },
      { name: 'Samsung Galaxy S24', price: 899.99, description: 'Flagship phone with AI features, 128GB storage', emoji: '📱', stock: 20 },
      { name: 'iPad Pro 12.9"', price: 1099.99, description: 'Powerful tablet with M2 chip, 256GB WiFi', emoji: '📟', stock: 12 },
      { name: 'Sony WH-1000XM5', price: 349.99, description: 'Premium noise-canceling wireless headphones', emoji: '🎧', stock: 30 },
      { name: 'Apple Watch Ultra 2', price: 799.99, description: 'Advanced smartwatch for adventure and fitness', emoji: '⌚', stock: 18 },
      { name: 'Nintendo Switch OLED', price: 349.99, description: 'Gaming console with vibrant OLED screen', emoji: '🎮', stock: 22 },
      { name: 'Canon EOS R6', price: 2499.99, description: 'Professional mirrorless camera, 20MP full-frame', emoji: '📷', stock: 8 },
      { name: 'Samsung 55" 4K TV', price: 799.99, description: 'Smart TV with Crystal UHD display and HDR', emoji: '📺', stock: 14 },
      { name: 'Dyson V15 Vacuum', price: 749.99, description: 'Cordless vacuum with laser dust detection', emoji: '🧹', stock: 16 },
      { name: 'Kindle Paperwhite', price: 139.99, description: 'E-reader with 6.8" display and adjustable warm light', emoji: '📖', stock: 35 }
    ];

    for (const product of products) {
      db.run(
        'INSERT INTO products (name, price, description, emoji, stock) VALUES (?, ?, ?, ?, ?)',
        [product.name, product.price, product.description, product.emoji, product.stock]
      );
    }
    saveDatabase();
    console.log('Database seeded with initial products');
  }

  // Auto-save database periodically
  setInterval(saveDatabase, 5000);
}

// Save database to file
function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

// Helper to convert query results to array of objects
function queryToObjects(stmt) {
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  return results;
}

// JSON API Response Helper
function apiResponse(res, data, statusCode = 200, meta = {}) {
  return res.status(statusCode).json({
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta
    }
  });
}

function apiError(res, message, statusCode = 400, errors = []) {
  return res.status(statusCode).json({
    error: {
      message,
      code: statusCode,
      details: errors
    },
    meta: {
      timestamp: new Date().toISOString()
    }
  });
}

// ============ API ENDPOINTS ============

// GET /api/products - Get all products
app.get('/api/products', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM products ORDER BY id');
    const products = queryToObjects(stmt);
    stmt.free();
    apiResponse(res, products, 200, { count: products.length });
  } catch (error) {
    console.error(error);
    apiError(res, 'Failed to fetch products', 500);
  }
});

// GET /api/products/:id - Get single product
app.get('/api/products/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM products WHERE id = ?');
    stmt.bind([req.params.id]);
    const products = queryToObjects(stmt);
    stmt.free();
    
    if (products.length === 0) {
      return apiError(res, 'Product not found', 404);
    }
    apiResponse(res, products[0]);
  } catch (error) {
    console.error(error);
    apiError(res, 'Failed to fetch product', 500);
  }
});

// POST /api/products - Create new product
app.post('/api/products', (req, res) => {
  try {
    const { name, price, description, emoji, stock } = req.body;
    
    if (!name || !price) {
      return apiError(res, 'Name and price are required', 400);
    }

    db.run(
      'INSERT INTO products (name, price, description, emoji, stock) VALUES (?, ?, ?, ?, ?)',
      [name, price, description || null, emoji || null, stock || 0]
    );

    const stmt = db.prepare('SELECT * FROM products WHERE id = last_insert_rowid()');
    const products = queryToObjects(stmt);
    stmt.free();
    
    saveDatabase();
    apiResponse(res, products[0], 201);
  } catch (error) {
    console.error(error);
    apiError(res, 'Failed to create product', 500);
  }
});

// PUT /api/products/:id - Update product
app.put('/api/products/:id', (req, res) => {
  try {
    const { name, price, description, emoji, stock } = req.body;
    
    // Check if product exists
    const checkStmt = db.prepare('SELECT * FROM products WHERE id = ?');
    checkStmt.bind([req.params.id]);
    const existing = queryToObjects(checkStmt);
    checkStmt.free();
    
    if (existing.length === 0) {
      return apiError(res, 'Product not found', 404);
    }

    db.run(
      'UPDATE products SET name = ?, price = ?, description = ?, emoji = ?, stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [
        name || existing[0].name,
        price || existing[0].price,
        description !== undefined ? description : existing[0].description,
        emoji || existing[0].emoji,
        stock !== undefined ? stock : existing[0].stock,
        req.params.id
      ]
    );

    const stmt = db.prepare('SELECT * FROM products WHERE id = ?');
    stmt.bind([req.params.id]);
    const updated = queryToObjects(stmt);
    stmt.free();
    
    saveDatabase();
    apiResponse(res, updated[0]);
  } catch (error) {
    console.error(error);
    apiError(res, 'Failed to update product', 500);
  }
});

// DELETE /api/products/:id - Delete product
app.delete('/api/products/:id', (req, res) => {
  try {
    // Check if product exists
    const checkStmt = db.prepare('SELECT * FROM products WHERE id = ?');
    checkStmt.bind([req.params.id]);
    const existing = queryToObjects(checkStmt);
    checkStmt.free();
    
    if (existing.length === 0) {
      return apiError(res, 'Product not found', 404);
    }

    db.run('DELETE FROM products WHERE id = ?', [req.params.id]);
    saveDatabase();
    apiResponse(res, { id: req.params.id, deleted: true }, 200);
  } catch (error) {
    console.error(error);
    apiError(res, 'Failed to delete product', 500);
  }
});

// POST /api/orders - Create new order
app.post('/api/orders', (req, res) => {
  try {
    const { customer_name, customer_email, items } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return apiError(res, 'Order must contain at least one item', 400);
    }

    // Calculate total and verify products
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const stmt = db.prepare('SELECT * FROM products WHERE id = ?');
      stmt.bind([item.product_id]);
      const products = queryToObjects(stmt);
      stmt.free();

      if (products.length === 0) {
        return apiError(res, `Product with ID ${item.product_id} not found`, 400);
      }

      const product = products[0];
      
      if (product.stock < item.quantity) {
        return apiError(res, `Insufficient stock for ${product.name}`, 400);
      }

      totalAmount += product.price * item.quantity;
      orderItems.push({
        product_id: item.product_id,
        quantity: item.quantity,
        price: product.price
      });
    }

    // Create order
    db.run(
      'INSERT INTO orders (customer_name, customer_email, total_amount) VALUES (?, ?, ?)',
      [customer_name || null, customer_email || null, totalAmount]
    );

    // Get the order id
    const orderStmt = db.prepare('SELECT last_insert_rowid() as id');
    const orderId = queryToObjects(orderStmt)[0].id;
    orderStmt.free();

    // Create order items and update stock
    for (const item of orderItems) {
      db.run(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );

      // Update stock
      db.run('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    // Get the created order
    const getOrderStmt = db.prepare('SELECT * FROM orders WHERE id = ?');
    getOrderStmt.bind([orderId]);
    const order = queryToObjects(getOrderStmt)[0];
    getOrderStmt.free();

    // Get order items
    const getItemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    getItemsStmt.bind([orderId]);
    const orderItemsList = queryToObjects(getItemsStmt);
    getItemsStmt.free();

    saveDatabase();
    apiResponse(res, { ...order, items: orderItemsList }, 201);
  } catch (error) {
    console.error(error);
    apiError(res, 'Failed to create order', 500);
  }
});

// GET /api/orders - Get all orders
app.get('/api/orders', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM orders ORDER BY created_at DESC');
    const orders = queryToObjects(stmt);
    stmt.free();

    // Get items for each order
    for (const order of orders) {
      const itemsStmt = db.prepare(`
        SELECT oi.*, p.name, p.emoji 
        FROM order_items oi 
        JOIN products p ON oi.product_id = p.id 
        WHERE oi.order_id = ?
      `);
      itemsStmt.bind([order.id]);
      order.items = queryToObjects(itemsStmt);
      itemsStmt.free();
    }

    apiResponse(res, orders, 200, { count: orders.length });
  } catch (error) {
    console.error(error);
    apiError(res, 'Failed to fetch orders', 500);
  }
});

// GET /api/orders/:id - Get single order
app.get('/api/orders/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM orders WHERE id = ?');
    stmt.bind([req.params.id]);
    const orders = queryToObjects(stmt);
    stmt.free();

    if (orders.length === 0) {
      return apiError(res, 'Order not found', 404);
    }

    const order = orders[0];
    
    const itemsStmt = db.prepare(`
      SELECT oi.*, p.name, p.emoji 
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = ?
    `);
    itemsStmt.bind([order.id]);
    order.items = queryToObjects(itemsStmt);
    itemsStmt.free();

    apiResponse(res, order);
  } catch (error) {
    console.error(error);
    apiError(res, 'Failed to fetch order', 500);
  }
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  apiError(res, 'Something went wrong!', 500);
});

// Start server
async function startServer() {
  await initDatabase();
  
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📦 API endpoints available at http://localhost:${PORT}/api`);
    console.log(`🛒 Storefront available at http://localhost:${PORT}`);
  });
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  saveDatabase();
  if (db) db.close();
  process.exit(0);
});

startServer();