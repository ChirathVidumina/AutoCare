package lk.autocare.common.error;

/** 404. Example: {@code throw new NotFoundException("Customer CUS-0099 was not found.");} */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }
}
