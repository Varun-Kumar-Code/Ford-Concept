import type { Accessory, AccessoryInput, Car, ProductInput } from '../types/inventory';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { firestore } from '../firebase/client';
import { featuredCars } from '../data/featuredCars';

const configuredApiUrl = '/api';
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

const getErrorMessage = (error: unknown) => error instanceof Error ? error.message : String(error);

const withFirestoreFallback = async <T>(apiRequest: () => Promise<T>, firestoreRequest: () => Promise<T>): Promise<T> => {
  try {
    return await apiRequest();
  } catch (apiError) {
    console.warn('Inventory API unavailable; trying the public Firestore fallback.', apiError);
    try {
      return await firestoreRequest();
    } catch (firestoreError) {
      throw new Error(`Inventory API failed: ${getErrorMessage(apiError)}. Firestore fallback failed: ${getErrorMessage(firestoreError)}`);
    }
  }
};

const getPublicCars = async (): Promise<Car[]> => {
  if (!firestore) throw new Error('Firebase Web is not configured.');
  const cars = await getDocs(query(
    collection(firestore, 'cars'),
    where('visible', '==', true),
    where('status', '!=', 'hidden'),
  ));
  return cars.docs.map((snapshot) => ({ ...snapshot.data(), id: snapshot.id }) as Car);
};

const getPublicCar = async (id: string): Promise<Car> => {
  if (!firestore) throw new Error('Firebase Web is not configured.');
  const snapshot = await getDoc(doc(firestore, 'cars', id));
  const data = snapshot.data();
  if (!snapshot.exists() || data?.visible !== true || data?.status === 'hidden') {
    throw new Error('Vehicle not found.');
  }
  return { ...data, id: snapshot.id } as Car;
};

export const inventoryApi = {
  getCars: () => withFirestoreFallback(() => request<Car[]>('/cars'), getPublicCars),
  getAdminCars: (token: string) => request<Car[]>('/admin/cars', { headers: { Authorization: `Bearer ${token}` } }),
  getCar: (id: string) => {
    const featuredCar = featuredCars.find((car) => car.id === id);
    return featuredCar
      ? Promise.resolve(featuredCar)
      : withFirestoreFallback(() => request<Car>(`/cars/${id}`), () => getPublicCar(id));
  },
  createCar: (data: ProductInput, token: string) => request<Car>('/cars', { method: 'POST', body: JSON.stringify(data), headers: { Authorization: `Bearer ${token}` } }),
  updateCar: (id: string, data: Partial<ProductInput>, token: string) => request<Car>(`/cars/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: { Authorization: `Bearer ${token}` } }),
  deleteCar: (id: string, token: string) => request<{ success: true }>(`/cars/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  getAccessories: () => request<Accessory[]>('/accessories'),
  getAdminAccessories: (token: string) => request<Accessory[]>('/admin/accessories', { headers: { Authorization: `Bearer ${token}` } }),
  createAccessory: (data: AccessoryInput, token: string) => request<Accessory>('/accessories', { method: 'POST', body: JSON.stringify(data), headers: { Authorization: `Bearer ${token}` } }),
  updateAccessory: (id: string, data: Partial<AccessoryInput>, token: string) => request<Accessory>(`/accessories/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: { Authorization: `Bearer ${token}` } }),
  deleteAccessory: (id: string, token: string) => request<{ success: true }>(`/accessories/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
};