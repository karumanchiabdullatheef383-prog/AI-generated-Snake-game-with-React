import React, { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 }
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(INITIAL_SPEED);
  
  const directionRef = useRef(INITIAL_DIRECTION);
  const gameLoopRef = useRef<number | null>(null);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // Check if food is on snake
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setSpeed(INITIAL_SPEED);
    setFood(generateFood(INITIAL_SNAKE));
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent default scrolling for arrow keys
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === ' ' && !gameOver) {
      setIsPaused(prev => !prev);
      return;
    }

    if (isPaused || gameOver) return;

    const currentDir = directionRef.current;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
        break;
    }
  }, [isPaused, gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const moveSnake = useCallback(() => {
    if (isPaused || gameOver) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y
      };

      // Check wall collision
      if (
        newHead.x < 0 || 
        newHead.x >= GRID_SIZE || 
        newHead.y < 0 || 
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }

      // Check self collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          if (newScore > highScore) setHighScore(newScore);
          return newScore;
        });
        setFood(generateFood(newSnake));
        // Increase speed slightly
        setSpeed(s => Math.max(50, s - 2));
      } else {
        newSnake.pop(); // Remove tail if no food eaten
      }

      return newSnake;
    });
  }, [food, gameOver, isPaused, generateFood, highScore]);

  useEffect(() => {
    if (!isPaused && !gameOver) {
      gameLoopRef.current = window.setInterval(moveSnake, speed);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake, isPaused, gameOver, speed]);

  // Mobile controls
  const handleMobileControl = (newDir: Point) => {
    if (isPaused || gameOver) return;
    const currentDir = directionRef.current;
    // Prevent 180 degree turns
    if (newDir.x !== 0 && currentDir.x === -newDir.x) return;
    if (newDir.y !== 0 && currentDir.y === -newDir.y) return;
    directionRef.current = newDir;
  };

  return (
    <div className="flex flex-col items-center bg-black border-4 border-[#00ffff] p-4 md:p-6 w-full max-w-md md:max-w-xl relative overflow-hidden shadow-[-8px_8px_0_#ff00ff]">
      <div className="absolute top-0 right-0 w-2 h-full bg-[#ff00ff] animate-pulse"></div>

      {/* Header / Score */}
      <div className="w-full flex justify-between items-center mb-4 px-2 border-b-4 border-[#ff00ff] pb-4">
        <div className="flex flex-col">
          <span className="text-[#ff00ff] text-xl uppercase tracking-widest">&gt; SYS.SCORE</span>
          <span className="text-5xl font-bold text-[#00ffff]">
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsPaused(!isPaused)} 
            className="px-4 py-2 border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-none uppercase text-xl font-bold"
            disabled={gameOver}
          >
            {isPaused && !gameOver ? 'EXEC' : 'HALT'}
          </button>
          <button 
            onClick={resetGame}
            className="px-4 py-2 border-2 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-none uppercase text-xl font-bold"
          >
            RST
          </button>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-[#ff00ff] text-xl uppercase tracking-widest flex items-center gap-1">
            &gt; MAX.MEM
          </span>
          <span className="text-3xl font-bold text-[#00ffff]">
            {highScore.toString().padStart(4, '0')}
          </span>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative bg-black border-4 border-[#ff00ff] w-full flex justify-center">
        {/* Grid Background */}
        <div 
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)',
            backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
          }}
        ></div>

        <div 
          className="relative grid"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(100%, 400px)',
            aspectRatio: '1/1'
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            
            const isSnakeHead = snake[0].x === x && snake[0].y === y;
            const isSnakeBody = snake.some((segment, idx) => idx !== 0 && segment.x === x && segment.y === y);
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className={`w-full h-full ${
                  isSnakeHead ? 'bg-[#ff00ff] z-10' :
                  isSnakeBody ? 'bg-[#00ffff]' :
                  isFood ? 'bg-white animate-ping z-10' :
                  ''
                }`}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-4 border-red-600">
            <h3 className="text-5xl font-bold text-red-600 mb-2 glitch-text" data-text="FATAL_ERR">FATAL_ERR</h3>
            <p className="text-[#00ffff] mb-6 text-2xl uppercase">MEM_DUMP: <span className="text-[#ff00ff] font-bold">{score}</span></p>
            <button 
              onClick={resetGame}
              className="px-6 py-3 border-4 border-red-600 text-red-600 font-bold hover:bg-red-600 hover:text-black transition-none flex items-center gap-2 uppercase text-2xl"
            >
              &gt; REBOOT.SEQ
            </button>
          </div>
        )}

        {isPaused && !gameOver && score === 0 && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
            <button 
              onClick={() => setIsPaused(false)}
              className="px-8 py-4 border-4 border-[#00ffff] text-[#00ffff] font-bold text-3xl hover:bg-[#00ffff] hover:text-black transition-none flex items-center gap-2 uppercase"
            >
              &gt; INIT.SNAKE.EXE
            </button>
            <p className="text-[#ff00ff] mt-4 text-xl uppercase">INPUT: ARROWS / WASD</p>
            <p className="text-[#ff00ff] text-xl uppercase">INTERRUPT: SPACE</p>
          </div>
        )}
        
        {isPaused && !gameOver && score > 0 && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
             <h3 className="text-5xl font-bold text-[#ff00ff] mb-6 tracking-widest uppercase">SYS.HALTED</h3>
             <button 
              onClick={() => setIsPaused(false)}
              className="px-8 py-3 border-4 border-[#00ffff] text-[#00ffff] font-bold text-2xl hover:bg-[#00ffff] hover:text-black transition-none flex items-center gap-2 uppercase"
            >
              &gt; RESUME.OP
            </button>
          </div>
        )}
      </div>

      {/* Mobile Controls */}
      <div className="grid grid-cols-3 gap-2 mt-6 md:hidden w-full max-w-[200px]">
        <div />
        <button 
          className="border-2 border-[#00ffff] bg-black p-4 active:bg-[#00ffff] active:text-black flex justify-center text-[#00ffff]"
          onClick={() => handleMobileControl({ x: 0, y: -1 })}
        >
          <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[15px] border-b-current"></div>
        </button>
        <div />
        <button 
          className="border-2 border-[#00ffff] bg-black p-4 active:bg-[#00ffff] active:text-black flex justify-center items-center text-[#00ffff]"
          onClick={() => handleMobileControl({ x: -1, y: 0 })}
        >
          <div className="w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-r-[15px] border-r-current"></div>
        </button>
        <button 
          className="border-2 border-[#ff00ff] bg-black p-4 active:bg-[#ff00ff] active:text-black flex justify-center items-center text-[#ff00ff]"
          onClick={() => handleMobileControl({ x: 0, y: 1 })}
        >
          <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[15px] border-t-current"></div>
        </button>
        <button 
          className="border-2 border-[#00ffff] bg-black p-4 active:bg-[#00ffff] active:text-black flex justify-center items-center text-[#00ffff]"
          onClick={() => handleMobileControl({ x: 1, y: 0 })}
        >
          <div className="w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-l-[15px] border-l-current"></div>
        </button>
      </div>

    </div>
  );
}
