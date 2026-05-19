# Multi-Org Ecommerce Project - Complete Flow (Roman Hindi)

Ye file aapke pure project ka **single-source guide** hai. Isme backend, frontend, database, auth flow, org flow, APIs, testing sequence, sab kuch detail me diya gaya hai.

---

## 1) Project ka Main Idea

Is project me ek hi ecommerce app hai, lekin multiple organizations ko support karta hai.

Example:
- Org A: `abc-org` -> product type `clothes`
- Org B: `pqr-org` -> product type `jewellery`

Har organization:
- apna admin banata hai
- admin apne products add karta hai
- us org ke users sirf usi org me register/login karke purchase karte hain

Yani:
- `abc-org` ka user `pqr-org` ka product nahi kharid sakta
- `abc-org` ka login data `pqr-org` me valid nahi hoga

---

## 2) Folder Structure ka Role

### `backend/`
Node.js + Express + PostgreSQL API layer

Important files:
- `backend/index.js` -> server start point
- `backend/src/app.js` -> express app + routes mounting
- `backend/src/config/db.js` -> pg database connection
- `backend/src/controllers/*.js` -> business logic
- `backend/src/routes/*.js` -> endpoints mapping
- `backend/src/middleware/auth.js` -> JWT verify + role check
- `backend/src/middleware/upload.js` -> multer image upload setup
- `backend/sql/schema.sql` -> tables create karne ka SQL
- `backend/postman_collection.json` -> Postman testing collection

### `frontend/`
React + Vite UI layer

Important files:
- `frontend/src/App.jsx` -> routes + session logic
- `frontend/src/pages/LandingPage.jsx` -> home intro page
- `frontend/src/pages/AuthPage.jsx` -> admin/user register + login forms
- `frontend/src/pages/AdminDashboard.jsx` -> admin product create + list
- `frontend/src/pages/UserDashboard.jsx` -> user product browse + order
- `frontend/src/services/api.js` -> frontend se backend API calls
- `frontend/src/styles/*.css` -> separate attractive styling files

---

## 3) Database Design ka Logic

Tables (from `schema.sql`):

1. `organizations`
- Har tenant/org ka data
- Columns:
  - `name`
  - `code` (UNIQUE, same code login/register me use hoga)
  - `primary_product_type` (jaise clothes/jewellery)

2. `users`
- Admin + Normal users dono
- Columns:
  - `organization_id` (FK to organizations)
  - `role` (`admin` ya `user`)
  - `email`, `password_hash`, etc
- Constraint:
  - `UNIQUE (organization_id, email)` -> same email alag org me ho sakti hai

3. `products`
- Org-specific products
- Columns:
  - `organization_id`
  - `product_type` (org ke primary type se auto set)
  - `category` (`mens`, `womens`, `kids`)
  - `image_urls` (text array, multer uploaded file paths)

4. `orders`
- User purchases
- Columns:
  - `organization_id`
  - `user_id`
  - `product_id`
  - `quantity`, `total_amount`, `shipping_address`

---

## 4) Organization kaise banega (Most Important)

Organization **frontend se admin register** ke waqt banta hai.

API:
- `POST /api/auth/admin/register`

Payload example:
```json
{
  "organizationName": "ABC Organisation",
  "organizationCode": "abc-org",
  "productType": "clothes",
  "adminName": "Admin One",
  "adminEmail": "admin@abc.com",
  "adminPassword": "Technomatz123"
}
```

Is call me backend:
1. org create karta hai `organizations` table me
2. admin user create karta hai `users` table me role=`admin`
3. JWT token return karta hai

Important:
- `organizationCode` normalize hota hai (trim + lowercase)
- later user register/login me exact same org code use hoga

---

## 5) Login System kaise kaam karta hai

## 5.1 Admin Login
API:
- `POST /api/auth/admin/login`

Required fields:
- `organizationCode`
- `email`
- `password`

Validation:
- backend check karta hai:
  - same email
  - same org code
  - role admin hona chahiye

## 5.2 User Register
API:
- `POST /api/auth/user/register`

Required fields:
- `organizationCode`
- `fullName`
- `email`
- `password`

Agar organization code table me nahi milta -> `Organization not found`

## 5.3 User Login
API:
- `POST /api/auth/user/login`

Validation:
- same org code
- same email
- role user
- password match

## JWT Use
Login/Register success par token milta hai.
Frontend token ko `localStorage` me store karta hai.
Protected APIs me `Authorization: Bearer <token>` bhejna hota hai.

---

## 6) Product Flow

## 6.1 Product Create (Admin only)
API:
- `POST /api/products`

Auth:
- token required
- role admin required

Data type:
- `multipart/form-data`
- fields: `title`, `description`, `category`, `price`, `stock`
- files: `images` (max 5)

