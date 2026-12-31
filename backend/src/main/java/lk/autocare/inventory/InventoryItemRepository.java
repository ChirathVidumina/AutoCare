package lk.autocare.inventory;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface InventoryItemRepository extends JpaRepository<InventoryItem, String> {

    /** Archived items are skipped, like the unique index in V040. */
    Optional<InventoryItem> findFirstByPartNumberIgnoreCase(String partNumber);

    /**
     * Locks the row until the transaction ends, so two people changing the same item at the same
     * moment can't overwrite each other's stock. Use it before every stock change.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM InventoryItem i WHERE i.itemId = :itemId")
    Optional<InventoryItem> findForUpdate(@Param("itemId") String itemId);

    /**
     * Empty strings mean "no filter". {@code pattern} is already lower case with % around it;
     * {@code status} is a StockStatus name and must match {@link StockStatus#of}.
     */
    @EntityGraph(attributePaths = "category")
    @Query(
            """
            SELECT i FROM InventoryItem i
            WHERE (:pattern = '' OR LOWER(i.name) LIKE :pattern OR LOWER(i.partNumber) LIKE :pattern)
              AND (:categoryId = '' OR i.category.categoryId = :categoryId)
              AND (:status = ''
                   OR (:status = 'OUT_OF_STOCK' AND i.qtyInStock <= 0)
                   OR (:status = 'LOW_STOCK' AND i.qtyInStock > 0 AND i.qtyInStock <= i.lowStockLevel)
                   OR (:status = 'IN_STOCK' AND i.qtyInStock > 0 AND i.qtyInStock > i.lowStockLevel))
            """)
    Page<InventoryItem> search(
            @Param("pattern") String pattern,
            @Param("categoryId") String categoryId,
            @Param("status") String status,
            Pageable pageable);

    /** Low and out of stock together: everything that needs a restock. */
    @EntityGraph(attributePaths = "category")
    @Query(
            """
            SELECT i FROM InventoryItem i
            WHERE i.qtyInStock <= i.lowStockLevel
              AND (:pattern = '' OR LOWER(i.name) LIKE :pattern OR LOWER(i.partNumber) LIKE :pattern)
            """)
    Page<InventoryItem> findLowStock(@Param("pattern") String pattern, Pageable pageable);
}
