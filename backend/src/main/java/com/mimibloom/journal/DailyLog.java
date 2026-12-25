package com.mimibloom.journal;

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
@Table(name = "daily_logs")
public class DailyLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;

    @Column(name = "flow_level", nullable = false, length = 20)
    private String flowLevel = "NONE";

    @Column(name = "mood_code", length = 32)
    private String moodCode;

    @Column(name = "symptoms_json", nullable = false)
    private String symptomsJson = "[]";

    @Column(name = "water_cups", nullable = false)
    private int waterCups = 0;

    @Column(name = "pain_level", nullable = false)
    private int painLevel = 0;

    @Column(name = "sex_activity", nullable = false, length = 24)
    private String sexActivity = "NONE";

    @Column(name = "diary_note")
    private String diaryNote;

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
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public LocalDate getLogDate() { return logDate; }
    public void setLogDate(LocalDate logDate) { this.logDate = logDate; }
    public String getFlowLevel() { return flowLevel; }
    public void setFlowLevel(String flowLevel) { this.flowLevel = flowLevel; }
    public String getMoodCode() { return moodCode; }
    public void setMoodCode(String moodCode) { this.moodCode = moodCode; }
    public String getSymptomsJson() { return symptomsJson; }
    public void setSymptomsJson(String symptomsJson) { this.symptomsJson = symptomsJson; }
    public int getWaterCups() { return waterCups; }
    public void setWaterCups(int waterCups) { this.waterCups = waterCups; }
    public int getPainLevel() { return painLevel; }
    public void setPainLevel(int painLevel) { this.painLevel = painLevel; }
    public String getSexActivity() { return sexActivity; }
    public void setSexActivity(String sexActivity) { this.sexActivity = sexActivity; }
    public String getDiaryNote() { return diaryNote; }
    public void setDiaryNote(String diaryNote) { this.diaryNote = diaryNote; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
