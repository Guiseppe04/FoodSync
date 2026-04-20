# FoodSync Quick Start Guide

## Integrated! 🎉

Your existing FoodSync pages now work with the backend API instead of mock data.

## 1️⃣ Configure Environment Files

### Backend Configuration
```bash
cd backend
cp .env.example .env
```

**Edit `backend/.env`:**
```
DATABASE_URL=mysql://foodsync_sync:password@localhost:3306/foodsync_db
PORT=3000
CORS_ORIGIN=http://localhost:5173
POLLING_INTERVALS_SALES=30000
POLLING_INTERVALS_INVENTORY=120000
POLLING_INTERVALS_LOGISTICS=300000
POLLING_INTERVALS_PAYMENTS=60000
```

### Frontend Configuration
```bash
cd client
cp .env.example .env
```

**Edit `client/.env`:**
```
VITE_API_URL=http://localhost:3000
```

## 2️⃣ Install & Start Backend

```bash
cd backend
npm install
npm run dev
```

✅ Backend running on `http://localhost:3000`

Check health: `curl http://localhost:3000/health`

## 3️⃣ Install & Start Frontend

```bash
cd client
npm install
npm run dev
```

✅ Frontend running on `http://localhost:5173`

## 4️⃣ Test the Integration

### Option A: Check Browser
1. Go to `http://localhost:5173`
2. Navigate to **Dashboard**
3. Wait 30 seconds - should see real sales data load

### Option B: Check API Directly
```bash
# Check backend is responding
curl http://localhost:3000/health

# Get sales data
curl http://localhost:3000/api/sales/today

# Get inventory alerts
curl http://localhost:3000/api/inventory/alerts

# Get delivery orders
curl http://localhost:3000/api/logistics/active-routes

# Get payment summary
curl http://localhost:3000/api/payments/summary
```

## 📊 What Each Page Does Now

| Page | Fetches | Refresh Rate | Shows |
|------|---------|--------------|-------|
| **Dashboard** | Sales + Alerts + Routes | 30s | KPIs, Low Stock, Trends |
| **Inventory** | Stock Levels + Alerts | 120s | Products, Stock Status |
| **Logistics** | Active Orders | 300s | Delivery Status, Timeline |
| **Payments** | Payment Summary | 60s | Revenue Breakdown, Charts |
| **Analytics** | *Ready for integration* | — | *Use mock data currently* |
| **Sales** | *Ready for integration* | — | *Use mock data currently* |

## 🔧 Troubleshooting

### "Error loading dashboard"
```bash
# Check backend is running
curl http://localhost:3000/health
# Should return: {"status":"ok","timestamp":"...","uptime":...}
```

### "Still showing mock data"
1. Check browser Network tab (F12 → Network)
2. Look for `/api/*` calls
3. If no API calls, check `VITE_API_URL` in `client/.env`
4. Hard refresh browser (Ctrl+Shift+R)

### API Returns 404
- Check backend routes are running with polling services
- Run: `node backend/src/index.js`
- Check `.env` configuration

## 📁 Files Added/Modified

**New Files:**
- `client/src/app/services/api.js` - API client
- `client/.env.example` - Frontend config template
- `FRONTEND_INTEGRATION_GUIDE.md` - Full documentation

**Modified Files:**
- `client/src/app/pages/Dashboard.jsx` - +API integration
- `client/src/app/pages/Inventory.jsx` - +API integration
- `client/src/app/pages/Logistics.jsx` - +API integration
- `client/src/app/pages/Payments.jsx` - +API integration

## 🚀 Next Steps

### Immediate
- [ ] Configure `.env` files
- [ ] Start backend (`npm run dev` in backend/)
- [ ] Start frontend (`npm run dev` in client/)
- [ ] Test one page in browser

### Soon
- [ ] Update Analytics & Sales pages similarly
- [ ] Configure database with sample data
- [ ] Set up PayMongo webhooks for payments
- [ ] Test all pages with real transactions

### Optional
- [ ] Add React Query for better caching
- [ ] Add WebSockets for real-time updates
- [ ] Add JWT authentication
- [ ] Deploy to production

## 📝 Default Polling Intervals

Pages auto-refresh data at these intervals:
- **Sales**: 30 seconds (most urgent - transaction tracking)
- **Payments**: 60 seconds (reconciliation)
- **Inventory**: 120 seconds (stock updates)
- **Logistics**: 300 seconds (delivery tracking)

Adjust in `backend/.env` if needed using milliseconds:
```
POLLING_INTERVALS_SALES=30000
POLLING_INTERVALS_PAYMENTS=60000
POLLING_INTERVALS_INVENTORY=120000
POLLING_INTERVALS_LOGISTICS=300000
```

## ✅ You're All Set!

Your pages are now connected to the FoodSync backend. They'll display real data as soon as you:
1. Start the backend
2. Start the frontend
3. Wait for the first polling interval

All your existing UI, styling, and functionality is preserved - just with live data!

For detailed info, see: `FRONTEND_INTEGRATION_GUIDE.md`
