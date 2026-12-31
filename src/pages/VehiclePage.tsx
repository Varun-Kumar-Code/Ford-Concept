import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, Filter, RotateCcw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { inventoryApi } from '../services/inventoryApi';
import { getCarCategory, getDrivetrain, type Car } from '../types/inventory';
import { featuredCars, isFeaturedCar } from '../data/featuredCars';

const categoryOptions = ['All', 'Sedan', 'SUV', 'Truck', 'More'];
const drivetrainOptions = ['All', '100% Electric', 'Hybrid', 'Petrol'];
const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
const descriptionVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.025 } },
};
const descriptionWordVariants = {
  hidden: { opacity: 0, y: 8, filter: 'blur(4px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.3 } },
};
const matchesCarName = (vehicle: Car, query: string) => {
  const searchableName = `${vehicle.name} ${vehicle.model}`.toLowerCase();
  return query.split(/\s+/).filter(Boolean).every((term) => searchableName.includes(term));
};

const VehiclePage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState<Car[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDrivetrain, setSelectedDrivetrain] = useState('All');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [inventoryNotice, setInventoryNotice] = useState('');
  const searchTerm = searchParams.get('search')?.trim() ?? '';
  const normalizedSearchTerm = searchTerm.toLowerCase();
  const priceCeiling = useMemo(() => {
    const highestPrice = vehicles.reduce(
      (highest, vehicle) => Math.max(highest, vehicle.offerPrice || vehicle.price),
      0,
    );
    return Math.max(100_000, Math.ceil(highestPrice / 10_000) * 10_000);
  }, [vehicles]);
  const selectedMaxPrice = maxPrice ?? priceCeiling;

  useEffect(() => {
    inventoryApi.getCars()
      .then((cars) => {
        if (cars.length > 0) {
          setVehicles(cars);
          return;
        }
        setVehicles(featuredCars);
        // setInventoryNotice('No live vehicles are listed yet. Showing featured models; prices and availability are examples.');
      })
      .catch((requestError: Error) => {
        setVehicles(featuredCars);
        setInventoryNotice(`Live inventory is unavailable (${requestError.message}). Showing featured models; prices and availability are examples.`);
      })
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    setSelectedCategory('All');
    setSelectedDrivetrain('All');
    setMaxPrice(null);
  }, [normalizedSearchTerm]);

  const filteredVehicles = useMemo(() => vehicles.filter((vehicle) => {
    const price = vehicle.offerPrice || vehicle.price;
    return matchesCarName(vehicle, normalizedSearchTerm)
      && (selectedCategory === 'All' || getCarCategory(vehicle) === selectedCategory)
      && (selectedDrivetrain === 'All' || getDrivetrain(vehicle) === selectedDrivetrain)
      && price <= selectedMaxPrice;
  }), [vehicles, normalizedSearchTerm, selectedCategory, selectedDrivetrain, selectedMaxPrice]);

  const resetFilters = () => { setSelectedCategory('All'); setSelectedDrivetrain('All'); setMaxPrice(null); setSearchParams({}); };

  return (
    <main className="bg-brand-light pt-24 text-brand-dark transition-colors duration-500 dark:bg-brand-dark dark:text-white">
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-8 md:px-12"><div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-accent dark:text-blue-400">Find your drive</p><h1 className="mt-4 text-5xl font-bold tracking-tight md:text-7xl">Vehicles</h1>{searchTerm && <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Search results for <strong>{searchTerm}</strong></p>}</div><div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm dark:border-white/10 dark:bg-white/5"><Filter className="h-4 w-4" />{filteredVehicles.length} listings</div></div></section>
      <section className="mx-auto grid max-w-7xl gap-8 px-6 pb-20 lg:grid-cols-[300px_1fr] md:px-12">
        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03]"><div className="flex items-center justify-between border-b border-slate-200 pb-5 dark:border-white/10"><h2 className="text-lg font-semibold">Filters</h2><button type="button" onClick={resetFilters} className="inline-flex items-center gap-2 text-sm text-brand-accent dark:text-blue-400"><RotateCcw className="h-4 w-4" /> Reset</button></div><div className="mt-6"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Categories</p><div className="mt-3 flex flex-wrap gap-2">{categoryOptions.map((category) => <button key={category} type="button" onClick={() => setSelectedCategory(category)} className={`rounded-full border px-3 py-2 text-sm transition ${selectedCategory === category ? 'border-brand-accent bg-brand-accent text-white' : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200'}`}>{category}</button>)}</div></div><div className="mt-8"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Drivetrain</p><div className="mt-3 space-y-2">{drivetrainOptions.map((drivetrain) => <label key={drivetrain} className="flex cursor-pointer items-center gap-3 text-sm text-slate-700 dark:text-slate-200"><input type="radio" name="drivetrain" checked={selectedDrivetrain === drivetrain} onChange={() => setSelectedDrivetrain(drivetrain)} className="h-4 w-4 accent-brand-accent" />{drivetrain}</label>)}</div></div><div className="mt-8"><label htmlFor="vehicle-price-filter" className="flex items-center justify-between text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400"><span>Maximum price</span><span className="normal-case tracking-normal text-slate-800 dark:text-slate-200">{maxPrice === null || maxPrice >= priceCeiling ? 'Any' : formatCurrency(maxPrice)}</span></label><input id="vehicle-price-filter" type="range" min="0" max={priceCeiling} step="1000" value={selectedMaxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} aria-label="Maximum vehicle price" className="mt-4 h-2 w-full cursor-pointer accent-brand-accent" /><div className="mt-1 flex justify-between text-xs text-slate-500 dark:text-slate-400"><span>$0</span><span>{formatCurrency(priceCeiling)}</span></div></div></aside>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {isLoading && <p className="py-16 text-center text-slate-500 md:col-span-2 xl:col-span-3">Loading vehicles...</p>}
          {inventoryNotice && <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 md:col-span-2 xl:col-span-3">{inventoryNotice}</p>}
          {!isLoading && filteredVehicles.map((vehicle) => {
            const featured = isFeaturedCar(vehicle);
            const available = featured || (vehicle.stock > 0 && vehicle.status === 'available');
            return (
              <article key={vehicle.id} className="group overflow-hidden border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.03]">
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-950">
                  <img src={vehicle.imageUrl} alt={vehicle.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-900">
                    {featured ? 'Featured model' : available ? getDrivetrain(vehicle) : 'Out of stock'}
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{getCarCategory(vehicle)} / {vehicle.year}</p>
                      <h3 className="mt-2 text-2xl font-semibold">{vehicle.name}</h3>
                    </div>
                    <span className="text-sm font-semibold text-brand-accent dark:text-blue-400">{formatCurrency(vehicle.offerPrice || vehicle.price)}</span>
                  </div>
                  <motion.p
                    className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                    variants={descriptionVariants}
                    initial={prefersReducedMotion ? 'visible' : 'hidden'}
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.5 }}
                  >
                    {vehicle.description.trim().split(/\s+/).map((word, index, words) => (
                      <React.Fragment key={`${index}-${word}`}>
                        <motion.span className="inline-block" variants={descriptionWordVariants}>{word}</motion.span>
                        {index < words.length - 1 ? ' ' : ''}
                      </React.Fragment>
                    ))}
                  </motion.p>
                  {available
                    ? <Link to={`/vehicles/${vehicle.id}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-accent dark:text-blue-400">Explore model <ChevronRight className="h-4 w-4" /></Link>
                    : <p className="mt-6 text-sm font-semibold uppercase tracking-[0.12em] text-red-600">Out of stock</p>}
                </div>
              </article>
            );
          })}
          {!isLoading && filteredVehicles.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center md:col-span-2 xl:col-span-3">
              <p className="text-xl font-semibold">No vehicles match your filters.</p>
              <button onClick={resetFilters} className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-dark px-5 py-3 text-sm font-semibold text-white">
                <RotateCcw className="h-4 w-4" /> Reset filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default VehiclePage;