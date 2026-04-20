# MERN E-Commerce (MongoDB Atlas + EC2 Ready)

Full-stack MERN e-commerce application with:
- React frontend (Create React App)
- Node.js + Express backend
- MongoDB Atlas via Mongoose
- JWT auth (localStorage)
- React Context + useReducer state management
- Admin dashboard, product/order/user management
- Simulated checkout flow

## 1) Setup Environment

Edit backend environment values in `backend/.env`:

- `PORT=5000`
- `MONGODB_URI=<your-mongodb-atlas-connection-string>`
- `JWT_SECRET=<strong-secret>`
- `NODE_ENV=production` (set `development` when local dev)
- `CLIENT_URL=http://localhost:3000` (or your frontend URL)

Frontend env in `frontend/.env`:

- `REACT_APP_API_URL=http://localhost:5000/api`

## 2) Install

From `mern-ecommerce` root:

```bash
npm run install-all
```

## 3) Seed Sample Data

```bash
npm run seed
```

This creates:
- 2 admins + 5 users
- 24 products across categories
- sample reviews + ratings
- sample orders

## 4) Run in Development

Terminal 1:

```bash
npm run dev-backend
```

Terminal 2:

```bash
npm run dev-frontend
```

## 5) Run in Production (single deployment)

```bash
npm run build
npm start
```

Express serves React build from `frontend/build`.

## 6) EC2 Deployment Notes

1. Launch Ubuntu EC2 and open Security Group ports:
- `22` (SSH)
- `80` (HTTP) or app port (`5000`)

2. Install Node.js LTS + npm on EC2.

3. Copy project to EC2 (git clone/scp), then:

```bash
npm run install-all
npm run build
npm start
```

4. Recommended process manager:

```bash
npm install -g pm2
pm2 start backend/server.js --name mern-ecommerce
pm2 save
```

5. MongoDB Atlas:
- Add EC2 public IP in Atlas Network Access
- Use Atlas URI in `backend/.env`

6. Optional Nginx reverse proxy:
- Proxy `80 -> 5000`
- Enable HTTPS with certbot

## 7) API Base

- Frontend API URL: `REACT_APP_API_URL`
- Default backend API root: `/api`
