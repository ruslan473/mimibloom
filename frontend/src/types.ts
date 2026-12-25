export interface ProfileResponse {
  diaryToken: string;
  displayName: string;
  defaultCycleLength: number;
  defaultPeriodLength: number;
  hasPin: boolean;
  themeCode: string;
  discreetMode: boolean;
}

export interface PredictedWindow {
  startDate: string;
  endDate: string;
  windowEarly: string;
  windowLate: string;
  ovulationDate: string;
  fertileStart: string;
  fertileEnd: string;
}

export interface CycleOverview {
  averageCycleLength: number;
  averagePeriodLength: number;
  currentCycleDay: number | null;
  phase:
    | 'NO_DATA'
    | 'MENSTRUATION'
    | 'FOLLICULAR'
    | 'FERTILE_WINDOW'
    | 'OVULATION'
    | 'LUTEAL'
    | 'PMS'
    | 'LATE';
  phaseTitle: string;
  phaseSubtitle: string;
  mascotMood: 'happy' | 'cozy';
  periodActive: boolean;
  activeCycleId: string | null;
  activeCycleStart: string | null;
  daysUntilNextPeriod: number | null;
  daysLate: number | null;
  pregnancyChance: 'LOW' | 'MEDIUM' | 'HIGH' | 'UNKNOWN';
  pregnancyChanceLabel: string;
  ovulationDate: string | null;
  fertileStart: string | null;
  fertileEnd: string | null;
  daysUntilOvulation: number | null;
  nextPeriod: PredictedWindow | null;
  upcomingPeriods: PredictedWindow[];
}

export interface CompanionDto {
  petType: 'BUNNY' | 'KITTY';
  petName: string;
  heartsBalance: number;
  streakDays: number;
  equippedAccessory: string;
  equippedTheme: string;
  unlockedItems: string[];
  dailyQuote: string;
  careTip: string;
}

export interface DailyLogResponse {
  logDate: string;
  flowLevel: 'NONE' | 'SPOTTING' | 'LIGHT' | 'MEDIUM' | 'HEAVY';
  moodCode: string | null;
  symptoms: string[];
  waterCups: number;
  painLevel: number;
  sexActivity: 'NONE' | 'PROTECTED' | 'UNPROTECTED' | 'HIGH_DRIVE';
  diaryNote: string;
  heartsEarned: number;
}

export interface DashboardResponse {
  today: string;
  profile: ProfileResponse;
  cycle: CycleOverview;
  companion: CompanionDto;
  todayLog: DailyLogResponse;
}

export interface CalendarDayDto {
  date: string;
  dayType: 'PERIOD_LOGGED' | 'PERIOD_PREDICTED' | 'OVULATION' | 'FERTILE' | 'PMS' | 'NORMAL';
  pregnancyChance: 'LOW' | 'MEDIUM' | 'HIGH';
  today: boolean;
  hasLog: boolean;
  flowLevel: string;
  moodCode: string | null;
  sexActivity: 'NONE' | 'PROTECTED' | 'UNPROTECTED' | 'HIGH_DRIVE';
  symptomsCount: number;
}

export interface ShopItem {
  id: string;
  category: 'ACCESSORY' | 'THEME';
  nameRu: string;
  emoji: string;
  descriptionRu: string;
  priceHearts: number;
}

export interface CycleDto {
  id: string;
  startDate: string;
  endDate: string | null;
  periodLengthDays: number | null;
  cycleLengthDays: number | null;
  note: string | null;
}

export interface AnalyticsResponse {
  totalCyclesLogged: number;
  totalLogsCount: number;
  averageCycleLength: number;
  averagePeriodLength: number;
  regularityLabel: string;
  protectedSexCount: number;
  unprotectedSexCount: number;
  history: CycleDto[];
  topSymptoms: { code: string; count: number }[];
}

export const SEX_OPTIONS = [
  { code: 'NONE', label: 'Не было', emoji: '🤍' },
  { code: 'PROTECTED', label: 'Защищённый', emoji: '🛡️' },
  { code: 'UNPROTECTED', label: 'Незащищённый', emoji: '❤️‍🔥' },
  { code: 'HIGH_DRIVE', label: 'Желание', emoji: '💋' },
] as const;

export const FLOW_OPTIONS = [
  { code: 'NONE', label: 'Нет', icon: '🤍', drops: 0 },
  { code: 'SPOTTING', label: 'Капельки', icon: '🌸', drops: 1 },
  { code: 'LIGHT', label: 'Лёгкие', icon: '🌷', drops: 2 },
  { code: 'MEDIUM', label: 'Средние', icon: '🌹', drops: 3 },
  { code: 'HEAVY', label: 'Обильные', icon: '🍓', drops: 4 },
] as const;

export const MOOD_OPTIONS = [
  { code: 'HAPPY', label: 'Счастливая', emoji: '🌸' },
  { code: 'SPARKLY', label: 'Сияю', emoji: '✨' },
  { code: 'ROMANTIC', label: 'Влюблённая', emoji: '🎀' },
  { code: 'COZY', label: 'Уютная', emoji: '🧸' },
  { code: 'TIRED', label: 'Сонная', emoji: '☁️' },
  { code: 'SENSITIVE', label: 'Ранимая', emoji: '🥺' },
  { code: 'CRAMPY', label: 'Болит', emoji: '🫧' },
  { code: 'SOFT', label: 'Спокойная', emoji: '🌷' },
] as const;

export const SYMPTOM_OPTIONS = [
  { code: 'CRAMPS', label: 'Тянет живот', emoji: '🩷' },
  { code: 'CHOCOLATE', label: 'Хочу сладкого', emoji: '🍰' },
  { code: 'SLEEPY', label: 'Хочу спать', emoji: '🌙' },
  { code: 'HEADACHE', label: 'Голова', emoji: '☁️' },
  { code: 'BLOATING', label: 'Вздутие', emoji: '🫧' },
  { code: 'BACKACHE', label: 'Поясница', emoji: '🎀' },
  { code: 'HUGS', label: 'Хочу обнимашек', emoji: '🧸' },
  { code: 'GLOWING', label: 'Красивая кожа', emoji: '✨' },
  { code: 'TEA', label: 'Хочу тёплого чая', emoji: '🍵' },
  { code: 'SENSITIVE_CHEST', label: 'Чувствительность', emoji: '🌸' },
] as const;

export const ACCESSORY_BADGE: Record<string, { emoji: string; label: string }> = {
  'pink-bow': { emoji: '🎀', label: 'Атласный бантик' },
  'rose-crown': { emoji: '🌹', label: 'Венок из роз' },
  'pearl-tiara': { emoji: '👑', label: 'Жемчужная корона' },
  'strawberry-beret': { emoji: '🍓', label: 'Клубничный беретик' },
  'angel-wings': { emoji: '🪽', label: 'Крылышки облачка' },
};

export function formatRuDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

export function formatShortRuDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}
