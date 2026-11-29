# ShopEasy – E-commerce Store

ShopEasy is a simple e-commerce website built with HTML, CSS, Bootstrap and JavaScript. A NestJS backend has been added for product and order operations.

## Project folders

- `index.html`, `index.css` and the other HTML/CSS files: frontend pages.
- `backend/src/products`: product module, controller and service.
- `backend/src/orders`: order module, controller and service.

## Backend setup

You need Node.js and npm installed.

1. Open a terminal in the `backend` folder.
2. Install the packages:

   ```bash
   npm install
   ```

3. Start the backend in development mode:

   ```bash
   npm run start:dev
   ```

The backend runs at `http://localhost:3000`.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/products` | Get all products |
| GET | `/api/products/1` | Get one product by ID |
| GET | `/api/orders` | Get all orders placed since the server started |
| POST | `/api/orders` | Place a new order |

### Example order request

Send a POST request to `http://localhost:3000/api/orders` with JSON:

```json
{
  "customerName": "Ali Khan",
  "address": "Islamabad, Pakistan",
  "phone": "03001234567",
  "paymentMethod": "Cash on delivery",
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
```

The backend finds the product prices itself and calculates the order total.

## Run the frontend

Keep the backend running. Open the project folder in VS Code and use the Live Server extension to open `index.html`. The frontend requests products from the backend and sends checkout orders to it.

If the backend is not running, the product page can still show its sample products, but placing an order needs the backend.

## Simple backend explanation

- **Module:** connects the controller and service for a feature.
- **Controller:** receives the URL request and calls the service.
- **Service:** contains the product or order logic.

There is no backend authentication, middleware, guard, JWT or database in this simple version. Products and orders are stored in memory, so orders are cleared when the backend restarts. The existing frontend's demo login/signup is still browser-only and is not used to secure the backend API.
