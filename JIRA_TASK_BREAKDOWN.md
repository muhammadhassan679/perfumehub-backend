# PerfumeHub — Complete Project Task Division (Jira Board Plan)

**Course:** Full Stack Web Development (CS-301L) — Air University Islamabad  
**Instructor / Collaborator:** Hafiz Ubaid Ullah Khan  
**Group Members:**
- **Muhammad Hassan (241933)** — Backend, Database, Auth, Payments, DevOps & API Integration Lead
- **Muhammad Shahzaib Qamar (243454)** — Frontend (React), UI/UX (Figma), Maps/Stripe Client & QA Lead

---

## Sprint 1 (Week 1–2): Requirements, DB Design, Figma UI/UX & GitHub Setup
| Key | Task | Type | Assignee | Priority |
|---|---|---|---|---|
| PH-1 | Initialize GitHub repository, branching strategy (`main`, `dev`, feature branches) & add Hafiz Ubaid Ullah Khan as collaborator | Task | Muhammad Hassan | Highest |
| PH-2 | Set up Jira board, Sprints 1–6, and invite Hafiz Ubaid Ullah Khan as collaborator | Task | Muhammad Hassan | Highest |
| PH-3 | Design MongoDB / ERD schemas (Users, Products, Categories, Cart, Wishlist, Addresses, Orders, Payments, Reviews, Coupons) | Story | Muhammad Hassan | High |
| PH-4 | Create complete PerfumeHub UI/UX mockup board in Figma (10 screens: Home, Login, Register, Listing, Details, Cart, Checkout+Map, Stripe, Profile/Orders, Admin) | Story | Muhammad Shahzaib Qamar | High |
| PH-5 | Finalize SRS & Design Document (Deliverable 2) | Task | Muhammad Shahzaib Qamar | Medium |

## Sprint 2 (Week 3–4): React Setup & Core Storefront UI
| Key | Task | Type | Assignee | Priority |
|---|---|---|---|---|
| PH-6 | Initialize React SPA (`client/`), Vite, React Router, Axios client with JWT interceptor & theme tokens | Story | Muhammad Shahzaib Qamar | Highest |
| PH-7 | Build Navbar, Footer, Splash/Home Page (banner, featured perfumes, new arrivals, popular products, categories) | Story | Muhammad Shahzaib Qamar | High |
| PH-8 | Build Product Listing Page with search bar & multi-criteria filter sidebar (price, brand, fragrance type, stock) | Story | Muhammad Shahzaib Qamar | High |
| PH-9 | Build Product Details Page (images, size selector, fragrance notes pyramid, stock badge, reviews tab) | Story | Muhammad Shahzaib Qamar | High |
| PH-10 | Build Login & Register UI pages with form validation and auth context | Story | Muhammad Shahzaib Qamar | High |

## Sprint 3 (Week 5–6): Node.js, Express, MongoDB & Core CRUD APIs
| Key | Task | Type | Assignee | Priority |
|---|---|---|---|---|
| PH-11 | Set up Express app, security middleware (Helmet, CORS, rate limiter), request IDs & central error handler | Story | Muhammad Hassan | Highest |
| PH-12 | Connect MongoDB database (`src/config/db.js`), health check endpoint & seed script (`src/utils/seed.js`) | Story | Muhammad Hassan | Highest |
| PH-13 | Implement Auth & Users CRUD (`/api/auth/register`, `login`, `logout` + `/api/users/me` profile & deactivation + RBAC) | Story | Muhammad Hassan | Highest |
| PH-14 | Implement Categories CRUD (`/api/categories`) with safe-delete check against active products | Story | Muhammad Hassan | High |
| PH-15 | Implement Products & Product Images CRUD (`/api/products`, search/filter/pagination, Cloudinary upload/replace/delete, stock reservation checks) | Story | Muhammad Hassan | Highest |

## Sprint 4 (Week 7–8): Auth Integration, Cart, Wishlist, Addresses & Orders
| Key | Task | Type | Assignee | Priority |
|---|---|---|---|---|
| PH-16 | Implement Shopping Cart CRUD (`/api/cart`) with server-side subtotal & shipping calculation | Story | Muhammad Hassan | High |
| PH-17 | Implement Wishlist CRUD (`/api/wishlist`) with unique user+product constraint & saved note editing | Story | Muhammad Hassan | Medium |
| PH-18 | Implement Delivery Addresses CRUD (`/api/addresses`) storing Google Maps latitude/longitude | Story | Muhammad Hassan | High |
| PH-19 | Implement Orders & Checkout API (`/api/orders/checkout-summary`, atomic stock reservation, order history & cancellation) | Story | Muhammad Hassan | Highest |
| PH-20 | Connect React Login/Register, Cart, Wishlist, and Order History pages to Express API | Story | Muhammad Shahzaib Qamar | High |

## Sprint 5 (Week 9–10): Stripe Payment, Google Maps, Reviews, Coupons & Admin Dashboard
| Key | Task | Type | Assignee | Priority |
|---|---|---|---|---|
| PH-21 | Implement Stripe PaymentIntent & idempotent Webhook (`/api/payments/create-intent`, `/api/payments/webhook`) | Story | Muhammad Hassan | Highest |
| PH-22 | Implement Coupons CRUD & checkout validation (`/api/coupons`, expiry/minSpend/usageLimit) | Story | Muhammad Hassan | Medium |
| PH-23 | Implement Product Reviews CRUD (`/api/products/:id/reviews`, `/api/reviews/:id`) & auto `avgRating` calculation | Story | Muhammad Hassan | Medium |
| PH-24 | Implement Admin Dashboard Statistics & Order Status Transitions API (`/api/admin/stats`, `/api/orders/:id/status`) | Story | Muhammad Hassan | High |
| PH-25 | Integrate Google Maps location picker on Checkout Page & Stripe Elements payment UI | Story | Muhammad Shahzaib Qamar | Highest |
| PH-26 | Build Admin Dashboard UI (stats cards, recent orders, product/category/coupon/user management) | Story | Muhammad Shahzaib Qamar | High |

## Sprint 6 (Week 11–12): Testing, Security, Optimization & Deployment
| Key | Task | Type | Assignee | Priority |
|---|---|---|---|---|
| PH-27 | Write automated backend integration tests (`tests/api.test.mjs`) covering auth, RBAC, stock race conditions & payment idempotency | Story | Muhammad Hassan | High |
| PH-28 | Create Postman Collection & API documentation for all endpoints | Task | Muhammad Hassan | Medium |
| PH-29 | Perform responsive UI testing (360px, 768px, 1440px) & keyboard accessibility audit | Task | Muhammad Shahzaib Qamar | Medium |
| PH-30 | Deploy backend (Render/EC2) + MongoDB Atlas and frontend (Vercel/Netlify), verify end-to-end production flow | Story | Muhammad Hassan & Muhammad Shahzaib Qamar | High |
