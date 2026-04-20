/**
 * FoodSync API Client
 * Handles all API calls to the backend service
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class APIClient {
  constructor(baseURL = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  /**
   * Generic fetch wrapper with error handling
   */
  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API Request Failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Sales Endpoints
  async getSalesToday() {
    return this.request('/api/sales/today');
  }

  // Inventory Endpoints
  async getInventoryAlerts() {
    return this.request('/api/inventory/alerts');
  }

  async getLowStockProducts() {
    return this.request('/api/inventory/low-stock');
  }

  // Logistics Endpoints
  async getActiveRoutes() {
    return this.request('/api/logistics/active-routes');
  }

  async createDeliveryOrder(orderData) {
    return this.request('/api/logistics/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateDeliveryStatus(orderId, status) {
    return this.request(`/api/logistics/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // Payments Endpoints
  async recordPayment(paymentData) {
    return this.request('/api/payments/record', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  async getPaymentSummary() {
    return this.request('/api/payments/summary');
  }

  // Analytics Endpoints
  async getDailyAnalytics() {
    return this.request('/api/analytics/daily');
  }

  async getAnalyticsSummary() {
    return this.request('/api/analytics/summary');
  }

  // Health Check
  async healthCheck() {
    return this.request('/health');
  }
}

export const apiClient = new APIClient();
export default apiClient;
