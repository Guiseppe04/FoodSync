# FoodSync Frontend-Backend Integration Guide

## Overview

Your existing FoodSync pages have been successfully integrated with the new backend API. All pages now fetch real-time data from your unified database instead of using mock data.

## What Was Updated

### 1. **API Client Layer** (`client/src/app/services/api.js`)

A new centralized API client that handles all HTTP communication with your backend:

```javascript
// Example usage
import apiClient from '../services/api';

// Fetch today's sales
const sales = await apiClient.getSalesToday();

// Get inventory alerts
const alerts = await apiClient.getInventoryAlerts();

// Get active delivery routes
const routes = await apiClient.getActiveRoutes();

// Record a new payment
await apiClient.recordPayment(paymentData);
```

**Endpoints Available:**
- `getSalesToday()` → `/api/sales/today`
- `getInventoryAlerts()` → `/api/inventory/alerts`
- `getLowStockProducts()` → `/api/inventory/low-stock`
- `getActiveRoutes()` → `/api/logistics/active-routes`
- `getPaymentSummary()` → `/api/payments/summary`
- `getDailyAnalytics()` → `/api/analytics/daily`

### 2. **Dashboard Page** (`client/src/app/pages/Dashboard.jsx`)

**Changes:**
- Added `useEffect` hook to fetch today's sales data on mount
- Displays real-time KPI cards (sales, orders, low stock, shipments)
- Shows low stock alerts from the API
- Auto-refreshes every 30 seconds
- Fallback to context data if API is unavailable

**API Calls Made:**
```javascript
await apiClient.getSalesToday()      // For sales summary
await apiClient.getInventoryAlerts() // For low stock items
await apiClient.getActiveRoutes()    // For shipment count
```

### 3. **Inventory Page** (`client/src/app/pages/Inventory.jsx`)

**Changes:**
- Fetches real inventory data and alerts from API
- Stats cards show actual stock levels:
  - Total Products
  - In Stock count
  - Low Stock count
  - Out of Stock count
- Product list (fallback to context) with live filtering
- Auto-refreshes every 120 seconds

**API Calls Made:**
```javascript
await apiClient.getInventoryAlerts()      // For alert data
await apiClient.getLowStockProducts()     // For low stock info
```

### 4. **Logistics Page** (`client/src/app/pages/Logistics.jsx`)

**Changes:**
- Displays real delivery order status
- Status counters fetch from API
- Active orders list with selection
- Timeline shows real delivery progress
- Auto-refreshes every 300 seconds (5 minutes)

**API Calls Made:**
```javascript
await apiClient.getActiveRoutes()    // For active orders/routes
```

### 5. **Payments Page** (`client/src/app/pages/Payments.jsx`)

**Changes:**
- Shows real payment method breakdown
- Summary cards display:
  - Total Revenue
  - Cash payments amount
  - GCash payments amount
  - Reconciliation status
- Distribution pie chart with real data
- Auto-refreshes every 60 seconds

**API Calls Made:**
```javascript
await apiClient.getPaymentSummary()  // For payment breakdown
```

### 6. **Analytics Page** (`client/src/app/pages/Analytics.jsx`)

**Status:** Ready for integration (uses mock data currently, can be updated similar to other pages)

## Configuration

### Backend Setup

1. **Install dependencies:**
```bash
cd backend
npm install
```

2. **Create `.env` file:**
```bash
cp .env.example .env
```

3. **Configure environment variables:**
```
DATABASE_URL=mysql://user:password@localhost:3306/foodsync_db
CORS_ORIGIN=http://localhost:5173
PORT=3000
POLLING_INTERVALS_SALES=30000
POLLING_INTERVALS_INVENTORY=120000
POLLING_INTERVALS_LOGISTICS=300000
POLLING_INTERVALS_PAYMENTS=60000
```

4. **Start the backend:**
```bash
npm run dev
```

Backend will be available at: `http://localhost:3000`

### Frontend Setup

1. **Create `.env` file:**
```bash
cd client
cp .env.example .env
```

2. **Configure API URL (if not local):**
```
VITE_API_URL=http://localhost:3000
```

