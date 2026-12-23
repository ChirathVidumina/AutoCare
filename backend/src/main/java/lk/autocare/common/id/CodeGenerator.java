package lk.autocare.common.id;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Creates the next readable ID, for example CUS-0009 or JC-0147. Sequences never give the same
 * number twice, even when two users save at the same moment.
 */
@Component
@RequiredArgsConstructor
public class CodeGenerator {

    private final JdbcTemplate jdbc;

    public String next(CodeType type) {
        // The sequence name comes only from the enum, never from user input, so this is safe
        Long number = jdbc.queryForObject("SELECT nextval('" + type.sequence() + "')", Long.class);
        return format(type, number);
    }

    static String format(CodeType type, long number) {
        return type.prefix() + "-" + String.format("%04d", number);
    }
}
