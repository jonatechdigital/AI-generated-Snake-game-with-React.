
import React, { useState, useEffect } from 'react';
import { Song } from '../types';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Activity,
  Radio
} from 'lucide-react';

interface MusicPlayerProps {
  songs: Song[];
  currentIndex: number;
  isPlaying: boolean;
  onPlayPause: (playing: boolean) => void;
  onNext: () => void;
  onPrev: () => void;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ 
  songs, 
  currentIndex, 
  isPlaying, 
  onPlayPause, 
  onNext, 
  onPrev 
}) => {
  const [progress, setProgress] = useState(0);
  const currentSong = songs[currentIndex];
  
  useEffect(() => {
    let interval: number;
    if (isPlaying) {
      interval = window.setInterval(() => {
        setProgress(prev => (prev >= 100 ? 0 : prev + 0.5));
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => { setProgress(0); }, [currentIndex]);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-2 md:p-4 pointer-events-none">
      <div className="max-w-6xl mx-auto glitch-border-magenta bg-black/90 p-4 flex flex-col md:flex-row items-center gap-6 pointer-events-auto shadow-[0_-10px_30px_rgba(255,0,255,0.1)]">
        
        {/* PIXELATED PROGRESS */}
        <div className="absolute top-0 left-0 right-0 h-1 flex gap-0.5">
          {Array.from({ length: 40 }).map((_, i) => (
            <div 
              key={i} 
              className={`h-full flex-1 transition-colors duration-500 ${i / 40 * 100 < progress ? 'bg-magenta shadow-[0_0_5px_#ff00ff]' : 'bg-magenta/10'}`}
            ></div>
          ))}
        </div>

        {/* DATA SOURCE */}
        <div className="flex items-center gap-4 w-full md:w-1/3 border-r border-magenta/20 pr-4">
          <div className="relative group">
            <img src={currentSong.cover} className={`w-14 h-14 border border-magenta transition-all ${isPlaying ? 'grayscale-0 animate-pulse' : 'grayscale brightness-50'}`} />
            <div className="absolute -top-1 -left-1 w-2 h-2 bg-cyan"></div>
            <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-magenta"></div>
          </div>
          <div className="overflow-hidden">
            <div className="text-[10px] text-cyan uppercase tracking-[0.2em] flex items-center gap-1 mb-1">
              <Activity size={10} /> Stream_Active
            </div>
            <h4 className="text-lg font-bold truncate text-white uppercase italic tracking-tighter">{currentSong.title}</h4>
            <p className="text-[9px] text-magenta uppercase font-black tracking-widest opacity-70 truncate">{currentSong.artist}</p>
          </div>
        </div>

        {/* CORE OPS */}
        <div className="flex items-center justify-center space-x-12 flex-1">
          <button 
            onClick={onPrev}
            className="text-magenta hover:text-cyan transition-all transform active:scale-75"
          >
            <SkipBack size={32} strokeWidth={3} />
          </button>
          
          <button 
            onClick={() => onPlayPause(!isPlaying)}
            className={`p-5 rounded-none border-2 transition-all active:scale-90 ${isPlaying ? 'border-cyan text-cyan bg-cyan/10 shadow-[0_0_20px_rgba(0,255,255,0.4)]' : 'border-magenta text-magenta bg-magenta/10 shadow-[0_0_20px_rgba(255,0,255,0.4)]'}`}
          >
            {isPlaying ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-1" />}
          </button>

          <button 
            onClick={onNext}
            className="text-magenta hover:text-cyan transition-all transform active:scale-75"
          >
            <SkipForward size={32} strokeWidth={3} />
          </button>
        </div>

        {/* SIGNAL DATA */}
        <div className="hidden md:flex flex-col items-end w-1/3 pl-4 border-l border-cyan/20">
          <div className="flex items-center gap-3 mb-2">
            <Radio size={16} className="text-cyan animate-pulse" />
            <span className="text-[10px] uppercase tracking-widest text-cyan opacity-80">Link_Stability: 98%</span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className={`w-1 h-3 ${isPlaying ? 'bg-cyan shadow-[0_0_5px_#00ffff]' : 'bg-cyan/10'}`} style={{ height: `${Math.random() * 20 + 4}px` }}></div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default MusicPlayer;
