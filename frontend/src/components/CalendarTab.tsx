import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../api';
import type { CalendarDayDto } from '../types';
import { DayEditorSheet } from './DayEditorSheet';
import { RibbonBow } from './PinkDecor';

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const MONTHS_RU = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

interface Props {
  onDataChanged: (heartsEarned?: number) => void;
}

export function CalendarTab({ onDataChanged }: Props) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [days, setDays] = useState<CalendarDayDto[]>([]);
  const [selectedDay, setSelectedDay] = useState<CalendarDayDto | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMonth = useCallback(async (y: number, m: number) => {
    setLoading(true);
    try {
      const data = await api.getCalendar(y, m);
      setDays(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMonth(year, month);
  }, [year, month, loadMonth]);

  const prevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  // Monday-first offset
  const firstDow = new Date(year, month - 1, 1).getDay();
  const emptyPrefix = (firstDow + 6) % 7;

  return (
    <div className="space-y-4">
      <div className="lace-card p-4 pt-6 relative mt-3">
        <div className="flex justify-center -mt-11 mb-1">
          <RibbonBow className="w-16 h-10 drop-shadow" />
        </div>

        {/* Month header */}
        <div className="flex items-center justify-between mb-4 px-1">
          <button
            type="button"
            onClick={prevMonth}
            className="w-10 h-10 rounded-full pill-soft flex items-center justify-center text-[#d83a76]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <h2 className="text-lg font-bold text-[#d83a76]">
              {MONTHS_RU[month - 1]} {year}
            </h2>
            <p className="text-[11px] font-semibold text-[#9a6a7d]">
              Нажми на любой день, чтобы отметить 🌹
            </p>
          </div>
          <button
            type="button"
            onClick={nextMonth}
            className="w-10 h-10 rounded-full pill-soft flex items-center justify-center text-[#d83a76]"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Weekday labels */}
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {WEEKDAYS.map((w) => (
            <div key={w} className="text-[11px] font-extrabold text-[#c46b90]">
              {w}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        {loading ? (
          <div className="py-16 text-center text-pink-400 font-bold text-sm">
            Рисуем календарик 🎀
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: emptyPrefix }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}
            {days.map((day) => {
              const num = Number(day.date.slice(-2));
              let cellStyle = 'bg-white/80 text-[#5a3444] border-pink-100';
              let badge: string | null = null;

              if (day.dayType === 'PERIOD_LOGGED') {
                cellStyle =
                  'bg-gradient-to-b from-[#ff85b8] to-[#e84a83] text-white border-[#ff6aa6] shadow-sm';
                badge = '🌹';
              } else if (day.dayType === 'PERIOD_PREDICTED') {
                cellStyle =
                  'bg-[#ffe2ef] text-[#c9326b] border-dashed border-[#ff7eb3]';
                badge = '🩷';
              } else if (day.dayType === 'OVULATION') {
                cellStyle =
                  'bg-gradient-to-b from-[#fff3c4] to-[#ffd6e7] text-[#b8376f] border-[#ff9ec5] shadow-xs';
                badge = '✨';
              } else if (day.dayType === 'FERTILE') {
                cellStyle = 'bg-[#f8e6ff] text-[#8d4c86] border-[#e7c4f7]';
                badge = '🌸';
              } else if (day.dayType === 'PMS') {
                cellStyle = 'bg-[#fff0e6] text-[#9b5669] border-[#ffd3c2]';
              }

              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`relative aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition-transform active:scale-90 ${cellStyle} ${
                    day.today ? 'ring-2 ring-[#d83a76] ring-offset-2 ring-offset-[#fff6fa]' : ''
                  }`}
                >
                  <span className="text-xs font-extrabold leading-none">{num}</span>
                  {badge && <span className="text-[10px] leading-none mt-0.5">{badge}</span>}
                  {day.sexActivity && day.sexActivity !== 'NONE' && (
                    <span
                      className="absolute top-0.5 left-0.5 text-[9px] leading-none"
                      title="Отмечен секс"
                    >
                      💋
                    </span>
                  )}
                  {day.hasLog && (
                    <span
                      className={`absolute top-0.5 right-1 text-[8px] ${
                        day.dayType === 'PERIOD_LOGGED' ? 'text-white' : 'text-[#ff5c9b]'
                      }`}
                    >
                      ♥
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Kawaii Legend */}
      <div className="pink-card p-4">
        <div className="text-xs font-extrabold text-[#b65a7e] uppercase tracking-wider mb-2.5">
          Обозначения 🎀
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[#6e4657]">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-gradient-to-b from-[#ff85b8] to-[#e84a83] text-white flex items-center justify-center text-[11px]">
              🌹
            </span>
            <span>Месячные</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#ffe2ef] border border-dashed border-[#ff7eb3] flex items-center justify-center text-[11px]">
              🩷
            </span>
            <span>Прогноз</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-gradient-to-b from-[#fff3c4] to-[#ffd6e7] border border-[#ff9ec5] flex items-center justify-center text-[11px]">
              ✨
            </span>
            <span>Овуляция (пик)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#f8e6ff] border border-[#e7c4f7] flex items-center justify-center text-[11px]">
              🌸
            </span>
            <span>Можно забеременеть</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-white border border-pink-200 flex items-center justify-center text-[11px]">
              💋
            </span>
            <span>Отмечен секс</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-white border border-pink-200 text-[#ff5c9b] flex items-center justify-center text-[11px]">
              ♥
            </span>
            <span>Запись в дневнике</span>
          </div>
        </div>
      </div>

      <DayEditorSheet
        date={selectedDay?.date || null}
        isPeriodDay={selectedDay?.dayType === 'PERIOD_LOGGED'}
        dayType={selectedDay?.dayType || 'NORMAL'}
        pregnancyChance={selectedDay?.pregnancyChance || 'LOW'}
        onClose={() => setSelectedDay(null)}
        onSaved={(hearts) => {
          loadMonth(year, month);
          onDataChanged(hearts);
        }}
      />
    </div>
  );
}
