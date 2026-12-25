import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import {
  type DailyLogResponse,
  FLOW_OPTIONS,
  MOOD_OPTIONS,
  SEX_OPTIONS,
  SYMPTOM_OPTIONS,
  formatRuDate,
} from '../types';
import { RibbonBow } from './PinkDecor';

interface Props {
  today: string;
  todayLog: DailyLogResponse;
  onSaved: (heartsEarned: number) => void;
}

export function DiaryTab({ today, todayLog, onSaved }: Props) {
  const [flowLevel, setFlowLevel] = useState<string>(todayLog.flowLevel || 'NONE');
  const [moodCode, setMoodCode] = useState<string | null>(todayLog.moodCode);
  const [symptoms, setSymptoms] = useState<string[]>(todayLog.symptoms || []);
  const [waterCups, setWaterCups] = useState<number>(todayLog.waterCups || 0);
  const [painLevel, setPainLevel] = useState<number>(todayLog.painLevel || 0);
  const [sexActivity, setSexActivity] = useState<string>(todayLog.sexActivity || 'NONE');
  const [diaryNote, setDiaryNote] = useState<string>(todayLog.diaryNote || '');
  const [saving, setSaving] = useState(false);
  const [recentLogs, setRecentLogs] = useState<DailyLogResponse[]>([]);

  useEffect(() => {
    setFlowLevel(todayLog.flowLevel || 'NONE');
    setMoodCode(todayLog.moodCode);
    setSymptoms(todayLog.symptoms || []);
    setWaterCups(todayLog.waterCups || 0);
    setPainLevel(todayLog.painLevel || 0);
    setSexActivity(todayLog.sexActivity || 'NONE');
    setDiaryNote(todayLog.diaryNote || '');
  }, [todayLog]);

  const loadRecent = useCallback(async () => {
    const [y, m] = today.split('-').map(Number);
    const list = await api.getMonthLogs(y, m);
    setRecentLogs([...list].reverse());
  }, [today]);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  const toggleSymptom = (code: string) => {
    setSymptoms((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.upsertLog(today, {
        flowLevel,
        moodCode,
        symptoms,
        waterCups,
        painLevel,
        sexActivity,
        diaryNote,
      });
      onSaved(res.heartsEarned);
      await loadRecent();
    } finally {
      setSaving(false);
    }
  };

  const moodLabel = (code: string | null) =>
    MOOD_OPTIONS.find((m) => m.code === code);

  return (
    <div className="space-y-4">
      <div className="lace-card p-5 pt-6 relative mt-3 space-y-4">
        <div className="flex justify-center -mt-11 mb-1">
          <RibbonBow className="w-16 h-10 drop-shadow" />
        </div>

        <div className="text-center">
          <h2 className="text-lg font-bold text-[#d83a76]">Дневничок на сегодня 💌</h2>
          <p className="text-xs font-semibold text-[#946477]">{formatRuDate(today)}</p>
        </div>

        {/* Flow */}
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
                    ? 'border-[#ff6aa6] bg-pink-100 text-[#c9326b]'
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
                    ? 'border-[#ff6aa6] bg-[#ff7eb3] text-white shadow-sm'
                    : 'border-pink-100 bg-white text-[#7e5466]'
                }`}
              >
                <span className="text-lg">{opt.emoji}</span>
                <span className="truncate max-w-full">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mood */}
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-2">
            Настроение 🌸
          </div>
          <div className="grid grid-cols-4 gap-2">
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.code}
                type="button"
                onClick={() => setMoodCode(moodCode === m.code ? null : m.code)}
                className={`py-2 px-1 rounded-2xl border-2 flex flex-col items-center gap-0.5 text-[11px] font-bold transition-all ${
                  moodCode === m.code
                    ? 'border-[#ff6aa6] bg-pink-100 text-[#c9326b]'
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

        {/* Pain & Water */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-pink-50/70 border border-pink-200 p-3">
            <div className="text-xs font-bold text-[#9c5a77] mb-1.5">Боль ({painLevel}/5)</div>
            <div className="flex justify-center gap-1">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setPainLevel(painLevel === lvl ? 0 : lvl)}
                  className="text-lg"
                >
                  {lvl <= painLevel ? '💗' : '🤍'}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-pink-50/70 border border-pink-200 p-3">
            <div className="text-xs font-bold text-[#9c5a77] mb-1.5">Вода ({waterCups}/8)</div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setWaterCups((w) => Math.max(0, w - 1))}
                className="w-8 h-8 rounded-full bg-white border border-pink-200 font-bold text-pink-600"
              >
                −
              </button>
              <span className="text-base">🍓</span>
              <button
                type="button"
                onClick={() => setWaterCups((w) => Math.min(12, w + 1))}
                className="w-8 h-8 rounded-full bg-white border border-pink-200 font-bold text-pink-600"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Note */}
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-1.5">
            Секретная заметка 🎀
          </div>
          <textarea
            rows={3}
            value={diaryNote}
            onChange={(e) => setDiaryNote(e.target.value)}
            placeholder="Напиши пару тёплых слов для себя..."
            className="w-full rounded-2xl border-2 border-pink-200 bg-white px-3.5 py-2.5 text-sm text-[#5a3444] placeholder:text-pink-300 focus:border-pink-400 focus:outline-none resize-none"
          />
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="w-full py-3.5 rounded-full pill-pink font-extrabold text-sm disabled:opacity-60"
        >
          {saving ? 'Сохраняем...' : 'Сохранить запись (+10 🩷)'}
        </button>
      </div>

      {/* Recent entries this month */}
      {recentLogs.length > 0 && (
        <div className="pink-card p-4 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e]">
            Записи в этом месяце 🌸
          </div>
          {recentLogs.map((log) => {
            const m = moodLabel(log.moodCode);
            return (
              <div
                key={log.logDate}
                className="rounded-2xl bg-[#FFF6FA] border border-pink-200 p-3 space-y-1"
              >
                <div className="flex items-center justify-between text-xs font-extrabold text-[#c9326b]">
                  <span>{formatRuDate(log.logDate)}</span>
                  <div className="flex items-center gap-1.5">
                    {log.sexActivity && log.sexActivity !== 'NONE' && (
                      <span className="px-2 py-0.5 rounded-full bg-pink-100 text-[10px]">
                        {SEX_OPTIONS.find((x) => x.code === log.sexActivity)?.emoji}{' '}
                        {SEX_OPTIONS.find((x) => x.code === log.sexActivity)?.label}
                      </span>
                    )}
                    <span>{m ? `${m.emoji} ${m.label}` : '🎀'}</span>
                  </div>
                </div>
                {log.symptoms.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {log.symptoms.map((code) => {
                      const s = SYMPTOM_OPTIONS.find((item) => item.code === code);
                      return (
                        <span
                          key={code}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-pink-200 text-[#7d4e62]"
                        >
                          {s ? `${s.emoji} ${s.label}` : code}
                        </span>
                      );
                    })}
                  </div>
                )}
                {log.diaryNote && (
                  <p className="text-xs text-[#6a4455] italic pt-0.5">«{log.diaryNote}»</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
