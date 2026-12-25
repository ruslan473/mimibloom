package com.mimibloom.cycle;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public final class CyclePrediction {

    private CyclePrediction() {}

    public record PredictedWindow(
            LocalDate startDate,
            LocalDate endDate,
            LocalDate windowEarly,
            LocalDate windowLate,
            LocalDate ovulationDate,
            LocalDate fertileStart,
            LocalDate fertileEnd
    ) {}

    public record CycleOverview(
            int averageCycleLength,
            int averagePeriodLength,
            Integer currentCycleDay,
            CyclePhase phase,
            String phaseTitle,
            String phaseSubtitle,
            String mascotMood,
            boolean periodActive,
            UUID activeCycleId,
            LocalDate activeCycleStart,
            Integer daysUntilNextPeriod,
            Integer daysLate,
            String pregnancyChance,
            String pregnancyChanceLabel,
            LocalDate ovulationDate,
            LocalDate fertileStart,
            LocalDate fertileEnd,
            Integer daysUntilOvulation,
            PredictedWindow nextPeriod,
            List<PredictedWindow> upcomingPeriods
    ) {}

    public record CalendarDayDto(
            LocalDate date,
            String dayType,
            String pregnancyChance,
            boolean today,
            boolean hasLog,
            String flowLevel,
            String moodCode,
            String sexActivity,
            int symptomsCount
    ) {}
}
