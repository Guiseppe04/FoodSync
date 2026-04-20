import React, { useState, useEffect } from 'react';
import { AlertTriangle, Package, AlertCircle } from 'lucide-react';

const InventoryView = () => {
  const [alerts, setAlerts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInventoryData();
    // Refresh every 2 minutes
    const interval = setInterval(fetchInventoryData, 120000);
    return () => clearInterval(interval);
  }, []);

  const fetchInventoryData = async () => {
    try {
      const [alertsRes, lowStockRes] = await Promise.all([
        fetch('/api/inventory/alerts'),
        fetch('/api/inventory/low-stock')
      ]);

      if (alertsRes.ok) {
        const data = await alertsRes.json();
        setAlerts(data);
      }

      if (lowStockRes.ok) {
        const data = await lowStockRes.json();
        setLowStock(data);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAlertColor = (alertType) => {
    switch (alertType) {
      case 'critical':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'high':
        return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      default:
        return 'bg-blue-100 border-blue-300 text-blue-800';
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">Inventory Management</h1>

      {/* Active Alerts */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <AlertTriangle className="w-6 h-6 text-red-600 mr-2" />
          <h2 className="text-2xl font-semibold">Active Alerts ({alerts.length})</h2>
        </div>
        
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 border-l-4 rounded flex justify-between items-center ${getAlertColor(alert.priority)}`}
            >
              <div className="flex-1">
                <p className="font-semibold">{alert.inv_product?.product_name}</p>
                <p className="text-sm mt-1">
                  {alert.alert_type === 'low_stock' && `Low stock: ${alert.current_level} units`}
                  {alert.alert_type === 'out_of_stock' && `Out of stock`}
                  {alert.alert_type === 'overstock' && `Overstock: ${alert.current_level} units`}
                </p>
              </div>
              <span className="px-3 py-1 bg-white bg-opacity-50 rounded-full text-sm font-semibold">
                {alert.priority.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Low Stock Products */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <div className="flex items-center">
            <Package className="w-6 h-6 text-blue-600 mr-2" />
            <h2 className="text-2xl font-semibold">Low Stock Products</h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Product</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Current</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Minimum</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Action</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((product) => (
                <tr key={product.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium">{product.product_name}</td>
                  <td className="px-6 py-4 text-sm">{product.current_quantity}</td>
                  <td className="px-6 py-4 text-sm">{product.minimum_quantity}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      product.current_quantity === 0 
                        ? 'bg-red-100 text-red-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}>
                      {product.current_quantity === 0 ? 'OUT OF STOCK' : 'LOW'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button className="text-blue-600 hover:underline font-semibold">Reorder</button>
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

export default InventoryView;
