package com.mimibloom.profile;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "diary_token", nullable = false, unique = true, length = 64)
    private String diaryToken;

    @Column(name = "display_name", nullable = false, length = 60)
    private String displayName;

    @Column(name = "default_cycle_length", nullable = false)
    private int defaultCycleLength = 28;

    @Column(name = "default_period_length", nullable = false)
    private int defaultPeriodLength = 5;

    @Column(name = "pin_hash", length = 120)
    private String pinHash;

    @Column(name = "theme_code", nullable = false, length = 32)
    private String themeCode = "strawberry-milk";

    @Column(name = "discreet_mode", nullable = false)
    private boolean discreetMode = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getDiaryToken() { return diaryToken; }
    public void setDiaryToken(String diaryToken) { this.diaryToken = diaryToken; }
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    public int getDefaultCycleLength() { return defaultCycleLength; }
    public void setDefaultCycleLength(int defaultCycleLength) { this.defaultCycleLength = defaultCycleLength; }
    public int getDefaultPeriodLength() { return defaultPeriodLength; }
    public void setDefaultPeriodLength(int defaultPeriodLength) { this.defaultPeriodLength = defaultPeriodLength; }
    public String getPinHash() { return pinHash; }
    public void setPinHash(String pinHash) { this.pinHash = pinHash; }
    public String getThemeCode() { return themeCode; }
    public void setThemeCode(String themeCode) { this.themeCode = themeCode; }
    public boolean isDiscreetMode() { return discreetMode; }
    public void setDiscreetMode(boolean discreetMode) { this.discreetMode = discreetMode; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
