package com.mimibloom.dashboard;

import com.mimibloom.companion.CompanionProfile;
import com.mimibloom.companion.CompanionService;
import com.mimibloom.cycle.Cycle;
import com.mimibloom.cycle.CyclePrediction;
import com.mimibloom.cycle.CyclePredictionService;
import com.mimibloom.cycle.CycleRepository;
import com.mimibloom.cycle.CycleService;
import com.mimibloom.journal.DailyLog;
import com.mimibloom.journal.DailyLogDto;
import com.mimibloom.journal.DailyLogRepository;
import com.mimibloom.journal.JournalService;
import com.mimibloom.profile.ProfileController;
import com.mimibloom.profile.ProfileService;
import com.mimibloom.profile.UserProfile;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class DashboardController {

    private final ProfileService profileService;
    private final CycleRepository cycleRepo;
    private final CycleService cycleService;
    private final CyclePredictionService predictionService;
    private final JournalService journalService;
    private final DailyLogRepository logRepo;
    private final CompanionService companionService;

    public DashboardController(
            ProfileService profileService,
            CycleRepository cycleRepo,
            CycleService cycleService,
            CyclePredictionService predictionService,
            JournalService journalService,
            DailyLogRepository logRepo,
            CompanionService companionService
    ) {
        this.profileService = profileService;
        this.cycleRepo = cycleRepo;
        this.cycleService = cycleService;
        this.predictionService = predictionService;
        this.journalService = journalService;
        this.logRepo = logRepo;
        this.companionService = companionService;
    }

    public record DashboardResponse(
            LocalDate today,
            ProfileService.ProfileResponse profile,
            CyclePrediction.CycleOverview cycle,
            CompanionService.CompanionDto companion,
            DailyLogDto.Response todayLog
    ) {}

    public record SymptomStat(String code, int count) {}

    public record AnalyticsResponse(
            int totalCyclesLogged,
            int totalLogsCount,
            int averageCycleLength,
            int averagePeriodLength,
            String regularityLabel,
            int protectedSexCount,
            int unprotectedSexCount,
            List<CycleService.CycleDto> history,
            List<SymptomStat> topSymptoms
    ) {}

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "app", "MimiBloom", "timestamp", Instant.now());
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard(@RequestHeader(ProfileController.DIARY_HEADER) String token) {
        UserProfile user = profileService.resolveRequired(token);
        LocalDate today = LocalDate.now();
        List<Cycle> cycles = cycleRepo.findByUserIdOrderByStartDateAsc(user.getId());
        CyclePrediction.CycleOverview overview = predictionService.calculateOverview(
                cycles, user.getDefaultCycleLength(), user.getDefaultPeriodLength(), today
        );
        CompanionProfile cp = companionService.getOrCreate(user);
        CompanionService.CompanionDto companionDto = companionService.toDto(user, cp, overview.phase());
        DailyLogDto.Response todayLog = journalService.getLog(user, today);

        return new DashboardResponse(
                today,
                profileService.toResponse(user),
                overview,
                companionDto,
                todayLog
        );
    }

    @GetMapping("/analytics")
    public AnalyticsResponse analytics(@RequestHeader(ProfileController.DIARY_HEADER) String token) {
        UserProfile user = profileService.resolveRequired(token);
        List<Cycle> cyclesAsc = cycleRepo.findByUserIdOrderByStartDateAsc(user.getId());
        List<CycleService.CycleDto> history = cycleService.listCycles(user);
        int avgCycle = predictionService.computeWeightedCycleLength(cyclesAsc, user.getDefaultCycleLength());
        int avgPeriod = predictionService.computeAveragePeriodLength(cyclesAsc, user.getDefaultPeriodLength());

        List<Integer> lengths = history.stream()
                .map(CycleService.CycleDto::cycleLengthDays)
                .filter(l -> l != null && l >= 18 && l <= 60)
                .toList();

        String regularity = "Пока собираем данные 🌸";
        if (lengths.size() >= 2) {
            int min = lengths.stream().min(Integer::compareTo).orElse(avgCycle);
            int max = lengths.stream().max(Integer::compareTo).orElse(avgCycle);
            int spread = max - min;
            if (spread <= 3) regularity = "Очень ровный цикл 🎀";
            else if (spread <= 7) regularity = "Мягкие колебания 🌷";
            else regularity = "Плавающий ритм 💌";
        }

        List<DailyLog> allLogs = logRepo.findByUserIdOrderByLogDateDesc(user.getId());
        Map<String, Integer> symptomCounts = new HashMap<>();
        int protectedSexCount = 0;
        int unprotectedSexCount = 0;
        for (DailyLog log : allLogs) {
            if ("PROTECTED".equals(log.getSexActivity())) protectedSexCount++;
            else if ("UNPROTECTED".equals(log.getSexActivity())) unprotectedSexCount++;
            for (String s : journalService.parseList(log.getSymptomsJson())) {
                symptomCounts.merge(s, 1, Integer::sum);
            }
        }
        List<SymptomStat> topSymptoms = symptomCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue(Comparator.reverseOrder()))
                .limit(6)
                .map(e -> new SymptomStat(e.getKey(), e.getValue()))
                .toList();

        return new AnalyticsResponse(
                cyclesAsc.size(),
                allLogs.size(),
                avgCycle,
                avgPeriod,
                regularity,
                protectedSexCount,
                unprotectedSexCount,
                history,
                topSymptoms
        );
    }

    @GetMapping("/export")
    public Map<String, Object> exportAll(@RequestHeader(ProfileController.DIARY_HEADER) String token) {
        UserProfile user = profileService.resolveRequired(token);
        List<DailyLogDto.Response> logs = logRepo.findByUserIdOrderByLogDateDesc(user.getId()).stream()
                .map(l -> journalService.toDto(l, 0))
                .toList();
        return Map.of(
                "exportedAt", Instant.now(),
                "app", "MimiBloom",
                "profile", profileService.toResponse(user),
                "cycles", cycleService.listCycles(user),
                "logs", logs
        );
    }
}
