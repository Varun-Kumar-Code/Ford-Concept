export type ProductStatus = 'available' | 'out_of_stock' | 'hidden';

export type CarColorVariant = {
  name: string;
  value: string;
  imageUrl: string;
  price: number;
};

export type Car = {
  id: string;
  name: string;
  model: string;
  year: number;
  price: number;
  offerPrice?: number;
  description: string;
  imageUrl: string;
  colorVariants?: CarColorVariant[];
  stock: number;
  status: ProductStatus;
  visible: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type Accessory = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  status: ProductStatus;
  visible: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductInput = Omit<Car, 'id' | 'createdAt' | 'updatedAt'>;
export type AccessoryInput = Omit<Accessory, 'id' | 'createdAt' | 'updatedAt'>;

export const getCarCategory = (car: Car): 'Sedan' | 'SUV' | 'Truck' | 'More' => {
  const value = `${car.name} ${car.model}`.toLowerCase();
  if (value.includes('f-150') || value.includes('lightning') || value.includes('ranger')) return 'Truck';
  if (value.includes('bronco') || value.includes('explorer')) return 'SUV';
  if (value.includes('mustang') && !value.includes('mach-e')) return 'Sedan';
  return 'More';
};

export const getDrivetrain = (car: Car): '100% Electric' | 'Hybrid' | 'Petrol' => {
  const value = `${car.name} ${car.model}`.toLowerCase();
  if (value.includes('electric') || value.includes('lightning') || value.includes('mach-e') || value.includes('e-transit')) {
    return '100% Electric';
  }
  if (value.includes('hybrid') || value.includes('powerboost')) return 'Hybrid';
  return 'Petrol';
};