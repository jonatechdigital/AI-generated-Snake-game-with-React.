
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Direction, Point, GameState } from '../types';
import { GRID_SIZE, INITIAL_SPEED, SPEED_INCREMENT, MIN_SPEED } from '../constants';
import { Power, RefreshCcw } from 'lucide-react';

interface SnakeGameProps {
  gameState: GameState;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  onGameStart: () => void;
}

const SnakeGame: React.FC<SnakeGameProps> = ({ gameState, onGameOver, onScoreUpdate, onGameStart }) => {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  
  const moveRef = useRef<Direction>('RIGHT');
  const gameLoopRef = useRef<number | null>(null);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    const initialSnake = [{ x: 10, y: 10 }];
    setSnake(initialSnake);
    setFood(generateFood(initialSnake));
    setDirection('RIGHT');
    moveRef.current = 'RIGHT';
    onScoreUpdate(0);
    onGameStart();
  };

  const moveSnake = useCallback(() => {
    if (gameState !== GameState.PLAYING) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (moveRef.current) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE || 
          prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        onGameOver(prevSnake.length - 1);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];
      if (newHead.x === food.x && newHead.y === food.y) {
        setFood(generateFood(newSnake));
        onScoreUpdate(newSnake.length - 1);
      } else {
        newSnake.pop();
      }
      return newSnake;
    });
  }, [gameState, food, generateFood, onGameOver, onScoreUpdate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': case 's': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': case 'a': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': case 'd': if (direction !== 'LEFT') setDirection('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => { moveRef.current = direction; }, [direction]);

  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      const currentScore = snake.length - 1;
      const speed = Math.max(MIN_SPEED, INITIAL_SPEED - currentScore * SPEED_INCREMENT);
      gameLoopRef.current = window.setInterval(moveSnake, speed);
    }
    return () => { if (gameLoopRef.current) clearInterval(gameLoopRef.current); };
  }, [gameState, moveSnake, snake.length]);

  return (
    <div className="relative glitch-border-cyan p-1 bg-black overflow-hidden shadow-[0_0_30px_rgba(0,255,255,0.2)]">
      {/* SCANLINE OVERLAY LOCAL */}
      <div className="absolute inset-0 pointer-events-none z-10 opacity-20 bg-[linear-gradient(rgba(0,0,0,0)_50%,rgba(0,255,255,0.1)_50%)] bg-[length:100%_4px]"></div>
      
      <div 
        className="grid bg-black"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
          width: 'min(90vw, 460px)',
          height: 'min(90vw, 460px)',
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const snakeIndex = snake.findIndex(s => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;

          return (
            <div key={i} className="border-[0.5px] border-cyan-500/5 flex items-center justify-center relative">
              {snakeIndex === 0 && (
                <div className="w-full h-full bg-cyan shadow-[0_0_10px_#00ffff] z-20"></div>
              )}
              {snakeIndex > 0 && (
                <div className="w-[80%] h-[80%] bg-cyan/40 border border-cyan/60"></div>
              )}
              {isFood && (
                <div className="w-[70%] h-[70%] bg-magenta animate-pulse shadow-[0_0_15px_#ff00ff]"></div>
              )}
            </div>
          );
        })}
      </div>

      {/* SYSTEM STATE OVERLAYS */}
      {(gameState === GameState.IDLE || gameState === GameState.GAME_OVER) && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md p-6 text-center">
          <div className="mb-8 tear-effect">
            <h2 className={`text-6xl font-bold tracking-[0.2em] italic mb-2 ${gameState === GameState.GAME_OVER ? 'text-magenta' : 'text-cyan'}`}>
              {gameState === GameState.GAME_OVER ? 'SYSTEM_HALT' : 'READY?'}
            </h2>
            <div className="h-1 w-full bg-gradient-to-r from-transparent via-cyan to-transparent opacity-50"></div>
          </div>
          
          <button 
            onClick={resetGame}
            className={`group relative flex items-center gap-4 px-10 py-5 border-2 uppercase font-bold tracking-widest transition-all ${gameState === GameState.GAME_OVER ? 'border-magenta text-magenta hover:bg-magenta/20' : 'border-cyan text-cyan hover:bg-cyan/20'}`}
          >
            {gameState === GameState.GAME_OVER ? <RefreshCcw size={20} /> : <Power size={20} />}
            <span>{gameState === GameState.GAME_OVER ? 'RE_INIT' : 'EXECUTE'}</span>
            <div className={`absolute -top-1 -right-1 w-3 h-3 ${gameState === GameState.GAME_OVER ? 'bg-magenta' : 'bg-cyan'}`}></div>
            <div className={`absolute -bottom-1 -left-1 w-3 h-3 ${gameState === GameState.GAME_OVER ? 'bg-magenta' : 'bg-cyan'}`}></div>
          </button>

          {gameState === GameState.GAME_OVER && (
            <div className="mt-8 font-mono text-magenta/60 text-xs">
              ERROR_LOG: SEGMENTATION_FAULT_AT_0x{Math.floor(Math.random()*99999).toString(16).toUpperCase()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SnakeGame;
