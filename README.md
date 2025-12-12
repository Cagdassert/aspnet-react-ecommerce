# 🛒 Saf Yayla E-Commerce Platform

Modern, full-stack e-commerce platform built with **React** and **ASP.NET Core**. A Turkish regional delicacies online store featuring natural products like cheese, honey, oils, and meat products.

![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react)
![.NET](https://img.shields.io/badge/.NET-8.0-512BD4?style=flat-square&logo=dotnet)
![SQL Server](https://img.shields.io/badge/SQL%20Server-LocalDB-CC2927?style=flat-square&logo=microsoftsqlserver)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## ✨ Features

### 🛍️ Customer Features
- **Product Browsing** - Browse products by category with search and filtering
- **Product Detail Pages** - Detailed product view with images, descriptions, and stock status
- **Shopping Cart** - Add/remove products, adjust quantities (works for guests too!)
- **Checkout Flow** - Complete order placement with address management
- **Order Tracking** - View order history and track order status
- **User Authentication** - Register, login, and manage profile

### 👨‍💼 Admin Panel
- **Dashboard** - Overview of store statistics
- **Product Management** - Full CRUD operations with image upload (Base64)
- **Order Management** - View all orders with detailed product breakdown, update status
- **User Management** - View and manage registered users
- **Statistics** - Sales reports and analytics

### 🎨 Design
- Custom branding with **Saf Yayla** logo
- Responsive design for mobile, tablet, and desktop
- Clean, modern UI with cream (#f5f2ed) and green (#3d7a3a) color scheme
- Turkish language interface

## 🛠️ Tech Stack

### Frontend
- **React 19** with React Router v7
- **Axios** for API communication
- **CSS3** with responsive design
- **LocalStorage** for guest cart management

### Backend
- **ASP.NET Core 8.0** Web API
- **Entity Framework Core** with SQL Server LocalDB
- **JWT Authentication** with role-based authorization
- **RESTful API** design

### Database
- SQL Server LocalDB
- 9 tables: Products, Categories, Users, Carts, CartItems, Orders, OrderItems, Addresses

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- .NET 8.0 SDK
- SQL Server LocalDB

### Backend Setup
```bash
cd backend/ECommerce.Api
dotnet restore
dotnet ef database update
dotnet run
```
Backend runs on: `http://localhost:5210`

### Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend runs on: `http://localhost:3000`

### Default Admin Account
- **Email:** admin@safyayla.com
- **Password:** Admin123!

## 📁 Project Structure

```
├── backend/
│   └── ECommerce.Api/
│       ├── Controllers/     # API endpoints
│       ├── Models/          # Entity models
│       ├── Dtos/            # Data transfer objects
│       ├── Data/            # DbContext
│       └── Migrations/      # EF Core migrations
│
└── frontend/
    └── src/
        ├── components/      # Reusable components (TopNav, Footer)
        ├── pages/           # Page components
        ├── api/             # Axios client
        └── utils/           # Helper functions
```

## 📸 Screenshots

### Products Page
- Category filtering with chips
- Grid layout with product cards
- Quick add-to-cart functionality

### Product Detail
- Large product image
- Price and stock status
- Quantity selector
- Add to cart button
- Product description

### Admin Panel
- Order management with expandable details
- Product CRUD with image upload
- User management

## 🔐 API Endpoints

### Products
- `GET /api/Products` - List all products (with filtering)
- `GET /api/Products/{id}` - Get product details
- `POST /api/Products` - Create product (Admin)
- `PUT /api/Products/{id}` - Update product (Admin)
- `DELETE /api/Products/{id}` - Delete product (Admin)

### Cart
- `GET /api/Cart` - Get user's cart
- `POST /api/Cart/items` - Add item to cart
- `PUT /api/Cart/items/{productId}` - Update item quantity
- `DELETE /api/Cart/items/{productId}` - Remove item

### Orders
- `GET /api/Orders` - Get user's orders
- `POST /api/Orders` - Create order
- `GET /api/Orders/admin/all` - Get all orders (Admin)
- `PUT /api/Orders/{id}/status` - Update order status (Admin)

## 👤 Author

**Çağdaş Sert**
- GitHub: [@Cagdassert](https://github.com/Cagdassert)

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

⭐ If you like this project, please give it a star!
