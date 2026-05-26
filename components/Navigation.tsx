import React from 'react';
import { RESTAURANT_TITLE, RESTAURANT_SUBTITLE } from '../constants';

type View = 'welcome' | 'menu' | 'kitchen' | 'admin' | 'caja' | 'orderStatus';

interface NavigationProps {
  onNavigate: (view: View) => void;
  activeView: View;
}

const Navigation: React.FC<NavigationProps> = ({ onNavigate, activeView }) => {
  const navItems: { view: View; label: string }[] = [
    { view: 'menu', label: 'Cliente' },
    { view: 'kitchen', label: 'Cocina' },
    { view: 'caja', label: 'Caja' },
    { view: 'admin', label: 'Admin' },
  ];

  const getButtonClass = (view: View) => {
    const baseClass = "font-semibold transition-all duration-300 px-4 py-2 rounded-md text-sm uppercase tracking-wider";
    if (view === activeView) {
      return `${baseClass} bg-amber-500 text-gray-900 shadow-md scale-105`;
    }
    return `${baseClass} text-gray-300 hover:bg-gray-700 hover:text-amber-400`;
  };

  return (
    <nav className="bg-gray-900 shadow-lg sticky top-0 z-40 border-b-2 border-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div 
            className="flex-shrink-0 cursor-pointer" 
            onClick={() => onNavigate('welcome')}
          >
            <div className="flex flex-col items-start">
                <span className="text-amber-400 text-2xl font-bold font-cinzel tracking-wider leading-none">{RESTAURANT_TITLE}</span>
                <span className="text-gray-400 text-xs font-light tracking-widest uppercase -mt-1">{RESTAURANT_SUBTITLE}</span>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navItems.map((item) => (
                <button 
                  key={item.view}
                  onClick={() => onNavigate(item.view)} 
                  className={getButtonClass(item.view)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
