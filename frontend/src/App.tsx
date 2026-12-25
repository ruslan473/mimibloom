import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, BookHeart, CalendarHeart, Home, Sparkles } from 'lucide-react';
import { api, clearToken, getSavedToken } from './api';
import { BoutiqueTab } from './components/BoutiqueTab';
import { CalendarTab } from './components/CalendarTab';
import { DiaryTab } from './components/DiaryTab';
import { HomeTab } from './components/HomeTab';
import { OnboardingScreen } from './components/OnboardingScreen';
import { PinLockScreen } from './components/PinLockScreen';
import { type BurstEvent, FloatingPetals, HeartBurst } from './components/PinkDecor';
import { StatsTab } from './components/StatsTab';
import type { DashboardResponse } from './types';

type TabKey = 'home' | 'calendar' | 'diary' | 'boutique' | 'stats';

const TABS: { key: TabKey; label: string; icon: typeof Home }[] = [
  { key: 'home', label: 'Главная', icon: Home },
  { key: 'calendar', label: 'Календарь', icon: CalendarHeart },
  { key: 'diary', label: 'Дневник', icon: BookHeart },
  { key: 'boutique', label: 'Бутик', icon: Sparkles },
  { key: 'stats', label: 'Профиль', icon: BarChart3 },
];

export default function App() {
  const [hasToken, setHasToken] = useState<boolean>(() => Boolean(getSavedToken()));
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [tab, setTab] = useState<TabKey>('home');
  const [bursts, setBursts] = useState<BurstEvent[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const triggerBurst = useCallback((label?: string) => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev, { id, label }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1150);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!getSavedToken()) {
      setHasToken(false);
      setDashboard(null);
      setLoading(false);
      return;
    }
    try {
      const data = await api.getDashboard();
      setDashboard(data);
      setHasToken(true);
      if (!data.profile.hasPin) {
        setUnlocked(true);
      }
    } catch (e) {
      const err = e as Error & { status?: number };
      if (err.status === 401) {
        clearToken();
        setHasToken(false);
        setDashboard(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="min-h-dvh theme-strawberry-milk flex flex-col items-center justify-center gap-3">
        <div className="text-4xl animate-bounce">🎀</div>
        <div className="font-cute font-bold text-[#d83a76]">Открываем MimiBloom...</div>
      </div>
    );
  }

  if (!hasToken || !dashboard) {
    return (
      <OnboardingScreen
        onComplete={() => {
          setUnlocked(true);
          setLoading(true);
          loadDashboard();
        }}
      />
    );
  }

  if (dashboard.profile.hasPin && !unlocked) {
    return (
      <PinLockScreen
        displayName={dashboard.profile.displayName}
        onUnlock={() => setUnlocked(true)}
      />
    );
  }

  const themeClass = `theme-${dashboard.profile.themeCode || 'strawberry-milk'}`;

  return (
    <div className={`min-h-dvh ${themeClass} relative overflow-x-hidden`}>
      <FloatingPetals />
      <HeartBurst bursts={bursts} />

      {/* Floating Pink Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            className="fixed left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-white/95 border-2 border-pink-300 shadow-lg text-xs font-extrabold text-[#d83a76] max-w-[90vw] text-center"
            style={{ top: 'calc(var(--safe-top) + 12px)' }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main iPhone Mobile Shell */}
      <div
        className="relative z-10 max-w-md mx-auto px-4"
        style={{
          paddingTop: 'calc(var(--safe-top) + 14px)',
          paddingBottom: 'calc(var(--safe-bottom) + 104px)',
        }}
      >
        {/* Top Greeting Header */}
        <header className="flex items-center justify-between mb-3 px-1">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#c95b88]">
              MimiBloom ✿
            </div>
            <h1 className="text-xl font-extrabold text-[#5a3444] leading-tight">
              Привет, {dashboard.profile.displayName} 🎀
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setTab('boutique')}
            className="px-3.5 py-2 rounded-full bg-white/90 border-2 border-pink-200 shadow-sm flex items-center gap-1.5 active:scale-95 transition-transform"
          >
            <span className="text-sm">🩷</span>
            <span className="text-xs font-extrabold text-[#d83a76]">
              {dashboard.companion.heartsBalance}
            </span>
          </button>
        </header>

        {/* Active Tab View */}
        <AnimatePresence mode="wait">
          <motion.main
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {tab === 'home' && (
              <HomeTab
                data={dashboard}
                onRefresh={loadDashboard}
                onBurst={triggerBurst}
                onToast={showToast}
              />
            )}
            {tab === 'calendar' && (
              <CalendarTab
                onDataChanged={(hearts) => {
                  if (hearts && hearts > 0) triggerBurst(`+${hearts} 🩷`);
                  loadDashboard();
                }}
              />
            )}
            {tab === 'diary' && (
              <DiaryTab
                today={dashboard.today}
                todayLog={dashboard.todayLog}
                onSaved={(hearts) => {
                  triggerBurst(hearts > 0 ? `+${hearts} 🩷` : 'Сохранено 🌸');
                  showToast('Страничка дневника сохранена 🎀');
                  loadDashboard();
                }}
              />
            )}
            {tab === 'boutique' && (
              <BoutiqueTab
                companion={dashboard.companion}
                mascotMood={dashboard.cycle.mascotMood}
                onUpdated={loadDashboard}
                onBurst={triggerBurst}
                onToast={showToast}
              />
            )}
            {tab === 'stats' && (
              <StatsTab
                profile={dashboard.profile}
                onRefresh={loadDashboard}
                onToast={showToast}
                onLogout={() => {
                  setHasToken(false);
                  setDashboard(null);
                  setUnlocked(false);
                }}
              />
            )}
          </motion.main>
        </AnimatePresence>
      </div>

      {/* Floating iOS Pink Glass Tab Bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 flex justify-center px-3 pointer-events-none"
        style={{ paddingBottom: 'calc(var(--safe-bottom) + 10px)' }}
      >
        <div className="pointer-events-auto w-full max-w-md rounded-[28px] bg-white/92 backdrop-blur-xl border-2 border-pink-200 shadow-[0_12px_32px_-8px_rgba(232,74,131,0.3)] px-2 py-1.5 grid grid-cols-5">
          {TABS.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`relative py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all ${
                  active ? 'text-[#e84a83]' : 'text-[#a37589]'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="activeTabPill"
                    className="absolute inset-0 rounded-2xl bg-pink-100/90 border border-pink-200"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="w-5 h-5 relative z-10" strokeWidth={active ? 2.5 : 2} />
                <span className="text-[10px] font-extrabold relative z-10 leading-none">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
