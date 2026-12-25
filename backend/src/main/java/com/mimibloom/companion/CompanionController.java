package com.mimibloom.companion;

import com.mimibloom.cycle.CyclePhase;
import com.mimibloom.cycle.CyclePredictionService;
import com.mimibloom.cycle.CycleRepository;
import com.mimibloom.profile.ProfileController;
import com.mimibloom.profile.ProfileService;
import com.mimibloom.profile.UserProfile;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/companion")
public class CompanionController {

    private final ProfileService profileService;
    private final CompanionService companionService;
    private final CycleRepository cycleRepo;
    private final CyclePredictionService predictionService;

    public CompanionController(
            ProfileService profileService,
            CompanionService companionService,
            CycleRepository cycleRepo,
            CyclePredictionService predictionService
    ) {
        this.profileService = profileService;
        this.companionService = companionService;
        this.cycleRepo = cycleRepo;
        this.predictionService = predictionService;
    }

    public record UpdatePetRequest(String petType, String petName) {}
    public record ItemActionRequest(String itemId) {}

    @GetMapping
    public CompanionService.CompanionDto getCompanion(@RequestHeader(ProfileController.DIARY_HEADER) String token) {
        UserProfile user = profileService.resolveRequired(token);
        CyclePhase phase = currentPhase(user);
        return companionService.toDto(user, companionService.getOrCreate(user), phase);
    }

    @PatchMapping
    public CompanionService.CompanionDto updateCompanion(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @RequestBody UpdatePetRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        CompanionProfile cp = companionService.updatePet(user, req.petType(), req.petName());
        return companionService.toDto(user, cp, currentPhase(user));
    }

    @PostMapping("/pet")
    public Map<String, Object> pet(@RequestHeader(ProfileController.DIARY_HEADER) String token) {
        UserProfile user = profileService.resolveRequired(token);
        return companionService.petCompanion(user);
    }

    @GetMapping("/shop")
    public List<CompanionService.ShopItem> shop() {
        return companionService.getCatalog();
    }

    @PostMapping("/shop/select")
    public CompanionService.CompanionDto selectItem(
            @RequestHeader(ProfileController.DIARY_HEADER) String token,
            @RequestBody ItemActionRequest req
    ) {
        UserProfile user = profileService.resolveRequired(token);
        return companionService.unlockOrEquip(user, req.itemId(), currentPhase(user));
    }

    private CyclePhase currentPhase(UserProfile user) {
        var cycles = cycleRepo.findByUserIdOrderByStartDateAsc(user.getId());
        return predictionService.calculateOverview(
                cycles, user.getDefaultCycleLength(), user.getDefaultPeriodLength(), LocalDate.now()
        ).phase();
    }
}
