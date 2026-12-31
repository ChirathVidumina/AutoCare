package lk.autocare.inventory;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.Subselect;
import org.hibernate.annotations.Synchronize;

/**
 * Read-only inventory category. M3 owns the category table and will have the real entity;
 * inventory only needs the name and whether it can still be chosen.
 */
@Entity
@Immutable
@Subselect(
        """
        SELECT category_id, name, (is_active AND NOT is_deleted) AS selectable
        FROM category
        WHERE type = 'INVENTORY'
        """)
@Synchronize("category")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ItemCategory {

    @Id
    @Column(name = "category_id")
    private String categoryId;

    @Column(name = "name")
    private String name;

    /** False for switched-off and archived categories; items already in them keep the name. */
    @Column(name = "selectable")
    private boolean selectable;
}
