import type { Car } from '../types/inventory';

export const featuredCars: Car[] = [
  {
    id: 'featured-mustang-gt',
    name: 'Ford Mustang GT',
    model: 'Mustang GT',
    year: 2026,
    price: 43000,
    description: 'A performance coupe with unmistakable Mustang design and an engaging drive.',
    imageUrl: '/frames/ezgif-frame-001.jpg',
    stock: 1,
    status: 'available',
    visible: true,
  },
  {
    id: 'featured-ranger-raptor',
    name: 'Ford Ranger Raptor',
    model: 'Ranger Raptor',
    year: 2026,
    price: 57000,
    description: 'A midsize pickup built for off-road performance and everyday versatility.',
    imageUrl: 'https://weudealerimagesprd.blob.core.windows.net/nz1044/siteassets/Ranger_RaptorV2.jpg',
    stock: 1,
    status: 'available',
    visible: true,
  },
  {
    id: 'featured-mustang-mach-e',
    name: 'Ford Mustang Mach-E',
    model: 'Mustang Mach-E',
    year: 2026,
    price: 40000,
    description: 'An all-electric SUV bringing Mustang-inspired performance to everyday driving.',
    imageUrl: 'https://content.fordpro.com/content/dam/fordpro/us/images/showroom/suvs/mach-e/2026/gallery/26my-mme-ambient-light-interior-blue_1_900x600.jpg',
    stock: 1,
    status: 'available',
    visible: true,
  },
];

export const isFeaturedCar = (car: Car) => car.id.startsWith('featured-');
