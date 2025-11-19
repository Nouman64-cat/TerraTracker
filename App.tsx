import React, { useState, useEffect, useRef } from 'react';
import SolarSystemView from './components/SolarSystemView';
import ControlPanel from './components/ControlPanel';
import GeminiPanel from './components/GeminiPanel';
import { Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [speed, setSpeed] = useState(1); // Days per frame roughly, adjusted by multiplier
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>("Earth");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>();

  // Animation Loop
  const animate = (time: number) => {
    if (lastTimeRef.current !== undefined) {
      const deltaTime = time - lastTimeRef.current;
      // speed = days per second approximately if we treat delta as ms
      // Let's make speed meaningful: Speed 1 = 1 day per second
      if (isPlaying) {
        const daysToAdd = (deltaTime / 1000) * speed;
        setCurrentDate(prev => {
            const next = new Date(prev);
            next.setTime(next.getTime() + (daysToAdd * 24 * 60 * 60 * 1000));
            return next;
        });
      }
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, speed]);

  const resetDate = () => {
    setCurrentDate(new Date());
    setIsPlaying(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden text-white">
      
      {/* Main Visualizer Area */}
      <div className="relative flex-1 h-full">
        <SolarSystemView 
            currentDate={currentDate} 
            onPlanetSelect={setSelectedPlanet}
            selectedPlanet={selectedPlanet}
        />

        {/* Overlay Controls (Bottom Center) */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none px-4">
            <div className="pointer-events-auto w-full max-w-lg shadow-2xl">
                <ControlPanel 
                    isPlaying={isPlaying}
                    togglePlay={() => setIsPlaying(!isPlaying)}
                    speed={speed}
                    setSpeed={setSpeed}
                    currentDate={currentDate}
                    resetDate={resetDate}
                    onChangeDate={setCurrentDate}
                />
            </div>
        </div>

        {/* Top Left Branding */}
        <div className="absolute top-6 left-6 pointer-events-none">
            <h1 className="text-2xl md:text-4xl font-bold tracking-tighter font-mono text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                TERRA<span className="text-blue-500">TRACKER</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-400 font-mono mt-1 bg-slate-900/50 inline-block px-2 py-1 rounded">
                Real-time Orbital Ephemeris
            </p>
        </div>

        {/* Mobile Sidebar Toggle */}
        <button 
            className="absolute top-6 right-6 md:hidden z-50 p-2 bg-slate-800 rounded-lg border border-slate-700"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Right Sidebar (Gemini) */}
      <div className={`
        fixed inset-y-0 right-0 w-full md:w-96 transform transition-transform duration-300 ease-in-out z-40
        md:relative md:transform-none
        ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        <GeminiPanel currentDate={currentDate} selectedPlanet={selectedPlanet} />
      </div>

    </div>
  );
};

export default App;
