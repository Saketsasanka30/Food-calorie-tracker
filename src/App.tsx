import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Camera,
  Compass,
  Home,
  Search,
  User as UserIcon,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { FoodDiary } from './components/FoodDiary.tsx';
import { FoodExplorer } from './components/FoodExplorer.tsx';
import { FoodScanner } from './components/FoodScanner.tsx';
import { FoodSearch } from './components/FoodSearch.tsx';
import { HomeDashboard } from './components/HomeDashboard.tsx';
import { NutritionAnalytics } from './components/NutritionAnalytics.tsx';
import { OnboardingModal } from './components/OnboardingModal.tsx';
import { ProfileSettings } from './components/ProfileSettings.tsx';
import { NutritionProvider, useNutrition } from './context/NutritionContext.tsx';
import type { MealType } from './shared/types.ts';

type ActiveTab =
  | 'home'
  | 'search'
  | 'explore'
  | 'scan'
  | 'diary'
  | 'analytics'
  | 'profile';

function AppShell() {
  const { user, profile, toastMessage } = useNutrition();
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [searchMealType, setSearchMealType] = useState<MealType>('lunch');
  const [dismissedOnboarding, setDismissedOnboarding] = useState(false);

  const showOnboarding = Boolean(user && !profile.onboardingCompleted && !dismissedOnboarding);

  const openSearchForMeal = (mealType: MealType = 'lunch') => {
    setSearchMealType(mealType);
    setActiveTab('search');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col">
      {/* Desktop & Mobile Top Navigation */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-black/[0.05] safe-top">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-serif text-2xl font-medium tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            Aahara
          </button>

          {/* Zone 2: Desktop Single-line Navigation */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6B655E]">
            {(
              [
                { id: 'home', label: 'Dashboard' },
                { id: 'search', label: 'Search' },
                { id: 'explore', label: 'Explore' },
                { id: 'diary', label: 'Diary' },
                { id: 'analytics', label: 'Analytics' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  activeTab === item.id
                    ? 'text-[#1C1917] border-[#E69A76]'
                    : 'border-transparent hover:text-[#1C1917]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action + Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('scan')}
              className="hidden sm:inline-flex min-h-[40px] px-4 py-2 rounded-xl bg-[#1C1917] hover:bg-black text-white text-xs font-medium items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              Scan food
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label="Open profile and settings"
              className={`min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center border transition-colors ${
                activeTab === 'profile'
                  ? 'bg-[#F9EAE1] border-[#E69A76] text-[#1C1917]'
                  : 'bg-[#F2ECE3] border-transparent text-[#6B655E] hover:text-[#1C1917]'
              }`}
            >
              <UserIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Secondary Quick Switcher when inside Search/Explore or Diary/Analytics */}
      {(activeTab === 'explore' || activeTab === 'search') && (
        <div className="md:hidden px-4 pt-3">
          <div className="grid grid-cols-2 gap-1 bg-[#F2ECE3] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('explore')}
              className={`py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'explore' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Recipes
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('search')}
              className={`py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'search' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Search Foods
            </button>
          </div>
        </div>
      )}

      {(activeTab === 'diary' || activeTab === 'analytics') && (
        <div className="md:hidden px-4 pt-3">
          <div className="grid grid-cols-2 gap-1 bg-[#F2ECE3] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('diary')}
              className={`py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'diary' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Food Diary
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'analytics' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B655E]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Analytics
            </button>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {activeTab === 'home' && (
          <HomeDashboard
            onOpenScanner={() => setActiveTab('scan')}
            onOpenSearch={(mealType) => openSearchForMeal(mealType)}
            onOpenDiary={() => setActiveTab('diary')}
          />
        )}
        {activeTab === 'scan' && (
          <FoodScanner onAddedToDiary={() => setActiveTab('home')} />
        )}
        {activeTab === 'search' && (
          <FoodSearch
            initialMealType={searchMealType}
            onFoodLogged={() => setActiveTab('home')}
          />
        )}
        {activeTab === 'explore' && <FoodExplorer />}
        {activeTab === 'diary' && (
          <FoodDiary onAddFood={(mealType) => openSearchForMeal(mealType)} />
        )}
        {activeTab === 'analytics' && <NutritionAnalytics />}
        {activeTab === 'profile' && <ProfileSettings />}
      </main>

      {/* Mobile Bottom Navigation (Safe-area padded, center prominent Scan CTA) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-black/[0.06] safe-bottom"
      >
        <div className="grid grid-cols-5 items-center h-16 px-2">
          <MobileNavButton
            active={activeTab === 'home'}
            label="Home"
            icon={<Home className="w-5 h-5" />}
            onClick={() => setActiveTab('home')}
          />
          <MobileNavButton
            active={activeTab === 'explore' || activeTab === 'search'}
            label="Explore"
            icon={<Compass className="w-5 h-5" />}
            onClick={() => setActiveTab('explore')}
          />
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setActiveTab('scan')}
              aria-label="Scan food"
              className="w-12 h-12 -mt-4 rounded-full bg-[#E69A76] hover:bg-[#D27E58] text-white flex items-center justify-center shadow-md shadow-[#E69A76]/30 transition-transform active:scale-95"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>
          <MobileNavButton
            active={activeTab === 'diary' || activeTab === 'analytics'}
            label="Diary"
            icon={<BookOpen className="w-5 h-5" />}
            onClick={() => setActiveTab('diary')}
          />
          <MobileNavButton
            active={activeTab === 'profile'}
            label="Profile"
            icon={<UserIcon className="w-5 h-5" />}
            onClick={() => setActiveTab('profile')}
          />
        </div>
      </nav>

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1C1917] text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-lg whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {showOnboarding && <OnboardingModal onClose={() => setDismissedOnboarding(true)} />}
    </div>
  );
}

function MobileNavButton({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
        active ? 'text-[#D27E58]' : 'text-[#6B655E]'
      }`}
    >
      {icon}
      <span className="text-[10px] font-medium tracking-tight">{label}</span>
    </button>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NutritionProvider>
        <AppShell />
      </NutritionProvider>
    </ErrorBoundary>
  );
}
