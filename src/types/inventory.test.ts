import { describe, expect, it } from 'vitest';
import { getDrivetrain, type Car } from './inventory';

const vehicle = (name: string, model: string): Car => ({
  id: 'test',
  name,
  model,
  year: 2026,
  price: 0,
  description: '',
  imageUrl: '',
  stock: 1,
  status: 'available',
  visible: true,
});

describe('getDrivetrain', () => {
  it('distinguishes electric, hybrid, and petrol models', () => {
    expect(getDrivetrain(vehicle('Ford E-Transit', 'E-Transit Cargo Van'))).toBe('100% Electric');
    expect(getDrivetrain(vehicle('Ford Maverick Hybrid', 'Maverick Hybrid'))).toBe('Hybrid');
    expect(getDrivetrain(vehicle('Ford Mustang GT', 'Mustang GT'))).toBe('Petrol');
  });
});
