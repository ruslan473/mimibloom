package com.mimibloom.journal;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DailyLogRepository extends JpaRepository<DailyLog, UUID> {
    Optional<DailyLog> findByUserIdAndLogDate(UUID userId, LocalDate logDate);
    List<DailyLog> findByUserIdAndLogDateBetweenOrderByLogDateAsc(UUID userId, LocalDate start, LocalDate end);
    List<DailyLog> findByUserIdOrderByLogDateDesc(UUID userId);
}
