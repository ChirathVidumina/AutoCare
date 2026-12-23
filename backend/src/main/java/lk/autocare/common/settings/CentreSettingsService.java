package lk.autocare.common.settings;

import java.math.BigDecimal;
import java.math.RoundingMode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** One place for the VAT rate and service charge, so job cards and invoices always agree. */
@Service
@RequiredArgsConstructor
public class CentreSettingsService {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final CentreSettingsRepository repository;

    @Transactional(readOnly = true)
    public CentreSettings get() {
        return repository
                .findById(CentreSettings.ID)
                .orElseThrow(
                        () -> new IllegalStateException("centre_settings row is missing (V004)"));
    }

    /** VAT on (subtotal + service charge), rounded to 2 decimals. 47,600 at 18 % gives 8,568.00. */
    public static BigDecimal vatOn(BigDecimal amount, BigDecimal taxRatePercent) {
        return amount.multiply(taxRatePercent).divide(HUNDRED, 2, RoundingMode.HALF_UP);
    }
}
