package lk.autocare.common.error;

/**
 * 422: the request is well formed but breaks a business rule. Example: "Customers with open job
 * cards can't be archived."
 */
public class BusinessRuleException extends RuntimeException {

    public BusinessRuleException(String message) {
        super(message);
    }
}
