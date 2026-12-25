package com.mimibloom.profile;

import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class ProfileController {

    public static final String DIARY_HEADER = "X-Diary-Token";
    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    public record RestoreRequest(String diaryToken) {}
    public record PinRequest(String pinCode) {}

    @PostMapping("/auth/onboard")
    public ProfileService.ProfileResponse onboard(@Valid @RequestBody ProfileService.OnboardRequest req) {
        return profileService.onboard(req);
    }

    @PostMapping("/auth/restore")
    public ProfileService.ProfileResponse restore(@RequestBody RestoreRequest req) {
        return profileService.restoreByCode(req.diaryToken());
    }

    @GetMapping("/profile")
    public ProfileService.ProfileResponse getProfile(@RequestHeader(DIARY_HEADER) String token) {
        return profileService.toResponse(profileService.resolveRequired(token));
    }

    @PatchMapping("/profile")
    public ProfileService.ProfileResponse updateProfile(
            @RequestHeader(DIARY_HEADER) String token,
            @Valid @RequestBody ProfileService.UpdateProfileRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return profileService.updateProfile(user, req);
    }

    @PostMapping("/profile/pin")
    public ProfileService.ProfileResponse setPin(
            @RequestHeader(DIARY_HEADER) String token,
            @RequestBody PinRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return profileService.updatePin(user, req.pinCode());
    }

    @PostMapping("/profile/pin/verify")
    public Map<String, Boolean> verifyPin(
            @RequestHeader(DIARY_HEADER) String token,
            @RequestBody PinRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return Map.of("valid", profileService.verifyPin(user, req.pinCode()));
    }

    @DeleteMapping("/account")
    public ResponseEntity<Void> deleteAccount(@RequestHeader(DIARY_HEADER) String token) {
        UserProfile user = profileService.resolveRequired(token);
        profileService.deleteAccount(user);
        return ResponseEntity.noContent().build();
    }
}
