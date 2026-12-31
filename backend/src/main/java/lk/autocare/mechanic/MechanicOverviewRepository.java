package lk.autocare.mechanic;

import java.util.Collection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MechanicOverviewRepository extends JpaRepository<MechanicOverview, String> {

    /** Empty strings mean "no filter". {@code phonePattern} has digits only. */
    @Query(
            """
            SELECT m FROM MechanicOverview m
            WHERE (:pattern = '' OR LOWER(m.name) LIKE :pattern
                   OR (:phonePattern <> '' AND m.phoneNo LIKE :phonePattern))
              AND m.availability IN :availabilities
              AND (:specialization = '' OR m.specialization = :specialization)
            """)
    Page<MechanicOverview> search(
            @Param("pattern") String pattern,
            @Param("phonePattern") String phonePattern,
            @Param("availabilities") Collection<Availability> availabilities,
            @Param("specialization") String specialization,
            Pageable pageable);
}
