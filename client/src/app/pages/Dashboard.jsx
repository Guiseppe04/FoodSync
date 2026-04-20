import React, { useState, useEffect } from 'react';
import { DollarSign, ShoppingBag, Package, Truck, AlertTriangle, Loader } from 'lucide-react';
import { useRetail } from '../context/RetailContext';
import { KPICard } from '../components/KPICard';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import apiClient from '../services/api';

export const Dashboard = () => {
  const { kpis, sales, orders, products } = useRetail();
  const [dashboardData, setDashboardData] = useState({
    todaysSales: null,
    lowStockAlerts: [],
    activeRoutes: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch today's sales data
        const salesResponse = await apiClient.getSalesToday();
        
        // Fetch low stock alerts
        const alertsResponse = await apiClient.getInventoryAlerts();
        
        // Fetch active routes
        const routesResponse = await apiClient.getActiveRoutes();
        
        setDashboardData({
          todaysSales: salesResponse,
          lowStockAlerts: alertsResponse.alerts || [],
          activeRoutes: routesResponse.activeRoutes || 0,
        });
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
    
    // Set up polling interval (refresh every 30 seconds)
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Generate sales chart data from context
  const salesData = [
    { date: 'Mon', sales: 4200, orders: 24 },
    { date: 'Tue', sales: 3800, orders: 21 },
    { date: 'Wed', sales: 5100, orders: 32 },
    { date: 'Thu', sales: 4600, orders: 28 },
    { date: 'Fri', sales: 6200, orders: 38 },
    { date: 'Sat', sales: 7800, orders: 45 },
    { date: 'Sun', sales: 5900, orders: 35 },
  ];

  // Build payment data from today's sales
  const paymentData = dashboardData.todaysSales
    ? [
        { name: 'Cash', value: dashboardData.todaysSales.cash || 0, color: '#10b981' },
        { name: 'Card', value: dashboardData.todaysSales.card || 0, color: '#3b82f6' },
        { name: 'GCash', value: dashboardData.todaysSales.gcash || 0, color: '#8b5cf6' },
      ]
    : [];

  const lowStockProducts = dashboardData.lowStockAlerts.slice(0, 5);
  const recentSales = sales.slice(0, 5);

  if (error) {
    return (
      <div className="p-4 lg:p-8 space-y-6">
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <CardContent className="p-6">
            <p className="text-red-700 dark:text-red-400">Error loading dashboard: {error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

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
          value={isLoading ? '...' : (dashboardData.todaysSales?.total || 0).toFixed(2)}
          prefix="₱"
          growth={kpis.salesGrowth}
          icon={DollarSign}
          iconColor="bg-green-500"
        />
        <KPICard
          title="Total Orders"
          value={isLoading ? '...' : dashboardData.todaysSales?.transactionCount || 0}
          growth={kpis.ordersGrowth}
          icon={ShoppingBag}
          iconColor="bg-blue-500"
        />
        <KPICard
          title="Low Stock Items"
          value={isLoading ? '...' : dashboardData.lowStockAlerts.length}
          growth={kpis.stockAlert}
          icon={AlertTriangle}
          iconColor="bg-orange-500"
        />
        <KPICard
          title="Active Shipments"
          value={isLoading ? '...' : dashboardData.activeRoutes}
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
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="h-5 w-5 animate-spin text-gray-400" />
                </div>
              ) : lowStockProducts.length > 0 ? (
                lowStockProducts.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">{alert.productName || alert.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{alert.priority || 'High'} Priority</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-orange-600 dark:text-orange-400">{alert.currentStock || alert.stock} units</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Min: {alert.reorderPoint || alert.lowStockThreshold}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-600 dark:text-gray-400 py-4">No low stock alerts</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
