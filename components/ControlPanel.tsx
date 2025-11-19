import React from 'react';
import { Play, Pause, FastForward, RotateCcw, Calendar } from 'lucide-react';

interface ControlPanelProps {
  isPlaying: boolean;
  togglePlay: () => void;
  speed: number;
  setSpeed: (s: number) => void;
  currentDate: Date;
  resetDate: () => void;
  onChangeDate: (d: Date) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  isPlaying,
  togglePlay,
  speed,
  setSpeed,
  currentDate,
  resetDate,
  onChangeDate
}) => {
  
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = new Date(e.target.value);
    if (!isNaN(newDate.getTime())) {
        onChangeDate(newDate);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-slate-900/80 backdrop-blur-md border-t border-slate-700 w-full md:w-auto md:border-t-0 md:border md:rounded-xl">
      {/* Date Display */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
            <span className="text-xs text-slate-400 uppercase font-mono tracking-wider">Current Date (UTC)</span>
            <div className="text-xl font-bold text-white font-mono tracking-tight">
                {currentDate.toISOString().split('T')[0]}
            </div>
        </div>
        
        <button 
            onClick={resetDate}
            className="p-2 rounded-full hover:bg-slate-700 text-slate-400 transition-colors"
            title="Reset to Today"
        >
            <RotateCcw size={18} />
        </button>
      </div>

      {/* Date Picker Input (Hidden visual but accessible) */}
      <div className="relative">
         <input 
            type="date" 
            className="w-full bg-slate-800 text-white border border-slate-600 rounded px-3 py-1 text-sm focus:outline-none focus:border-blue-500"
            value={currentDate.toISOString().split('T')[0]}
            onChange={handleDateChange}
         />
      </div>

      {/* Playback Controls */}
      <div className="flex items-center justify-between gap-2 mt-2">
        <button 
            onClick={togglePlay}
            className={`p-3 rounded-full transition-all ${isPlaying ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'} hover:scale-105`}
        >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
        </button>

        <div className="flex flex-col flex-1 mx-4">
             <span className="text-[10px] text-slate-500 font-mono mb-1">WARP SPEED: {speed} days/sec</span>
             <input 
                type="range" 
                min="0.1" 
                max="30" 
                step="0.1" 
                value={speed} 
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
             />
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
