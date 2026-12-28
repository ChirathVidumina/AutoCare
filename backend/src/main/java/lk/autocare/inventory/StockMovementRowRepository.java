package lk.autocare.inventory;

import java.time.LocalDate;
import java.util.Collection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StockMovementRowRepository extends JpaRepository<StockMovementRow, String> {

    /** Empty strings mean "no filter"; the service always passes types and both dates. */
    @Query(
            """
            SELECT m FROM StockMovementRow m
            WHERE m.type IN :types
              AND m.movementDate BETWEEN :from AND :to
              AND (:itemId = '' OR m.itemId = :itemId)
              AND (:pattern = '' OR LOWER(m.itemName) LIKE :pattern
                   OR LOWER(m.partNumber) LIKE :pattern OR LOWER(m.reference) LIKE :pattern)
            """)
    Page<StockMovementRow> search(
            @Param("types") Collection<MovementType> types,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("itemId") String itemId,
            @Param("pattern") String pattern,
            Pageable pageable);
}
