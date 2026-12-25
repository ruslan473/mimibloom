import { useEffect, useState } from 'react';
import { Copy, Download, Lock, LogOut, Trash2 } from 'lucide-react';
import { api, clearToken } from '../api';
import {
  type AnalyticsResponse,
  type ProfileResponse,
  SYMPTOM_OPTIONS,
  formatShortRuDate,
} from '../types';
import { RibbonBow } from './PinkDecor';

interface Props {
  profile: ProfileResponse;
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
  onLogout: () => void;
}

export function StatsTab({ profile, onRefresh, onToast, onLogout }: Props) {
  const [stats, setStats] = useState<AnalyticsResponse | null>(null);
  const [newPin, setNewPin] = useState('');
  const [showPinBox, setShowPinBox] = useState(false);

  useEffect(() => {
    api.getAnalytics().then(setStats);
  }, []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(profile.diaryToken);
      onToast('Код дневничка скопирован 🎀');
    } catch {
      onToast(`Твой код: ${profile.diaryToken}`);
    }
  };

  const handleSavePin = async () => {
    if (newPin && newPin.length !== 4) {
      onToast('PIN должен быть ровно 4 цифры 🩷');
      return;
    }
    await api.setPin(newPin || null);
    setNewPin('');
    setShowPinBox(false);
    onToast(newPin ? 'Розовый PIN включён 🔒' : 'PIN снят 🌸');
    await onRefresh();
  };

  const handleExport = async () => {
    const data = await api.exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mimibloom-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Резервная копия скачана 💌');
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('Точно удалить весь дневничок и все записи навсегда?')) return;
    await api.deleteAccount();
    clearToken();
    onLogout();
  };

  return (
    <div className="space-y-4">
      {/* Summary Header */}
      <div className="lace-card p-5 pt-6 relative mt-3 text-center">
        <div className="flex justify-center -mt-11 mb-1">
          <RibbonBow className="w-16 h-10 drop-shadow" />
        </div>
        <h2 className="text-lg font-bold text-[#d83a76]">Статистика и профиль 🌹</h2>
        <p className="text-xs font-bold text-[#946477] mt-0.5">
          {stats ? stats.regularityLabel : 'Считаем твой ритм 🌸'}
        </p>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="rounded-2xl bg-[#FFF4F8] border border-pink-200 p-3">
            <div className="text-2xl font-extrabold text-[#d83a76] font-cute">
              {stats?.averageCycleLength ?? profile.defaultCycleLength}
            </div>
            <div className="text-[10px] font-bold text-[#8f6376]">дней цикл</div>
          </div>
          <div className="rounded-2xl bg-[#FFF4F8] border border-pink-200 p-3">
            <div className="text-2xl font-extrabold text-[#d83a76] font-cute">
              {stats?.averagePeriodLength ?? profile.defaultPeriodLength}
            </div>
            <div className="text-[10px] font-bold text-[#8f6376]">дней месячные</div>
          </div>
          <div className="rounded-2xl bg-[#FFF4F8] border border-pink-200 p-3">
            <div className="text-2xl font-extrabold text-[#d83a76] font-cute">
              {stats?.totalLogsCount ?? 0}
            </div>
            <div className="text-[10px] font-bold text-[#8f6376]">записей</div>
          </div>
        </div>
      </div>

      {/* Cycle History */}
      {stats && stats.history.length > 0 && (
        <div className="pink-card p-4 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e]">
            История циклов 🌷
          </div>
          {stats.history.slice(0, 8).map((c) => {
            const barWidth = Math.min(100, Math.round(((c.cycleLengthDays ?? stats.averageCycleLength) / 40) * 100));
            return (
              <div key={c.id} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-[#6d4356]">
                  <span>
                    🌹 {formatShortRuDate(c.startDate)}
                    {c.endDate ? ` – ${formatShortRuDate(c.endDate)}` : ' (идёт)'}
                  </span>
                  <span className="text-[#d83a76]">
                    {c.cycleLengthDays ? `${c.cycleLengthDays} дн.` : 'текущий'}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-pink-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#ff9cc6] to-[#e84a83]"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Intimacy Summary */}
      {stats && (stats.protectedSexCount > 0 || stats.unprotectedSexCount > 0) && (
        <div className="pink-card p-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-2">
            Отметки близости 💋
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="rounded-2xl bg-[#FFF4F8] border border-pink-200 p-2.5">
              <div className="text-lg font-extrabold text-[#d83a76]">
                🛡️ {stats.protectedSexCount}
              </div>
              <div className="text-[11px] font-bold text-[#8f6376]">Защищённый</div>
            </div>
            <div className="rounded-2xl bg-[#FFF4F8] border border-pink-200 p-2.5">
              <div className="text-lg font-extrabold text-[#d83a76]">
                ❤️‍🔥 {stats.unprotectedSexCount}
              </div>
              <div className="text-[11px] font-bold text-[#8f6376]">Незащищённый</div>
            </div>
          </div>
        </div>
      )}

      {/* Top Symptoms */}
      {stats && stats.topSymptoms.length > 0 && (
        <div className="pink-card p-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e] mb-2">
            Частые ощущения 🍰
          </div>
          <div className="flex flex-wrap gap-2">
            {stats.topSymptoms.map((st) => {
              const meta = SYMPTOM_OPTIONS.find((s) => s.code === st.code);
              return (
                <span
                  key={st.code}
                  className="px-3 py-1.5 rounded-full bg-[#FFF4F8] border border-pink-200 text-xs font-bold text-[#6e4256]"
                >
                  {meta ? `${meta.emoji} ${meta.label}` : st.code} · {st.count}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Privacy & Diary Key Card */}
      <div className="pink-card p-4 space-y-3">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#b65a7e]">
          Приватность и перенос на новый iPhone 🔒
        </div>

        <div className="rounded-2xl bg-[#FFF4F8] border border-pink-200 p-3 flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-bold text-[#9a6a7d]">Твой секретный код дневничка</div>
            <div className="text-sm font-extrabold tracking-widest text-[#d83a76]">
              {profile.diaryToken}
            </div>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="p-2.5 rounded-full pill-soft text-[#d83a76]"
            aria-label="Скопировать код"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setShowPinBox((v) => !v)}
            className="py-2.5 px-3 rounded-2xl pill-soft text-xs font-extrabold text-[#c9326b] flex items-center justify-center gap-1.5"
          >
            <Lock className="w-4 h-4" />
            <span>{profile.hasPin ? 'Изменить PIN' : 'Поставить PIN'}</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="py-2.5 px-3 rounded-2xl pill-soft text-xs font-extrabold text-[#c9326b] flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Бэкап JSON</span>
          </button>
        </div>

        {showPinBox && (
          <div className="rounded-2xl bg-pink-50 border border-pink-200 p-3 space-y-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="4 цифры (пусто = убрать PIN)"
              className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-center font-bold text-sm"
            />
            <button
              type="button"
              onClick={handleSavePin}
              className="w-full py-2 rounded-full pill-pink text-xs font-bold"
            >
              Сохранить PIN 🎀
            </button>
          </div>
        )}

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              clearToken();
              onLogout();
            }}
            className="flex-1 py-2.5 rounded-2xl bg-white border border-pink-200 text-xs font-bold text-[#8f6376] flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Выйти</span>
          </button>
          <button
            type="button"
            onClick={handleDeleteAll}
            className="flex-1 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-600 flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Удалить данные</span>
          </button>
        </div>

        <p className="text-[10px] text-[#9b7083] leading-relaxed text-center pt-1">
          🌸 Прогноз цикла строится на твоих прошлых записях и служит ориентиром. Приложение не
          является медицинским диагнозом или методом контрацепции.
        </p>
      </div>
    </div>
  );
}
