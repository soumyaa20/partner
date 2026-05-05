import { apiClient } from './apiClient';

export const partnerService = {

  // Get available (pending) orders for partner to accept
  async getOrders() {
    try {
      const data = await apiClient('/api/orders/');
      return data;
    } catch (error) {
      console.error("ERROR fetching orders:", error);
      return [];
    }
  },
   
  // Accept an order
  async acceptOrder(orderId: number) {
    try {
      return await apiClient(`/api/orders/${orderId}/assign/`, {
        method: "POST",
      });
    } catch (error) {
      console.error("ERROR accepting order:", error);
    }
  },

  // Reject an order
  async rejectOrder(orderId: number) {
    try {
      return await apiClient(`/api/orders/${orderId}/reject/`, {
        method: "POST",
      });
    } catch (error) {
      console.error("ERROR rejecting order:", error);
    }
  },

  // Get assigned (active) orders for current partner
  async getMyOrders() {
    try {
      const data = await apiClient('/api/orders/assigned/');
      return data;
    } catch (error) {
      console.error("ERROR fetching my orders:", error);
      return [];
    }
  },

  // Get order history (completed or cancelled)
  async getOrderHistory(status: 'completed' | 'cancelled') {
    try {
      const data = await apiClient(`/api/orders/history/?status=${status}`);
      return data;
    } catch (error) {
      console.error("ERROR fetching order history:", error);
      return [];
    }
  },

  // Get partner profile
  async getProfile() {
    try {
      const data = await apiClient('/api/partners/profile/');
      return data;
    } catch (error) {
      console.error("ERROR fetching profile:", error);
      return null;
    }
  },

  // Update partner profile
  async updateProfile(data: Record<string, any>) {
    try {
      return await apiClient('/api/partners/profile/', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error("ERROR updating profile:", error);
      throw error;
    }
  },

  // Update vehicle details
  async updateVehicle(data: Record<string, any>) {
    try {
      return await apiClient('/api/partners/vehicle/', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error("ERROR updating vehicle:", error);
      throw error;
    }
  },
};