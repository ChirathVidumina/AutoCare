package lk.autocare.common.audit;

import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.MappedSuperclass;
import java.time.Instant;
import lombok.Getter;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

/**
 * The EER audit_info composite attribute, shared by every entity. Spring Data fills the four audit
 * columns on save. Soft delete uses is_deleted: put {@code @SQLRestriction("is_deleted = false")}
 * on each entity class so normal queries skip archived rows, and call {@link #markDeleted()}
 * instead of deleting.
 */
@Getter
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class AuditableEntity {

    @CreatedBy
    @Column(name = "created_by", length = 100, updatable = false)
    private String createdBy;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedBy
    @Column(name = "updated_by", length = 100)
    private String updatedBy;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

    @Column(name = "is_deleted", nullable = false)
    private boolean deleted = false;

    /** Archive (soft delete). The row stays, so old invoices and history still work. */
    public void markDeleted() {
        this.deleted = true;
    }

    /** Undo an archive. */
    public void restore() {
        this.deleted = false;
    }
}
