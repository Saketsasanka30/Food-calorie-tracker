import React, { useState } from 'react';
import {
  BookOpen,
  Camera,
  Compass,
  Home,
  KeyRound,
  Search,
  Smartphone,
  User as UserIcon,
  X,
} from 'lucide-react';
import { ApiKeysModal } from './components/ApiKeysModal.tsx';
import { BottomNavBar, type NavTab } from './components/BottomNavBar.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { FoodDiary } from './components/FoodDiary.tsx';
import { FoodExplorer } from './components/FoodExplorer.tsx';
import { FoodScanner } from './components/FoodScanner.tsx';
import { FoodSearch } from './components/FoodSearch.tsx';
import { HomeDashboard } from './components/HomeDashboard.tsx';
import { MobileTransferModal } from './components/MobileTransferModal.tsx';
import { OnboardingModal } from './components/OnboardingModal.tsx';
import { ProfileSettings } from './components/ProfileSettings.tsx';
import { NutritionProvider, useNutrition } from './context/NutritionContext.tsx';
import type { MealType } from './shared/types.ts';

function AppShell() {
  const { user, profile, toastMessage } = useNutrition();
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [searchMealType, setSearchMealType] = useState<MealType>('lunch');
  const [isSearching, setIsSearching] = useState(false);
  const [dismissedOnboarding, setDismissedOnboarding] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileTransferOpen, setMobileTransferOpen] = useState(false);
  const [apiKeysOpen, setApiKeysOpen] = useState(false);

  const showOnboarding = Boolean(user && !profile.onboardingCompleted && !dismissedOnboarding);

  const openSearchForMeal = (mealType: MealType = 'lunch') => {
    setSearchMealType(mealType);
    setIsSearching(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#18181B] flex flex-col font-sans antialiased selection:bg-[#FFE3D4] selection:text-[#18181B]">
      {/* Side Drawer Menu for quick access */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[80vw] bg-[#FAF7F2] h-full shadow-2xl p-6 flex flex-col justify-between z-10 border-r border-black/5 animate-in slide-in-from-left duration-200">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-extrabold text-[#18181B] tracking-tight">
                    Aahara
                  </h2>
                  <p className="text-[11px] text-[#8E877F]">Google Developer Calorie AI</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#EFEBE4] flex items-center justify-center text-[#18181B]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('home');
                    setIsSearching(false);
                    setDrawerOpen(false);
                  }}
                  className="w-full p-2.5 rounded-2xl flex items-center gap-3 hover:bg-black/5 text-[#18181B] transition-colors"
                >
                  <Home className="w-4 h-4 text-[#FF6A3D]" />
                  <span>Dashboard</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('scan');
                    setIsSearching(false);
                    setDrawerOpen(false);
                  }}
                  className="w-full p-2.5 rounded-2xl flex items-center gap-3 hover:bg-black/5 text-[#18181B] transition-colors"
                >
                  <Camera className="w-4 h-4 text-[#FF6A3D]" />
                  <span>AI Food Scanner</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('explore');
                    setIsSearching(false);
                    setDrawerOpen(false);
                  }}
                  className="w-full p-2.5 rounded-2xl flex items-center gap-3 hover:bg-black/5 text-[#18181B] transition-colors"
                >
                  <Compass className="w-4 h-4 text-[#FF6A3D]" />
                  <span>Trending Recipes</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('diary');
                    setIsSearching(false);
                    setDrawerOpen(false);
                  }}
                  className="w-full p-2.5 rounded-2xl flex items-center gap-3 hover:bg-black/5 text-[#18181B] transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[#FF6A3D]" />
                  <span>Daily Food Diary</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsSearching(true);
                    setDrawerOpen(false);
                  }}
                  className="w-full p-2.5 rounded-2xl flex items-center gap-3 hover:bg-black/5 text-[#18181B] transition-colors"
                >
                  <Search className="w-4 h-4 text-[#FF6A3D]" />
                  <span>Search 3M+ Foods & Barcode</span>
                </button>
              </div>

              <div className="mt-6 pt-4 border-t border-black/[0.06] space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setMobileTransferOpen(true);
                  }}
                  className="w-full p-2.5 rounded-2xl bg-gradient-to-r from-[#FF6A3D] to-[#FF8C42] text-white flex items-center gap-2.5 font-bold shadow-xs transition-transform active:scale-95"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Transfer to Redmi Mobile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setApiKeysOpen(true);
                  }}
                  className="w-full p-2.5 rounded-2xl bg-[#18181B] text-white flex items-center gap-2.5 font-bold shadow-xs transition-transform active:scale-95"
                >
                  <KeyRound className="w-4 h-4 text-[#FF6A3D]" />
                  <span>API Keys & Integrations</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-black/[0.06] text-[11px] text-[#8E877F]">
              <p className="font-semibold text-[#18181B]">Redmi Note 13 Pro 5G Ready</p>
              <p>Bezel-safe · 120Hz smooth · Full-stack</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area - Constrained to phone/tablet width with bezel and punch-hole safe insets */}
      <main
        className="flex-1 w-full max-w-md mx-auto relative"
        style={{
          paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
          paddingLeft: 'max(env(safe-area-inset-left, 0px), 16px)',
          paddingRight: 'max(env(safe-area-inset-right, 0px), 16px)',
        }}
      >
        {isSearching ? (
          <div className="space-y-4 pb-28">
            <button
              type="button"
              onClick={() => setIsSearching(false)}
              className="text-xs font-bold text-[#FF6A3D] hover:underline"
            >
              ← Back to {activeTab}
            </button>
            <FoodSearch
              initialMealType={searchMealType}
              onFoodLogged={() => {
                setIsSearching(false);
                setActiveTab('home');
              }}
            />
          </div>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeDashboard
                onOpenScanner={() => setActiveTab('scan')}
                onOpenSearch={(mealType) => openSearchForMeal(mealType)}
                onOpenDiary={() => setActiveTab('diary')}
                onOpenMenu={() => setDrawerOpen(true)}
                onOpenMobileTransfer={() => setMobileTransferOpen(true)}
              />
            )}
            {activeTab === 'scan' && (
              <FoodScanner onAddedToDiary={() => setActiveTab('home')} />
            )}
            {activeTab === 'explore' && <FoodExplorer />}
            {activeTab === 'diary' && (
              <FoodDiary onAddFood={(mealType) => openSearchForMeal(mealType)} />
            )}
            {activeTab === 'profile' && <ProfileSettings />}
          </>
        )}
      </main>

      {/* Floating Dark Bottom Navigation Bar matching Video */}
      {!isSearching && (
        <BottomNavBar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setIsSearching(false);
            setActiveTab(tab);
          }}
        />
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-50 bg-[#18181B] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl whitespace-nowrap border border-white/10 animate-in fade-in slide-in-from-bottom-3"
          style={{
            bottom: 'max(calc(env(safe-area-inset-bottom, 16px) + 80px), 96px)',
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Mobile Transfer Modal */}
      <MobileTransferModal
        isOpen={mobileTransferOpen}
        onClose={() => setMobileTransferOpen(false)}
      />

      {/* API Keys Modal */}
      <ApiKeysModal
        isOpen={apiKeysOpen}
        onClose={() => setApiKeysOpen(false)}
      />

      {/* Onboarding Modal */}
      {showOnboarding && <OnboardingModal onClose={() => setDismissedOnboarding(true)} />}
    </div>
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
