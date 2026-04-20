import React, { useState, useEffect } from 'react';
import { useRetail } from '../context/RetailContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Search, Package, AlertCircle, Filter, Loader } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import apiClient from '../services/api';

export const Inventory = () => {
  const { products } = useRetail();
  const [inventoryData, setInventoryData] = useState({
    alerts: [],
    lowStock: [],
    products: [],
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStock, setFilterStock] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInventoryData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch alerts and low stock products
        const alertsResponse = await apiClient.getInventoryAlerts();
        const lowStockResponse = await apiClient.getLowStockProducts();
        
        setInventoryData({
          alerts: alertsResponse.alerts || [],
          lowStock: lowStockResponse.products || [],
          products: products, // Use context products as fallback
        });
      } catch (err) {
        console.error('Failed to fetch inventory data:', err);
        setError(err.message);
        // Use fallback data from context
        setInventoryData({
          alerts: [],
          lowStock: products.filter(p => p.stock <= p.lowStockThreshold),
          products: products,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchInventoryData();
    
    // Set up polling interval (refresh every 120 seconds)
    const interval = setInterval(fetchInventoryData, 120000);
    return () => clearInterval(interval);
  }, [products]);

  const categories = Array.from(new Set(inventoryData.products.map(p => p.category)));

  const filteredProducts = inventoryData.products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;

    const matchesStock =
      filterStock === 'all' ||
      (filterStock === 'low' && product.stock <= product.lowStockThreshold) ||
      (filterStock === 'normal' && product.stock > product.lowStockThreshold);

    return matchesSearch && matchesCategory && matchesStock;
  });

  const getStockStatus = (product) => {
    if (product.stock === 0) return { label: 'Out of Stock', variant: 'destructive', color: 'text-red-600' };
    if (product.stock <= product.lowStockThreshold) return { label: 'Low Stock', variant: 'warning', color: 'text-orange-600' };
    return { label: 'In Stock', variant: 'default', color: 'text-green-600' };
  };

  if (error) {
    return (
      <div className="p-4 lg:p-8 space-y-6">
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <CardContent className="p-6">
            <p className="text-red-700 dark:text-red-400">Error loading inventory: {error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalProducts = inventoryData.products.length;
  const inStockCount = inventoryData.products.filter(p => p.stock > p.lowStockThreshold).length;
  const lowStockCount = inventoryData.products.filter(p => p.stock <= p.lowStockThreshold && p.stock > 0).length;
  const outOfStockCount = inventoryData.products.filter(p => p.stock === 0).length;

  return (
    <div className="p-4 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Inventory Management</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor and manage your product stock levels</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Products</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{isLoading ? '...' : totalProducts}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Package className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">In Stock</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{isLoading ? '...' : inStockCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Low Stock</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{isLoading ? '...' : lowStockCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Out of Stock</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{isLoading ? '...' : outOfStockCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStock} onValueChange={setFilterStock}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Stock Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock</SelectItem>
                <SelectItem value="normal">In Stock</SelectItem>
                <SelectItem value="low">Low Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Desktop Table View */}
      <Card className="hidden lg:block">
        <CardHeader>
          <CardTitle>Product List ({filteredProducts.length} items)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => {
                const status = getStockStatus(product);
                return (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.sku}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{product.category}</Badge>
                    </TableCell>
                    <TableCell className={status.color}>
                      <span className="font-bold">{product.stock}</span>
                      <span className="text-xs text-gray-500 ml-1">/ {product.lowStockThreshold}</span>
                    </TableCell>
                    <TableCell>{product.location}</TableCell>
                    <TableCell className="text-sm text-gray-600">{product.supplier}</TableCell>
                    <TableCell className="font-medium">₱{product.price.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Mobile List View */}
      <div className="lg:hidden space-y-3">
        {filteredProducts.map((product) => {
          const status = getStockStatus(product);
          return (
            <Card key={product.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">{product.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">SKU: {product.sku}</p>
                  </div>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Stock</p>
                    <p className={`font-bold ${status.color}`}>{product.stock} units</p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Price</p>
                    <p className="font-bold text-gray-900 dark:text-white">₱{product.price.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Location</p>
                    <p className="font-medium text-gray-900 dark:text-white">{product.location}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">Category</p>
                    <Badge variant="outline" className="mt-1">{product.category}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
