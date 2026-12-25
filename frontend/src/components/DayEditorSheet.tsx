import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { api } from '../api';
import {
  FLOW_OPTIONS,
  MOOD_OPTIONS,
  SEX_OPTIONS,
  SYMPTOM_OPTIONS,
  formatRuDate,
} from '../types';

interface Props {
  date: string | null;
  isPeriodDay: boolean;
  dayType?: string;
  pregnancyChance?: 'LOW' | 'MEDIUM' | 'HIGH';
  onClose: () => void;
  onSaved: (heartsEarned: number, toggledPeriod?: boolean) => void;
}

export function DayEditorSheet({
  date,
  isPeriodDay,
  dayType = 'NORMAL',
  pregnancyChance = 'LOW',
  onClose,
  onSaved,
}: Props) {
  const [flowLevel, setFlowLevel] = useState<string>('NONE');
  const [moodCode, setMoodCode] = useState<string | null>(null);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [waterCups, setWaterCups] = useState(0);
  const [painLevel, setPainLevel] = useState(0);
  const [sexActivity, setSexActivity] = useState<string>('NONE');
  const [diaryNote, setDiaryNote] = useState('');
  const [periodMarked, setPeriodMarked] = useState(isPeriodDay);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const isFuture = date ? date > new Date().toISOString().slice(0, 10) : false;

  useEffect(() => {
    setPeriodMarked(isPeriodDay);
    if (!date) return;
    setLoading(true);
    api
      .getLog(date)
      .then((log) => {
        setFlowLevel(log.flowLevel || 'NONE');
        setMoodCode(log.moodCode);
        setSymptoms(log.symptoms || []);
        setWaterCups(log.waterCups || 0);
        setPainLevel(log.painLevel || 0);
        setSexActivity(log.sexActivity || 'NONE');
        setDiaryNote(log.diaryNote || '');
      })
      .finally(() => setLoading(false));
  }, [date, isPeriodDay]);

  const toggleSymptom = (code: string) => {
    setSymptoms((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleTogglePeriod = async () => {
    if (!date || isFuture) return;
    setSaving(true);
    try {
      await api.togglePeriodDay(date);
      setPeriodMarked((v) => !v);
      onSaved(0, true);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!date) return;
    setSaving(true);
    try {
      const res = await api.upsertLog(date, {
        flowLevel,
        moodCode,
        symptoms,
        waterCups,
        painLevel,
        sexActivity,
        diaryNote,
      });
      onSaved(res.heartsEarned, false);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {date && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#5a3444]/35 backdrop-blur-xs flex items-end justify-center"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FFF8FB] rounded-t-[32px] border-t-4 border-pink-300 shadow-2xl max-h-[88dvh] flex flex-col"
            style={{ paddingBottom: 'calc(var(--safe-bottom) + 16px)' }}
          >
            {/* iOS drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-12 h-1.5 rounded-full bg-pink-200" />
            </div>

            <div className="flex items-center justify-between px-5 pb-3 border-b border-pink-100">
              <div>
                <h3 className="text-lg font-bold text-[#d83a76]">{formatRuDate(date)} 🎀</h3>
                <p className="text-xs text-[#8f6376]">Отметь самочувствие и получи +10 🩷</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loading ? (
              <div className="py-12 text-center text-pink-400 font-bold">Загружаем страничку 🌸</div>
            ) : (
              <div className="overflow-y-auto px-5 py-4 space-y-5 no-scrollbar">
                {/* Day Fertility Banner */}
                <div
                  className={`rounded-2xl px-3.5 py-2.5 border text-xs font-extrabold flex items-center justify-between ${
                    dayType === 'OVULATION' || pregnancyChance === 'HIGH'
                      ? 'bg-gradient-to-r from-[#fff3c4] to-[#ffdce9] border-[#ff9ec5] text-[#a32257]'
                      : dayType === 'FERTILE' || pregnancyChance === 'MEDIUM'
                        ? 'bg-[#f8e6ff] border-[#dfb5f7] text-[#843d8f]'
                        : 'bg-white border-pink-200 text-[#8f6376]'
                  }`}
                >
                  <span>
                    {dayType === 'OVULATION'
                      ? '✨ День овуляции — высокий шанс забеременеть'
                      : dayType === 'FERTILE'
                        ? pregnancyChance === 'HIGH'
                          ? '🌸 Фертильный пик — высокий шанс забеременеть'
                          : '🌸 Фертильный день — можно забеременеть'
                        : '🩷 Низкий шанс забеременеть'}
                  </span>
                </div>

                {/* Toggle Period Day */}
                {!isFuture && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleTogglePeriod}
                    className={`w-full py-3 px-4 rounded-2xl border-2 font-bold text-sm flex items-center justify-between transition-all ${
                      periodMarked
                        ? 'bg-gradient-to-r from-[#ff7eb3] to-[#ec4b87] text-white border-pink-300 shadow-md'
                        : 'bg-white text-[#c9326b] border-pink-200'
                    }`}
                  >
                    <span>🌹 День месячных</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/25 border border-current/20">
                      {periodMarked ? 'Отмечен ✓' : 'Отметить'}
                    </span>
                  </button>
                )}

                {/* Flow intensity */}
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-2">
                    Интенсивность 🌹
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {FLOW_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => setFlowLevel(opt.code)}
                        className={`py-2 px-1 rounded-2xl border-2 flex flex-col items-center gap-0.5 text-[11px] font-bold transition-all ${
                          flowLevel === opt.code
                            ? 'border-[#ff6aa6] bg-pink-100 text-[#c9326b] scale-[1.03]'
                            : 'border-pink-100 bg-white text-[#8f6376]'
                        }`}
                      >
                        <span className="text-lg">{opt.icon}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sex & Intimacy */}
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-2">
                    Секс и близость 💋
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SEX_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => setSexActivity(opt.code)}
                        className={`py-2 px-1 rounded-2xl border-2 flex flex-col items-center gap-0.5 text-[10px] font-extrabold transition-all ${
                          sexActivity === opt.code
                            ? 'border-[#ff6aa6] bg-[#ff7eb3] text-white shadow-sm scale-[1.03]'
                            : 'border-pink-100 bg-white text-[#7e5466]'
                        }`}
                      >
                        <span className="text-lg">{opt.emoji}</span>
                        <span className="truncate max-w-full">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                  {sexActivity === 'UNPROTECTED' && pregnancyChance !== 'LOW' && (
                    <div className="mt-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] font-bold text-rose-600">
                      ⚠️ Незащищённый секс в фертильный день — повышенный шанс забеременеть.
                    </div>
                  )}
                </div>

                {/* Mood */}
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-2">
                    Настроение ✨
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {MOOD_OPTIONS.map((m) => (
                      <button
                        key={m.code}
                        type="button"
                        onClick={() => setMoodCode(moodCode === m.code ? null : m.code)}
                        className={`py-2 px-1 rounded-2xl border-2 flex flex-col items-center gap-0.5 text-[11px] font-bold transition-all ${
                          moodCode === m.code
                            ? 'border-[#ff6aa6] bg-pink-100 text-[#c9326b] shadow-sm'
                            : 'border-pink-100 bg-white text-[#7e5466]'
                        }`}
                      >
                        <span className="text-xl">{m.emoji}</span>
                        <span className="truncate max-w-full">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Symptoms */}
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-2">
                    Симптомы и желания 🍰
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SYMPTOM_OPTIONS.map((s) => {
                      const active = symptoms.includes(s.code);
                      return (
                        <button
                          key={s.code}
                          type="button"
                          onClick={() => toggleSymptom(s.code)}
                          className={`px-3 py-1.5 rounded-full border-2 text-xs font-bold transition-all ${
                            active
                              ? 'border-[#ff6aa6] bg-[#ff7eb3] text-white shadow-sm'
                              : 'border-pink-200 bg-white text-[#6f4457]'
                          }`}
                        >
                          {s.emoji} {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Water & Pain */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white border-2 border-pink-100 p-3">
                    <div className="text-xs font-bold text-[#9c5a77] mb-1.5">Водичка 🍓 ({waterCups}/8)</div>
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setWaterCups((w) => Math.max(0, w - 1))}
                        className="w-8 h-8 rounded-full bg-pink-100 font-bold text-pink-600"
                      >
                        −
                      </button>
                      <span className="text-lg">🥛</span>
                      <button
                        type="button"
                        onClick={() => setWaterCups((w) => Math.min(12, w + 1))}
                        className="w-8 h-8 rounded-full bg-pink-100 font-bold text-pink-600"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white border-2 border-pink-100 p-3">
                    <div className="text-xs font-bold text-[#9c5a77] mb-1.5">Боль ({painLevel}/5)</div>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setPainLevel(painLevel === lvl ? 0 : lvl)}
                          className="text-lg transition-transform active:scale-90"
                        >
                          {lvl <= painLevel ? '💗' : '🤍'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Secret Note */}
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-1.5">
                    Секретная заметка 💌
                  </div>
                  <textarea
                    rows={3}
                    value={diaryNote}
                    onChange={(e) => setDiaryNote(e.target.value)}
                    placeholder="Как прошёл день? Что хочется запомнить..."
                    className="w-full rounded-2xl border-2 border-pink-200 bg-white px-3.5 py-2.5 text-sm text-[#5a3444] placeholder:text-pink-300 focus:border-pink-400 focus:outline-none resize-none"
                  />
                </div>
              </div>
            )}

            <div className="px-5 pt-3 border-t border-pink-100">
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="w-full py-3.5 rounded-full pill-pink font-bold text-base disabled:opacity-60"
              >
                {saving ? 'Сохраняем...' : 'Сохранить страничку 🩷'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
