import React, { createContext, useContext, useState, useEffect } from 'react';

const RetailContext = createContext(undefined);

// Mock data generators
const generateProducts = () => [
  { id: 'P001', name: 'Wireless Mouse', sku: 'WM-001', stock: 45, location: 'Warehouse A', supplier: 'Tech Supplies Co.', price: 29.99, category: 'Electronics', lowStockThreshold: 20 },
  { id: 'P002', name: 'USB-C Cable', sku: 'UC-002', stock: 15, location: 'Warehouse A', supplier: 'Tech Supplies Co.', price: 12.99, category: 'Electronics', lowStockThreshold: 20 },
  { id: 'P003', name: 'Laptop Stand', sku: 'LS-003', stock: 78, location: 'Warehouse B', supplier: 'Office Depot', price: 49.99, category: 'Accessories', lowStockThreshold: 15 },
  { id: 'P004', name: 'Mechanical Keyboard', sku: 'MK-004', stock: 32, location: 'Warehouse A', supplier: 'Tech Supplies Co.', price: 89.99, category: 'Electronics', lowStockThreshold: 10 },
  { id: 'P005', name: 'Monitor 27"', sku: 'MN-005', stock: 8, location: 'Warehouse C', supplier: 'Display World', price: 299.99, category: 'Electronics', lowStockThreshold: 10 },
  { id: 'P006', name: 'Desk Lamp', sku: 'DL-006', stock: 56, location: 'Warehouse B', supplier: 'Office Depot', price: 34.99, category: 'Lighting', lowStockThreshold: 25 },
  { id: 'P007', name: 'Notebook Set', sku: 'NB-007', stock: 120, location: 'Warehouse A', supplier: 'Stationery Plus', price: 15.99, category: 'Stationery', lowStockThreshold: 50 },
  { id: 'P008', name: 'Wireless Headphones', sku: 'WH-008', stock: 5, location: 'Warehouse C', supplier: 'Audio Tech', price: 149.99, category: 'Electronics', lowStockThreshold: 15 },
];

const generateSales = () => {
  const now = new Date();
  return Array.from({ length: 20 }, (_, i) => ({
    id: `S${String(i + 1).padStart(4, '0')}`,
    timestamp: new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000),
    amount: Math.random() * 500 + 50,
    paymentMethod: Math.random() > 0.4 ? 'GCash' : 'Cash',
    items: Math.floor(Math.random() * 5) + 1,
    status: Math.random() > 0.9 ? 'refunded' : 'completed',
  }));
};

const generateOrders = () => {
  const now = new Date();
  const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  return Array.from({ length: 15 }, (_, i) => ({
    id: `ORD${String(i + 1).padStart(5, '0')}`,
    customer: `Customer ${i + 1}`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    items: Math.floor(Math.random() * 8) + 1,
    total: Math.random() * 1000 + 100,
    createdAt: new Date(now.getTime() - Math.random() * 10 * 24 * 60 * 60 * 1000),
    estimatedDelivery: new Date(now.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000),
    trackingNumber: `TRK${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
  }));
};

const calculateKPIs = (sales, products, orders) => {
  const totalSales = sales.reduce((sum, sale) => sum + sale.amount, 0);
  const lowStockItems = products.filter(p => p.stock <= p.lowStockThreshold).length;
  const activeShipments = orders.filter(o => o.status === 'shipped' || o.status === 'processing').length;

  return {
    totalSales,
    salesGrowth: Math.random() * 20 - 5,
    totalOrders: orders.length,
    ordersGrowth: Math.random() * 15 - 3,
    lowStockItems,
    stockAlert: lowStockItems,
    activeShipments,
    shipmentsGrowth: Math.random() * 10 - 2,
  };
};

export const RetailProvider = ({ children }) => {
  const [products] = useState(generateProducts());
  const [sales, setSales] = useState(generateSales());
  const [orders, setOrders] = useState(generateOrders());
  const [kpis, setKpis] = useState(() => calculateKPIs(sales, products, orders));
  const [isRealTimeEnabled, setIsRealTimeEnabled] = useState(true);

  const refreshData = () => {
    const newSales = generateSales();
    const newOrders = generateOrders();
    setSales(newSales);
    setOrders(newOrders);
    setKpis(calculateKPIs(newSales, products, newOrders));
  };

  const toggleRealTime = () => {
    setIsRealTimeEnabled(prev => !prev);
  };

  // Simulate real-time updates
  useEffect(() => {
    if (!isRealTimeEnabled) return;

    const interval = setInterval(() => {
      if (Math.random() > 0.5) {
        const newSale = {
          id: `S${String(sales.length + 1).padStart(4, '0')}`,
          timestamp: new Date(),
          amount: Math.random() * 500 + 50,
          paymentMethod: Math.random() > 0.4 ? 'GCash' : 'Cash',
          items: Math.floor(Math.random() * 5) + 1,
          status: 'completed',
        };
        setSales(prev => [newSale, ...prev].slice(0, 20));
      }

      setKpis(prev => ({
        ...prev,
        totalSales: prev.totalSales + Math.random() * 100,
        salesGrowth: Math.random() * 20 - 5,
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, [isRealTimeEnabled, sales.length]);

  return (
    <RetailContext.Provider
      value={{
        products,
        sales,
        orders,
        kpis,
        isRealTimeEnabled,
        toggleRealTime,
        refreshData,
      }}
    >
      {children}
    </RetailContext.Provider>
  );
};

export const useRetail = () => {
  const context = useContext(RetailContext);
  if (!context) {
    throw new Error('useRetail must be used within RetailProvider');
  }
  return context;
};
