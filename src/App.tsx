import React, { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/layout/Footer';
import VehicleChatbot from './components/VehicleChatbot';
import Hero from './sections/Hero';
import VehicleShowcase from './sections/VehicleShowcase';
import VehiclePage from './pages/VehiclePage';
import ShopPage from './pages/ShopPage';
import ElectricPage from './pages/ElectricPage';
import FlashcardPage from './pages/FlashcardPage';
import VehicleBuilder from './pages/VehicleBuilder';
import AdminPage from './pages/admin/AdminPage';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ProfilePage from './pages/ProfilePage';
import { GuestOnly, RequireAuth } from './components/auth/AuthRouteGuards';

gsap.registerPlugin(ScrollTrigger);

function App() {
  useEffect(() => {
    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
    });

    // Synchronize Lenis scroll events with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // Sync GSAP ticker with Lenis requestAnimationFrame
    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
    };
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider><div className="min-h-screen bg-brand-light text-brand-dark transition-colors duration-500 dark:bg-brand-dark dark:text-white selection:bg-blue-500 selection:text-white">
        <Navbar />
        <Routes>
          <Route path="/" element={<main><Hero /><VehicleShowcase /><VehicleChatbot /></main>} />
          <Route path="/vehicles" element={<VehiclePage />} />
          <Route path="/vehicles/:vehicleId" element={<VehicleBuilder />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/electric" element={<ElectricPage />} />
          <Route path="/flashcards" element={<FlashcardPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
          <Route path="/signup" element={<GuestOnly><SignUpPage /></GuestOnly>} />
          <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        </Routes>
        <Footer />
      </div></AuthProvider>
    </BrowserRouter>
  );
}

export default App;