3. **Start the frontend:**
```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

## Data Flow

### Real-Time Updates

The integration uses automatic polling at different intervals:

```
Sales:      Every 30 seconds  (Dashboard)
Inventory:  Every 120 seconds (Dashboard, Inventory)
Logistics:  Every 300 seconds (Logistics)
Payments:   Every 60 seconds  (Payments)
```

Each page independently fetches data when it mounts, then sets up auto-refresh intervals.

### Error Handling

All pages include error handling:
- If API is unavailable, falls back to context data
- Shows error messages in red cards
- Continues to display last known data

### Loading States

Pages show loading indicators while fetching:
- Skeleton text ("...") in cards while loading
- Spinner icons in lists while fetching
- Natural fallback if data is empty

## API Response Formats

### Sales (`/api/sales/today`)
```json
{
  "total": 45000,
  "cash": 20000,
  "card": 15000,
  "gcash": 10000,
  "maya": 0,
  "transactionCount": 150,
  "avgTransactionValue": 300
}
```

### Inventory Alerts (`/api/inventory/alerts`)
```json
{
  "alerts": [
    {
      "id": "1",
      "productName": "Product Name",
      "currentStock": 5,
      "reorderPoint": 10,
      "priority": "high"
    }
  ]
}
```

### Logistics (`/api/logistics/active-routes`)
```json
{
  "orders": [
    {
      "id": "ORD001",
      "customer": "Customer Name",
      "status": "shipped",
      "total": 5000,
      "createdAt": "2026-04-20T10:00:00Z"
    }
  ],
  "activeRoutes": 3
}
```

### Payments (`/api/payments/summary`)
```json
{
  "total": 45000,
  "cash": 20000,
  "card": 15000,
  "gcash": 10000,
  "maya": 0,
  "recentTransactions": []
}
```

## Troubleshooting

### "Error loading dashboard"
- Check if backend is running: `http://localhost:3000/health`
- Verify `VITE_API_URL` in `.env` is correct
- Check browser console for CORS errors

### Pages show mock data
- Backend may be down (falls back to context)
- API endpoint may not be implemented yet
- Check browser Network tab for API calls

### Slow data updates
- Polling intervals are intentionally staggered by urgency
- Adjust intervals in backend `.env` if needed
- Clear browser cache if needed

## Next Steps

### 1. **Add React Query or SWR** (Optional)
For better data fetching and caching:
```bash
npm install react-query
# or
npm install swr
```

### 2. **Add Real-Time Updates** (Optional)
Use WebSockets for instant updates:
```javascript
// Socket.io or similar library
```

### 3. **Add Authentication**
Protect API endpoints with JWT tokens

### 4. **Add More Analytics**
Implement the Analytics page with real data

### 5. **Customize Polling Intervals**
Adjust refresh rates in backend `.env` based on your needs

## Testing the Integration

### Test Dashboard
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend  
cd client && npm run dev

# Visit http://localhost:5173/dashboard
# Should see real sales data within 30 seconds
```

### Manual API Testing
```bash
# Check health
curl http://localhost:3000/health

# Get today's sales
curl http://localhost:3000/api/sales/today

# Get inventory alerts
curl http://localhost:3000/api/inventory/alerts

# Get active routes
curl http://localhost:3000/api/logistics/active-routes

# Get payment summary
curl http://localhost:3000/api/payments/summary
```

## File Modifications Summary

| File | Changes |
|------|---------|
| `client/src/app/services/api.js` | **New** - API client |
| `client/src/app/pages/Dashboard.jsx` | Added API integration + useEffect |
| `client/src/app/pages/Inventory.jsx` | Added API integration + useEffect |
| `client/src/app/pages/Logistics.jsx` | Added API integration + useEffect |
| `client/src/app/pages/Payments.jsx` | Added API integration + useEffect |
| `client/.env.example` | **New** - Frontend env config |

## Key Features

✅ Real-time data from backend API
✅ Automatic polling at optimized intervals
✅ Fallback to context data on errors
✅ Loading states for better UX
✅ Error handling and display
✅ Responsive design maintained
✅ Existing UI/UX preserved
✅ No breaking changes to components

## Support

For issues or questions about the integration:
1. Check the browser console for errors
2. Verify both backend and frontend are running
3. Check API responses using curl or Postman
4. Review this guide and the code comments