Backend kya karta hai:
1. JWT se admin ka `organizationId` leta hai
2. organization ka `primary_product_type` read karta hai
3. multer upload folder me image save karta hai
4. image paths DB me `image_urls` array me save karta hai

## 6.2 Product List (Org scoped)
API:
- `GET /api/products` (protected)
- optional query: `?category=mens`

Ye sirf logged-in user/admin ki organization ke products return karta hai.

## 6.3 Public Product List by Org code
API:
- `GET /api/products/public/:orgCode`

Use case:
- public ya unauth screen pe org-specific listing dikhani ho

---

## 7) Order Flow (User only)

## 7.1 Order Create
API:
- `POST /api/orders`

Required:
- user token
- payload:
```json
{
  "productId": 1,
  "quantity": 1,
  "address": "Flat 10, Demo Street, Pune"
}
```

Backend checks:
1. product exist karta hai ya nahi
2. product ka org user ke org se same hai ya nahi
3. stock available hai ya nahi

Success par:
- order insert hota hai
- product stock reduce hota hai

## 7.2 My Orders
API:
- `GET /api/orders/mine`

Sirf current logged-in user ke orders aate hain.

---

## 8) Frontend ka Screen-by-Screen Flow

## 8.1 Landing Page
File:
- `frontend/src/pages/LandingPage.jsx`

Purpose:
- project intro
- admin/user path choose karna

## 8.2 Auth Page
File:
- `frontend/src/pages/AuthPage.jsx`

Features:
- `/auth/admin`:
  - Admin Register (org create + admin create)
  - Admin Login
- `/auth/user`:
  - User Register (existing org ke under)
  - User Login

## 8.3 Admin Dashboard
File:
- `frontend/src/pages/AdminDashboard.jsx`

Features:
- product create form
- category filter
- product cards list
- image upload field

## 8.4 User Dashboard
File:
- `frontend/src/pages/UserDashboard.jsx`

Features:
- products browse + filter
- address input
- buy now action
- my orders section

## 8.5 API Integration
File:
- `frontend/src/services/api.js`

Is file me saare fetch calls centralized hain.

---

## 9) Actual Run Sequence (Step-by-step)

1. PostgreSQL start rakho.
2. `schema.sql` run karo pgAdmin me.
3. backend `.env` check karo:
   - host `localhost`
   - port `5432`
   - user `postgres`
   - password aapka
   - DB name `ecommerce_multi_org`
4. Backend run:
   - `cd backend`
   - `npm start`
5. Frontend run:
   - `cd frontend`
   - `npm run dev`
6. Browser me app kholo.
7. First kaam:
   - admin register karo (isse org create hoga)
8. Then:
   - same org code se user register karo
9. Then:
   - admin se product add karo
10. Then:
   - user login karke order place karo

---

## 10) Postman Testing Recommended Order

Collection file:
- `backend/postman_collection.json`

Run in this order:
1. Admin Register
2. Admin Login (token copy in `adminToken`)
3. Create Product (with adminToken)
4. User Register (same org code)
5. User Login (token copy in `userToken`)
6. List Products (with userToken)
7. Create Order (with userToken)
8. My Orders

---

## 11) Common Errors aur Unka Solution

### Error: `Organization not found`
Reason:
- org code galat hai ya admin register se org create hi nahi hua

Fix:
- pehle admin register call karo
- user register/login me same code use karo (example `abc-org`)

### Error: `Invalid credentials or organization`
Reason:
- email/password match nahi ya wrong org code

Fix:
- same org + correct role endpoint use karo

### Error: `Unauthorized: token missing`
Reason:
- protected API me bearer token nahi bheja

Fix:
- header add karo:
  - `Authorization: Bearer <token>`

### Error: image upload fail
Reason:
- non-image file ya size issue

Fix:
- valid image use karo, 5MB se chhoti

---

## 12) Security / Isolation Rules (Current Implementation)

1. JWT based auth
2. Role based access:
   - admin routes only admin
   - order create only user
3. Org isolation enforced:
   - user login org-based
   - products org-based
   - order same-org products par hi allowed

---

## 13) Aapko kya yaad rakhna hai (Quick Recall)

- Org tabhi banega jab admin register hoga.
- User register ke liye existing org code mandatory hai.
- Admin apni org ka product type indirectly control karta hai.
- User sirf apni org ke products dekh/purchase kar sakta hai.
- Frontend aur backend dono already connected APIs ke saath setup hai.

---

## 14) Future Improvements (Agar next phase me karna ho)

1. Refresh token mechanism
2. Forgot/reset password
3. Admin order management panel
4. Payment gateway integration
5. Product update/delete APIs
6. Better validation layer (Joi/Zod)
7. Logging + rate limiting

---

Agar aap chaho, next step me main isi file ka **Phase-2 version** bana dunga jisme:
- full deployment guide (Render/Vercel/EC2)
- production env setup
- SSL + domain mapping
- backups + migrations strategy bhi include kar doon.
