package com.mimibloom.cycle;

import com.mimibloom.profile.ProfileController;
import com.mimibloom.profile.ProfileService;
import com.mimibloom.profile.UserProfile;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class CycleController {

    private final ProfileService profileService;
    private final CycleService cycleService;

    public CycleController(ProfileService profileService, CycleService cycleService) {
        this.profileService = profileService;
        this.cycleService = cycleService;
    }

    public record DateNoteRequest(LocalDate date, String note) {}
    public record ToggleDayRequest(LocalDate date) {}
    public record UpdateCycleRequest(LocalDate startDate, LocalDate endDate, String note) {}

    @GetMapping("/cycles")
    public List<CycleService.CycleDto> listCycles(@RequestHeader(ProfileController.DIARY_HEADER) String token) {
        UserProfile user = profileService.resolveRequired(token);
        return cycleService.listCycles(user);
    }

    @PostMapping("/cycles/start")
    public CycleService.CycleDto startPeriod(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @RequestBody(required = false) DateNoteRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        LocalDate date = req != null ? req.date() : LocalDate.now();
        String note = req != null ? req.note() : null;
        return cycleService.startPeriod(user, date, note);
    }

    @PostMapping("/cycles/end")
    public CycleService.CycleDto endPeriod(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @RequestBody(required = false) DateNoteRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        LocalDate date = req != null ? req.date() : LocalDate.now();
        return cycleService.endPeriod(user, date);
    }

    @PostMapping("/cycles/toggle-day")
    public List<CyclePrediction.CalendarDayDto> toggleDay(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @RequestBody ToggleDayRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return cycleService.togglePeriodDay(user, req.date());
    }

    @PutMapping("/cycles/{id}")
    public CycleService.CycleDto updateCycle(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @PathVariable UUID id,
            @RequestBody UpdateCycleRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return cycleService.updateCycle(user, id, req.startDate(), req.endDate(), req.note());
    }

    @DeleteMapping("/cycles/{id}")
    public ResponseEntity<Void> deleteCycle(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @PathVariable UUID id
    ) {
        UserProfile user = profileService.resolveRequired(token);
        cycleService.deleteCycle(user, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/calendar")
    public List<CyclePrediction.CalendarDayDto> getCalendar(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @RequestParam int year,
            @RequestParam int month
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return cycleService.getCalendar(user, year, month);
    }
}
