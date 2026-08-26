import React, { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { MapPin, Moon, Search, Sun, UserRound } from 'lucide-react';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('ford-theme') === 'dark');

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

  const toggleTheme = () => {
    setIsDark((current) => !current);
  };

  const navLinks = [
    { label: 'Vehicles', to: '/vehicles' },
    { label: 'Shop', to: '/shop' },
    { label: 'Electric', to: '/electric' },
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
          <button aria-label="Account" title="Account" className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"><UserRound className="w-5 h-5" /></button>
          <button aria-label="Search" title="Search" className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"><Search className="w-5 h-5" /></button>
          <button aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} title={isDark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme} className="p-2 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors duration-300">
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
