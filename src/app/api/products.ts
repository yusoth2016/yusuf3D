import { projectId } from '../../../utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-50e9b341`;

export interface Product {
  id: string;
  title: string;
  price: number;
  image: string;
  seller: string;
  category: string;
  likes: number;
}

export const productsAPI = {
  async getAll(): Promise<Product[]> {
    try {
      const response = await fetch(`${API_BASE}/products`);
      const data = await response.json();
      return data.products || [];
    } catch (error) {
      console.error('Failed to fetch products:', error);
      return [];
    }
  },

  async create(product: Product): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      const data = await response.json();
      return data.success || false;
    } catch (error) {
      console.error('Failed to create product:', error);
      return false;
    }
  },

  async update(id: string, updates: Partial<Product>): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await response.json();
      return data.success || false;
    } catch (error) {
      console.error('Failed to update product:', error);
      return false;
    }
  },

  async delete(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/products/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      return data.success || false;
    } catch (error) {
      console.error('Failed to delete product:', error);
      return false;
    }
  },
};
