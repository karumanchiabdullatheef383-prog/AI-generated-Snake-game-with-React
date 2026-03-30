import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "Cyberpunk City (AI Gen)",
    artist: "Neon Synth",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/cyberpunk/400/400"
  },
  {
    id: 2,
    title: "Digital Horizon",
    artist: "AI Beats",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/neon/400/400"
  },
  {
    id: 3,
    title: "Retro Wave",
    artist: "Synth Mind",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/retrowave/400/400"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const progressPercent = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(progressPercent || 0);
    }
  };

  const handleTrackEnded = () => {
    nextTrack();
  };

  return (
    <div className="bg-black border-4 border-[#ff00ff] p-6 flex flex-col items-center relative overflow-hidden shadow-[8px_8px_0_#00ffff]">
      {/* Glitchy background element */}
      <div className="absolute top-0 left-0 w-full h-2 bg-[#00ffff] animate-pulse"></div>
      
      <div className="text-[#ff00ff] text-2xl mb-4 w-full text-left border-b-4 border-[#ff00ff] pb-2 uppercase tracking-widest">
        &gt; AUDIO.STREAM_
      </div>

      <div className="relative w-full aspect-square mb-6 overflow-hidden border-4 border-[#00ffff] filter contrast-150 grayscale sepia hue-rotate-180">
        <img src={currentTrack.cover} alt="DATA.IMG" className="w-full h-full object-cover mix-blend-screen" referrerPolicy="no-referrer" />
        <div className="absolute inset-0 bg-[#ff00ff] mix-blend-overlay opacity-50"></div>
      </div>

      <h2 className="text-3xl font-bold text-[#00ffff] mb-1 text-center truncate w-full uppercase bg-[#ff00ff] text-black px-2">{currentTrack.title}</h2>
      <p className="text-[#ff00ff] text-xl mb-6 uppercase tracking-widest">ID: {currentTrack.artist}</p>

      {/* Progress Bar - Blocky */}
      <div className="w-full h-4 border-2 border-[#00ffff] mb-6 relative">
        <div 
          className="h-full bg-[#ff00ff]"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-6 mb-6 w-full">
        <button onClick={prevTrack} className="text-[#00ffff] hover:bg-[#00ffff] hover:text-black border-2 border-[#00ffff] p-2 transition-none">
          <SkipBack size={32} />
        </button>
        <button 
          onClick={togglePlay} 
          className="w-16 h-16 flex items-center justify-center border-4 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-none"
        >
          {isPlaying ? <Pause size={40} /> : <Play size={40} className="ml-1" />}
        </button>
        <button onClick={nextTrack} className="text-[#00ffff] hover:bg-[#00ffff] hover:text-black border-2 border-[#00ffff] p-2 transition-none">
          <SkipForward size={32} />
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3 w-full border-t-4 border-[#ff00ff] pt-4">
        <button onClick={() => setIsMuted(!isMuted)} className="text-[#ff00ff] hover:text-[#00ffff]">
          {isMuted || volume === 0 ? <VolumeX size={28} /> : <Volume2 size={28} />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            setIsMuted(false);
          }}
          className="w-full h-2 bg-black border-2 border-[#00ffff] appearance-none cursor-pointer accent-[#ff00ff]"
        />
      </div>

      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnded}
      />
    </div>
  );
}
