import React, { useState, useEffect, useCallback } from 'react';
import { Footprints, Play, Square, Settings, History, Info } from 'lucide-react';

export default function App() {
  const [steps, setSteps] = useState(0);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [distance, setDistance] = useState(0);

  // Step detection logic
  useEffect(() => {
    let lastMagnitude = 0;
    const threshold = 13; // Sensitivity threshold
    const cooldown = 250; // ms between steps
    let lastStepTime = 0;

    const handleMotion = (event: DeviceMotionEvent) => {
      const accel = event.accelerationIncludingGravity;
      if (!accel) return;

      const magnitude = Math.sqrt(
        (accel.x || 0) ** 2 + 
        (accel.y || 0) ** 2 + 
        (accel.z || 0) ** 2
      );

      const delta = Math.abs(magnitude - lastMagnitude);
      const now = Date.now();

      if (delta > threshold && (now - lastStepTime) > cooldown) {
        setSteps(prev => prev + 1);
        lastStepTime = now;
      }
      
      lastMagnitude = magnitude;
    };

    if (isTracking) {
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [isTracking]);

  useEffect(() => {
    // Average human step is 0.762 meters
    setDistance(parseFloat((steps * 0.000762).toFixed(2)));
  }, [steps]);

  const toggleTracking = async () => {
    if (!isTracking) {
      // Request permission for iOS 13+
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        try {
          const permission = await (DeviceMotionEvent as any).requestPermission();
          if (permission !== 'granted') {
            setError('Sensor access denied. Please enable in settings.');
            return;
          }
        } catch (err) {
          setError('Please use a mobile device to track steps.');
          return;
        }
      }
    }
    setIsTracking(!isTracking);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Footprints size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight">WalkSync</span>
        </div>
        <button className="text-slate-400"><Settings size={20} /></button>
      </header>

      {/* Main Display */}
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="relative">
          {/* Glowing Ring Animation */}
          <div className={`absolute inset-0 rounded-full blur-3xl opacity-20 transition-all duration-1000 ${isTracking ? 'bg-blue-500 scale-150' : 'bg-transparent'}`} />
          
          <div className="relative w-64 h-64 border-4 border-slate-800 rounded-full flex flex-col items-center justify-center bg-slate-900 shadow-2xl">
            <span className="text-slate-500 uppercase tracking-widest text-xs font-semibold mb-2">Steps Taken</span>
            <h2 className="text-7xl font-black tabular-nums">{steps}</h2>
            <div className="mt-4 flex flex-col items-center">
                <span className="text-blue-400 font-medium">{distance} km</span>
            </div>
          </div>
        </div>

        <div className="mt-12 w-full max-w-xs space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm text-center">
              {error}
            </div>
          )}
          
          <button 
            onClick={toggleTracking}
            className={`w-full py-5 rounded-2xl flex items-center justify-center gap-3 font-bold text-lg transition-all active:scale-95 shadow-xl ${
              isTracking 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
            }`}
          >
            {isTracking ? <><Square fill="currentColor" size={20} /> Stop Tracking</> : <><Play fill="currentColor" size={20} /> Start Walking</>}
          </button>

          <button 
            onClick={() => setSteps(0)}
            className="w-full py-3 text-slate-400 text-sm font-medium hover:text-white transition-colors underline"
          >
            Reset Counter
          </button>
        </div>
      </main>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 gap-4 p-6 border-t border-slate-900 bg-slate-900/50">
        <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50">
          <p className="text-slate-500 text-xs mb-1 uppercase font-bold">Calories</p>
          <p className="text-xl font-bold">{Math.round(steps * 0.04)} kcal</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50">
          <p className="text-slate-500 text-xs mb-1 uppercase font-bold">Active Time</p>
          <p className="text-xl font-bold">-- : --</p>
        </div>
      </section>

      {/* Footer Nav */}
      <nav className="p-4 flex justify-around border-t border-slate-900 pb-8">
         <a href="#" className="text-blue-500 flex flex-col items-center gap-1">
            <Footprints size={20} />
            <span className="text-[10px] font-bold uppercase">Track</span>
         </a>
         <a href="#" className="text-slate-500 flex flex-col items-center gap-1">
            <History size={20} />
            <span className="text-[10px] font-bold uppercase">History</span>
         </a>
         <a href="#" className="text-slate-500 flex flex-col items-center gap-1">
            <Info size={20} />
            <span className="text-[10px] font-bold uppercase">Info</span>
         </a>
      </nav>
    </div>
  );
}
