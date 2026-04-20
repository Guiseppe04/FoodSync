import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, DollarSign, ShoppingCart, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const [todaysSales, setTodaysSales] = useState(null);
  const [weeklyAnalytics, setWeeklyAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [salesRes, analyticsRes] = await Promise.all([
        fetch('/api/sales/today'),
        fetch('/api/analytics/daily?from=2024-01-01&to=2024-01-31')
      ]);

      if (salesRes.ok) {
        const salesData = await salesRes.json();
        setTodaysSales(salesData);
      }

      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setWeeklyAnalytics(analyticsData);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  const paymentData = todaysSales ? [
    { name: 'Cash', value: todaysSales.cash_sales || 0 },
    { name: 'Card', value: todaysSales.card_sales || 0 },
    { name: 'GCash', value: todaysSales.gcash_sales || 0 },
    { name: 'Maya', value: todaysSales.maya_sales || 0 }
  ] : [];

  const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B'];

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">Sales Dashboard</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <KPICard
          icon={<DollarSign className="w-8 h-8 text-blue-600" />}
          label="Total Sales"
          value={`₱${(todaysSales?.total_sales || 0).toFixed(2)}`}
          trend="+12.5%"
        />
        <KPICard
          icon={<ShoppingCart className="w-8 h-8 text-green-600" />}
          label="Transactions"
          value={todaysSales?.total_transactions || 0}
          trend="+8.2%"
        />
        <KPICard
          icon={<TrendingUp className="w-8 h-8 text-purple-600" />}
          label="Avg Ticket"
          value={`₱${(todaysSales?.average_ticket_value || 0).toFixed(2)}`}
          trend="+5.1%"
        />
        <KPICard
          icon={<AlertCircle className="w-8 h-8 text-red-600" />}
          label="Discounts"
          value={`₱${(todaysSales?.total_discount || 0).toFixed(2)}`}
          trend="-2.3%"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Payment Breakdown */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Payment Methods</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={paymentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ₱${value.toFixed(0)}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {paymentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `₱${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly Trend */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Weekly Sales Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyAnalytics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="summary_date" />
              <YAxis />
              <Tooltip formatter={(value) => `₱${value.toFixed(2)}`} />
              <Legend />
              <Line type="monotone" dataKey="total_sales" stroke="#3B82F6" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar Chart - Top Metrics */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Performance Overview</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={weeklyAnalytics}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="summary_date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="total_sales" fill="#3B82F6" />
            <Bar dataKey="total_discount" fill="#EF4444" />
            <Bar dataKey="total_tax" fill="#10B981" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const KPICard = ({ icon, label, value, trend }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-600 text-sm">{label}</p>
        <p className="text-2xl font-bold mt-2">{value}</p>
        <p className="text-sm text-green-600 mt-2">{trend}</p>
      </div>
      {icon}
    </div>
  </div>
);

export default Dashboard;
