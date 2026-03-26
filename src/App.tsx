/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, RefreshCw } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "AUDIO_STREAM_01",
    artist: "SYS.GEN // SYNTH.WAV",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "AUDIO_STREAM_02",
    artist: "SYS.GEN // RETRO.WAV",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "AUDIO_STREAM_03",
    artist: "SYS.GEN // DARK.WAV",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

export default function App() {
  // Music Player State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Snake Game State
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 15, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  // --- Music Player Logic ---
  const handleNextTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  }, []);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(TRACKS[currentTrackIndex].url);
      audioRef.current.loop = false;
      audioRef.current.addEventListener('ended', handleNextTrack);
    } else {
      audioRef.current.src = TRACKS[currentTrackIndex].url;
    }

    if (isPlaying) {
      audioRef.current.play().catch(e => console.error("Audio play failed:", e));
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', handleNextTrack);
      }
    };
  }, [currentTrackIndex, handleNextTrack]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handlePlayPause = () => setIsPlaying(!isPlaying);

  const handlePrevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  // --- Snake Game Logic ---
  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // eslint-disable-next-line no-loop-func
      const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsGameStarted(true);
    setFood(generateFood());
    setSpeed(INITIAL_SPEED);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }

      if (!isGameStarted || gameOver) {
        if (e.key === 'Enter') resetGame();
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isGameStarted, gameOver]);

  useEffect(() => {
    if (!isGameStarted || gameOver) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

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
          setScore(s => s + 10);
          setFood(generateFood());
          setSpeed(s => Math.max(50, s - 2)); // Increase speed slightly
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, speed);
    return () => clearInterval(gameLoop);
  }, [direction, food, gameOver, isGameStarted, speed, generateFood]);


  return (
    <div className="min-h-screen bg-black text-cyan-400 font-mono flex flex-col items-center justify-center p-4 overflow-hidden relative selection:bg-fuchsia-500 selection:text-black">
      
      {/* CRT Overlays */}
      <div className="scanlines"></div>
      <div className="static-noise"></div>

      <div className="z-10 w-full max-w-5xl flex flex-col gap-8 items-center tear">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 
            className="text-6xl font-black tracking-tighter uppercase glitch text-cyan-400"
            data-text="SERPENT_PROTOCOL"
          >
            SERPENT_PROTOCOL
          </h1>
          <p className="text-fuchsia-500 text-xl tracking-widest uppercase animate-pulse">
            [ SYSTEM INITIALIZED ]
          </p>
        </div>

        {/* Main Content Area */}
        <div className="flex flex-col lg:flex-row gap-8 w-full items-center justify-center">
          
          {/* Game Container */}
          <div className="relative w-full max-w-[450px]">
            <div className="bg-black border-raw p-6 flex flex-col items-center">
              
              {/* Score Board */}
              <div className="w-full flex justify-between items-center mb-4 border-b-2 border-fuchsia-500 pb-2">
                <div className="text-cyan-400 flex flex-col">
                  <span className="text-sm text-fuchsia-500 uppercase tracking-wider">DATA_EXTRACTED</span>
                  <span className="text-3xl font-bold leading-none">{score.toString().padStart(4, '0')}</span>
                </div>
                <div className="text-cyan-400 flex flex-col items-end">
                  <span className="text-sm text-fuchsia-500 uppercase tracking-wider">CLOCK_CYCLES</span>
                  <span className="text-3xl font-bold leading-none">{Math.floor((INITIAL_SPEED - speed) / 2)}</span>
                </div>
              </div>

              {/* Game Grid */}
              <div 
                className="bg-black border-2 border-cyan-400 relative"
                style={{
                  width: `${GRID_SIZE * 20}px`,
                  height: `${GRID_SIZE * 20}px`,
                }}
              >
                {!isGameStarted && !gameOver && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
                    <button 
                      onClick={resetGame}
                      className="px-6 py-3 bg-black border-raw-magenta text-fuchsia-500 uppercase tracking-widest hover:bg-fuchsia-500 hover:text-black transition-colors duration-75 cursor-pointer text-xl"
                    >
                      INITIATE_SEQUENCE
                    </button>
                  </div>
                )}

                {gameOver && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20 gap-4">
                    <div 
                      className="text-fuchsia-500 font-black text-4xl uppercase tracking-widest glitch"
                      data-text="FATAL_EXCEPTION"
                    >
                      FATAL_EXCEPTION
                    </div>
                    <div className="text-cyan-400 text-xl">
                      FINAL_DATA: {score}
                    </div>
                    <button 
                      onClick={resetGame}
                      className="mt-4 flex items-center gap-2 px-6 py-3 bg-black border-raw text-cyan-400 uppercase tracking-widest hover:bg-cyan-400 hover:text-black transition-colors duration-75 cursor-pointer text-lg"
                    >
                      <RefreshCw size={18} /> REBOOT_SYSTEM
                    </button>
                  </div>
                )}

                {/* Food */}
                <div 
                  className="absolute bg-fuchsia-500 animate-ping"
                  style={{
                    width: '20px',
                    height: '20px',
                    left: `${food.x * 20}px`,
                    top: `${food.y * 20}px`,
                  }}
                />
                <div 
                  className="absolute bg-fuchsia-500"
                  style={{
                    width: '20px',
                    height: '20px',
                    left: `${food.x * 20}px`,
                    top: `${food.y * 20}px`,
                  }}
                />

                {/* Snake */}
                {snake.map((segment, index) => {
                  const isHead = index === 0;
                  return (
                    <div
                      key={`${segment.x}-${segment.y}-${index}`}
                      className={`absolute ${isHead ? 'bg-fuchsia-500 z-10' : 'bg-cyan-400'}`}
                      style={{
                        width: '20px',
                        height: '20px',
                        left: `${segment.x * 20}px`,
                        top: `${segment.y * 20}px`,
                      }}
                    >
                      {isHead && (
                        <div className="w-full h-full relative">
                          <div className={`absolute w-2 h-2 bg-black ${direction.x === 1 ? 'right-0 top-0' : direction.x === -1 ? 'left-0 top-0' : direction.y === 1 ? 'bottom-0 right-0' : 'top-0 right-0'}`}></div>
                          <div className={`absolute w-2 h-2 bg-black ${direction.x === 1 ? 'right-0 bottom-0' : direction.x === -1 ? 'left-0 bottom-0' : direction.y === 1 ? 'bottom-0 left-0' : 'top-0 left-0'}`}></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-4 text-fuchsia-500 text-sm text-center uppercase">
                [INPUT: WASD / ARROWS] <br/> [EXEC: ENTER]
              </div>
            </div>
          </div>

          {/* Music Player */}
          <div className="w-full max-w-sm relative">
            <div className="bg-black border-raw-magenta p-6 flex flex-col gap-6">
              
              {/* Player Header */}
              <div className="flex items-center justify-between border-b-2 border-cyan-400 pb-4">
                <div className="text-sm text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                  <div className={`w-3 h-3 ${isPlaying ? 'bg-fuchsia-500 animate-ping' : 'bg-gray-800'}`}></div>
                  ACTIVE_STREAM
                </div>
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-cyan-400 hover:text-fuchsia-500 transition-colors cursor-pointer"
                >
                  {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                </button>
              </div>

              {/* Track Info */}
              <div className="flex flex-col items-center text-center gap-2 py-4">
                {/* Visualizer Mock */}
                <div className="flex items-end gap-1 h-16 mb-4 w-full justify-center">
                  {[...Array(16)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-3 ${i % 2 === 0 ? 'bg-cyan-400' : 'bg-fuchsia-500'} ${isPlaying ? 'animate-pulse' : ''}`}
                      style={{ 
                        height: isPlaying ? `${Math.max(10, Math.random() * 100)}%` : '10%',
                        animationDuration: `${0.1 + Math.random() * 0.3}s`,
                        transition: 'height 0.1s steps(4)'
                      }}
                    ></div>
                  ))}
                </div>
                
                <h2 className="text-2xl font-bold text-fuchsia-500 uppercase">
                  {TRACKS[currentTrackIndex].title}
                </h2>
                <p className="text-lg text-cyan-400">
                  {TRACKS[currentTrackIndex].artist}
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-6 pt-2">
                <button 
                  onClick={handlePrevTrack}
                  className="p-3 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-colors cursor-pointer border-2 border-transparent hover:border-cyan-400"
                >
                  <SkipBack size={28} />
                </button>
                
                <button 
                  onClick={handlePlayPause}
                  className="p-4 bg-black border-2 border-fuchsia-500 text-fuchsia-500 hover:bg-fuchsia-500 hover:text-black transition-colors cursor-pointer"
                >
                  {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                </button>
                
                <button 
                  onClick={handleNextTrack}
                  className="p-3 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-colors cursor-pointer border-2 border-transparent hover:border-cyan-400"
                >
                  <SkipForward size={28} />
                </button>
              </div>

              {/* Playlist */}
              <div className="mt-4 pt-4 border-t-2 border-cyan-400 flex flex-col gap-2">
                {TRACKS.map((track, idx) => (
                  <button
                    key={track.id}
                    onClick={() => {
                      setCurrentTrackIndex(idx);
                      setIsPlaying(true);
                    }}
                    className={`flex items-center justify-between p-2 text-left text-lg transition-colors cursor-pointer ${
                      idx === currentTrackIndex 
                        ? 'bg-fuchsia-500 text-black' 
                        : 'text-cyan-400 hover:bg-cyan-900'
                    }`}
                  >
                    <span className="truncate pr-4">[{idx + 1}] {track.title}</span>
                    {idx === currentTrackIndex && isPlaying && (
                      <span className="text-black animate-pulse">
                        &lt;PLAYING&gt;
                      </span>
                    )}
                  </button>
                ))}
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
