package com.mimibloom.journal;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public final class DailyLogDto {
    private DailyLogDto() {}

    public record UpsertRequest(
            String flowLevel,
            String moodCode,
            List<String> symptoms,
            @Min(0) @Max(16) Integer waterCups,
            @Min(0) @Max(5) Integer painLevel,
            String sexActivity,
            @Size(max = 1000) String diaryNote
    ) {}

    public record Response(
            LocalDate logDate,
            String flowLevel,
            String moodCode,
            List<String> symptoms,
            int waterCups,
            int painLevel,
            String sexActivity,
            String diaryNote,
            int heartsEarned
    ) {}
}
