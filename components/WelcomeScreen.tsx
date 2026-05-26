import React, { useState } from 'react';
import { RESTAURANT_TITLE, RESTAURANT_SUBTITLE } from '../constants';
import welcomeVideo from '/assets/welcome-video.mp4';

interface WelcomeScreenProps {
  onEnter: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onEnter }) => {
  const [isMuted, setIsMuted] = useState(true); 

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-150px)] text-center relative">
      <video 
        autoPlay 
        loop 
        muted={isMuted}
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover opacity-20"
        src={welcomeVideo}
      />

      <div className="relative z-10 p-4 md:p-6 bg-black bg-opacity-50 rounded-lg">
        <h1 className="text-5xl sm:text-6xl md:text-8xl font-bold mb-2 font-cinzel tracking-wider" style={{ color: '#EADFC9' }}>{RESTAURANT_TITLE}</h1>
        <div className="flex items-center justify-center w-full my-6 md:my-8">
          <div className="w-10 sm:w-16 h-px bg-amber-300"></div>
          <p className="text-xs sm:text-sm md:text-base font-light tracking-widest uppercase mx-3 sm:mx-4" style={{ color: '#EADFC9' }}>{RESTAURANT_SUBTITLE}</p>
          <div className="w-10 sm:w-16 h-px bg-amber-300"></div>
        </div>
        <button
          onClick={onEnter}
          className="bg-amber-500 text-gray-900 font-bold py-3 px-8 rounded-lg text-lg md:text-xl hover:bg-amber-400 transition-transform transform hover:scale-105"
        >
          Ver Menú
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;
