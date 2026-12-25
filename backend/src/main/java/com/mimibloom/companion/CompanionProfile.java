package com.mimibloom.companion;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "companion_profiles")
public class CompanionProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false, unique = true)
    private UUID userId;

    @Column(name = "pet_type", nullable = false, length = 20)
    private String petType = "BUNNY";

    @Column(name = "pet_name", nullable = false, length = 40)
    private String petName = "Мими";

    @Column(name = "hearts_balance", nullable = false)
    private int heartsBalance = 30;

    @Column(name = "streak_days", nullable = false)
    private int streakDays = 1;

    @Column(name = "last_reward_date")
    private LocalDate lastRewardDate;

    @Column(name = "equipped_accessory", nullable = false, length = 40)
    private String equippedAccessory = "pink-bow";

    @Column(name = "unlocked_items_json", nullable = false)
    private String unlockedItemsJson = "[\"pink-bow\",\"strawberry-milk\"]";

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getPetType() { return petType; }
    public void setPetType(String petType) { this.petType = petType; }
    public String getPetName() { return petName; }
    public void setPetName(String petName) { this.petName = petName; }
    public int getHeartsBalance() { return heartsBalance; }
    public void setHeartsBalance(int heartsBalance) { this.heartsBalance = heartsBalance; }
    public int getStreakDays() { return streakDays; }
    public void setStreakDays(int streakDays) { this.streakDays = streakDays; }
    public LocalDate getLastRewardDate() { return lastRewardDate; }
    public void setLastRewardDate(LocalDate lastRewardDate) { this.lastRewardDate = lastRewardDate; }
    public String getEquippedAccessory() { return equippedAccessory; }
    public void setEquippedAccessory(String equippedAccessory) { this.equippedAccessory = equippedAccessory; }
    public String getUnlockedItemsJson() { return unlockedItemsJson; }
    public void setUnlockedItemsJson(String unlockedItemsJson) { this.unlockedItemsJson = unlockedItemsJson; }
    public Instant getUpdatedAt() { return updatedAt; }
}
