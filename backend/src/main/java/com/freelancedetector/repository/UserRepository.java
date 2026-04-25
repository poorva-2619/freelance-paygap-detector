package com.freelancedetector.repository;

import com.freelancedetector.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    @Query("SELECT u.gender, AVG(u.expectedHourlyRate), COUNT(u) FROM User u WHERE u.specialization = :spec GROUP BY u.gender")
    List<Object[]> getCommunityPayGapData(@Param("spec") String specialization);
}
