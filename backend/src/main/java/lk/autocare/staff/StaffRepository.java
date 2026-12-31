package lk.autocare.staff;

import org.springframework.data.jpa.repository.JpaRepository;

public interface StaffRepository extends JpaRepository<Staff, String> {

    boolean existsByUserIdAndSystemRole(String userId, SystemRole systemRole);
}
