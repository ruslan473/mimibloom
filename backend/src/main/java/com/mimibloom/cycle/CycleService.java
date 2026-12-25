package com.mimibloom.cycle;

import com.mimibloom.common.ApiException;
import com.mimibloom.journal.DailyLog;
import com.mimibloom.journal.DailyLogRepository;
import com.mimibloom.profile.UserProfile;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CycleService {

    private final CycleRepository cycleRepo;
    private final DailyLogRepository logRepo;
    private final CyclePredictionService predictionService;

    public CycleService(
            CycleRepository cycleRepo,
            DailyLogRepository logRepo,
            CyclePredictionService predictionService
    ) {
        this.cycleRepo = cycleRepo;
        this.logRepo = logRepo;
        this.predictionService = predictionService;
    }

    public record CycleDto(
            UUID id,
            LocalDate startDate,
            LocalDate endDate,
            Integer periodLengthDays,
            Integer cycleLengthDays,
            String note
    ) {}

    public List<CycleDto> listCycles(UserProfile user) {
        List<Cycle> asc = cycleRepo.findByUserIdOrderByStartDateAsc(user.getId());
        java.util.ArrayList<CycleDto> result = new java.util.ArrayList<>();
        for (int i = 0; i < asc.size(); i++) {
            Cycle c = asc.get(i);
            Integer periodLen = c.getEndDate() != null
                    ? (int) ChronoUnit.DAYS.between(c.getStartDate(), c.getEndDate()) + 1
                    : null;
            Integer cycleLen = (i + 1 < asc.size())
                    ? (int) ChronoUnit.DAYS.between(c.getStartDate(), asc.get(i + 1).getStartDate())
                    : null;
            result.add(new CycleDto(c.getId(), c.getStartDate(), c.getEndDate(), periodLen, cycleLen, c.getNote()));
        }
        return result.reversed();
    }

    @Transactional
    public CycleDto startPeriod(UserProfile user, LocalDate date, String note) {
        LocalDate start = date != null ? date : LocalDate.now();
        if (start.isAfter(LocalDate.now().plusDays(1))) {
            throw ApiException.badRequest("Нельзя отметить начало месячных в будущем");
        }

        // Close any previous open cycle cleanly if it started > 10 days ago
        List<Cycle> existing = cycleRepo.findByUserIdOrderByStartDateAsc(user.getId());
        for (Cycle c : existing) {
            if (c.getStartDate().equals(start)) {
                if (note != null) c.setNote(note);
                cycleRepo.save(c);
                return toSingleDto(c);
            }
            if (c.getEndDate() == null && c.getStartDate().isBefore(start)) {
                long days = ChronoUnit.DAYS.between(c.getStartDate(), start);
                if (days <= 10) {
                    // Already part of ongoing cycle
                    return toSingleDto(c);
                }
                LocalDate autoEnd = c.getStartDate().plusDays(user.getDefaultPeriodLength() - 1L);
                if (!autoEnd.isBefore(start)) autoEnd = start.minusDays(1);
                c.setEndDate(autoEnd);
                cycleRepo.save(c);
            }
        }

        Cycle cycle = new Cycle();
        cycle.setUserId(user.getId());
        cycle.setStartDate(start);
        cycle.setNote(note);
        cycle = cycleRepo.save(cycle);
        return toSingleDto(cycle);
    }

    @Transactional
    public CycleDto endPeriod(UserProfile user, LocalDate endDate) {
        LocalDate end = endDate != null ? endDate : LocalDate.now();
        List<Cycle> cycles = cycleRepo.findByUserIdOrderByStartDateAsc(user.getId());
        Cycle latest = cycles.stream()
                .filter(c -> !c.getStartDate().isAfter(end))
                .max(Comparator.comparing(Cycle::getStartDate))
                .orElseThrow(() -> ApiException.notFound("Нет активного цикла для завершения"));

        if (end.isBefore(latest.getStartDate())) {
            throw ApiException.badRequest("Дата окончания не может быть раньше даты начала");
        }
        latest.setEndDate(end);
        latest = cycleRepo.save(latest);
        return toSingleDto(latest);
    }

    @Transactional
    public List<CyclePrediction.CalendarDayDto> togglePeriodDay(UserProfile user, LocalDate date) {
        if (date.isAfter(LocalDate.now())) {
            throw ApiException.badRequest("Будущие дни пока нельзя отмечать как месячные");
        }

        List<Cycle> cycles = cycleRepo.findByUserIdOrderByStartDateAsc(user.getId());
        int avgPeriod = predictionService.computeAveragePeriodLength(cycles, user.getDefaultPeriodLength());

        // Check if date falls inside an existing cycle
        Optional<Cycle> containing = cycles.stream()
                .filter(c -> {
                    LocalDate effEnd = c.getEndDate() != null
                            ? c.getEndDate()
                            : minDate(c.getStartDate().plusDays(Math.max(0, avgPeriod - 1)), LocalDate.now());
                    if (effEnd.isBefore(c.getStartDate())) effEnd = c.getStartDate();
                    return !date.isBefore(c.getStartDate()) && !date.isAfter(effEnd);
                })
                .findFirst();

        if (containing.isPresent()) {
            Cycle c = containing.get();
            LocalDate effEnd = c.getEndDate() != null
                    ? c.getEndDate()
                    : minDate(c.getStartDate().plusDays(Math.max(0, avgPeriod - 1)), LocalDate.now());
            if (c.getStartDate().equals(date) && effEnd.equals(date)) {
                cycleRepo.delete(c);
            } else if (c.getStartDate().equals(date)) {
                c.setStartDate(date.plusDays(1));
                if (c.getEndDate() != null && c.getEndDate().isBefore(c.getStartDate())) {
                    c.setEndDate(c.getStartDate());
                }
                cycleRepo.save(c);
            } else {
                c.setEndDate(date.minusDays(1));
                cycleRepo.save(c);
            }
        } else {
            // Extend an adjacent cycle within 3 days, or create a new cycle
            Optional<Cycle> adjacent = cycles.stream()
                    .filter(c -> {
                        LocalDate effEnd = c.getEndDate() != null ? c.getEndDate() : c.getStartDate();
                        boolean rightAfter = date.isAfter(effEnd) && ChronoUnit.DAYS.between(effEnd, date) <= 3;
                        boolean rightBefore = date.isBefore(c.getStartDate()) && ChronoUnit.DAYS.between(date, c.getStartDate()) <= 3;
                        return rightAfter || rightBefore;
                    })
                    .findFirst();

            if (adjacent.isPresent()) {
                Cycle c = adjacent.get();
                if (date.isBefore(c.getStartDate())) {
                    c.setStartDate(date);
                } else {
                    c.setEndDate(date);
                }
                cycleRepo.save(c);
            } else {
                Cycle c = new Cycle();
                c.setUserId(user.getId());
                c.setStartDate(date);
                if (date.isBefore(LocalDate.now().minusDays(user.getDefaultPeriodLength()))) {
                    c.setEndDate(date.plusDays(user.getDefaultPeriodLength() - 1L));
                }
                cycleRepo.save(c);
            }
        }

        return getCalendar(user, date.getYear(), date.getMonthValue());
    }

    @Transactional
    public CycleDto updateCycle(UserProfile user, UUID cycleId, LocalDate startDate, LocalDate endDate, String note) {
        Cycle c = cycleRepo.findByIdAndUserId(cycleId, user.getId())
                .orElseThrow(() -> ApiException.notFound("Цикл не найден"));
        if (startDate != null) c.setStartDate(startDate);
        c.setEndDate(endDate);
        if (c.getEndDate() != null && c.getEndDate().isBefore(c.getStartDate())) {
            throw ApiException.badRequest("Дата окончания раньше даты начала");
        }
        if (note != null) c.setNote(note);
        return toSingleDto(cycleRepo.save(c));
    }

    @Transactional
    public void deleteCycle(UserProfile user, UUID cycleId) {
        Cycle c = cycleRepo.findByIdAndUserId(cycleId, user.getId())
                .orElseThrow(() -> ApiException.notFound("Цикл не найден"));
        cycleRepo.delete(c);
    }

    public List<CyclePrediction.CalendarDayDto> getCalendar(UserProfile user, int year, int month) {
        YearMonth ym = YearMonth.of(year, month);
        List<Cycle> cycles = cycleRepo.findByUserIdOrderByStartDateAsc(user.getId());
        List<DailyLog> logs = logRepo.findByUserIdAndLogDateBetweenOrderByLogDateAsc(
                user.getId(), ym.atDay(1), ym.atEndOfMonth()
        );
        return predictionService.buildMonthCalendar(
                ym, cycles, logs, user.getDefaultCycleLength(), user.getDefaultPeriodLength(), LocalDate.now()
        );
    }

    private LocalDate minDate(LocalDate a, LocalDate b) {
        return a.isBefore(b) ? a : b;
    }

    private CycleDto toSingleDto(Cycle c) {
        Integer periodLen = c.getEndDate() != null
                ? (int) ChronoUnit.DAYS.between(c.getStartDate(), c.getEndDate()) + 1
                : null;
        return new CycleDto(c.getId(), c.getStartDate(), c.getEndDate(), periodLen, null, c.getNote());
    }
}
