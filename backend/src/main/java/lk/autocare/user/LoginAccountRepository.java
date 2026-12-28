package lk.autocare.user;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LoginAccountRepository extends JpaRepository<LoginAccount, String> {

    Optional<LoginAccount> findByEmail(String email);

    /**
     * Search by name or email, optionally by role. Empty strings mean "no filter" (safer than
     * NULL parameters on PostgreSQL). {@code pattern} is already lower case with % around it.
     */
    @Query(
            """
            SELECT a FROM LoginAccount a
            WHERE (:roleId = '' OR a.roleId = :roleId)
              AND (:pattern = '' OR LOWER(a.fullName) LIKE :pattern OR a.email LIKE :pattern)
            """)
    Page<LoginAccount> search(
            @Param("roleId") String roleId, @Param("pattern") String pattern, Pageable pageable);

    /** Permission IDs from role_permission (V001), e.g. JOBCARD_ASSIGN_MECHANIC. */
    @Query(
            value = "SELECT permission_id FROM role_permission WHERE role_id = :roleId",
            nativeQuery = true)
    List<String> findPermissionIds(@Param("roleId") String roleId);
}
