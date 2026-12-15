import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, CreditCard, Edit3, ShieldCheck, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { inventoryApi } from '../services/inventoryApi';
import type { Car, CarColorVariant } from '../types/inventory';
import { isFeaturedCar } from '../data/featuredCars';

const modifications = [
  { name: 'Performance Package', detail: 'Brembo brakes, MagneRide damping, performance spoiler', price: 2_995 },
  { name: 'Premium Interior', detail: 'Leather-trimmed seats and ambient lighting', price: 1_895 },
  { name: 'Active Exhaust', detail: 'Four selectable sound modes', price: 1_295 },
];

const money = (value: number) => `$${value.toLocaleString('en-US')}`;

const VehicleBuilder: React.FC = () => {
  const { vehicleId } = useParams();
  const [selectedColorName, setSelectedColorName] = useState('');
  const [selectedMods, setSelectedMods] = useState<string[]>([]);
  const [showEstimator, setShowEstimator] = useState(false);
  const [term, setTerm] = useState(36);
  const [downPayment, setDownPayment] = useState(5782);
  const [miles, setMiles] = useState(10500);
  const [vehicle, setVehicle] = useState<Car | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageSrc, setImageSrc] = useState('');
  const [imageLoadError, setImageLoadError] = useState(false);

  useEffect(() => {
    if (!vehicleId) { setError('Vehicle not found.'); setIsLoading(false); return; }
    inventoryApi.getCar(vehicleId).then(setVehicle).catch((requestError: Error) => setError(requestError.message)).finally(() => setIsLoading(false));
  }, [vehicleId]);

  const modelName = vehicle?.name || 'Vehicle';
  const basePrice = vehicle?.offerPrice || vehicle?.price || 0;
  const baseImageUrl = vehicle?.imageUrl?.trim() ?? '';
  const selectedColor: CarColorVariant | undefined = vehicle?.colorVariants?.find((color) => color.name === selectedColorName)
    ?? vehicle?.colorVariants?.[0];
  const preferredImageUrl = selectedColor?.imageUrl?.trim() || baseImageUrl;
  const modificationsTotal = selectedMods.reduce((total, name) => total + (modifications.find((mod) => mod.name === name)?.price ?? 0), 0);
  const vehiclePrice = basePrice + (selectedColor?.price ?? 0) + modificationsTotal;
  const monthlyPayment = useMemo(() => Math.max(0, Math.round(((vehiclePrice - downPayment) * 0.018 + vehiclePrice / term))), [vehiclePrice, downPayment, term]);

  useEffect(() => {
    setImageSrc(preferredImageUrl);
    setImageLoadError(false);
  }, [preferredImageUrl]);

  useEffect(() => {
    setSelectedColorName(vehicle?.colorVariants?.[0]?.name ?? '');
  }, [vehicle]);

  const toggleModification = (name: string) => {
    setSelectedMods((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  };

  if (isLoading) return <main className="min-h-screen bg-[#f6f7f8] pt-32 text-center text-slate-600">Loading vehicle...</main>;
  if (error || !vehicle) return <main className="min-h-screen bg-[#f6f7f8] px-6 pt-32 text-center text-slate-600"><h1 className="text-3xl font-bold text-slate-950">Unable to load vehicle</h1><p className="mx-auto mt-4 max-w-xl">{error || 'Vehicle not found.'}</p><Link to="/vehicles" className="mt-8 inline-flex bg-slate-950 px-5 py-3 font-semibold text-white">Back to vehicles</Link></main>;
  return (
    <main className="min-h-screen bg-[#f6f7f8] pt-24 text-slate-950 dark:bg-[#0b0d10] dark:text-white">
      <div className="mx-auto max-w-[1440px] px-6 py-8 md:px-12">
        <Link to="/vehicles" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-brand-accent dark:text-slate-400 dark:hover:text-white"><ArrowLeft className="h-4 w-4" /> All vehicles</Link>
        {vehicle && isFeaturedCar(vehicle)
  
        // && <p className="mt-5 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Sample model: pricing and availability are illustrative, not live inventory.</p>
        }
        
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_430px]">
          <section className="min-h-[650px] overflow-hidden bg-white dark:bg-[#12161b]">
            <div className="flex items-center justify-between px-7 pt-7">
              <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-slate-400">{modelName} / Fastback</p><h1 className="mt-2 text-4xl font-bold tracking-tight md:text-6xl">Build your {modelName}.</h1></div>
              <span className="hidden text-right text-xs uppercase tracking-[0.2em] text-slate-400 sm:block">Your configuration<br /><strong className="text-slate-950 dark:text-white">01 / 03</strong></span>
            </div>
            <div className="relative flex min-h-[440px] items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-[#12161b] dark:to-slate-800">
              <div className="absolute inset-x-0 top-1/2 h-32 -translate-y-1/2 bg-white/50 blur-3xl dark:bg-black/30" />
              {imageLoadError
                ? <p className="relative z-10 text-sm text-slate-500 dark:text-slate-400">Vehicle image could not be loaded.</p>
                : imageSrc
                  ? <img
                    src={imageSrc}
                    alt={`${modelName}${selectedColor ? ` in ${selectedColor.name}` : ''}`}
                    onError={() => {
                      if (imageSrc !== baseImageUrl && baseImageUrl) setImageSrc(baseImageUrl);
                      else setImageLoadError(true);
                    }}
                    className="relative z-10 h-[320px] w-[92%] max-w-4xl object-contain transition duration-500 md:h-[420px]"
                  />
                  : <p className="relative z-10 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">Loading vehicle image...</p>}
              <div className="absolute bottom-5 left-7 text-xs uppercase tracking-[0.2em] text-slate-400">Exterior studio / 360° view</div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-5 border-t border-slate-200 px-7 py-6 dark:border-white/10">
              <div><p className="text-sm text-slate-500 dark:text-slate-400">Starting at</p><p className="text-2xl font-bold">{money(vehiclePrice)}</p></div>
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"><ShieldCheck className="h-5 w-5 text-emerald-500" /> Ford warranty included</div>
            </div>
          </section>

          <aside className="bg-white p-7 dark:bg-[#12161b]">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-accent dark:text-blue-400">Configure</p>
            <h2 className="mt-2 text-2xl font-bold">Make it yours.</h2>
            <div className="mt-8 border-b border-slate-200 pb-7 dark:border-white/10">
              <div className="flex items-center justify-between"><h3 className="font-semibold">Exterior color</h3><span className="text-sm text-slate-500">{selectedColor?.name ?? 'Standard image'}</span></div>
              {vehicle.colorVariants?.length
                ? <div className="mt-5 flex flex-wrap gap-3">{vehicle.colorVariants.map((color) => <button key={color.name} type="button" aria-label={`Select ${color.name}`} aria-pressed={selectedColor?.name === color.name} title={color.name} onClick={() => setSelectedColorName(color.name)} className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${selectedColor?.name === color.name ? 'border-brand-accent' : 'border-transparent'}`}><span className="h-7 w-7 rounded-full border border-black/10" style={{ backgroundColor: color.value }} /></button>)}</div>
                : <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No alternate color images are configured for this vehicle.</p>}
            </div>
            <div className="border-b border-slate-200 py-7 dark:border-white/10">
              <h3 className="font-semibold">Add modifications</h3>
              <div className="mt-4 space-y-3">{modifications.map((mod) => <label key={mod.name} className="flex cursor-pointer gap-3 border border-slate-200 p-4 transition-colors hover:border-brand-accent dark:border-white/10"><input type="checkbox" checked={selectedMods.includes(mod.name)} onChange={() => toggleModification(mod.name)} className="mt-1 h-4 w-4 accent-blue-800" /><span className="flex-1"><span className="block text-sm font-semibold">{mod.name}</span><span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">{mod.detail}</span></span><span className="text-sm font-semibold">+{money(mod.price)}</span></label>)}</div>
            </div>
            <div className="pt-7"><div className="flex items-end justify-between"><span className="text-sm text-slate-500 dark:text-slate-400">Estimated payment</span><strong className="text-3xl">{money(monthlyPayment)}<small className="text-sm font-normal text-slate-500"> / mo.</small></strong></div><button onClick={() => setShowEstimator(true)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-accent dark:text-blue-400"><Edit3 className="h-4 w-4" /> Edit payment</button><button className="mt-7 flex w-full items-center justify-center gap-2 bg-brand-dark px-5 py-4 text-sm font-bold text-white transition-transform hover:scale-[1.01] dark:bg-white dark:text-brand-dark"><CreditCard className="h-4 w-4" /> Continue to checkout</button><p className="mt-4 text-center text-xs text-slate-400">No commitment. Your build will be saved.</p></div>
          </aside>
        </div>
      </div>
      {showEstimator && <PaymentEstimator term={term} setTerm={setTerm} downPayment={downPayment} setDownPayment={setDownPayment} miles={miles} setMiles={setMiles} monthlyPayment={monthlyPayment} vehiclePrice={vehiclePrice} onClose={() => setShowEstimator(false)} />}
    </main>
  );
};

type EstimatorProps = { term: number; setTerm: (value: number) => void; downPayment: number; setDownPayment: (value: number) => void; miles: number; setMiles: (value: number) => void; monthlyPayment: number; vehiclePrice: number; onClose: () => void };

const PaymentEstimator: React.FC<EstimatorProps> = ({ term, setTerm, downPayment, setDownPayment, miles, setMiles, monthlyPayment, vehiclePrice, onClose }) => (
  <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm md:items-center md:p-6">
    <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto bg-white p-7 text-slate-950 shadow-2xl dark:bg-[#171b20] dark:text-white md:p-10">
      <div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-accent dark:text-blue-400">Payment options</p><h2 className="mt-3 text-3xl font-bold">Payment Estimator</h2><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Shape a payment that fits your plan.</p></div><button onClick={onClose} aria-label="Close payment estimator" className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-white/10"><X className="h-5 w-5" /></button></div>
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_220px]">
        <div className="space-y-6">
          <label className="block"><span className="flex justify-between text-sm font-semibold"><span>Lease term</span><span>{term} months</span></span><input type="range" min="24" max="48" step="12" value={term} onChange={(event) => setTerm(Number(event.target.value))} className="mt-4 w-full accent-blue-800" /><span className="mt-2 flex justify-between text-xs text-slate-400"><span>24</span><span>36</span><span>48 months</span></span></label>
          <label className="block"><span className="flex justify-between text-sm font-semibold"><span>Annual mileage</span><span>{miles.toLocaleString()} miles</span></span><input type="range" min="7500" max="15000" step="1500" value={miles} onChange={(event) => setMiles(Number(event.target.value))} className="mt-4 w-full accent-blue-800" /></label>
          <label className="block"><span className="text-sm font-semibold">Down payment</span><div className="mt-3 flex items-center border border-slate-300 px-4 dark:border-white/20"><span className="text-slate-400">$</span><input type="number" value={downPayment} onChange={(event) => setDownPayment(Number(event.target.value))} className="w-full bg-transparent px-2 py-3 outline-none" /></div></label>
        </div>
        <div className="bg-slate-100 p-6 dark:bg-white/10"><p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Estimated lease</p><p className="mt-3 text-4xl font-bold">{money(monthlyPayment)}<small className="text-sm font-normal text-slate-500"> / mo.</small></p><div className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm dark:border-white/10"><div className="flex justify-between"><span className="text-slate-500">Term</span><span>{term} months</span></div><div className="flex justify-between"><span className="text-slate-500">Miles</span><span>{miles.toLocaleString()}</span></div><div className="flex justify-between"><span className="text-slate-500">Due at signing</span><span>{money(downPayment)}</span></div><div className="flex justify-between font-semibold"><span>Vehicle price</span><span>{money(vehiclePrice)}</span></div></div></div>
      </div>
      <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6 dark:border-white/10"><p className="max-w-sm text-xs leading-relaxed text-slate-500">This is an estimate for illustrative purposes. Actual payment varies by credit approval, taxes, fees, and dealer terms.</p><button onClick={onClose} className="bg-brand-dark px-6 py-3 text-sm font-semibold text-white dark:bg-white dark:text-brand-dark">Apply estimate</button></div>
    </div>
  </div>
);

export default VehicleBuilder;