import React, { useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, ContactShadows } from '@react-three/drei';
import gsap from 'gsap';

const PlaceholderVehicle = () => {
  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[4, 1.2, 2]} />
        <meshStandardMaterial color="#1e3a8a" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Wheels */}
      <mesh position={[-1.2, 0.2, 1]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[1.2, 0.2, 1]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[-1.2, 0.2, -1]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[1.2, 0.2, -1]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </Float>
  );
};

const Hero = () => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const btnsRef = useRef<HTMLDivElement>(null);
  const [webglAvailable, setWebglAvailable] = React.useState(true);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(headingRef.current, { y: 100, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power4.out', delay: 0.2 })
      .fromTo(textRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, '-=0.8')
      .fromTo(btnsRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.6');
  }, []);

  return (
    <section id="explore" className="relative h-screen w-full overflow-hidden bg-brand-light dark:bg-brand-dark">
      {/* 3D Canvas */}
      <div className="absolute inset-0 z-0">
        {webglAvailable && <Canvas camera={{ position: [6, 3, 8], fov: 45 }} onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', (event) => { event.preventDefault(); setWebglAvailable(false); }, { once: true })}>
          <color attach="background" args={['#e8edf4']} />
          <ambientLight intensity={0.55} />
          <hemisphereLight args={['#dbeafe', '#172033', 1.2]} />
          <spotLight position={[10, 10, 10]} angle={0.2} penumbra={1} intensity={2} castShadow />
          <pointLight position={[-6, 4, -4]} intensity={1.2} color="#60a5fa" />
          <PlaceholderVehicle />
          <ContactShadows position={[0, -0.5, 0]} opacity={0.6} scale={15} blur={2.5} far={4} />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.8} maxPolarAngle={Math.PI / 2 + 0.1} />
        </Canvas>}
      </div>

      {/* Content overlay */}
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center px-4 bg-gradient-to-t from-white/90 via-white/30 to-transparent dark:from-black/90 dark:via-black/30 pointer-events-none">
        <h1 ref={headingRef} className="text-6xl md:text-8xl lg:text-9xl font-bold text-brand-dark dark:text-white tracking-tighter mb-6 drop-shadow-2xl">
          Designed For <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600">Tomorrow.</span>
        </h1>
        <p ref={textRef} className="max-w-2xl text-lg md:text-xl text-gray-700 dark:text-gray-300 mb-10 font-light tracking-wide">
          Experience an immersive concept showcasing modern vehicle technology through cinematic storytelling, interactive 3D experiences, and innovative frontend engineering.
        </p>
        <div ref={btnsRef} className="flex flex-col sm:flex-row gap-6 pointer-events-auto mt-8">
          <button className="px-10 py-4 bg-brand-dark text-white dark:bg-white dark:text-black font-semibold rounded-full hover:scale-105 hover:shadow-[0_0_30px_rgba(30,58,138,0.25)] transition-all duration-500 ease-out">
            Explore Vehicle
          </button>
          <button className="px-10 py-4 glass text-brand-dark dark:text-white font-semibold rounded-full hover:bg-black/10 dark:hover:bg-white/20 hover:scale-105 transition-all duration-500 ease-out">
            Watch Experience
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
