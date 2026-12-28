package lk.autocare.user;

import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppUserRepository extends JpaRepository<AppUser, String> {

    /** Archived accounts are skipped (@SQLRestriction), like the unique index in V002. */
    boolean existsByEmail(String email);

    boolean existsByEmailAndUserIdNot(String email, String userId);

    /**
     * Saves the login time without touching updated_by / updated_at: signing in is not an edit.
     */
    @Modifying
    @Query("UPDATE AppUser u SET u.lastLoginAt = :at WHERE u.userId = :userId")
    int recordLogin(@Param("userId") String userId, @Param("at") Instant at);
}
