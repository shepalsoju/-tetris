import React, { useState, useRef } from 'react';
import { useInterval } from './hooks/useInterval';
import { usePlayer } from './hooks/usePlayer';
import { useStage } from './hooks/useStage';
import { useGameStatus } from './hooks/useGameStatus';
import { checkCollision, createBoard } from './utils';
import Cell from './components/Cell';
import Display from './components/Display';
import Controls from './components/Controls';
import { GameStatus } from './types';

const App: React.FC = () => {
  const [dropTime, setDropTime] = useState<number | null>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.MENU);
  
  const { player, updatePlayerPos, resetPlayer, playerRotate, setPlayer } = usePlayer();
  const { stage, setStage, rowsCleared } = useStage(player, resetPlayer);
  const { score, setScore, rows, setRows, level, setLevel } = useGameStatus(rowsCleared);
  const gameAreaRef = useRef<HTMLDivElement>(null);

  // Ghost Piece Logic
  const getGhostPos = () => {
    let ghostY = player.pos.y;
    while (!checkCollision({ ...player, pos: { x: player.pos.x, y: ghostY + 1 } }, stage, { x: 0, y: 0 })) {
        ghostY += 1;
    }
    return { x: player.pos.x, y: ghostY };
  };
  const ghostPos = getGhostPos();

  const movePlayer = (dir: number) => {
    if (!checkCollision(player, stage, { x: dir, y: 0 })) {
      updatePlayerPos({ x: dir, y: 0, collided: false });
    }
  };

  const startGame = () => {
    // Reset everything
    setStage(createBoard());
    setDropTime(1000);
    resetPlayer();
    setScore(0);
    setLevel(0);
    setRows(0);
    setGameStatus(GameStatus.PLAYING);
    gameAreaRef.current?.focus();
  };

  const pauseGame = () => {
    if (gameStatus === GameStatus.PLAYING) {
        setGameStatus(GameStatus.PAUSED);
        setDropTime(null);
    } else if (gameStatus === GameStatus.PAUSED) {
        setGameStatus(GameStatus.PLAYING);
        setDropTime(1000 / (level + 1) + 200);
    }
  };

  const drop = () => {
    // Increase level every 10 rows
    if (rows > (level + 1) * 10) {
      setLevel((prev) => prev + 1);
      setDropTime(1000 / (level + 1) + 200);
    }

    if (!checkCollision(player, stage, { x: 0, y: 1 })) {
      updatePlayerPos({ x: 0, y: 1, collided: false });
    } else {
      // Game Over
      if (player.pos.y < 1) {
        setGameStatus(GameStatus.GAMEOVER);
        setDropTime(null);
      }
      updatePlayerPos({ x: 0, y: 0, collided: true });
    }
  };

  const keyUp = ({ keyCode }: { keyCode: number }) => {
    if (gameStatus !== GameStatus.PLAYING) return;
    if (keyCode === 40) {
      setDropTime(1000 / (level + 1) + 200);
    }
  };

  const dropPlayer = () => {
    setDropTime(null);
    drop();
  };

  const hardDrop = () => {
      let tempY = 0;
      while(!checkCollision(player, stage, {x:0, y: tempY + 1})) {
          tempY += 1;
      }
      updatePlayerPos({x: 0, y: tempY, collided: true});
  }

  const move = ({ keyCode, preventDefault }: KeyboardEvent) => {
    if (gameStatus !== GameStatus.PLAYING) {
        // Allow starting with Enter
        if (keyCode === 13) startGame();
        return;
    }

    // Arrows or WASD
    if (keyCode === 37 || keyCode === 65) { // Left
      movePlayer(-1);
    } else if (keyCode === 39 || keyCode === 68) { // Right
      movePlayer(1);
    } else if (keyCode === 40 || keyCode === 83) { // Down
      dropPlayer();
    } else if (keyCode === 38 || keyCode === 87) { // Up (Rotate)
      playerRotate(stage, 1);
    } else if (keyCode === 32) { // Space (Hard Drop)
      preventDefault && preventDefault();
      hardDrop();
    } else if (keyCode === 27 || keyCode === 80) { // Esc or P (Pause)
      pauseGame();
    }
  };

  useInterval(() => {
    drop();
  }, dropTime);

  return (
    <div
      className="w-full h-screen bg-slate-950 flex justify-center items-center outline-none overflow-hidden touch-none"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => move(e.nativeEvent)}
      onKeyUp={(e) => keyUp(e.nativeEvent)}
      ref={gameAreaRef}
    >
      <div className="relative flex flex-col md:flex-row items-start justify-center gap-6 p-4 max-w-4xl w-full">
        
        {/* Left Stats (Desktop) */}
        <div className="hidden md:flex flex-col w-40 gap-4">
            <h1 className="text-4xl font-bold text-cyan-400 mb-4 tracking-tighter" style={{ textShadow: '0 0 20px rgba(34,211,238,0.5)' }}>NEON<br/>TETRIS</h1>
            <p className="text-slate-500 text-sm">Arrows to move<br/>Up to rotate<br/>Space to hard drop</p>
        </div>

        {/* Game Board */}
        <div className="relative bg-slate-900 border-4 border-slate-700 rounded-lg p-1 shadow-2xl">
            {/* Grid */}
            <div 
                className="grid grid-rows-[repeat(20,minmax(0,1fr))] grid-cols-[repeat(10,minmax(0,1fr))] gap-[1px] bg-slate-800"
                style={{
                    width: 'calc(85vh * 0.5)', // Aspect ratio 1:2 based on height
                    height: '85vh',
                    maxWidth: '90vw',
                    maxHeight: 'calc(90vw * 2)'
                }}
            >
            {stage.map((row, y) =>
                row.map((cell, x) => {
                    // Check if this cell is part of the ghost piece
                    const isGhost = 
                        gameStatus === GameStatus.PLAYING &&
                        !cell?.locked && // not a locked piece
                        y >= ghostPos.y && y < ghostPos.y + player.tetromino.shape.length && // inside ghost bounding box Y
                        x >= ghostPos.x && x < ghostPos.x + player.tetromino.shape[0].length && // inside ghost bounding box X
                        player.tetromino.shape[y - ghostPos.y][x - ghostPos.x] !== 0; // is actual shape part

                    // Actual piece overrides ghost
                    const cellData = cell ? cell.type : (isGhost ? player.tetromino.type : 0);
                    
                    return <Cell key={`${x}-${y}`} type={cellData} isGhost={!cell && isGhost} />;
                })
            )}
            </div>

            {/* Overlays */}
            {gameStatus !== GameStatus.PLAYING && (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center z-10 text-center">
                    {gameStatus === GameStatus.GAMEOVER ? (
                        <>
                            <h2 className="text-5xl font-black text-red-500 mb-4 drop-shadow-lg">GAME OVER</h2>
                            <p className="text-white mb-6 text-xl">Final Score: {score}</p>
                            <button 
                                onClick={startGame}
                                className="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-full transition-all hover:scale-105 shadow-[0_0_20px_rgba(6,182,212,0.6)]"
                            >
                                Try Again
                            </button>
                        </>
                    ) : gameStatus === GameStatus.PAUSED ? (
                        <>
                            <h2 className="text-4xl font-bold text-white mb-6">PAUSED</h2>
                            <button onClick={pauseGame} className="px-8 py-3 bg-white text-slate-900 font-bold rounded-full">Resume</button>
                        </>
                    ) : (
                        <>
                            <h2 className="text-4xl font-bold text-cyan-400 mb-8" style={{ textShadow: '0 0 20px rgba(34,211,238,0.5)' }}>READY?</h2>
                            <button 
                                onClick={startGame}
                                className="px-10 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xl rounded-xl transition-all hover:scale-105 shadow-xl border border-white/20"
                            >
                                START GAME
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>

        {/* Right Stats (Score & Controls) */}
        <div className="flex flex-col w-full md:w-48 gap-4 mt-4 md:mt-0">
            <Display label="Score" text={score.toString()} />
            <Display label="Rows" text={rows.toString()} />
            <Display label="Level" text={level.toString()} />
            
            {/* Mobile-only Start/Pause when playing */}
            <div className="md:hidden flex gap-2">
                 {gameStatus === GameStatus.MENU && (
                     <button onClick={startGame} className="flex-1 py-3 bg-cyan-600 rounded-lg font-bold">Start</button>
                 )}
                 {gameStatus === GameStatus.PLAYING && (
                     <button onClick={pauseGame} className="flex-1 py-2 bg-slate-700 rounded-lg text-sm border border-slate-600">Pause</button>
                 )}
                 {gameStatus === GameStatus.PAUSED && (
                     <button onClick={pauseGame} className="flex-1 py-2 bg-green-600 rounded-lg text-sm">Resume</button>
                 )}
            </div>
        </div>

      </div>
      
      {/* Mobile Controls Overlay */}
      <Controls 
        isPlaying={gameStatus === GameStatus.PLAYING}
        onMoveLeft={() => movePlayer(-1)}
        onMoveRight={() => movePlayer(1)}
        onRotate={() => playerRotate(stage, 1)}
        onDrop={() => dropPlayer()}
        onHardDrop={() => hardDrop()}
      />
    </div>
  );
};

export default App;