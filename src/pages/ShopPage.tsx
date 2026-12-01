import React from 'react';
import { ArrowRight, Check, ChevronRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import InlineVideo from '../components/InlineVideo';

const shopCollections = [
  {
    name: 'Build & Price',
    detail: 'Choose your model, trim, color, and finishing touches with ease.',
    image: 'frames/ezgif-frame-240.jpg',
  },
  {
    name: 'Accessories',
    detail: 'Upgrade storage, handling, and style with Ford-approved essentials.',
    image: 'https://www.ford.com/content/dam/vdm_ford/live/en_us/ford/nameplate/mustang/2026/part/interiorseating/2wdvw/2WDVW_EB_CLOBkt_BlkOx_810x540.jpg?fp_width=1080&fp_height=410&imformat=chrome',
  },
  {
    name: 'Service & Parts',
    detail: 'Keep your vehicle performing at its best with expert servicing and genuine parts.',
    image: '/frames/ezgif-frame-181.jpg',
  },
];

const ShopPage: React.FC = () => {
  return (
    <main className="bg-brand-light pt-24 text-brand-dark transition-colors duration-500 dark:bg-brand-dark dark:text-white">
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <img src="https://weudealerimagesprd.blob.core.windows.net/nz1044/siteassets/Ranger_RaptorV2.jpg" alt="Ford Shop" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950 via-slate-950/80 to-slate-950/20" />
        <div className="mx-auto max-w-7xl px-6 py-24 md:px-12">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-blue-200">
              <ShoppingBag className="h-4 w-4" /> Ford Shop
            </div>
            <h1 className="text-5xl font-bold tracking-tight md:text-8xl">The details make the drive.</h1>
            <p className="mt-6 max-w-xl text-lg text-slate-200">Build a vehicle that feels like yours from the first mile, with genuine accessories and tailored upgrades.</p>
            <Link to="#shop-collection" className="mt-10 inline-flex items-center gap-3 border-b border-white pb-3 text-sm font-semibold uppercase tracking-[0.16em] text-white">
              Explore the shop <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <InlineVideo
        src="https://videos.pexels.com/video-files/16017073/16017073-hd_1920_1080_60fps.mp4"
        label="Shop"
      />

      <section id="shop-collection" className="mx-auto max-w-7xl px-6 py-20 md:px-12">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-brand-accent dark:text-blue-400">Curated essentials</p>
            <h2 className="text-4xl font-bold tracking-tight md:text-6xl">Everything you need.</h2>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {shopCollections.map((item) => (
            <article key={item.name} className="group overflow-hidden border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04]">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-900">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <div className="p-7">
                <h3 className="text-2xl font-semibold">{item.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.detail}</p>
                <Link to="/vehicles" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-accent dark:text-blue-400">
                  Learn more <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-6 py-16 md:px-12">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              'Genuine Ford parts and accessories',
              'Tailored fit for your everyday lifestyle',
              'Expert guidance when you need it',
            ].map((item) => (
              <div key={item} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-accent dark:text-blue-400" />
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default ShopPage;
