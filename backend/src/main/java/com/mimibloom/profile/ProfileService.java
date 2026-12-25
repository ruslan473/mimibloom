package com.mimibloom.profile;

import com.mimibloom.common.ApiException;
import com.mimibloom.companion.CompanionProfile;
import com.mimibloom.companion.CompanionProfileRepository;
import com.mimibloom.cycle.Cycle;
import com.mimibloom.cycle.CycleRepository;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.SecureRandom;
import java.time.LocalDate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private static final String TOKEN_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom random = new SecureRandom();

    private final UserProfileRepository userRepo;
    private final CompanionProfileRepository companionRepo;
    private final CycleRepository cycleRepo;
    private final PasswordEncoder passwordEncoder;

    public ProfileService(
            UserProfileRepository userRepo,
            CompanionProfileRepository companionRepo,
            CycleRepository cycleRepo,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepo = userRepo;
        this.companionRepo = companionRepo;
        this.cycleRepo = cycleRepo;
        this.passwordEncoder = passwordEncoder;
    }

    public record OnboardRequest(
            @NotBlank @Size(max = 60) String displayName,
            String petType,
            @Size(max = 40) String petName,
            @Min(21) @Max(45) Integer defaultCycleLength,
            @Min(2) @Max(10) Integer defaultPeriodLength,
            LocalDate lastPeriodStartDate,
            @Size(min = 4, max = 4) String pinCode
    ) {}

    public record UpdateProfileRequest(
            @Size(min = 1, max = 60) String displayName,
            @Min(21) @Max(45) Integer defaultCycleLength,
            @Min(2) @Max(10) Integer defaultPeriodLength,
            String themeCode,
            Boolean discreetMode
    ) {}

    public record ProfileResponse(
            String diaryToken,
            String displayName,
            int defaultCycleLength,
            int defaultPeriodLength,
            boolean hasPin,
            String themeCode,
            boolean discreetMode
    ) {}

    @Transactional
    public ProfileResponse onboard(OnboardRequest req) {
        UserProfile user = new UserProfile();
        user.setDiaryToken(generateDiaryCode());
        user.setDisplayName(req.displayName().trim());
        user.setDefaultCycleLength(req.defaultCycleLength() != null ? req.defaultCycleLength() : 28);
        user.setDefaultPeriodLength(req.defaultPeriodLength() != null ? req.defaultPeriodLength() : 5);
        user.setThemeCode("strawberry-milk");
        if (req.pinCode() != null && !req.pinCode().isBlank()) {
            user.setPinHash(passwordEncoder.encode(req.pinCode()));
        }
        user = userRepo.save(user);

        String petType = "KITTY".equalsIgnoreCase(req.petType()) ? "KITTY" : "BUNNY";
        String defaultPetName = "KITTY".equals(petType) ? "Лулу" : "Мими";

        CompanionProfile companion = new CompanionProfile();
        companion.setUserId(user.getId());
        companion.setPetType(petType);
        companion.setPetName(req.petName() != null && !req.petName().isBlank() ? req.petName().trim() : defaultPetName);
        companion.setHeartsBalance(40);
        companion.setStreakDays(1);
        companion.setEquippedAccessory("pink-bow");
        companion.setUnlockedItemsJson("[\"pink-bow\",\"strawberry-milk\"]");
        companionRepo.save(companion);

        if (req.lastPeriodStartDate() != null && !req.lastPeriodStartDate().isAfter(LocalDate.now())) {
            Cycle initial = new Cycle();
            initial.setUserId(user.getId());
            initial.setStartDate(req.lastPeriodStartDate());
            LocalDate maybeEnd = req.lastPeriodStartDate().plusDays(user.getDefaultPeriodLength() - 1L);
            if (maybeEnd.isBefore(LocalDate.now())) {
                initial.setEndDate(maybeEnd);
            }
            cycleRepo.save(initial);
        }

        return toResponse(user);
    }

    public UserProfile resolveRequired(String diaryToken) {
        if (diaryToken == null || diaryToken.isBlank()) {
            throw ApiException.unauthorized("Нужен код дневничка");
        }
        return userRepo.findByDiaryToken(diaryToken.trim().toUpperCase())
                .orElseThrow(() -> ApiException.unauthorized("Дневничок не найден"));
    }

    public ProfileResponse restoreByCode(String code) {
        UserProfile user = resolveRequired(code);
        return toResponse(user);
    }

    @Transactional
    public ProfileResponse updateProfile(UserProfile user, UpdateProfileRequest req) {
        if (req.displayName() != null && !req.displayName().isBlank()) {
            user.setDisplayName(req.displayName().trim());
        }
        if (req.defaultCycleLength() != null) {
            user.setDefaultCycleLength(req.defaultCycleLength());
        }
        if (req.defaultPeriodLength() != null) {
            user.setDefaultPeriodLength(req.defaultPeriodLength());
        }
        if (req.themeCode() != null && !req.themeCode().isBlank()) {
            user.setThemeCode(req.themeCode().trim());
        }
        if (req.discreetMode() != null) {
            user.setDiscreetMode(req.discreetMode());
        }
        return toResponse(userRepo.save(user));
    }

    @Transactional
    public ProfileResponse updatePin(UserProfile user, String pinCode) {
        if (pinCode == null || pinCode.isBlank()) {
            user.setPinHash(null);
        } else {
            if (!pinCode.matches("\\d{4}")) {
                throw ApiException.badRequest("PIN-код должен состоять из 4 цифр");
            }
            user.setPinHash(passwordEncoder.encode(pinCode));
        }
        return toResponse(userRepo.save(user));
    }

    public boolean verifyPin(UserProfile user, String pinCode) {
        if (user.getPinHash() == null) return true;
        return pinCode != null && passwordEncoder.matches(pinCode, user.getPinHash());
    }

    @Transactional
    public void deleteAccount(UserProfile user) {
        userRepo.delete(user);
    }

    public ProfileResponse toResponse(UserProfile user) {
        return new ProfileResponse(
                user.getDiaryToken(),
                user.getDisplayName(),
                user.getDefaultCycleLength(),
                user.getDefaultPeriodLength(),
                user.getPinHash() != null,
                user.getThemeCode(),
                user.isDiscreetMode()
        );
    }

    private String generateDiaryCode() {
        StringBuilder sb = new StringBuilder("PINK-");
        for (int i = 0; i < 8; i++) {
            if (i == 4) sb.append('-');
            sb.append(TOKEN_CHARS.charAt(random.nextInt(TOKEN_CHARS.length())));
        }
        String candidate = sb.toString();
        return userRepo.findByDiaryToken(candidate).isPresent() ? generateDiaryCode() : candidate;
    }
}
