import { apiClient } from './apiClient';

// Fetch all pricing grouped by category
export const fetchPrices = async () => {
  try {
    const data = await apiClient('/api/pricing/partner/me/');
    return data;
  } catch (error) {
    console.error("Failed to fetch prices:", error);
    return [];
  }
};
