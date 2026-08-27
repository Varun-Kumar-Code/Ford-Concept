import type { Accessory, AccessoryInput, Car, ProductInput } from '../types/inventory';

const configuredApiUrl = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : 'https://ford-lilac.vercel.app/api')).replace(/\/$/, '');
const API_URL = configuredApiUrl.endsWith('/api') ? configuredApiUrl : `${configuredApiUrl}/api`;

const request = async <T>(path: string, options?: RequestInit): Promise<T> => {
  let response: Response;
  try {
    const headers = new Headers(options?.headers);
    if (options?.body) headers.set('Content-Type', 'application/json');
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(`Inventory API unavailable at ${API_URL}. Start the server with "npm run server:dev" or configure VITE_API_URL.`);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${response.status})`);
  }
  return response.json();
};

export const inventoryApi = {
  getCars: () => request<Car[]>('/cars'),
  getAdminCars: (token: string) => request<Car[]>('/admin/cars', { headers: { Authorization: `Bearer ${token}` } }),
  getCar: (id: string) => request<Car>(`/cars/${id}`),
  createCar: (data: ProductInput, token: string) => request<Car>('/cars', { method: 'POST', body: JSON.stringify(data), headers: { Authorization: `Bearer ${token}` } }),
  updateCar: (id: string, data: Partial<ProductInput>, token: string) => request<Car>(`/cars/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: { Authorization: `Bearer ${token}` } }),
  deleteCar: (id: string, token: string) => request<{ success: true }>(`/cars/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  getAccessories: () => request<Accessory[]>('/accessories'),
  getAdminAccessories: (token: string) => request<Accessory[]>('/admin/accessories', { headers: { Authorization: `Bearer ${token}` } }),
  createAccessory: (data: AccessoryInput, token: string) => request<Accessory>('/accessories', { method: 'POST', body: JSON.stringify(data), headers: { Authorization: `Bearer ${token}` } }),
  updateAccessory: (id: string, data: Partial<AccessoryInput>, token: string) => request<Accessory>(`/accessories/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: { Authorization: `Bearer ${token}` } }),
  deleteAccessory: (id: string, token: string) => request<{ success: true }>(`/accessories/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
};