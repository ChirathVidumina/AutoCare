package lk.autocare.common.id;

import static org.assertj.core.api.Assertions.assertThat;

import lk.autocare.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
class CodeGeneratorTest {

    @Autowired CodeGenerator codes;

    @Test
    void formatsWithPrefixAndFourDigits() {
        assertThat(CodeGenerator.format(CodeType.CUSTOMER, 7)).isEqualTo("CUS-0007");
        assertThat(CodeGenerator.format(CodeType.JOB_CARD, 147)).isEqualTo("JC-0147");
        assertThat(CodeGenerator.format(CodeType.INVENTORY_ITEM, 12345)).isEqualTo("IT-12345");
    }

    @Test
    void nextCodesAreUniqueAndIncreasing() {
        String first = codes.next(CodeType.CUSTOMER);
        String second = codes.next(CodeType.CUSTOMER);

        assertThat(first).matches("CUS-\\d{4,}");
        assertThat(second).matches("CUS-\\d{4,}");
        assertThat(number(second)).isGreaterThan(number(first));
    }

    @Test
    void seedKeepsSequencesAheadOfSeededCodes() {
        // The seed inserts JC-0143 to JC-0146 and moves the sequence to 146
        assertThat(number(codes.next(CodeType.JOB_CARD))).isGreaterThan(146);
    }

    private static int number(String code) {
        return Integer.parseInt(code.substring(code.indexOf('-') + 1));
    }
}
