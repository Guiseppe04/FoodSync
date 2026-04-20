import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle2, XCircle, Clock, Eye } from 'lucide-react';

const PaymentsView = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchPayments();
    // Refresh every minute
    const interval = setInterval(fetchPayments, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchPayments = async () => {
    try {
      // Mock data since we'd need to implement the payments list endpoint
      const mockTransactions = [
        {
          id: 1,
          payment_intent_id: 'pi_abc123',
          amount: 2500,
          status: 'succeeded',
          payment_method: 'gcash',
          reference_number: 'TXN001',
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          payment_intent_id: 'pi_def456',
          amount: 1850,
          status: 'pending',
          payment_method: 'card',
          reference_number: 'TXN002',
          created_at: new Date(Date.now() - 300000).toISOString()
        },
        {
          id: 3,
          payment_intent_id: 'pi_ghi789',
          amount: 4200,
          status: 'succeeded',
          payment_method: 'maya',
          reference_number: 'TXN003',
          created_at: new Date(Date.now() - 600000).toISOString()
        }
      ];
      setTransactions(mockTransactions);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'succeeded':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'succeeded':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'card':
        return '💳';
      case 'gcash':
        return '📱';
      case 'maya':
        return '💰';
      default:
        return '💵';
    }
  };

  const filteredTransactions = filter === 'all' 
    ? transactions 
    : transactions.filter(t => t.status === filter);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">Payment Transactions</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <MetricCard
          label="Total Transactions"
          value={transactions.length}
          icon={<CreditCard className="w-8 h-8 text-blue-600" />}
        />
        <MetricCard
          label="Successful"
          value={transactions.filter(t => t.status === 'succeeded').length}
          icon={<CheckCircle2 className="w-8 h-8 text-green-600" />}
        />
        <MetricCard
          label="Pending"
          value={transactions.filter(t => t.status === 'pending').length}
          icon={<Clock className="w-8 h-8 text-yellow-600" />}
        />
        <MetricCard
          label="Total Amount"
          value={`₱${transactions.reduce((sum, t) => sum + t.amount, 0).toFixed(2)}`}
          icon={<CreditCard className="w-8 h-8 text-purple-600" />}
        />
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-semibold ${
            filter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('succeeded')}
          className={`px-4 py-2 rounded-lg font-semibold ${
            filter === 'succeeded'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300'
          }`}
        >
          Successful
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`px-4 py-2 rounded-lg font-semibold ${
            filter === 'pending'
              ? 'bg-yellow-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setFilter('failed')}
          className={`px-4 py-2 rounded-lg font-semibold ${
            filter === 'failed'
              ? 'bg-red-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300'
          }`}
        >
          Failed
        </button>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-2xl font-semibold">Recent Transactions</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Reference #</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Amount</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Method</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Date/Time</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-mono font-medium">
                    {transaction.reference_number}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold">
                    ₱{transaction.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="flex items-center gap-2">
                      {getPaymentMethodIcon(transaction.payment_method)}
                      {transaction.payment_method.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center w-fit gap-1 ${getStatusColor(transaction.status)}`}>
                      {getStatusIcon(transaction.status)}
                      {transaction.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(transaction.created_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button className="text-blue-600 hover:underline font-semibold flex items-center gap-1">
                      <Eye className="w-4 h-4" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ label, value, icon }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-600 text-sm">{label}</p>
        <p className="text-2xl font-bold mt-2">{value}</p>
      </div>
      {icon}
    </div>
  </div>
);

export default PaymentsView;
