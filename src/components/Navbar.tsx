import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MapPin, Moon, Search, Sun, UserRound } from 'lucide-react';
import { inventoryApi } from '../services/inventoryApi';
import { featuredCars } from '../data/featuredCars';
import type { Car } from '../types/inventory';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('ford-theme') === 'dark');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchVehicles, setSearchVehicles] = useState<Car[]>([]);
  const [isLoadingSearchVehicles, setIsLoadingSearchVehicles] = useState(false);
  const [searchInventoryNotice, setSearchInventoryNotice] = useState('');
  const searchPanelRef = useRef<HTMLFormElement>(null);
  const searchToggleRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('ford-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    if (!isSearchOpen) return;

    let isCurrent = true;
    setIsLoadingSearchVehicles(true);
    setSearchInventoryNotice('');
    inventoryApi.getCars()
      .then((cars) => {
        if (!isCurrent) return;
        setSearchVehicles(cars.length > 0 ? cars : featuredCars);
        if (cars.length === 0) setSearchInventoryNotice('No live listings yet; showing featured examples.');
      })
      .catch((error: Error) => {
        if (!isCurrent) return;
        setSearchVehicles(featuredCars);
        setSearchInventoryNotice(`Live inventory unavailable (${error.message}); showing featured examples.`);
      })
      .finally(() => {
        if (isCurrent) setIsLoadingSearchVehicles(false);
      });

    return () => { isCurrent = false; };
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (searchPanelRef.current?.contains(target) || searchToggleRef.current?.contains(target)) return;
      setIsSearchOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsidePointer);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointer);
  }, [isSearchOpen]);

  const toggleTheme = () => {
    setIsDark((current) => !current);
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;

    navigate(`/vehicles?search=${encodeURIComponent(query)}`);
    setIsSearchOpen(false);
  };

  const matchingVehicles = useMemo(() => {
    const terms = searchTerm.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return [];

    return searchVehicles.filter((vehicle) => {
      const name = `${vehicle.name} ${vehicle.model}`.toLowerCase();
      return terms.every((term) => name.includes(term));
    }).slice(0, 5);
  }, [searchTerm, searchVehicles]);

  const navLinks = [
    { label: 'Vehicles', to: '/vehicles' },
    { label: 'Shop', to: '/shop' },
    { label: 'Electric', to: '/electric' },
    { label: 'Flashcards', to: '/flashcards' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'glass py-4' : 'py-6 bg-transparent'}`}>
      <div className="container mx-auto px-6 md:px-12 flex justify-between items-center gap-8">
        <Link to="/" className="text-2xl font-bold tracking-tighter shrink-0">FORD <span className="font-light text-gray-500 dark:text-gray-400">CONCEPT</span></Link>
        
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink key={link.label} to={link.to} className={({ isActive }) => `text-sm font-medium transition-colors hover:text-brand-accent dark:hover:text-blue-400 ${isActive ? 'text-brand-accent dark:text-blue-400' : ''}`}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-1 ml-auto">
          <button aria-label="Choose location" title="Choose location" className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"><MapPin className="w-5 h-5" /></button>
          <button type="button" aria-label={authLoading ? 'Checking account' : user ? 'Open profile' : 'Log in'} title={authLoading ? 'Checking account' : user ? 'Profile' : 'Log in'} disabled={authLoading} onClick={() => navigate(user ? '/profile' : '/login')} className="p-2 rounded-full transition-colors hover:bg-black/10 disabled:cursor-wait disabled:opacity-50 dark:hover:bg-white/10"><UserRound className="w-5 h-5" /></button>
          <button ref={searchToggleRef} type="button" aria-label={isSearchOpen ? 'Close vehicle search' : 'Search vehicles'} title={isSearchOpen ? 'Close vehicle search' : 'Search vehicles'} aria-expanded={isSearchOpen} aria-controls="vehicle-search-panel" onClick={() => setIsSearchOpen((open) => !open)} className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"><Search className="w-5 h-5" /></button>
          <button aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} title={isDark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme} className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors duration-300">
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {isSearchOpen && (
        <form ref={searchPanelRef} id="vehicle-search-panel" role="search" onSubmit={submitSearch} className="absolute left-0 right-0 top-full border-y border-slate-200 bg-white/95 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-brand-dark/95">
          <div className="mx-auto max-w-3xl px-6 py-5">
            <div className="flex items-center gap-3">
              <label htmlFor="vehicle-search" className="sr-only">Search vehicles by name</label>
              <input id="vehicle-search" type="search" autoFocus value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search by car name..." className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-brand-dark outline-none transition focus:border-brand-accent dark:border-white/20 dark:bg-white/10 dark:text-white" />
              <button type="submit" disabled={!searchTerm.trim()} className="rounded-xl bg-brand-dark px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-accent disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-brand-dark dark:hover:bg-blue-200">Search</button>
            </div>
            {searchInventoryNotice && <p role="status" className="mt-3 text-xs text-amber-700 dark:text-amber-300">{searchInventoryNotice}</p>}
            {searchTerm.trim() && (
              <ul className="mt-3 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900">
                {isLoadingSearchVehicles && <li className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">Loading vehicle matches...</li>}
                {!isLoadingSearchVehicles && matchingVehicles.length === 0 && <li className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">No cars match “{searchTerm}”.</li>}
                {!isLoadingSearchVehicles && matchingVehicles.map((vehicle) => (
                  <li key={vehicle.id}>
                    <button type="button" onClick={() => { navigate(`/vehicles?search=${encodeURIComponent(vehicle.name)}`); setIsSearchOpen(false); }} className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-100 dark:hover:bg-white/10">
                      <img src={vehicle.imageUrl} alt="" className="h-12 w-16 rounded-md bg-slate-100 object-cover dark:bg-slate-800" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-brand-dark dark:text-white">{vehicle.name}</span>
                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{vehicle.model} · {vehicle.year}</span>
                      </span>
                    </button>
                  </li>
                ))}
                {!isLoadingSearchVehicles && matchingVehicles.length > 0 && <li className="border-t border-slate-200 px-4 py-2 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">Select a car or press Search to view all matches.</li>}
              </ul>
            )}
          </div>
        </form>
      )}
    </nav>
  );
};

export default Navbar;
