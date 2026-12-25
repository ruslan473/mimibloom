package com.mimibloom.journal;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mimibloom.companion.CompanionService;
import com.mimibloom.profile.UserProfile;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JournalService {

    private final DailyLogRepository logRepo;
    private final CompanionService companionService;
    private final ObjectMapper objectMapper;

    public JournalService(
            DailyLogRepository logRepo,
            CompanionService companionService,
            ObjectMapper objectMapper
    ) {
        this.logRepo = logRepo;
        this.companionService = companionService;
        this.objectMapper = objectMapper;
    }

    public DailyLogDto.Response getLog(UserProfile user, LocalDate date) {
        return logRepo.findByUserIdAndLogDate(user.getId(), date)
                .map(log -> toDto(log, 0))
                .orElse(new DailyLogDto.Response(date, "NONE", null, List.of(), 0, 0, "NONE", "", 0));
    }

    public List<DailyLogDto.Response> getMonthLogs(UserProfile user, int year, int month) {
        YearMonth ym = YearMonth.of(year, month);
        return logRepo.findByUserIdAndLogDateBetweenOrderByLogDateAsc(user.getId(), ym.atDay(1), ym.atEndOfMonth())
                .stream()
                .map(log -> toDto(log, 0))
                .toList();
    }

    @Transactional
    public DailyLogDto.Response upsertLog(UserProfile user, LocalDate date, DailyLogDto.UpsertRequest req) {
        DailyLog log = logRepo.findByUserIdAndLogDate(user.getId(), date).orElseGet(() -> {
            DailyLog fresh = new DailyLog();
            fresh.setUserId(user.getId());
            fresh.setLogDate(date);
            return fresh;
        });

        if (req.flowLevel() != null && !req.flowLevel().isBlank()) {
            log.setFlowLevel(req.flowLevel().toUpperCase());
        }
        if (req.moodCode() != null) {
            log.setMoodCode(req.moodCode().isBlank() ? null : req.moodCode().toUpperCase());
        }
        if (req.symptoms() != null) {
            log.setSymptomsJson(writeList(req.symptoms()));
        }
        if (req.waterCups() != null) {
            log.setWaterCups(req.waterCups());
        }
        if (req.painLevel() != null) {
            log.setPainLevel(req.painLevel());
        }
        if (req.sexActivity() != null && !req.sexActivity().isBlank()) {
            log.setSexActivity(req.sexActivity().toUpperCase());
        }
        if (req.diaryNote() != null) {
            log.setDiaryNote(req.diaryNote().trim());
        }

        log = logRepo.save(log);
        int earned = companionService.rewardDailyLog(user, LocalDate.now());
        return toDto(log, earned);
    }

    public DailyLogDto.Response toDto(DailyLog log, int heartsEarned) {
        return new DailyLogDto.Response(
                log.getLogDate(),
                log.getFlowLevel(),
                log.getMoodCode(),
                parseList(log.getSymptomsJson()),
                log.getWaterCups(),
                log.getPainLevel(),
                log.getSexActivity() != null ? log.getSexActivity() : "NONE",
                log.getDiaryNote() != null ? log.getDiaryNote() : "",
                heartsEarned
        );
    }

    public List<String> parseList(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private String writeList(List<String> list) {
        try {
            return objectMapper.writeValueAsString(list);
        } catch (Exception e) {
            return "[]";
        }
    }
}
