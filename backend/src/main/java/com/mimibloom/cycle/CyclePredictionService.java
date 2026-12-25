package com.mimibloom.cycle;

import com.mimibloom.journal.DailyLog;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CyclePredictionService {

    private static final int MIN_VALID_CYCLE = 18;
    private static final int MAX_VALID_CYCLE = 60;
    private static final int MIN_CLAMP_CYCLE = 21;
    private static final int MAX_CLAMP_CYCLE = 45;
    private static final int MIN_PERIOD = 2;
    private static final int MAX_PERIOD = 10;

    public CyclePrediction.CycleOverview calculateOverview(
            List<Cycle> cyclesAsc,
            int defaultCycleLength,
            int defaultPeriodLength,
            LocalDate today
    ) {
        int avgCycle = computeWeightedCycleLength(cyclesAsc, defaultCycleLength);
        int avgPeriod = computeAveragePeriodLength(cyclesAsc, defaultPeriodLength);

        List<Cycle> relevant = cyclesAsc.stream()
                .filter(c -> !c.getStartDate().isAfter(today))
                .sorted(Comparator.comparing(Cycle::getStartDate))
                .toList();

        if (relevant.isEmpty()) {
            return new CyclePrediction.CycleOverview(
                    avgCycle,
                    avgPeriod,
                    null,
                    CyclePhase.NO_DATA,
                    CyclePhase.NO_DATA.getTitleRu(),
                    CyclePhase.NO_DATA.getSubtitleRu(),
                    CyclePhase.NO_DATA.getMascotMood(),
                    false,
                    null,
                    null,
                    null,
                    null,
                    "UNKNOWN",
                    "Отметь цикл, чтобы рассчитать",
                    null,
                    null,
                    null,
                    null,
                    null,
                    List.of()
            );
        }

        Cycle latest = relevant.getLast();
        int currentDay = (int) ChronoUnit.DAYS.between(latest.getStartDate(), today) + 1;

        boolean periodActive = isPeriodActiveOn(latest, today, avgPeriod);
        LocalDate nextStart = latest.getStartDate().plusDays(avgCycle);
        int daysUntilNext = (int) ChronoUnit.DAYS.between(today, nextStart);
        Integer daysLate = daysUntilNext < 0 ? Math.abs(daysUntilNext) : null;

        List<CyclePrediction.PredictedWindow> upcoming = buildUpcomingWindows(latest.getStartDate(), avgCycle, avgPeriod, today, 4);
        CyclePrediction.PredictedWindow nextWindow = upcoming.isEmpty() ? null : upcoming.getFirst();

        // Standard ovulation = Day (avgCycle - 14), i.e. 14 full luteal days before next period start
        int ovulationDayOffset = Math.max(avgPeriod + 1, avgCycle - 15);
        LocalDate currentOvulation = latest.getStartDate().plusDays(ovulationDayOffset);
        LocalDate currentFertileStart = currentOvulation.minusDays(5);
        LocalDate currentFertileEnd = currentOvulation.plusDays(1);

        // Pick active or next upcoming ovulation window to display clearly on dashboard
        LocalDate displayOvulation = currentOvulation;
        LocalDate displayFertileStart = currentFertileStart;
        LocalDate displayFertileEnd = currentFertileEnd;
        if (today.isAfter(currentFertileEnd) && nextWindow != null) {
            // Next cycle's ovulation window (after nextWindow.startDate)
            LocalDate nextCycleOvulation = nextWindow.startDate().plusDays(ovulationDayOffset);
            displayOvulation = nextCycleOvulation;
            displayFertileStart = nextCycleOvulation.minusDays(5);
            displayFertileEnd = nextCycleOvulation.plusDays(1);
        }
        int daysUntilOvulation = (int) ChronoUnit.DAYS.between(today, displayOvulation);

        CyclePhase phase = determinePhase(currentDay, avgCycle, avgPeriod, periodActive, daysLate);
        String pregnancyChance = computePregnancyChanceForDate(today, currentOvulation, periodActive);
        String pregnancyChanceLabel = switch (pregnancyChance) {
            case "HIGH" -> "Высокий шанс забеременеть";
            case "MEDIUM" -> "Средний шанс забеременеть";
            default -> "Низкий шанс забеременеть";
        };

        return new CyclePrediction.CycleOverview(
                avgCycle,
                avgPeriod,
                currentDay,
                phase,
                phase.getTitleRu(),
                phase.getSubtitleRu(),
                phase.getMascotMood(),
                periodActive,
                periodActive ? latest.getId() : null,
                latest.getStartDate(),
                Math.max(0, daysUntilNext),
                daysLate,
                pregnancyChance,
                pregnancyChanceLabel,
                displayOvulation,
                displayFertileStart,
                displayFertileEnd,
                daysUntilOvulation,
                nextWindow,
                upcoming
        );
    }

    public List<CyclePrediction.CalendarDayDto> buildMonthCalendar(
            YearMonth yearMonth,
            List<Cycle> cyclesAsc,
            List<DailyLog> monthLogs,
            int defaultCycleLength,
            int defaultPeriodLength,
            LocalDate today
    ) {
        int avgCycle = computeWeightedCycleLength(cyclesAsc, defaultCycleLength);
        int avgPeriod = computeAveragePeriodLength(cyclesAsc, defaultPeriodLength);

        Map<LocalDate, DailyLog> logByDate = new HashMap<>();
        for (DailyLog log : monthLogs) {
            logByDate.put(log.getLogDate(), log);
        }

        List<CyclePrediction.PredictedWindow> predicted = List.of();
        if (!cyclesAsc.isEmpty()) {
            Cycle latest = cyclesAsc.stream()
                    .max(Comparator.comparing(Cycle::getStartDate))
                    .orElseThrow();
            predicted = buildUpcomingWindows(latest.getStartDate(), avgCycle, avgPeriod, yearMonth.atDay(1).minusMonths(2), 14);
        }

        List<CyclePrediction.CalendarDayDto> result = new ArrayList<>();
        int daysInMonth = yearMonth.lengthOfMonth();
        for (int d = 1; d <= daysInMonth; d++) {
            LocalDate date = yearMonth.atDay(d);
            String dayType = classifyDate(date, cyclesAsc, predicted, avgCycle, avgPeriod, today);
            String chance = classifyPregnancyChance(date, dayType, cyclesAsc, predicted, avgCycle, avgPeriod);
            DailyLog log = logByDate.get(date);
            int symptomsCount = log == null ? 0 : countJsonArrayItems(log.getSymptomsJson());
            result.add(new CyclePrediction.CalendarDayDto(
                    date,
                    dayType,
                    chance,
                    date.equals(today),
                    log != null,
                    log != null ? log.getFlowLevel() : "NONE",
                    log != null ? log.getMoodCode() : null,
                    log != null && log.getSexActivity() != null ? log.getSexActivity() : "NONE",
                    symptomsCount
            ));
        }
        return result;
    }

    public int computeWeightedCycleLength(List<Cycle> cyclesAsc, int defaultLength) {
        if (cyclesAsc.size() < 2) {
            return clamp(defaultLength, MIN_CLAMP_CYCLE, MAX_CLAMP_CYCLE);
        }
        List<Integer> intervals = new ArrayList<>();
        for (int i = 1; i < cyclesAsc.size(); i++) {
            int diff = (int) ChronoUnit.DAYS.between(cyclesAsc.get(i - 1).getStartDate(), cyclesAsc.get(i).getStartDate());
            if (diff >= MIN_VALID_CYCLE && diff <= MAX_VALID_CYCLE) {
                intervals.add(diff);
            }
        }
        if (intervals.isEmpty()) {
            return clamp(defaultLength, MIN_CLAMP_CYCLE, MAX_CLAMP_CYCLE);
        }
        int startIdx = Math.max(0, intervals.size() - 6);
        List<Integer> recent = intervals.subList(startIdx, intervals.size());
        double weightedSum = 0;
        double weightTotal = 0;
        for (int i = 0; i < recent.size(); i++) {
            double weight = i + 1.0;
            weightedSum += recent.get(i) * weight;
            weightTotal += weight;
        }
        return clamp((int) Math.round(weightedSum / weightTotal), MIN_CLAMP_CYCLE, MAX_CLAMP_CYCLE);
    }

    public int computeAveragePeriodLength(List<Cycle> cyclesAsc, int defaultPeriodLength) {
        List<Integer> durations = cyclesAsc.stream()
                .filter(c -> c.getEndDate() != null && !c.getEndDate().isBefore(c.getStartDate()))
                .map(c -> (int) ChronoUnit.DAYS.between(c.getStartDate(), c.getEndDate()) + 1)
                .filter(d -> d >= 1 && d <= 14)
                .toList();
        if (durations.isEmpty()) {
            return clamp(defaultPeriodLength, MIN_PERIOD, MAX_PERIOD);
        }
        int startIdx = Math.max(0, durations.size() - 6);
        List<Integer> recent = durations.subList(startIdx, durations.size());
        double avg = recent.stream().mapToInt(Integer::intValue).average().orElse(defaultPeriodLength);
        return clamp((int) Math.round(avg), MIN_PERIOD, MAX_PERIOD);
    }

    private boolean isPeriodActiveOn(Cycle latest, LocalDate today, int avgPeriod) {
        if (latest.getEndDate() != null) {
            return !today.isBefore(latest.getStartDate()) && !today.isAfter(latest.getEndDate());
        }
        long diff = ChronoUnit.DAYS.between(latest.getStartDate(), today);
        return diff >= 0 && diff < avgPeriod;
    }

    private CyclePhase determinePhase(int currentDay, int avgCycle, int avgPeriod, boolean periodActive, Integer daysLate) {
        if (periodActive) {
            return CyclePhase.MENSTRUATION;
        }
        if (daysLate != null && daysLate > 0) {
            return CyclePhase.LATE;
        }
        int ovulationDay = Math.max(avgPeriod + 2, avgCycle - 14);
        if (currentDay == ovulationDay) {
            return CyclePhase.OVULATION;
        }
        if (currentDay >= ovulationDay - 5 && currentDay <= ovulationDay + 1) {
            return CyclePhase.FERTILE_WINDOW;
        }
        if (currentDay > avgCycle - 4) {
            return CyclePhase.PMS;
        }
        if (currentDay < ovulationDay - 5) {
            return CyclePhase.FOLLICULAR;
        }
        return CyclePhase.LUTEAL;
    }

    private String computePregnancyChanceForDate(LocalDate date, LocalDate ovulationDate, boolean periodActive) {
        if (periodActive || ovulationDate == null) return "LOW";
        if (!date.isBefore(ovulationDate.minusDays(2)) && !date.isAfter(ovulationDate.plusDays(1))) {
            return "HIGH";
        }
        if (!date.isBefore(ovulationDate.minusDays(5)) && date.isBefore(ovulationDate.minusDays(2))) {
            return "MEDIUM";
        }
        return "LOW";
    }

    private List<CyclePrediction.PredictedWindow> buildUpcomingWindows(
            LocalDate anchorStart,
            int avgCycle,
            int avgPeriod,
            LocalDate notBefore,
            int count
    ) {
        List<CyclePrediction.PredictedWindow> list = new ArrayList<>();
        int ovulationOffset = Math.max(avgPeriod + 1, avgCycle - 15);
        LocalDate cursor = anchorStart.plusDays(avgCycle);
        int safety = 0;
        while (cursor.plusDays(avgPeriod).isBefore(notBefore) && safety < 60) {
            cursor = cursor.plusDays(avgCycle);
            safety++;
        }
        for (int i = 0; i < count; i++) {
            LocalDate end = cursor.plusDays(Math.max(0, avgPeriod - 1));
            // Ovulation belonging to the cycle BEFORE `cursor` (i.e. 14 full luteal days before cursor)
            LocalDate ovulation = cursor.minusDays(avgCycle).plusDays(ovulationOffset);
            list.add(new CyclePrediction.PredictedWindow(
                    cursor,
                    end,
                    cursor.minusDays(2),
                    cursor.plusDays(2),
                    ovulation,
                    ovulation.minusDays(5),
                    ovulation.plusDays(1)
            ));
            cursor = cursor.plusDays(avgCycle);
        }
        return list;
    }

    private String classifyDate(
            LocalDate date,
            List<Cycle> cyclesAsc,
            List<CyclePrediction.PredictedWindow> predicted,
            int avgCycle,
            int avgPeriod,
            LocalDate today
    ) {
        // 1. Logged cycles take top priority
        for (Cycle c : cyclesAsc) {
            LocalDate effectiveEnd;
            if (c.getEndDate() != null) {
                effectiveEnd = c.getEndDate();
            } else {
                LocalDate projectedEnd = c.getStartDate().plusDays(Math.max(0, avgPeriod - 1));
                effectiveEnd = projectedEnd.isAfter(today) ? today : projectedEnd;
                if (effectiveEnd.isBefore(c.getStartDate())) {
                    effectiveEnd = c.getStartDate();
                }
            }
            if (!date.isBefore(c.getStartDate()) && !date.isAfter(effectiveEnd)) {
                return "PERIOD_LOGGED";
            }
        }

        // 2. Ongoing cycle predicted remaining days & current cycle ovulation/fertile window
        int ovulationOffset = Math.max(avgPeriod + 1, avgCycle - 15);
        if (!cyclesAsc.isEmpty()) {
            Cycle latest = cyclesAsc.getLast();
            if (latest.getEndDate() == null) {
                LocalDate projectedEnd = latest.getStartDate().plusDays(Math.max(0, avgPeriod - 1));
                if (date.isAfter(today) && !date.isAfter(projectedEnd) && !date.isBefore(latest.getStartDate())) {
                    return "PERIOD_PREDICTED";
                }
            }
            // Historical & current cycle ovulation/fertile windows
            for (Cycle c : cyclesAsc) {
                LocalDate ov = c.getStartDate().plusDays(ovulationOffset);
                if (date.equals(ov)) {
                    return "OVULATION";
                }
                if (!date.isBefore(ov.minusDays(5)) && !date.isAfter(ov.plusDays(1))) {
                    return "FERTILE";
                }
            }
        }

        // 3. Future predicted cycles & fertile windows
        for (CyclePrediction.PredictedWindow w : predicted) {
            if (!date.isBefore(w.startDate()) && !date.isAfter(w.endDate())) {
                return "PERIOD_PREDICTED";
            }
            if (date.equals(w.ovulationDate())) {
                return "OVULATION";
            }
            if (!date.isBefore(w.fertileStart()) && !date.isAfter(w.fertileEnd())) {
                return "FERTILE";
            }
            if (!date.isBefore(w.startDate().minusDays(4)) && date.isBefore(w.startDate())) {
                return "PMS";
            }
        }
        return "NORMAL";
    }

    private String classifyPregnancyChance(
            LocalDate date,
            String dayType,
            List<Cycle> cyclesAsc,
            List<CyclePrediction.PredictedWindow> predicted,
            int avgCycle,
            int avgPeriod
    ) {
        if ("OVULATION".equals(dayType)) return "HIGH";
        if ("PERIOD_LOGGED".equals(dayType) || "PERIOD_PREDICTED".equals(dayType)) return "LOW";
        if ("FERTILE".equals(dayType)) {
            int ovulationOffset = Math.max(avgPeriod + 1, avgCycle - 15);
            for (Cycle c : cyclesAsc) {
                LocalDate ov = c.getStartDate().plusDays(ovulationOffset);
                if (!date.isBefore(ov.minusDays(2)) && !date.isAfter(ov.plusDays(1))) return "HIGH";
            }
            for (CyclePrediction.PredictedWindow w : predicted) {
                if (!date.isBefore(w.ovulationDate().minusDays(2)) && !date.isAfter(w.ovulationDate().plusDays(1))) {
                    return "HIGH";
                }
            }
            return "MEDIUM";
        }
        return "LOW";
    }

    private int countJsonArrayItems(String json) {
        if (json == null || json.isBlank() || json.equals("[]")) return 0;
        String trimmed = json.trim();
        if (trimmed.length() <= 2) return 0;
        return trimmed.substring(1, trimmed.length() - 1).split(",").length;
    }

    private int clamp(int val, int min, int max) {
        return Math.max(min, Math.min(max, val));
    }
}
