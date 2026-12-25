package com.mimibloom.cycle;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class CyclePredictionServiceTest {

    private final CyclePredictionService service = new CyclePredictionService();

    private Cycle cycle(LocalDate start, LocalDate end) {
        Cycle c = new Cycle();
        c.setId(UUID.randomUUID());
        c.setUserId(UUID.randomUUID());
        c.setStartDate(start);
        c.setEndDate(end);
        return c;
    }

    @Test
    void returnsNoDataWhenNoCyclesLogged() {
        var overview = service.calculateOverview(List.of(), 28, 5, LocalDate.of(2026, 12, 25));
        assertThat(overview.phase()).isEqualTo(CyclePhase.NO_DATA);
        assertThat(overview.averageCycleLength()).isEqualTo(28);
        assertThat(overview.periodActive()).isFalse();
    }

    @Test
    void computesWeightedAverageAndIgnoresExtremeOutliers() {
        List<Cycle> history = List.of(
                cycle(LocalDate.of(2026, 6, 1), LocalDate.of(2026, 6, 5)),
                cycle(LocalDate.of(2026, 9, 1), LocalDate.of(2026, 9, 5)), // 92-day outlier ignored
                cycle(LocalDate.of(2026, 9, 30), LocalDate.of(2026, 10, 4)), // 29 days
                cycle(LocalDate.of(2026, 10, 30), LocalDate.of(2026, 11, 4)) // 30 days
        );
        int avg = service.computeWeightedCycleLength(history, 28);
        assertThat(avg).isEqualTo(30);
    }

    @Test
    void detectsPhasesAcrossCycleAndLateState() {
        LocalDate start = LocalDate.of(2026, 12, 1);
        List<Cycle> cycles = List.of(cycle(start, LocalDate.of(2026, 12, 5)));

        assertThat(service.calculateOverview(cycles, 28, 5, LocalDate.of(2026, 12, 3)).phase())
                .isEqualTo(CyclePhase.MENSTRUATION);
        assertThat(service.calculateOverview(cycles, 28, 5, LocalDate.of(2026, 12, 8)).phase())
                .isEqualTo(CyclePhase.FOLLICULAR);

        var fertile = service.calculateOverview(cycles, 28, 5, LocalDate.of(2026, 12, 10));
        assertThat(fertile.phase()).isEqualTo(CyclePhase.FERTILE_WINDOW);
        assertThat(fertile.pregnancyChance()).isEqualTo("MEDIUM");

        var ov = service.calculateOverview(cycles, 28, 5, LocalDate.of(2026, 12, 14));
        assertThat(ov.phase()).isEqualTo(CyclePhase.OVULATION);
        assertThat(ov.pregnancyChance()).isEqualTo("HIGH");
        assertThat(ov.ovulationDate()).isEqualTo(LocalDate.of(2026, 12, 14));
        assertThat(ov.fertileStart()).isEqualTo(LocalDate.of(2026, 12, 9));
        assertThat(ov.fertileEnd()).isEqualTo(LocalDate.of(2026, 12, 15));

        assertThat(service.calculateOverview(cycles, 28, 5, LocalDate.of(2026, 12, 20)).phase())
                .isEqualTo(CyclePhase.LUTEAL);
        assertThat(service.calculateOverview(cycles, 28, 5, LocalDate.of(2026, 12, 26)).phase())
                .isEqualTo(CyclePhase.PMS);

        var late = service.calculateOverview(cycles, 28, 5, LocalDate.of(2026, 12, 31));
        assertThat(late.phase()).isEqualTo(CyclePhase.LATE);
        assertThat(late.daysLate()).isEqualTo(2);
    }

    @Test
    void buildsCalendarWithLoggedAndPredictedDays() {
        List<Cycle> cycles = List.of(cycle(LocalDate.of(2026, 12, 1), LocalDate.of(2026, 12, 5)));
        var days = service.buildMonthCalendar(YearMonth.of(2026, 12), cycles, List.of(), 28, 5, LocalDate.of(2026, 12, 10));

        assertThat(days).hasSize(31);
        assertThat(days.get(0).dayType()).isEqualTo("PERIOD_LOGGED");
        assertThat(days.get(4).dayType()).isEqualTo("PERIOD_LOGGED");
        assertThat(days.get(8).dayType()).isEqualTo("FERTILE");
        assertThat(days.get(13).dayType()).isEqualTo("OVULATION");
        assertThat(days.get(13).pregnancyChance()).isEqualTo("HIGH");
        assertThat(days.get(28).dayType()).isEqualTo("PERIOD_PREDICTED");
    }
}
