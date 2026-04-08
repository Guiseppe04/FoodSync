import React, { useState } from 'react';
import { useRetail } from '../context/RetailContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { DollarSign, TrendingUp, CreditCard, Smartphone } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';

// Mock hourly sales data
const hourlySalesData = [
  { hour: '9AM', cash: 320, gcash: 480 },
  { hour: '10AM', cash: 450, gcash: 620 },
  { hour: '11AM', cash: 580, gcash: 720 },
  { hour: '12PM', cash: 690, gcash: 850 },
  { hour: '1PM', cash: 520, gcash: 680 },
  { hour: '2PM', cash: 480, gcash: 590 },
  { hour: '3PM', cash: 620, gcash: 780 },
  { hour: '4PM', cash: 720, gcash: 920 },
  { hour: '5PM', cash: 850, gcash: 1020 },
];

export const Sales = () => {
  const { sales, kpis } = useRetail();
  const [timeFilter, setTimeFilter] = useState('today');

  const cashSales = sales.filter(s => s.paymentMethod === 'Cash');
  const gcashSales = sales.filter(s => s.paymentMethod === 'GCash');

  const totalCash = cashSales.reduce((sum, s) => sum + s.amount, 0);
  const totalGCash = gcashSales.reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="p-4 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Sales Monitoring</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Track transactions and payment methods in real-time</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Sales</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                  ₱{kpis.totalSales.toFixed(2)}
                </p>
                <div className="flex items-center gap-1 mt-2 text-sm text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  <span>{kpis.salesGrowth.toFixed(1)}%</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20">
                <DollarSign className="h-6 w-6 text-blue-600 dark:text-blue-400" />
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
                  ₱{totalCash.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-2">{cashSales.length} transactions</p>
              </div>
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20">
                <CreditCard className="h-6 w-6 text-green-600 dark:text-green-400" />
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
                  ₱{totalGCash.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-2">{gcashSales.length} transactions</p>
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
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg. Transaction</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                  ₱{(kpis.totalSales / sales.length || 0).toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-2">{sales.length} total</p>
              </div>
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20">
                <DollarSign className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Card>
        <CardHeader>
          <CardTitle>Sales by Payment Method (Hourly)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={hourlySalesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="hour" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Legend />
              <Bar dataKey="cash" fill="#10b981" name="Cash" radius={[4, 4, 0, 0]} />
              <Bar dataKey="gcash" fill="#3b82f6" name="GCash" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Desktop Table */}
          <div className="hidden lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Date &amp; Time</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.slice(0, 10).map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">{sale.id}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{sale.timestamp.toLocaleDateString()}</p>
                        <p className="text-sm text-gray-500">{sale.timestamp.toLocaleTimeString()}</p>
                      </div>
                    </TableCell>
                    <TableCell>{sale.items}</TableCell>
                    <TableCell>
                      <Badge variant={sale.paymentMethod === 'GCash' ? 'default' : 'secondary'}>
                        {sale.paymentMethod}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-bold">₱{sale.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={sale.status === 'completed' ? 'default' : sale.status === 'refunded' ? 'destructive' : 'secondary'}>
                        {sale.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden space-y-3">
            {sales.slice(0, 10).map((sale) => (
              <Card key={sale.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{sale.id}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {sale.timestamp.toLocaleString()}
                      </p>
                    </div>
                    <Badge variant={sale.status === 'completed' ? 'default' : 'destructive'}>
                      {sale.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant={sale.paymentMethod === 'GCash' ? 'default' : 'secondary'}>
                        {sale.paymentMethod}
                      </Badge>
                      <span className="text-sm text-gray-600">{sale.items} items</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      ₱{sale.amount.toFixed(2)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
