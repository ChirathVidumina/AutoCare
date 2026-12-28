package lk.autocare.common.error;

/**
 * 409: the data clashes with existing data. Example: "The plate WP CAB-4521 is already
 * registered to Amila Ranathunga (CUS-0001)."
 */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
