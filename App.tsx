
import React, { useState, useEffect, useCallback, useRef } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { GameState, Song } from './types';
import { SONGS } from './constants';
import { getAICommentary } from './services/geminiService';
import { Terminal, Cpu, Database, Activity } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.IDLE);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [commentary, setCommentary] = useState(">> INITIALIZING_CORE_PROTOCOL...");
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Music State
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('neon_snake_highscore');
    if (saved) setHighScore(parseInt(saved));
  }, []);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('neon_snake_highscore', score.toString());
    }
    if (score > 0 && score % 5 === 0) {
      handleCommentary('milestone', score);
    }
  }, [score, highScore]);

  const handleCommentary = async (event: 'start' | 'gameover' | 'milestone', currentScore: number) => {
    setIsAiLoading(true);
    const msg = await getAICommentary(event, currentScore);
    setCommentary(`>> ${msg.toUpperCase()}`);
    setIsAiLoading(false);
  };

  const handleGameStart = useCallback(() => {
    setGameState(GameState.PLAYING);
    setScore(0);
    handleCommentary('start', 0);
  }, []);

  const handleGameOver = useCallback((finalScore: number) => {
    setGameState(GameState.GAME_OVER);
    handleCommentary('gameover', finalScore);
  }, []);

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      {/* HUD HEADER */}
      <header className="w-full max-w-6xl mb-12 flex flex-col md:flex-row justify-between items-end border-b-2 border-cyan-500/30 pb-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="text-magenta" size={16} />
            <span className="text-xs tracking-[0.3em] uppercase opacity-70">Status: Terminal_Active</span>
          </div>
          <h1 className="text-6xl font-bold tracking-tighter uppercase text-cyan italic leading-none tear-effect">
            SNAKE<span className="text-magenta">.OS</span>
          </h1>
        </div>

        <div className="flex gap-4 mt-6 md:mt-0">
          <div className="glitch-border-cyan p-4 flex flex-col items-center min-w-[140px] bg-black">
            <span className="text-[10px] uppercase tracking-widest text-cyan mb-1 flex items-center gap-1">
              <Database size={10} /> Data_Buffer
            </span>
            <span className="text-5xl font-bold text-cyan leading-none">{score.toString().padStart(3, '0')}</span>
          </div>
          <div className="glitch-border-magenta p-4 flex flex-col items-center min-w-[140px] bg-black">
            <span className="text-[10px] uppercase tracking-widest text-magenta mb-1 flex items-center gap-1">
              <Cpu size={10} /> Max_Capacity
            </span>
            <span className="text-5xl font-bold text-magenta leading-none">{highScore.toString().padStart(3, '0')}</span>
          </div>
        </div>
      </header>

      {/* SYSTEM GRID */}
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-32">
        {/* LOG CONSOLE */}
        <aside className="lg:col-span-3 space-y-4 order-2 lg:order-1">
          <div className="glitch-border-cyan p-4 bg-black/80 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-cyan-500/30 pb-2 mb-4">
              <h3 className="text-xs tracking-widest flex items-center gap-2">
                <Terminal size={14} /> SYSTEM_LOG
              </h3>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-cyan animate-pulse"></div>
                <div className="w-2 h-2 rounded-full bg-magenta"></div>
              </div>
            </div>
            <div className={`text-xl leading-tight min-h-[80px] ${isAiLoading ? 'opacity-30' : 'opacity-100'} transition-opacity`}>
              {commentary}
            </div>
          </div>

          <div className="glitch-border-magenta p-4 bg-black/80 text-[10px] tracking-widest opacity-60">
            <div className="mb-2 uppercase border-b border-magenta-500/30 pb-1">Input_Map</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <span>W/UP</span><span>>> NAV_N</span>
              <span>S/DOWN</span><span>>> NAV_S</span>
              <span>A/LEFT</span><span>>> NAV_W</span>
              <span>D/RIGHT</span><span>>> NAV_E</span>
            </div>
          </div>
        </aside>

        {/* CORE INTERFACE */}
        <div className="lg:col-span-6 flex justify-center order-1 lg:order-2">
          <SnakeGame 
            gameState={gameState} 
            onGameOver={handleGameOver} 
            onScoreUpdate={setScore}
            onGameStart={handleGameStart}
          />
        </div>

        {/* DATA STREAMS */}
        <aside className="lg:col-span-3 order-3">
          <div className="glitch-border-magenta p-4 bg-black space-y-4">
            <h3 className="text-xs tracking-[0.5em] border-b border-magenta-500/30 pb-2">AUD_FREQ_LIST</h3>
            <div className="space-y-2">
              {SONGS.map((song, idx) => (
                <div 
                  key={song.id} 
                  className={`p-2 border cursor-pointer transition-all ${currentSongIndex === idx ? 'border-magenta bg-magenta/10 text-magenta' : 'border-cyan/20 hover:border-cyan hover:text-cyan'}`}
                  onClick={() => setCurrentSongIndex(idx)}
                >
                  <div className="flex justify-between items-center text-sm uppercase">
                    <span className="truncate">{song.title}</span>
                    <span className="text-[8px] opacity-50">[{song.id}]</span>
                  </div>
                  <div className="text-[9px] opacity-40">SRC: {song.artist}</div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {/* AUDIO UNIT */}
      <MusicPlayer 
        songs={SONGS}
        currentIndex={currentSongIndex}
        isPlaying={isPlaying}
        onPlayPause={setIsPlaying}
        onNext={() => setCurrentSongIndex((prev) => (prev + 1) % SONGS.length)}
        onPrev={() => setCurrentSongIndex((prev) => (prev - 1 + SONGS.length) % SONGS.length)}
      />
    </div>
  );
};

export default App;
