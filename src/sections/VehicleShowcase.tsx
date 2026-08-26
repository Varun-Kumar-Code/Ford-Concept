import React, { useRef, useEffect, useCallback } from 'react';
import ScrollSequence from '../components/ScrollSequence/ScrollSequence';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP ScrollTrigger
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const VehicleShowcase: React.FC = () => {
  const section1Ref = useRef<HTMLDivElement>(null);
  const section2Ref = useRef<HTMLDivElement>(null);
  const section3Ref = useRef<HTMLDivElement>(null);
  const section4Ref = useRef<HTMLDivElement>(null);
  const shouldAnimateOverlay = false;

  useEffect(() => {
    const section1 = section1Ref.current;
    const section2 = section2Ref.current;
    const section3 = section3Ref.current;
    const section4 = section4Ref.current;

    if (!shouldAnimateOverlay || !section1 || !section2 || !section3 || !section4) {
      return;
    }

    // Allow React to mount and GSAP to find the container
    const ctx = gsap.context(() => {
      // Create a master timeline locked to the scroll sequence container
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#sequence-container',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1, // Smooth scrubbing latency
        }
      });

      // Initial state: hide everything with blur and offset
      const sections = [section1, section2, section3, section4];
      gsap.set(sections, {
        opacity: 0,
        y: 60,
        filter: 'blur(16px)',
        pointerEvents: 'none'
      });

      // Segment duration variables for precise timing
      // Total timeline duration is represented as 1 (0 to 1)
      const fadeDur = 0.05;
      const holdDur = 0.12;

      // 1. POWER
      const start1 = 0.05;
      tl.to(section1, { opacity: 1, y: 0, filter: 'blur(0px)', duration: fadeDur, ease: 'power2.out' }, start1)
        .to(section1, { opacity: 0, y: -60, filter: 'blur(16px)', duration: fadeDur, ease: 'power2.in' }, start1 + holdDur);

      // 2. DESIGN
      const start2 = 0.30;
      tl.to(section2, { opacity: 1, y: 0, filter: 'blur(0px)', duration: fadeDur, ease: 'power2.out' }, start2)
        .to(section2, { opacity: 0, y: -60, filter: 'blur(16px)', duration: fadeDur, ease: 'power2.in' }, start2 + holdDur);

      // 3. PERFORMANCE
      const start3 = 0.55;
      tl.to(section3, { opacity: 1, y: 0, filter: 'blur(0px)', duration: fadeDur, ease: 'power2.out' }, start3)
        .to(section3, { opacity: 0, y: -60, filter: 'blur(16px)', duration: fadeDur, ease: 'power2.in' }, start3 + holdDur);

      // 4. TECHNOLOGY
      const start4 = 0.80;
      tl.to(section4, { opacity: 1, y: 0, filter: 'blur(0px)', duration: fadeDur, ease: 'power2.out' }, start4)
        .to(section4, { opacity: 0, y: -60, filter: 'blur(16px)', duration: fadeDur, ease: 'power2.in' }, start4 + holdDur);

    });

    return () => ctx.revert();
  }, [shouldAnimateOverlay]);

  // Use callback to ensure reference stability during re-renders by ScrollSequence
  const overlayContent = useCallback(() => (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6">
      {/* 1. POWER */}
      <div ref={section1Ref} className="absolute text-center max-w-4xl w-full">
        <h3 className="text-xs md:text-sm font-semibold tracking-[0.4em] text-blue-400 uppercase mb-4 md:mb-6">Pure Power</h3>
        <h2 className="text-5xl md:text-8xl font-bold tracking-tighter text-brand-dark dark:text-white mb-6 drop-shadow-2xl">Electric.<br/>Unleashed.</h2>
        <p className="text-lg md:text-2xl text-gray-700 dark:text-gray-300 font-light leading-relaxed max-w-2xl mx-auto tracking-wide">
          Dual high-performance motors providing instantaneous torque and relentless, whisper-quiet acceleration.
        </p>
      </div>

      {/* 2. DESIGN */}
      <div ref={section2Ref} className="absolute text-center max-w-4xl w-full">
        <h3 className="text-xs md:text-sm font-semibold tracking-[0.4em] text-indigo-400 uppercase mb-4 md:mb-6">Sculpted Design</h3>
        <h2 className="text-5xl md:text-8xl font-bold tracking-tighter text-brand-dark dark:text-white mb-6 drop-shadow-2xl">Aerodynamic<br/>Precision.</h2>
        <p className="text-lg md:text-2xl text-gray-700 dark:text-gray-300 font-light leading-relaxed max-w-2xl mx-auto tracking-wide">
          Every curve engineered to slice through the wind, reducing drag while maximizing downforce stability.
        </p>
      </div>

      {/* 3. PERFORMANCE */}
      <div ref={section3Ref} className="absolute text-center max-w-4xl w-full">
        <h3 className="text-xs md:text-sm font-semibold tracking-[0.4em] text-emerald-400 uppercase mb-4 md:mb-6">Track Performance</h3>
        <h2 className="text-5xl md:text-8xl font-bold tracking-tighter text-brand-dark dark:text-white mb-6 drop-shadow-2xl">Defy<br/>Gravity.</h2>
        <p className="text-lg md:text-2xl text-gray-700 dark:text-gray-300 font-light leading-relaxed max-w-2xl mx-auto tracking-wide">
          Active air suspension and intelligent torque vectoring systems keep you perfectly planted on any curve.
        </p>
      </div>

      {/* 4. TECHNOLOGY */}
      <div ref={section4Ref} className="absolute text-center max-w-4xl w-full">
        <h3 className="text-xs md:text-sm font-semibold tracking-[0.4em] text-purple-400 uppercase mb-4 md:mb-6">Smart Technology</h3>
        <h2 className="text-5xl md:text-8xl font-bold tracking-tighter text-brand-dark dark:text-white mb-6 drop-shadow-2xl">Intuitive<br/>Cockpit.</h2>
        <p className="text-lg md:text-2xl text-gray-700 dark:text-gray-300 font-light leading-relaxed max-w-2xl mx-auto tracking-wide">
          Augmented reality displays and 360-degree LiDAR scanning create an unbreakable, preemptive safety shield.
        </p>
      </div>
    </div>
  ), []);

  return (
    <section id="showcase" className="relative w-full bg-brand-light text-brand-dark dark:bg-black dark:text-white">
      {/* Intro Header */}
      <div className="py-24 px-6 text-center max-w-4xl mx-auto bg-brand-light dark:bg-black">
        <h2 className="text-3xl md:text-5xl font-bold tracking-tighter mb-4 text-brand-dark dark:text-white">
          Experience the Future.
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-base md:text-lg font-light leading-relaxed max-w-2xl mx-auto">
          Scroll to explore frame-by-frame.
        </p>
      </div>

      {/* Interactive Cinematic Scroll Sequence */}
      <ScrollSequence
        id="sequence-container"
        frameCount={240}
        framePath="/frames/ezgif-frame-"
        imageExtension="jpg"
        digits={3}
        scrollDistanceVh={500} // Increased for cinematic spacing
        loadingTitle="PREPARING EXPERIENCE"
        overlayContent={undefined /* overlayContent */}
      />

      {/* Outro Section */}
      <div className="py-32 px-6 text-center border-t border-black/10 dark:border-white/5 bg-brand-light dark:bg-black">
        <h3 className="text-3xl md:text-5xl font-bold tracking-tighter text-brand-dark dark:text-white mb-6">
          Ready to Take the Wheel?
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-10 font-light text-base md:text-lg">
          Reserve your customized build today or schedule an immersive virtual test drive.
        </p>
        <button className="px-10 py-4 bg-brand-dark text-white dark:bg-white dark:text-black font-semibold rounded-full hover:scale-105 transition-transform duration-500 ease-out">
          Build & Price Vehicle
        </button>
      </div>
    </section>
  );
};

export default VehicleShowcase;
