import { useState } from 'react';
import { motion } from 'framer-motion';
import { api, saveToken } from '../api';
import { RibbonBow } from './PinkDecor';

interface Props {
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: Props) {
  const [mode, setMode] = useState<'create' | 'restore'>('create');
  const [step, setStep] = useState<1 | 2>(1);
  const [displayName, setDisplayName] = useState('');
  const [petType, setPetType] = useState<'BUNNY' | 'KITTY'>('BUNNY');
  const [petName, setPetName] = useState('Мими');
  const [cycleLen, setCycleLen] = useState(28);
  const [periodLen, setPeriodLen] = useState(5);
  const [lastDate, setLastDate] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [restoreCode, setRestoreCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectPet = (type: 'BUNNY' | 'KITTY') => {
    setPetType(type);
    if (petName === 'Мими' || petName === 'Лулу' || !petName.trim()) {
      setPetName(type === 'BUNNY' ? 'Мими' : 'Лулу');
    }
  };

  const handleCreate = async () => {
    setError(null);
    setLoading(true);
    try {
      const profile = await api.onboard({
        displayName: displayName.trim() || 'Принцесса',
        petType,
        petName: petName.trim() || (petType === 'BUNNY' ? 'Мими' : 'Лулу'),
        defaultCycleLength: cycleLen,
        defaultPeriodLength: periodLen,
        lastPeriodStartDate: lastDate || null,
        pinCode: pinCode.length === 4 ? pinCode : null,
      });
      saveToken(profile.diaryToken);
      onComplete();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!restoreCode.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const profile = await api.restore(restoreCode.trim());
      saveToken(profile.diaryToken);
      onComplete();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-dvh theme-strawberry-milk flex flex-col items-center justify-center px-5 py-8 relative overflow-hidden"
      style={{ paddingTop: 'calc(var(--safe-top) + 20px)', paddingBottom: 'calc(var(--safe-bottom) + 24px)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-md lace-card p-6 relative z-10"
      >
        {/* Top satin bow */}
        <div className="flex justify-center -mt-11 mb-2">
          <RibbonBow className="w-20 h-12 drop-shadow-md" />
        </div>

        <div className="text-center mb-5">
          <h1 className="text-2xl font-bold text-[#d83a76] tracking-tight">MimiBloom</h1>
          <p className="text-sm text-[#8f6376] mt-1">
            Твой нежный розовый дневничок с бантиками и заботой 🌹
          </p>
        </div>

        {mode === 'restore' ? (
          <div className="space-y-4">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b65a7e]">
                Код дневничка
              </span>
              <input
                type="text"
                value={restoreCode}
                onChange={(e) => setRestoreCode(e.target.value.toUpperCase())}
                placeholder="PINK-XXXX-XXXX"
                className="mt-1.5 w-full rounded-2xl border-2 border-pink-200 bg-white px-4 py-3.5 text-center font-bold tracking-widest text-[#5a3444] focus:border-pink-400 focus:outline-none"
              />
            </label>
            {error && <p className="text-xs text-center font-bold text-rose-600">{error}</p>}
            <button
              type="button"
              onClick={handleRestore}
              disabled={loading || !restoreCode.trim()}
              className="w-full py-3.5 rounded-full pill-pink font-bold text-base disabled:opacity-50"
            >
              {loading ? 'Открываем...' : 'Открыть мой дневничок 🎀'}
            </button>
            <button
              type="button"
              onClick={() => { setMode('create'); setError(null); }}
              className="w-full py-2.5 text-sm font-bold text-[#c25480]"
            >
              ← Создать новый дневничок
            </button>
          </div>
        ) : step === 1 ? (
          <div className="space-y-4">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b65a7e]">
                Как тебя называть, принцесса? 🩷
              </span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Например, Алина"
                maxLength={40}
                className="mt-1.5 w-full rounded-2xl border-2 border-pink-200 bg-white px-4 py-3 text-base font-semibold text-[#5a3444] placeholder:text-pink-300 focus:border-pink-400 focus:outline-none"
              />
            </label>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#b65a7e]">
                Выбери подружку-маскота ✨
              </span>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => selectPet('BUNNY')}
                  className={`p-3 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                    petType === 'BUNNY'
                      ? 'border-[#ff6aa6] bg-pink-50/90 shadow-md scale-[1.02]'
                      : 'border-pink-200 bg-white/80 opacity-80'
                  }`}
                >
                  <img
                    src="/assets/bunny-happy.webp"
                    alt="Зайчик"
                    className="w-24 h-24 rounded-full object-cover border-2 border-white shadow-sm bg-[#FFF5F8]"
                  />
                  <span className="font-bold text-sm text-[#5a3444]">🐰 Зайка</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectPet('KITTY')}
                  className={`p-3 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 ${
                    petType === 'KITTY'
                      ? 'border-[#ff6aa6] bg-pink-50/90 shadow-md scale-[1.02]'
                      : 'border-pink-200 bg-white/80 opacity-80'
                  }`}
                >
                  <img
                    src="/assets/kitty-happy.webp"
                    alt="Котик"
                    className="w-24 h-24 rounded-full object-cover border-2 border-white shadow-sm bg-[#FFF5F8]"
                  />
                  <span className="font-bold text-sm text-[#5a3444]">🐱 Котик</span>
                </button>
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b65a7e]">
                Имя маскота 🎀
              </span>
              <input
                type="text"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                maxLength={30}
                className="mt-1.5 w-full rounded-2xl border-2 border-pink-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#5a3444] focus:border-pink-400 focus:outline-none"
              />
            </label>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-full pill-pink font-bold text-base"
            >
              Дальше 🎀
            </button>

            <button
              type="button"
              onClick={() => { setMode('restore'); setError(null); }}
              className="w-full py-1.5 text-xs font-bold text-[#b95e82] underline decoration-pink-300"
            >
              У меня уже есть код дневничка
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b65a7e]">
                Когда начались последние месячные? (можно пропустить)
              </span>
              <input
                type="date"
                value={lastDate}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setLastDate(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border-2 border-pink-200 bg-white px-4 py-3 text-sm font-bold text-[#5a3444] focus:border-pink-400 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-pink-50/80 border border-pink-200 p-3 text-center">
                <div className="text-[11px] font-bold text-[#9c5a77]">Длина цикла</div>
                <div className="flex items-center justify-center gap-3 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setCycleLen((v) => Math.max(21, v - 1))}
                    className="w-8 h-8 rounded-full bg-white border border-pink-200 font-bold text-pink-500"
                  >
                    −
                  </button>
                  <span className="text-lg font-extrabold text-[#d83a76]">{cycleLen}</span>
                  <button
                    type="button"
                    onClick={() => setCycleLen((v) => Math.min(45, v + 1))}
                    className="w-8 h-8 rounded-full bg-white border border-pink-200 font-bold text-pink-500"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="rounded-2xl bg-pink-50/80 border border-pink-200 p-3 text-center">
                <div className="text-[11px] font-bold text-[#9c5a77]">Дней месячных</div>
                <div className="flex items-center justify-center gap-3 mt-1.5">
                  <button
                    type="button"
                    onClick={() => setPeriodLen((v) => Math.max(2, v - 1))}
                    className="w-8 h-8 rounded-full bg-white border border-pink-200 font-bold text-pink-500"
                  >
                    −
                  </button>
                  <span className="text-lg font-extrabold text-[#d83a76]">{periodLen}</span>
                  <button
                    type="button"
                    onClick={() => setPeriodLen((v) => Math.min(10, v + 1))}
                    className="w-8 h-8 rounded-full bg-white border border-pink-200 font-bold text-pink-500"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b65a7e]">
                Секретный PIN из 4 цифр (по желанию 🔒)
              </span>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="Оставь пустым, если не нужен"
                className="mt-1.5 w-full rounded-2xl border-2 border-pink-200 bg-white px-4 py-2.5 text-center tracking-[0.4em] font-bold text-[#5a3444] placeholder:tracking-normal placeholder:font-normal placeholder:text-pink-300 focus:border-pink-400 focus:outline-none"
              />
            </label>

            {error && <p className="text-xs text-center font-bold text-rose-600">{error}</p>}

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-3.5 rounded-full pill-soft font-bold text-sm"
              >
                ←
              </button>
              <button
                type="button"
                onClick={handleCreate}
                disabled={loading}
                className="flex-1 py-3.5 rounded-full pill-pink font-bold text-base disabled:opacity-60"
              >
                {loading ? 'Украшаем бантиками...' : 'Открыть дневничок 🌹'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
