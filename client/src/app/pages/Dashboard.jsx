import React from 'react';
import { DollarSign, ShoppingBag, Package, Truck, AlertTriangle } from 'lucide-react';
import { useRetail } from '../context/RetailContext';
import { KPICard } from '../components/KPICard';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Mock chart data
const salesData = [
  { date: 'Mon', sales: 4200, orders: 24 },
  { date: 'Tue', sales: 3800, orders: 21 },
  { date: 'Wed', sales: 5100, orders: 32 },
  { date: 'Thu', sales: 4600, orders: 28 },
  { date: 'Fri', sales: 6200, orders: 38 },
  { date: 'Sat', sales: 7800, orders: 45 },
  { date: 'Sun', sales: 5900, orders: 35 },
];

const paymentData = [
  { name: 'Cash', value: 4200, color: '#10b981' },
  { name: 'GCash', value: 5800, color: '#3b82f6' },
];

export const Dashboard = () => {
  const { kpis, sales, orders, products } = useRetail();

  const lowStockProducts = products.filter(p => p.stock <= p.lowStockThreshold);
  const recentSales = sales.slice(0, 5);

  return (
    <div className="p-4 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time overview of your retail operations</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Sales"
          value={kpis.totalSales.toFixed(2)}
          prefix="₱"
          growth={kpis.salesGrowth}
          icon={DollarSign}
          iconColor="bg-green-500"
        />
        <KPICard
          title="Total Orders"
          value={kpis.totalOrders}
          growth={kpis.ordersGrowth}
          icon={ShoppingBag}
          iconColor="bg-blue-500"
        />
        <KPICard
          title="Low Stock Items"
          value={kpis.lowStockItems}
          growth={kpis.stockAlert}
          icon={AlertTriangle}
          iconColor="bg-orange-500"
        />
        <KPICard
          title="Active Shipments"
          value={kpis.activeShipments}
          growth={kpis.shipmentsGrowth}
          icon={Truck}
          iconColor="bg-purple-500"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Sales Trend (7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Area type="monotone" dataKey="sales" stroke="#3b82f6" fill="url(#salesGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Distribution</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={paymentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col gap-2 ml-auto mr-8">
              {paymentData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm">{item.name}: ₱{item.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentSales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{sale.id}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {sale.timestamp.toLocaleTimeString()} • {sale.items} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 dark:text-white">₱{sale.amount.toFixed(2)}</p>
                    <Badge variant={sale.paymentMethod === 'GCash' ? 'default' : 'secondary'} className="text-xs">
                      {sale.paymentMethod}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockProducts.slice(0, 5).map((product) => (
                <div key={product.id} className="flex items-center justify-between p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{product.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">SKU: {product.sku} • {product.location}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-orange-600 dark:text-orange-400">{product.stock} units</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Min: {product.lowStockThreshold}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
