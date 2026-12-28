package lk.autocare.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import lk.autocare.common.error.BusinessRuleException;
import lk.autocare.common.error.ConflictException;
import lk.autocare.common.error.NotFoundException;
import lk.autocare.common.id.CodeGenerator;
import lk.autocare.common.id.CodeType;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

/** Unit test with Mockito: fast, no database. Copy this style for your own services. */
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock AppUserRepository users;
    @Mock LoginAccountRepository accounts;
    @Mock PasswordEncoder passwordEncoder;
    @Mock CodeGenerator codes;
    @InjectMocks UserService service;

    @Test
    void createLocalAccountRejectsDuplicateEmail() {
        when(users.existsByEmail("admin@autocare.lk")).thenReturn(true);

        assertThatThrownBy(() -> service.createLocalAccount(
                        " Admin@AutoCare.lk ", "Password1", UserType.STAFF, "STAFF"))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("already exists");
        verify(users, never()).save(any());
    }

    @Test
    void createLocalAccountStoresLowerCaseEmailAndHash() {
        when(users.existsByEmail("dasun.perera@gmail.com")).thenReturn(false);
        when(codes.next(CodeType.USER)).thenReturn("USR-0005");
        when(passwordEncoder.encode("Password1")).thenReturn("$2a$10$hash");

        String id = service.createLocalAccount(
                "Dasun.Perera@gmail.com", "Password1", UserType.STAFF, "STAFF");

        ArgumentCaptor<AppUser> saved = ArgumentCaptor.forClass(AppUser.class);
        verify(users).save(saved.capture());
        assertThat(id).isEqualTo("USR-0005");
        assertThat(saved.getValue().getEmail()).isEqualTo("dasun.perera@gmail.com");
        assertThat(saved.getValue().getPasswordHash()).isEqualTo("$2a$10$hash");
        assertThat(saved.getValue().getAccountStatus()).isEqualTo(AccountStatus.ACTIVE);
    }

    @Test
    void adminCannotLockOwnAccount() {
        assertThatThrownBy(() -> service.changeStatus("USR-0001", AccountStatus.LOCKED, "USR-0001"))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void unknownUserIsNotFound() {
        when(accounts.findById("USR-9999")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.get("USR-9999"))
                .isInstanceOf(NotFoundException.class)
                .hasMessage("User USR-9999 was not found.");
    }
}
