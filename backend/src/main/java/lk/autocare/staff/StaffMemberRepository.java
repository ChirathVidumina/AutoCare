package lk.autocare.staff;

import java.util.Collection;
import lk.autocare.user.AccountStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StaffMemberRepository extends JpaRepository<StaffMember, String> {

    /**
     * Empty strings mean "no filter". {@code phonePattern} has digits only, so "077 111" also finds
     * +9477111...; it is empty when the search text is not a phone number.
     */
    @Query(
            """
            SELECT s FROM StaffMember s
            WHERE (:pattern = '' OR LOWER(s.fullName) LIKE :pattern OR s.email LIKE :pattern
                   OR (:phonePattern <> '' AND s.phoneNo LIKE :phonePattern))
              AND (:anyRole = TRUE OR s.systemRole IN :roles)
              AND s.accountStatus IN :statuses
            """)
    Page<StaffMember> search(
            @Param("pattern") String pattern,
            @Param("phonePattern") String phonePattern,
            @Param("anyRole") boolean anyRole,
            @Param("roles") Collection<SystemRole> roles,
            @Param("statuses") Collection<AccountStatus> statuses,
            Pageable pageable);
}
