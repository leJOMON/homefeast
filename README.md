# HomeFeast

**A homemade food and tiffin service platform connecting customers with local home cooks.**

HomeFeast is a full-stack web application that allows customers to discover homemade meals, browse food listings, manage their cart, and place orders. It also includes an admin dashboard for viewing orders and managing their delivery status.

## Features

### Customer Platform
- Browse homemade meals from local cooks.
- View meal details, prices, ratings, and food categories.
- Search meals by name or cuisine.
- Filter meals by Veg and Non-Veg categories.
- Add meals to the cart and update quantities.
- View cart subtotal.
- Select a meal plan.
- Place orders through a checkout form.
- Receive an order confirmation and reference number.

### Admin Dashboard
- View customer orders.
- Monitor total orders and order statistics.
- Search orders using customer or order details.
- Filter orders by status.
- Update order status:
  - Placed
  - Preparing
  - Delivered
  - Cancelled
- View customer and order information.

### Backend
- REST API built with Node.js and Express.
- MongoDB database integration using Mongoose.
- Store and retrieve meal listings.
- Create and retrieve customer orders.
- Validate order details and quantities.
- Calculate order totals using database meal prices.
- Update order statuses.

## Screenshots

### Customer Homepage
![HomeFeast Homepage](screenshots/homepage.png)

### Checkout Page
![HomeFeast Checkout](screenshots/checkout.png)

### Admin Dashboard
![HomeFeast Admin Dashboard](screenshots/admin-dashboard.png)


## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Application logic |
| React.js | Frontend development |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Database |
| Mongoose | Database modelling and queries |
| Vite | Frontend development server |
| Git & GitHub | Version control |

## Project Structure

```text
homefeast/
│
├── backend/
│   ├── models/
│   │   ├── Meal.js
│   │   └── Order.js
│   │
│   ├── routes/
│   │   ├── meals.js
│   │   └── orders.js
│   │
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── Admin.jsx
│       ├── Admin.css
│       ├── index.css
│       └── main.jsx
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/leJOMON/homefeast.git
cd homefeast
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder using `.env.example` as a reference.

Configure the environment variables:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
```

### 3. Start the backend server

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 4. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

### 5. Access the admin dashboard

Visit:

`http://localhost:5173/admin`

## API Endpoints

### Meals

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/meals` | Retrieve all meals |
| POST | `/api/meals` | Add a new meal |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders` | Retrieve all orders |
| POST | `/api/orders` | Place a new order |
| PATCH | `/api/orders/:id/status` | Update order status |

## Future Improvements

- Customer authentication and registration.
- Secure admin authentication and authorization.
- Home cook registration and meal management.
- Online payment integration.
- Meal availability management.
- Customer order tracking.
- Improved deployment and production configuration.

## Security Notes

- Database credentials are stored in environment variables.
- The actual `.env` file is excluded from version control.
- The admin dashboard is currently a demonstration interface and does not yet include authentication.
- Online payments are not currently implemented.

## Developer

**Atul Jomon**

B.Tech Computer Science and Engineering

[GitHub – leJOMON](https://github.com/leJOMON)

---

*HomeFeast – Bringing homemade food closer to everyone.*