package com.fitbook.backend.repository;

import com.fitbook.backend.model.Routine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface RoutineRepository extends JpaRepository<Routine, Long> {
    @Query("select distinct r from Routine r left join fetch r.exercises where r.owner.email = :email " +
            "and (:search is null or lower(r.name) like lower(concat('%', :search, '%')) " +
            "or lower(r.goal) like lower(concat('%', :search, '%'))) " +
            "and (:active is null or r.active = :active) order by r.updatedAt desc")
    List<Routine> search(@Param("email") String email, @Param("search") String search,
                         @Param("active") Boolean active);

    @Query("select distinct r from Routine r left join fetch r.exercises where r.id = :id and r.owner.email = :email")
    Optional<Routine> findDetailed(@Param("id") Long id, @Param("email") String email);
    List<Routine> findByOwnerEmailAndExercisesId(String email, Long exerciseId);
    long countByOwnerEmail(String email);
    long countByOwnerEmailAndActiveTrue(String email);
    List<Routine> findTop5ByOwnerEmailOrderByUpdatedAtDesc(String email);
    List<Routine> findAllByOwnerEmail(String email);
}
