package com.fitbook.backend.repository;

import com.fitbook.backend.model.Difficulty;
import com.fitbook.backend.model.Exercise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.Collection;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {
    @Query("select e from Exercise e where e.owner.email = :email " +
            "and (:search is null or lower(e.name) like lower(concat('%', :search, '%')) " +
            "or lower(e.muscleGroup) like lower(concat('%', :search, '%'))) " +
            "and (:difficulty is null or e.difficulty = :difficulty) order by e.updatedAt desc")
    List<Exercise> search(@Param("email") String email, @Param("search") String search,
                          @Param("difficulty") Difficulty difficulty);

    Optional<Exercise> findByIdAndOwnerEmail(Long id, String email);
    List<Exercise> findAllByIdInAndOwnerEmail(Collection<Long> ids, String email);
    long countByOwnerEmail(String email);
    List<Exercise> findTop5ByOwnerEmailOrderByUpdatedAtDesc(String email);
    List<Exercise> findAllByOwnerEmail(String email);
}
