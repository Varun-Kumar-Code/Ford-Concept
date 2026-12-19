import React, { useEffect, useState } from 'react';
import { ArrowRight, BatteryCharging, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { inventoryApi } from '../services/inventoryApi';
import { getDrivetrain, type Car } from '../types/inventory';
import { featuredCars, isFeaturedCar } from '../data/featuredCars';
import InlineVideo from '../components/InlineVideo';

const featuredElectricModels = featuredCars.filter((car) => getDrivetrain(car) !== 'Petrol');
const featuredElectricModel = featuredElectricModels[0];
const combineElectrifiedModels = (liveCars: Car[]) => {
  const liveElectrified = liveCars.filter((car) => getDrivetrain(car) !== 'Petrol');
  const liveNames = new Set(liveElectrified.map((car) => car.model.toLowerCase()));
  return [
    ...liveElectrified,
    ...featuredElectricModels.filter((car) => !liveNames.has(car.model.toLowerCase())),
  ];
};

const ElectricPage: React.FC = () => {
  const [models, setModels] = useState<Car[]>([]);
  const [inventoryNotice, setInventoryNotice] = useState('');

  useEffect(() => {
    inventoryApi.getCars()
      .then((cars) => {
        setModels(combineElectrifiedModels(cars));
        const hasLiveElectrifiedModels = cars.some((car) => getDrivetrain(car) !== 'Petrol');
        //setInventoryNotice(`${hasLiveElectrifiedModels ? 'Featured examples are included alongside live listings.' : 'No live electrified vehicles are listed yet; showing featured examples.'} F-150 hybrid configurations vary by trim; Maverick Hybrid is not a fully electric vehicle. Check Ford for current pricing and availability.`);
        // setInventoryNotice('No live electric vehicles are listed yet. Showing a featured model; prices and availability are examples.');
      })
      .catch((requestError: Error) => {
        setModels(featuredElectricModels);
        setInventoryNotice(`Live inventory is unavailable (${requestError.message}). Showing featured electric and hybrid examples; prices and availability should be confirmed with Ford.`);
      });
  }, []);

  return (
    <main className="bg-brand-light pt-24 text-brand-dark transition-colors duration-500 dark:bg-brand-dark dark:text-white">
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <img src='https://weudealerimagesprd.blob.core.windows.net/ie1/siteassets/ford-mustang_mach_e-FoE-SHOT_13_Mach-E_AWD_Front_3_4_Static_Plugged_FINAL-16x9-2160x1215-fc.jpg.renditions.e.jpeg' alt="Ford Mustang Mach-E" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950 via-slate-950/80 to-emerald-950/20" />
        <div className="mx-auto max-w-7xl px-6 py-24 md:px-12">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">
              <BatteryCharging className="mb--1 h-9 w-9 text-emerald-300" />
            </div>
            <h1 className="text-5xl font-bold tracking-tight md:text-8xl">Electrified for what&apos;s next.</h1>
            <p className="mt-6 max-w-xl text-lg text-slate-200">Explore all-electric Ford vehicles and hybrid trucks with powertrain options for work and everyday driving.</p>
            <Link to="#electric-models" className="mt-10 inline-flex items-center gap-3 border-b border-white pb-3 text-sm font-semibold uppercase tracking-[0.16em]">
              Explore electric <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
      <InlineVideo
        src="https://packaged-media.redd.it/ud310hxm0fjh1/pb/m2-res_432p.mp4?m=DASHPlaylist.mpd&c=wh_ben_en&var=sgpssan&v=1&e=1796079600&s=29cad1d81360fa0f22235607164dfef363e180a3"
        label="Electric"
      />
      <section id="electric-models" className="mx-auto max-w-7xl px-6 py-20 md:px-12">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-brand-accent dark:text-blue-400">Electric &amp; hybrid lineup</p>
        <h2 className="mb-10 mt-3 text-4xl font-bold md:text-6xl">Drive change.</h2>
        {inventoryNotice && <p role="status" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">{inventoryNotice}</p>}
        <div className="grid gap-6 md:grid-cols-3">
          {models.map((model) => (
            <article key={model.id} className="overflow-hidden border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04]">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-950">
                <img src={model.imageUrl} alt={model.name} className="h-full w-full object-cover" />
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">
                  {getDrivetrain(model)}{isFeaturedCar(model) ? ' · Featured' : ''}
                </span>
              </div>
              <div className="p-7">
                <h3 className="text-2xl font-semibold">{model.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{model.description}</p>
                <Link to={`/vehicles/${model.id}`} className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-accent dark:text-blue-400">Discover model <ChevronRight className="h-4 w-4" /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};
export default ElectricPage;