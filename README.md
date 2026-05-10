# TechStore - E-Commerce Application

A beginner-friendly e-commerce website for electronics with a Node.js backend, SQLite database, and RESTful API.

## Features

- 🛒 Product catalog with 12 electronics products
- 🛍️ Shopping cart functionality
- 📦 Order management
- 💾 SQLite database for persistent storage
- 🔌 RESTful API following JSON API standards
- 📱 Responsive design

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite (using sql.js - pure JavaScript implementation)
- **Frontend**: Vanilla JavaScript, HTML5, CSS3

## API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get single order

## Local Development

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd beginner-ecommerce
```

2. Install dependencies
```bash
npm install
```

3. Start the server
```bash
npm start
```

4. Open your browser and navigate to `http://localhost:3000`

## Deployment Options

### Option 1: Render (Recommended - Free Tier)

Render offers a free tier for web services and is very easy to deploy.

1. Create a new account at [render.com](https://render.com)

2. Create a new Web Service:
   - Connect your GitHub repository
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment: `Node`

3. **Important**: For persistent database storage on Render, you'll need to use an external database service like:
   - [Neon](https://neon.tech) (PostgreSQL - free tier)
   - [Supabase](https://supabase.com) (PostgreSQL - free tier)
   - [MongoDB Atlas](https://www.mongodb.com/atlas) (MongoDB - free tier)

### Option 2: Railway

Railway offers easy deployment with GitHub integration.

1. Create an account at [railway.app](https://railway.app)

2. Deploy from GitHub:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Railway will automatically detect it's a Node.js app

3. Add environment variables if needed

### Option 3: Vercel

Vercel is great for frontend-heavy apps but can also run Node.js backends.

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Follow the prompts to complete deployment

**Note**: Vercel has serverless function limits. For production, consider using their Pro plan or switch to a dedicated backend hosting.

### Option 4: Heroku

Heroku offers a simple deployment process (note: free tier was discontinued).

1. Install Heroku CLI

2. Login:
```bash
heroku login
```

3. Create and deploy:
```bash
heroku create beginner-ecommerce
git push heroku main
heroku open
```

### Option 5: DigitalOcean App Platform

1. Create a DigitalOcean account

2. Create a new App:
   - Connect GitHub repository
   - Select the branch
   - Configure build and run commands

3. Deploy

## Environment Variables

For production deployment, you may want to set these environment variables:

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)

## Database Considerations

This application uses `sql.js`, which stores the database in memory and periodically saves to a file. For production deployment on cloud platforms:

1. **Ephemeral Filesystem**: Most cloud platforms have ephemeral filesystems, meaning files are lost on restart. Consider:
   - Using an external database service
   - Using a persistent volume (if available)

2. **Migration Options**:
   - Switch to PostgreSQL with `pg` package
   - Use a cloud database service like Neon, Supabase, or AWS RDS

## API Response Format

All API responses follow the JSON API standard:

### Success Response
```json
{
  "data": { /* response data */ },
  "meta": {
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

### Error Response
```json
{
  "error": {
    "message": "Error message",
    "code": 400,
    "details": []
  },
  "meta": {
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## License

MIT