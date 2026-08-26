import React, { useEffect, useState } from 'react';
import { ArrowRight, BatteryCharging, CarFront, Check, ChevronRight, ShoppingBag, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { inventoryApi } from '../services/inventoryApi';
import type { Car } from '../types/inventory';

type PageType = 'vehicles' | 'shop' | 'electric';

type PageContent = {
  eyebrow: string;
  title: string;
  body: string;
  icon: React.ComponentType<{ className?: string }>;
  heroImage: string;
  accent: string;
  stats: { value: string; label: string }[];
  cards: { name: string; detail: string; image: string }[];
  cardAction: string;
  cta: string;
};

const pageContent: Record<PageType, PageContent> = {
  vehicles: {
    eyebrow: 'The Ford lineup / 2026',
    title: 'Find the one that fits your road.',
    body: 'From everyday confidence to weekend escape, explore vehicles built around the way you move.',
    icon: CarFront,
    heroImage: 'https://www.assets.ford.com/adobe/assets/urn:aaid:aem:db43c164-9c2b-4e08-8760-d8b7eb48d52b/as/26_FRD_MST_60983_GT_Conv_Orange_Fury.webp?max-quality=75&crop-names=1_16x7&width=1920',
    accent: 'from-red-500 to-orange-400',
    stats: [{ value: '10+', label: 'models to explore' }, { value: '4x4', label: 'built for more' }, { value: '100%', label: 'Ford confidence' }],
    cards: [],
    cardAction: 'Explore model',
    cta: 'Browse all vehicles',
  },
  shop: {
    eyebrow: 'Ford shop / Make it yours',
    title: 'The details make the drive.',
    body: 'Build a vehicle that feels like yours from the first mile. Genuine accessories and parts, thoughtfully selected.',
    icon: ShoppingBag,
    heroImage: 'https://www.assets.ford.com/adobe/assets/urn:aaid:aem:db43c164-9c2b-4e08-8760-d8b7eb48d52b/as/26_FRD_MST_60983_GT_Conv_Orange_Fury.webp?max-quality=75&crop-names=1_16x7&width=1920',
    accent: 'from-blue-700 to-cyan-400',
    stats: [{ value: '100%', label: 'genuine Ford parts' }, { value: '24/7', label: 'online ordering' }, { value: '1:1', label: 'expert support' }],
    cards: [
      { name: 'Build & Price', detail: 'Choose your model, trim, color, and every finish.', image: '/frames/ezgif-frame-240.jpg' },
      { name: 'Accessories', detail: 'Make room for more of what moves you.', image: '/frames/ezgif-frame-020.jpg' },
      { name: 'Service & Parts', detail: 'Expert care with the parts made for your Ford.', image: '/frames/ezgif-frame-181.jpg' },
    ],
    cardAction: 'Start exploring',
    cta: 'Visit the Ford shop',
  },
  electric: {
    eyebrow: 'Ford electric / Charge forward',
    title: 'Quiet power. Wide open.',
    body: 'Go farther with instant torque, thoughtful range, and electric capability made for real life.',
    icon: BatteryCharging,
    heroImage: '/frames/ezgif-frame-030.jpg',
    accent: 'from-emerald-600 to-lime-400',
    stats: [{ value: '0-60', label: 'instant response' }, { value: 'DC', label: 'fast charging ready' }, { value: '24/7', label: 'connected support' }],
    cards: [],
    cardAction: 'Discover electric',
    cta: 'Explore the electric lineup',
  },
};

const CatalogPage: React.FC<{ type: PageType }> = ({ type }) => {
  const content = pageContent[type];
  const Icon = content.icon;
  const [cars, setCars] = useState<Car[]>([]);
  useEffect(() => { if (type === 'vehicles') inventoryApi.getCars().then(setCars).catch(() => setCars([])); }, [type]);
  const cards = type === 'vehicles' ? cars.map((car) => ({ name: car.name, detail: car.description, image: car.imageUrl })) : content.cards;

  return (
    <main className="bg-brand-light pt-24 text-brand-dark transition-colors duration-500 dark:bg-brand-dark dark:text-white">
      <section className="relative isolate min-h-[680px] overflow-hidden bg-slate-950 text-white">
        <img src={content.heroImage} alt="Ford vehicle" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950 via-slate-950/75 to-slate-950/10" />
        <div className="mx-auto flex min-h-[680px] max-w-7xl items-center px-6 py-20 md:px-12">
          <div className="max-w-2xl">
            <Icon className="mb-8 h-9 w-9 text-white" />
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.32em] text-blue-300">{content.eyebrow}</p>
            <h1 className="text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">{content.title}</h1>
            <p className="mt-8 max-w-lg text-lg leading-relaxed text-slate-200">{content.body}</p>
            <Link to="#collection" className="mt-10 inline-flex items-center gap-3 border-b border-white pb-3 text-sm font-semibold uppercase tracking-[0.16em] transition-colors hover:border-blue-300 hover:text-blue-300">
              {content.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-brand-light to-transparent dark:from-brand-dark" />
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 border-b border-slate-200 px-6 py-10 md:grid-cols-3 md:px-12 dark:border-white/10">
        {content.stats.map((stat, index) => (
          <div key={stat.label} className={`flex items-center gap-5 py-4 md:justify-center ${index > 0 ? 'border-t border-slate-200 md:border-l md:border-t-0 dark:border-white/10' : ''}`}>
            <span className={`bg-gradient-to-r ${content.accent} bg-clip-text text-3xl font-bold text-transparent`}>{stat.value}</span>
            <span className="text-sm uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">{stat.label}</span>
          </div>
        ))}
      </section>

      <section id="collection" className="mx-auto max-w-7xl px-6 py-24 md:px-12">
        <div className="mb-12 flex items-end justify-between gap-6">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-brand-accent dark:text-blue-400">Curated for you</p>
            <h2 className="text-4xl font-bold tracking-tight md:text-6xl">Make your move.</h2>
          </div>
          <Zap className="hidden h-8 w-8 text-slate-300 md:block dark:text-slate-700" />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {cards.map((card, index) => (
            <article key={card.name} className="group overflow-hidden border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04]">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-900">
                <img src={card.image} alt={card.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute left-5 top-5 text-xs font-bold text-white drop-shadow">0{index + 1}</span>
              </div>
              <div className="p-7">
                <h3 className="text-2xl font-semibold">{card.name}</h3>
                <p className="mt-3 min-h-12 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{card.detail}</p>
                <Link to={`/vehicles/${card.name.split(/[® ]/)[0].toLowerCase()}`} className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-accent dark:text-blue-400">
                  {content.cardAction} <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-slate-900/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-16 md:flex-row md:items-center md:justify-between md:px-12">
          <div className="flex gap-4">
            <Check className="mt-1 h-5 w-5 shrink-0 text-brand-accent dark:text-blue-400" />
            <div>
              <h2 className="text-2xl font-semibold">Ready when you are.</h2>
              <p className="mt-2 text-slate-600 dark:text-slate-400">Your next Ford is closer than you think.</p>
            </div>
          </div>
          <Link to="/shop" className="inline-flex items-center justify-center gap-3 bg-brand-dark px-7 py-4 text-sm font-semibold text-white transition-transform hover:scale-[1.02] dark:bg-white dark:text-brand-dark">
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default CatalogPage;