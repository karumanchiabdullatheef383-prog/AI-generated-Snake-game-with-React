/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-[#00ffff] flex flex-col items-center justify-center p-4 overflow-x-hidden crt-flicker">
      <div className="scanlines"></div>
      <div className="static-noise"></div>
      
      <div className="z-10 w-full flex flex-col items-center">
        <div className="mb-8 w-full flex justify-center screen-tear">
          <h1 className="glitch-text text-center" data-text="SYS.CORE.OVERRIDE">
            SYS.CORE.OVERRIDE
          </h1>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-8 w-full max-w-6xl items-center lg:items-start justify-center">
          {/* Music Player Panel */}
          <div className="w-full max-w-md lg:w-1/3 screen-tear" style={{ animationDelay: '0.5s' }}>
            <MusicPlayer />
          </div>

          {/* Game Panel */}
          <div className="w-full lg:w-2/3 flex justify-center screen-tear" style={{ animationDelay: '1.2s' }}>
            <SnakeGame />
          </div>
        </div>
      </div>
    </div>
  );
}
