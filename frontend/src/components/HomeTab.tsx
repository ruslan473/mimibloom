import { useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import {
  type DashboardResponse,
  MOOD_OPTIONS,
  SEX_OPTIONS,
  formatRuDate,
  formatShortRuDate,
} from '../types';
import { DayEditorSheet } from './DayEditorSheet';
import { MascotStage } from './MascotStage';
import { LaceDivider, RibbonBow } from './PinkDecor';

interface Props {
  data: DashboardResponse;
  onRefresh: () => Promise<void>;
  onBurst: (label?: string) => void;
  onToast: (msg: string) => void;
}

export function HomeTab({ data, onRefresh, onBurst, onToast }: Props) {
  const [busy, setBusy] = useState(false);
  const [diaryOpen, setDiaryOpen] = useState(false);
  const [showIosTip, setShowIosTip] = useState(() => {
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    return isIos && !isStandalone;
  });

  const { cycle, companion, todayLog, today } = data;

  const progressRatio =
    cycle.currentCycleDay && cycle.averageCycleLength
      ? Math.min(1, cycle.currentCycleDay / cycle.averageCycleLength)
      : 0.15;
  const ringRadius = 86;
  const ringCirc = 2 * Math.PI * ringRadius;
  const dashOffset = ringCirc * (1 - progressRatio);

  const handleTogglePeriodAction = async () => {
    setBusy(true);
    try {
      if (cycle.periodActive) {
        await api.endPeriod(today);
        onBurst('Ура, закончились! 🌸');
        onToast('Отметили окончание месячных 🎀');
      } else {
        await api.startPeriod(today);
        onBurst('Обнимашки 🌹');
        onToast('Отметили начало — береги себя сегодня 🩷');
      }
      await onRefresh();
    } catch (e) {
      onToast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handlePet = async () => {
    try {
      const res = await api.petCompanion();
      onBurst('+1 🩷');
      onToast(res.message);
      await onRefresh();
    } catch {
      // ignore
    }
  };

  const handleQuickWater = async (delta: number) => {
    const next = Math.max(0, Math.min(12, todayLog.waterCups + delta));
    try {
      const res = await api.upsertLog(today, {
        flowLevel: todayLog.flowLevel,
        moodCode: todayLog.moodCode,
        symptoms: todayLog.symptoms,
        waterCups: next,
        painLevel: todayLog.painLevel,
        sexActivity: todayLog.sexActivity || 'NONE',
        diaryNote: todayLog.diaryNote,
      });
      if (res.heartsEarned > 0) onBurst(`+${res.heartsEarned} 🩷`);
      await onRefresh();
    } catch {
      // ignore
    }
  };

  const handleQuickMood = async (moodCode: string) => {
    try {
      const res = await api.upsertLog(today, {
        flowLevel: todayLog.flowLevel,
        moodCode,
        symptoms: todayLog.symptoms,
        waterCups: todayLog.waterCups,
        painLevel: todayLog.painLevel,
        sexActivity: todayLog.sexActivity || 'NONE',
        diaryNote: todayLog.diaryNote,
      });
      onBurst(res.heartsEarned > 0 ? `+${res.heartsEarned} 🩷` : '✨');
      await onRefresh();
    } catch {
      // ignore
    }
  };

  const handleQuickSex = async (sexActivity: string) => {
    try {
      const res = await api.upsertLog(today, {
        flowLevel: todayLog.flowLevel,
        moodCode: todayLog.moodCode,
        symptoms: todayLog.symptoms,
        waterCups: todayLog.waterCups,
        painLevel: todayLog.painLevel,
        sexActivity,
        diaryNote: todayLog.diaryNote,
      });
      onBurst(res.heartsEarned > 0 ? `+${res.heartsEarned} 🩷` : '💋');
      if (sexActivity === 'UNPROTECTED' && cycle.pregnancyChance !== 'LOW') {
        onToast('Обрати внимание: сегодня повышенный шанс забеременеть 🌸');
      } else {
        onToast(sexActivity === 'NONE' ? 'Отметка снята 🌸' : 'Близость отмечена 💋');
      }
      await onRefresh();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      {/* iOS Add to Home Screen helper banner */}
      {showIosTip && (
        <div className="pink-card px-4 py-3 flex items-center justify-between gap-2 text-xs">
          <div className="text-[#7c465d]">
            <span className="font-extrabold text-[#d83a76]">Как приложение на iPhone 🎀: </span>
            нажми <b>Поделиться</b> внизу Safari → <b>«На экран Домой»</b>
          </div>
          <button
            type="button"
            onClick={() => setShowIosTip(false)}
            className="text-pink-400 font-bold px-1.5"
          >
            ✕
          </button>
        </div>
      )}

      {/* Hero Blossom Cycle Card */}
      <div className="lace-card p-5 pt-6 text-center relative mt-3">
        <div className="flex justify-center -mt-11 mb-2">
          <RibbonBow className="w-18 h-11 drop-shadow-md" />
        </div>

        {/* Glowing Pink Blossom Ring */}
        <div className="relative w-52 h-52 mx-auto my-2 flex items-center justify-center">
          <div className="absolute inset-3 rounded-full bg-gradient-to-b from-white via-[#fff3f8] to-[#ffe0ee] bloom-ring-glow" />
          <svg className="w-full h-full -rotate-90 relative z-10" viewBox="0 0 200 200">
            <defs>
              <linearGradient id="cycleRingGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffb3d3" />
                <stop offset="50%" stopColor="#ff6fa8" />
                <stop offset="100%" stopColor="#e84a83" />
              </linearGradient>
            </defs>
            <circle
              cx="100"
              cy="100"
              r={ringRadius}
              fill="none"
              stroke="#ffdbe9"
              strokeWidth="12"
              strokeDasharray="6 6"
            />
            <motion.circle
              cx="100"
              cy="100"
              r={ringRadius}
              fill="none"
              stroke="url(#cycleRingGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={ringCirc}
              initial={{ strokeDashoffset: ringCirc }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          </svg>

          {/* Center text inside ring */}
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6">
            {cycle.currentCycleDay ? (
              <>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#c95b88]">
                  {cycle.periodActive ? '🌹 Идут месячные' : '🎀 Цикл'}
                </span>
                <div className="text-4xl font-extrabold text-[#d83a76] leading-tight mt-0.5 font-cute">
                  День {cycle.currentCycleDay}
                </div>
                <span className="text-xs font-bold text-[#8f6376] mt-1">
                  {cycle.daysLate && cycle.daysLate > 0
                    ? `Задержка ${cycle.daysLate} дн.`
                    : cycle.periodActive
                      ? `Обычно ~${cycle.averagePeriodLength} дн.`
                      : `До след.: ${cycle.daysUntilNextPeriod ?? '?'} дн.`}
                </span>
              </>
            ) : (
              <>
                <span className="text-3xl mb-1">🌸</span>
                <div className="text-base font-extrabold text-[#d83a76] font-cute">
                  Новый цикл
                </div>
                <span className="text-[11px] font-bold text-[#8f6376] mt-0.5">
                  Нажми кнопку ниже
                </span>
              </>
            )}
          </div>
        </div>

        {/* Phase Pill & Next Forecast */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-pink-100/90 border border-pink-200 text-xs font-extrabold text-[#c9326b] mt-1">
          <span>✿</span>
          <span>{cycle.phaseTitle}</span>
          <span>✿</span>
        </div>

        {cycle.nextPeriod && !cycle.periodActive && (
          <p className="text-xs font-bold text-[#946477] mt-2">
            Следующие примерно:{' '}
            <span className="text-[#d83a76]">
              {formatShortRuDate(cycle.nextPeriod.windowEarly)} –{' '}
              {formatShortRuDate(cycle.nextPeriod.windowLate)}
            </span>{' '}
            🩷
          </p>
        )}

        {/* Primary Big Juicy Action Button */}
        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={handleTogglePeriodAction}
            className="flex-1 py-3.5 px-4 rounded-full pill-pink font-extrabold text-sm tracking-wide disabled:opacity-60"
          >
            {busy
              ? 'Минуточку...'
              : cycle.periodActive
                ? '🎀 Месячные закончились'
                : '🌹 Начались месячные'}
          </button>
          <button
            type="button"
            onClick={() => setDiaryOpen(true)}
            className="px-4 py-3.5 rounded-full pill-soft font-extrabold text-sm text-[#c9326b]"
          >
            📝 Симптомы
          </button>
        </div>
      </div>

      {/* Ovulation & Pregnancy Chance Card */}
      <div className="pink-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e]">
            Овуляция и фертильность ✨
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
              cycle.pregnancyChance === 'HIGH'
                ? 'bg-gradient-to-r from-[#ffe49e] to-[#ffc2db] text-[#a32257] border-[#ff8fbe]'
                : cycle.pregnancyChance === 'MEDIUM'
                  ? 'bg-[#f6e3ff] text-[#843d8f] border-[#dfb5f7]'
                  : 'bg-[#FFF5F8] text-[#9a6378] border-pink-200'
            }`}
          >
            {cycle.pregnancyChance === 'HIGH'
              ? '✨ Высокий шанс'
              : cycle.pregnancyChance === 'MEDIUM'
                ? '🌸 Средний шанс'
                : cycle.pregnancyChance === 'LOW'
                  ? '🩷 Низкий шанс'
                  : '🎀 Нет данных'}
          </span>
        </div>

        {cycle.ovulationDate && cycle.fertileStart && cycle.fertileEnd ? (
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-gradient-to-br from-[#fff9df] to-[#ffeaf3] border border-pink-200 p-3">
              <div className="text-[10px] font-extrabold uppercase text-[#b85a82]">
                ✨ День овуляции
              </div>
              <div className="text-sm font-extrabold text-[#c9326b] mt-0.5">
                {formatRuDate(cycle.ovulationDate)}
              </div>
              <div className="text-[11px] font-bold text-[#8f6376] mt-0.5">
                {cycle.daysUntilOvulation === 0
                  ? 'Сегодня пик! 👑'
                  : cycle.daysUntilOvulation && cycle.daysUntilOvulation > 0
                    ? `Через ${cycle.daysUntilOvulation} дн.`
                    : 'Прошла недавно'}
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#fbf0ff] to-[#ffeaf4] border border-pink-200 p-3">
              <div className="text-[10px] font-extrabold uppercase text-[#9d4f8f]">
                🌸 Можно забеременеть
              </div>
              <div className="text-sm font-extrabold text-[#9b3482] mt-0.5">
                {formatShortRuDate(cycle.fertileStart)} – {formatShortRuDate(cycle.fertileEnd)}
              </div>
              <div className="text-[11px] font-bold text-[#8f6376] mt-0.5">
                {cycle.pregnancyChanceLabel}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FFF5F8] border border-pink-200 p-3 text-xs font-bold text-[#8f6376] text-center">
            Отметь дату начала месячных выше — и я сразу покажу день овуляции и фертильные дни 🌸
          </div>
        )}
      </div>

      {/* Interactive Kawaii Mascot Companion Card */}
      <div className="pink-card p-4">
        <div className="flex items-center gap-4">
          <MascotStage
            petType={companion.petType}
            mood={cycle.mascotMood}
            petName={companion.petName}
            accessory={companion.equippedAccessory}
            size="md"
            onPet={handlePet}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-sm font-extrabold text-[#d83a76] font-cute">
                {companion.petType === 'KITTY' ? '🐱' : '🐰'} {companion.petName} шепчет:
              </span>
              <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-pink-100 text-[#c9326b]">
                🔥 {companion.streakDays} дн.
              </span>
            </div>
            <div className="rounded-2xl rounded-tl-sm bg-[#FFF5F8] border border-pink-200 p-3 text-xs font-semibold text-[#5a3444] leading-relaxed">
              {companion.dailyQuote}
            </div>
          </div>
        </div>
        <LaceDivider />
        <p className="text-[11px] font-semibold text-[#8f6376] text-center">
          💌 Совет дня: {companion.careTip}
        </p>
      </div>

      {/* Quick Mood & Water Strip */}
      <div className="pink-card p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e]">
            Настроение сегодня ✨
          </span>
          <button
            type="button"
            onClick={() => setDiaryOpen(true)}
            className="text-xs font-extrabold text-[#e84a83]"
          >
            Подробнее →
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {MOOD_OPTIONS.map((m) => {
            const active = todayLog.moodCode === m.code;
            return (
              <button
                key={m.code}
                type="button"
                onClick={() => handleQuickMood(m.code)}
                className={`shrink-0 px-3 py-2 rounded-2xl border-2 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 ${
                  active
                    ? 'bg-[#ff7eb3] text-white border-pink-300 shadow-sm'
                    : 'bg-white border-pink-100 text-[#6c4255]'
                }`}
              >
                <span className="text-base">{m.emoji}</span>
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Sex / Intimacy Log */}
        <div className="pt-2 border-t border-pink-100">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-2">
            Близость / секс сегодня 💋
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {SEX_OPTIONS.map((opt) => {
              const active = (todayLog.sexActivity || 'NONE') === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleQuickSex(opt.code)}
                  className={`py-2 px-1 rounded-2xl border-2 flex flex-col items-center gap-0.5 text-[10px] font-extrabold transition-all active:scale-95 ${
                    active
                      ? 'bg-[#ff7eb3] text-white border-pink-300 shadow-sm'
                      : 'bg-white border-pink-100 text-[#6c4255]'
                  }`}
                >
                  <span className="text-base">{opt.emoji}</span>
                  <span className="truncate max-w-full">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Water mini tracker */}
        <div className="flex items-center justify-between pt-1 border-t border-pink-100">
          <div>
            <div className="text-xs font-extrabold text-[#b65a7e]">Водичка сегодня 🍓</div>
            <div className="text-[11px] font-bold text-[#9a6b7e]">
              {todayLog.waterCups} из 8 стаканчиков
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleQuickWater(-1)}
              className="w-9 h-9 rounded-full pill-soft font-bold text-pink-600"
            >
              −
            </button>
            <span className="text-base font-extrabold text-[#d83a76] w-7 text-center">
              {todayLog.waterCups}
            </span>
            <button
              type="button"
              onClick={() => handleQuickWater(1)}
              className="w-9 h-9 rounded-full pill-pink font-bold text-white"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <DayEditorSheet
        date={diaryOpen ? today : null}
        isPeriodDay={cycle.periodActive}
        dayType={
          cycle.periodActive
            ? 'PERIOD_LOGGED'
            : cycle.phase === 'OVULATION'
              ? 'OVULATION'
              : cycle.phase === 'FERTILE_WINDOW'
                ? 'FERTILE'
                : 'NORMAL'
        }
        pregnancyChance={cycle.pregnancyChance === 'UNKNOWN' ? 'LOW' : cycle.pregnancyChance}
        onClose={() => setDiaryOpen(false)}
        onSaved={async (hearts) => {
          if (hearts > 0) onBurst(`+${hearts} 🩷`);
          await onRefresh();
        }}
      />
    </div>
  );
}
