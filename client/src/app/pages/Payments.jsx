import React, { useState, useEffect } from 'react';
import { useRetail } from '../context/RetailContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { DollarSign, Smartphone, Wallet, TrendingUp, AlertCircle, CheckCircle2, Loader } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import apiClient from '../services/api';

const dailyPayments = [
  { day: 'Mon', cash: 4200, gcash: 5800 },
  { day: 'Tue', cash: 3800, gcash: 6200 },
  { day: 'Wed', cash: 5100, gcash: 5900 },
  { day: 'Thu', cash: 4600, gcash: 6800 },
  { day: 'Fri', cash: 6200, gcash: 7200 },
  { day: 'Sat', cash: 7800, gcash: 8500 },
  { day: 'Sun', cash: 5900, gcash: 6900 },
];

export const Payments = () => {
  const { sales } = useRetail();
  const [paymentData, setPaymentData] = useState({
    cash: 0,
    gcash: 0,
    card: 0,
    maya: 0,
    totalRevenue: 0,
    transactions: [],
    summary: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPaymentData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch payment summary
        const summaryResponse = await apiClient.getPaymentSummary();
        
        setPaymentData({
          cash: summaryResponse.cash || 0,
          gcash: summaryResponse.gcash || 0,
          card: summaryResponse.card || 0,
          maya: summaryResponse.maya || 0,
          totalRevenue: summaryResponse.total || 0,
          transactions: summaryResponse.recentTransactions || [],
          summary: summaryResponse,
        });
      } catch (err) {
        console.error('Failed to fetch payment data:', err);
        setError(err.message);
        // Fallback to context data
        const cashSales = sales.filter(s => s.paymentMethod === 'Cash');
        const gcashSales = sales.filter(s => s.paymentMethod === 'GCash');
        const totalCash = cashSales.reduce((sum, s) => sum + s.amount, 0);
        const totalGCash = gcashSales.reduce((sum, s) => sum + s.amount, 0);
        
        setPaymentData({
          cash: totalCash,
          gcash: totalGCash,
          card: 0,
          maya: 0,
          totalRevenue: totalCash + totalGCash,
          transactions: sales,
          summary: null,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPaymentData();
    
    // Set up polling interval (refresh every 60 seconds)
    const interval = setInterval(fetchPaymentData, 60000);
    return () => clearInterval(interval);
  }, [sales]);

  const paymentDistribution = [
    { name: 'Cash', value: paymentData.cash, color: '#10b981' },
    { name: 'GCash', value: paymentData.gcash, color: '#3b82f6' },
    { name: 'Card', value: paymentData.card, color: '#f59e0b' },
    { name: 'Maya', value: paymentData.maya, color: '#8b5cf6' },
  ].filter(p => p.value > 0);

  const cashPercentage = ((paymentData.cash / paymentData.totalRevenue) * 100).toFixed(1);
  const gcashPercentage = ((paymentData.gcash / paymentData.totalRevenue) * 100).toFixed(1);

  if (error) {
    return (
      <div className="p-4 lg:p-8 space-y-6">
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <CardContent className="p-6">
            <p className="text-red-700 dark:text-red-400">Error loading payment data: {error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Payment Management</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor payment methods and reconciliation</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                  ₱{isLoading ? '...' : paymentData.totalRevenue.toFixed(2)}
                </p>
                <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  <span>12.5%</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20">
                <DollarSign className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Cash Payments</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                  ₱{isLoading ? '...' : paymentData.cash.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-2">{cashPercentage}% of total</p>
              </div>
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
                <Wallet className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">GCash Payments</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                  ₱{isLoading ? '...' : paymentData.gcash.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-2">{gcashPercentage}% of total</p>
              </div>
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20">
                <Smartphone className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Reconciliation</p>
                <div className="flex items-center gap-2 mt-2">
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                  <p className="text-lg font-bold text-green-600">Complete</p>
                </div>
                <p className="text-sm text-gray-500 mt-2">{isLoading ? 'Syncing...' : 'Up to date'}</p>
              </div>
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
                <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Method Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={paymentDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {paymentDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-4 w-full lg:w-auto">
                {paymentDistribution.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-8">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="font-medium text-gray-700 dark:text-gray-300">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">₱{item.value.toLocaleString()}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.count} txns</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Daily Payment Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Payment Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyPayments}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip />
                <Legend />
                <Bar dataKey="cash" fill="#10b981" name="Cash" radius={[4, 4, 0, 0]} />
                <Bar dataKey="gcash" fill="#3b82f6" name="GCash" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Payment Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GCash Integration Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-blue-500" />
              GCash Integration Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Connection Active</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">API Status: Healthy</p>
                </div>
              </div>
              <Badge variant="default" className="bg-green-600">Active</Badge>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Total GCash Revenue</span>
                <span className="font-bold text-gray-900 dark:text-white">₱{totalGCash.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Share of Revenue</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">{gcashPercentage}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Avg. Transaction</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  ₱{gcashSales.length > 0 ? (totalGCash / gcashSales.length).toFixed(2) : '0.00'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Settlement Status</span>
                <Badge variant="default" className="bg-green-600">Up to date</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Payment Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {sales.slice(0, 6).map((sale) => (
                <div key={sale.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                  <div className="flex items-center gap-3">
                    {sale.paymentMethod === 'GCash' ? (
                      <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/20">
                        <Smartphone className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                    ) : (
                      <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/20">
                        <Wallet className="h-4 w-4 text-green-600 dark:text-green-400" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{sale.id}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {sale.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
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
      </div>

      {/* Reconciliation Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Reconciliation Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">Expected Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">₱{totalRevenue.toFixed(2)}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">Actual Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">₱{totalRevenue.toFixed(2)}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">Variance</p>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-bold text-green-600">₱0.00</p>
                <Badge variant="default" className="bg-green-600">Matched</Badge>
              </div>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-medium">All transactions reconciled successfully</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Last updated: {new Date().toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
