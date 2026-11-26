import React from 'react';
import { BookOpen, Camera, Compass, Home, User } from 'lucide-react';

export type NavTab = 'home' | 'diary' | 'scan' | 'explore' | 'profile';

interface BottomNavBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export function BottomNavBar({ activeTab, onSelectTab }: BottomNavBarProps) {
  return (
    <nav
      aria-label="Mobile Navigation Bar"
      className="fixed left-0 right-0 z-40 flex justify-center px-4 pointer-events-none select-none"
      style={{
        bottom: 'max(env(safe-area-inset-bottom, 16px), 16px)',
      }}
    >
      <div className="pointer-events-auto w-full max-w-sm sm:max-w-md bg-[#18181B]/95 backdrop-blur-xl border border-white/10 rounded-full py-2 px-3 shadow-[0_12px_40px_rgba(0,0,0,0.35)] flex items-center justify-between">
        {/* Tab 1: Home */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          aria-label="Go to Home Dashboard"
          className={`relative flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all ${
            activeTab === 'home'
              ? 'text-white'
              : 'text-[#8E8E93] hover:text-white/80 active:scale-95'
          }`}
        >
          <Home className="w-5 h-5 stroke-[2.2]" />
          {activeTab === 'home' && (
            <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-[#FF6A3D]" />
          )}
        </button>

        {/* Tab 2: Diary */}
        <button
          type="button"
          onClick={() => onSelectTab('diary')}
          aria-label="Go to Food Diary"
          className={`relative flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all ${
            activeTab === 'diary'
              ? 'text-white'
              : 'text-[#8E8E93] hover:text-white/80 active:scale-95'
          }`}
        >
          <BookOpen className="w-5 h-5 stroke-[2.2]" />
          {activeTab === 'diary' && (
            <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-[#FF6A3D]" />
          )}
        </button>

        {/* Tab 3: Center Elevated Scanner Action Button */}
        <div className="relative -mt-6">
          <button
            type="button"
            onClick={() => onSelectTab('scan')}
            aria-label="Scan food with AI"
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#FF5252] to-[#FF8C42] text-white flex items-center justify-center shadow-[0_8px_24px_rgba(255,106,61,0.55)] ring-4 ring-[#FAF7F2] active:scale-90 transition-all group"
          >
            <Camera className="w-6 h-6 stroke-[2.5] group-hover:scale-110 transition-transform" />
          </button>
        </div>

        {/* Tab 4: Recipes / Explore */}
        <button
          type="button"
          onClick={() => onSelectTab('explore')}
          aria-label="Explore Recipes"
          className={`relative flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all ${
            activeTab === 'explore'
              ? 'text-white'
              : 'text-[#8E8E93] hover:text-white/80 active:scale-95'
          }`}
        >
          <Compass className="w-5 h-5 stroke-[2.2]" />
          {activeTab === 'explore' && (
            <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-[#FF6A3D]" />
          )}
        </button>

        {/* Tab 5: Profile */}
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          aria-label="Go to Profile & Settings"
          className={`relative flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all ${
            activeTab === 'profile'
              ? 'text-white'
              : 'text-[#8E8E93] hover:text-white/80 active:scale-95'
          }`}
        >
          <User className="w-5 h-5 stroke-[2.2]" />
          {activeTab === 'profile' && (
            <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-[#FF6A3D]" />
          )}
        </button>
      </div>
    </nav>
  );
}
