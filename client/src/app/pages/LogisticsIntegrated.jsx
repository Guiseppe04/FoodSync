import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

const LogisticsView = () => {
  const [activeRoutes, setActiveRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogisticsData();
    // Refresh every 5 minutes
    const interval = setInterval(fetchLogisticsData, 300000);
    return () => clearInterval(interval);
  }, []);

  const fetchLogisticsData = async () => {
    try {
      const response = await fetch('/api/logistics/active-routes');
      if (response.ok) {
        const data = await response.json();
        setActiveRoutes(data);
      }
    } catch (error) {
      console.error('Error fetching logistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'in_transit':
        return 'bg-blue-100 text-blue-800';
      case 'assigned':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle2 className="w-5 h-5" />;
      case 'in_transit':
        return <Truck className="w-5 h-5" />;
      case 'assigned':
        return <Clock className="w-5 h-5" />;
      default:
        return <AlertCircle className="w-5 h-5" />;
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">Logistics Tracker</h1>

      {/* Active Deliveries Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <SummaryCard
          label="In Transit"
          value={activeRoutes.filter(r => r.delivery_status === 'in_transit').length}
          icon={<Truck className="w-8 h-8 text-blue-600" />}
        />
        <SummaryCard
          label="Assigned"
          value={activeRoutes.filter(r => r.delivery_status === 'assigned').length}
          icon={<Clock className="w-8 h-8 text-yellow-600" />}
        />
        <SummaryCard
          label="Pending"
          value={activeRoutes.filter(r => r.delivery_status === 'pending').length}
          icon={<AlertCircle className="w-8 h-8 text-red-600" />}
        />
        <SummaryCard
          label="Total Routes"
          value={activeRoutes.length}
          icon={<MapPin className="w-8 h-8 text-purple-600" />}
        />
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-2xl font-semibold">Active Deliveries</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Order #</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Destination</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Driver</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Vehicle</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Value</th>
              </tr>
            </thead>
            <tbody>
              {activeRoutes.map((route) => (
                <tr key={route.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium">{route.order_number}</td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                      {route.destination_address}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{route.log_driver?.driver_name}</td>
                  <td className="px-6 py-4 text-sm">{route.log_vehicle?.license_plate}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center w-fit gap-1 ${getStatusColor(route.delivery_status)}`}>
                      {getStatusIcon(route.delivery_status)}
                      {route.delivery_status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">₱{route.goods_value?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const SummaryCard = ({ label, value, icon }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-600 text-sm">{label}</p>
        <p className="text-3xl font-bold mt-2">{value}</p>
      </div>
      {icon}
    </div>
  </div>
);

export default LogisticsView;
