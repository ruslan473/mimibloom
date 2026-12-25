package com.mimibloom.cycle;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CycleRepository extends JpaRepository<Cycle, UUID> {
    List<Cycle> findByUserIdOrderByStartDateAsc(UUID userId);
    Optional<Cycle> findByUserIdAndStartDate(UUID userId, LocalDate startDate);
    Optional<Cycle> findByIdAndUserId(UUID id, UUID userId);
}
