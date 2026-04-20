import React, { useState, useEffect } from 'react';
import { useRetail } from '../context/RetailContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Package, Truck, CheckCircle, XCircle, Clock, MapPin, Loader } from 'lucide-react';
import { Progress } from '../components/ui/progress';
import apiClient from '../services/api';

const getStatusIcon = (status) => {
  switch (status) {
    case 'pending': return <Clock className="h-5 w-5 text-yellow-500" />;
    case 'processing': return <Package className="h-5 w-5 text-blue-500" />;
    case 'shipped': return <Truck className="h-5 w-5 text-purple-500" />;
    case 'delivered': return <CheckCircle className="h-5 w-5 text-green-500" />;
    case 'cancelled': return <XCircle className="h-5 w-5 text-red-500" />;
    default: return <Clock className="h-5 w-5 text-gray-500" />;
  }
};

const getStatusVariant = (status) => {
  switch (status) {
    case 'pending': return 'secondary';
    case 'processing': return 'default';
    case 'shipped': return 'default';
    case 'delivered': return 'default';
    case 'cancelled': return 'destructive';
    default: return 'outline';
  }
};

const getStatusProgress = (status) => {
  switch (status) {
    case 'pending': return 20;
    case 'processing': return 40;
    case 'shipped': return 70;
    case 'delivered': return 100;
    case 'cancelled': return 0;
    default: return 0;
  }
};

export const Logistics = () => {
  const { orders } = useRetail();
  const [logisticsData, setLogisticsData] = useState({
    activeRoutes: [],
    orders: orders || [],
  });
  const [selectedOrder, setSelectedOrder] = useState(orders?.[0] || null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLogisticsData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch active routes/orders
        const routesResponse = await apiClient.getActiveRoutes();
        
        setLogisticsData({
          activeRoutes: routesResponse.orders || [],
          orders: routesResponse.orders || orders || [],
        });
        
        // Set first order as selected
        if (routesResponse.orders && routesResponse.orders.length > 0 && !selectedOrder) {
          setSelectedOrder(routesResponse.orders[0]);
        }
      } catch (err) {
        console.error('Failed to fetch logistics data:', err);
        setError(err.message);
        // Fallback to context data
        setLogisticsData({
          activeRoutes: orders || [],
          orders: orders || [],
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogisticsData();
    
    // Set up polling interval (refresh every 300 seconds = 5 minutes)
    const interval = setInterval(fetchLogisticsData, 300000);
    return () => clearInterval(interval);
  }, [orders, selectedOrder]);

  const statusCounts = {
    pending: logisticsData.orders.filter(o => o.status === 'pending').length,
    processing: logisticsData.orders.filter(o => o.status === 'processing').length,
    shipped: logisticsData.orders.filter(o => o.status === 'shipped').length,
    delivered: logisticsData.orders.filter(o => o.status === 'delivered').length,
  };

  const timeline = selectedOrder ? [
    { status: 'pending', label: 'Order Placed', completed: true },
    { status: 'processing', label: 'Processing', completed: selectedOrder.status !== 'pending' },
    { status: 'shipped', label: 'Shipped', completed: selectedOrder.status === 'shipped' || selectedOrder.status === 'delivered' },
    { status: 'delivered', label: 'Delivered', completed: selectedOrder.status === 'delivered' },
  ] : [];

  if (error) {
    return (
      <div className="p-4 lg:p-8 space-y-6">
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <CardContent className="p-6">
            <p className="text-red-700 dark:text-red-400">Error loading logistics: {error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Logistics &amp; Tracking</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor orders and delivery status</p>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{isLoading ? '...' : statusCounts.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Package className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Processing</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{isLoading ? '...' : statusCounts.processing}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Truck className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Shipped</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{isLoading ? '...' : statusCounts.shipped}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Delivered</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{isLoading ? '...' : statusCounts.delivered}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content - Split View on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Active Orders</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : (
              <div className="max-h-[600px] overflow-y-auto">
                {logisticsData.orders.map((order, index) => (
                  <div key={order.id}>
                    <div
                      className={`p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                        selectedOrder?.id === order.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                      }`}
                      onClick={() => setSelectedOrder(order)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white">{order.id}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{order.customer || order.customerName}</p>
                        </div>
                        {getStatusIcon(order.status)}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                        <span className="text-sm font-bold text-gray-900 dark:text-white">₱{(order.total || 0).toFixed(2)}</span>
                      </div>
                    </div>
                    {index < logisticsData.orders.length - 1 && <Separator />}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Details & Timeline */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Order Details - {selectedOrder?.id}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Order Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Customer</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedOrder?.customer}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Amount</p>
                <p className="font-bold text-lg text-gray-900 dark:text-white">₱{selectedOrder?.total.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Order Date</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedOrder?.createdAt.toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Est. Delivery</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedOrder?.estimatedDelivery.toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Items</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedOrder?.items} items</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Tracking Number</p>
                <p className="font-mono text-sm font-medium text-blue-600 dark:text-blue-400">{selectedOrder?.trackingNumber}</p>
              </div>
            </div>

            <Separator />

            {/* Progress Bar */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Delivery Progress</p>
                <Badge variant={getStatusVariant(selectedOrder?.status || '')}>{selectedOrder?.status}</Badge>
              </div>
              <Progress value={getStatusProgress(selectedOrder?.status || '')} className="h-2" />
            </div>

            <Separator />

            {/* Timeline - Desktop */}
            <div className="hidden lg:block">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Order Timeline</h3>
              <div className="space-y-4">
                {timeline.map((item, index) => (
                  <div key={item.status} className="flex items-start gap-4">
                    <div className="relative">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                        item.completed
                          ? 'border-blue-500 bg-blue-500 text-white'
                          : 'border-gray-300 bg-white text-gray-400 dark:bg-gray-800 dark:border-gray-600'
                      }`}>
                        {getStatusIcon(item.status)}
                      </div>
                      {index < timeline.length - 1 && (
                        <div className={`absolute left-5 top-10 h-12 w-0.5 ${
                          item.completed ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                        }`} />
                      )}
                    </div>
                    <div className="flex-1 pt-2">
                      <p className={`font-medium ${item.completed ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                        {item.label}
                      </p>
                      {item.completed && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {selectedOrder?.createdAt.toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline - Mobile Horizontal */}
            <div className="lg:hidden">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Order Timeline</h3>
              <div className="flex justify-between items-start overflow-x-auto pb-4">
                {timeline.map((item, index) => (
                  <div key={item.status} className="flex flex-col items-center min-w-[80px]">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                      item.completed
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : 'border-gray-300 bg-white text-gray-400 dark:bg-gray-800'
                    }`}>
                      {getStatusIcon(item.status)}
                    </div>
                    <p className={`text-xs text-center mt-2 ${item.completed ? 'font-medium' : 'text-gray-500'}`}>
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
