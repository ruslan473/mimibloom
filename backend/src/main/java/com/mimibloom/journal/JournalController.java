package com.mimibloom.journal;

import com.mimibloom.profile.ProfileController;
import com.mimibloom.profile.ProfileService;
import com.mimibloom.profile.UserProfile;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/logs")
public class JournalController {

    private final ProfileService profileService;
    private final JournalService journalService;

    public JournalController(ProfileService profileService, JournalService journalService) {
        this.profileService = profileService;
        this.journalService = journalService;
    }

    @GetMapping
    public List<DailyLogDto.Response> getMonthLogs(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @RequestParam int year,
            @RequestParam int month
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return journalService.getMonthLogs(user, year, month);
    }

    @GetMapping("/{date}")
    public DailyLogDto.Response getLog(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @PathVariable LocalDate date
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return journalService.getLog(user, date);
    }

    @PutMapping("/{date}")
    public DailyLogDto.Response upsertLog(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @PathVariable LocalDate date,
            @Valid @RequestBody DailyLogDto.UpsertRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return journalService.upsertLog(user, date, req);
    }
}
