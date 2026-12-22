package lk.autocare.common.audit;

/**
 * Implemented by the logged-in user object (Member B's AppUserDetails), so audit columns store a
 * readable name such as "Kasun Perera" without common/ depending on auth/.
 */
public interface AuditorNamed {

    String auditorName();
}
