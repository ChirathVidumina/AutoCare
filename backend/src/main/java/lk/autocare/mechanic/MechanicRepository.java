package lk.autocare.mechanic;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MechanicRepository extends JpaRepository<Mechanic, String> {

    Optional<Mechanic> findFirstByPhoneNoAndMechanicIdNot(String phoneNo, String mechanicId);
}
