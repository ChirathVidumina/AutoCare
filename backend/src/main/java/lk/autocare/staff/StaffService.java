package lk.autocare.staff;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.Locale;
import java.util.Set;
import lk.autocare.common.error.BusinessRuleException;
import lk.autocare.common.error.NotFoundException;
import lk.autocare.common.paging.PageRequests;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.staff.dto.StaffRequest;
import lk.autocare.staff.dto.StaffResponse;
import lk.autocare.staff.dto.StaffSummary;
import lk.autocare.user.AccountStatus;
import lk.autocare.user.UserService;
import lk.autocare.user.UserType;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Staff members (AC-79). The login account is always changed through {@link UserService}. */
@Service
@RequiredArgsConstructor
public class StaffService {

    private static final ZoneId CENTRE_ZONE = ZoneId.of("Asia/Colombo");

    private final StaffRepository staff;
    private final StaffMemberRepository members;
    private final UserService users;
    private final JdbcClient jdbc;

    @Transactional(readOnly = true)
    public PageResponse<StaffResponse> list(
            String search, SystemRole role, AccountStatus status, int page, int size) {
        return PageResponse.of(
                members.search(
                        search == null || search.isBlank()
                                ? ""
                                : "%" + search.trim().toLowerCase(Locale.ROOT) + "%",
                        phonePattern(search),
                        role == null,
                        role == null ? EnumSet.allOf(SystemRole.class) : Set.of(role),
                        status == null ? EnumSet.allOf(AccountStatus.class) : Set.of(status),
                        PageRequests.of(page, size, Sort.by("userId"))),
                StaffResponse::from);
    }

    @Transactional(readOnly = true)
    public StaffResponse get(String userId) {
        return members.findById(userId)
                .map(StaffResponse::from)
                .orElseThrow(() -> notFound(userId));
    }

    @Transactional(readOnly = true)
    public StaffSummary summary() {
        LocalDate today = LocalDate.now(CENTRE_ZONE);
        LocalDate monthStart = today.withDayOfMonth(1);
        LocalDate quarterStart = monthStart.withMonth((today.getMonthValue() - 1) / 3 * 3 + 1);
        return jdbc.sql(
                        """
                        SELECT count(*) AS total_staff,
                               count(*) FILTER (WHERE s.joining_date BETWEEN :quarterStart AND :today)
                                   AS joined_this_quarter,
                               count(*) FILTER (WHERE u.account_status = 'ACTIVE') AS active_count,
                               count(*) FILTER (WHERE u.account_status <> 'ACTIVE') AS inactive_count,
                               count(*) FILTER (WHERE u.role_id = 'ADMIN') AS administrator_count,
                               count(*) FILTER (WHERE s.joining_date BETWEEN :monthStart AND :today)
                                   AS joined_this_month,
                               max(s.joining_date) FILTER (WHERE s.joining_date BETWEEN :monthStart AND :today)
                                   AS latest_joined
                        FROM staff s
                        JOIN app_user u ON u.user_id = s.user_id AND NOT u.is_deleted
                        WHERE NOT s.is_deleted
                        """)
                .param("today", today)
                .param("monthStart", monthStart)
                .param("quarterStart", quarterStart)
                .query(StaffSummary.class)
                .single();
    }

    /** Creates the login account and the staff row together, or neither. */
    @Transactional
    public StaffResponse create(StaffRequest request, String temporaryPassword) {
        requireBirthBeforeJoining(request);
        String userId =
                users.createLocalAccount(
                        request.email(),
                        temporaryPassword,
                        UserType.STAFF,
                        request.systemRole().loginRoleId());
        if (request.accountStatus() != AccountStatus.ACTIVE) {
            users.updateStaffLogin(
                    userId,
                    request.email(),
                    request.systemRole().loginRoleId(),
                    request.accountStatus());
        }
        staff.save(Staff.create(userId, request));
        staff.flush();
        return get(userId);
    }

    /**
     * Administrators can't lock, disable or demote themselves. This also means at least one active
     * administrator always remains: the one making the change.
     */
    @Transactional
    public StaffResponse update(String userId, StaffRequest request, String currentUserId) {
        Staff member = find(userId);
        requireBirthBeforeJoining(request);
        if (userId.equals(currentUserId)) {
            if (request.accountStatus() != AccountStatus.ACTIVE) {
                throw new BusinessRuleException("You can't lock or disable your own account.");
            }
            if (request.systemRole() != SystemRole.ADMINISTRATOR) {
                throw new BusinessRuleException("You can't change your own system role.");
            }
        }
        users.updateStaffLogin(
                userId,
                request.email(),
                request.systemRole().loginRoleId(),
                request.accountStatus());
        member.changeDetails(request);
        staff.flush();
        return get(userId);
    }

    @Transactional
    public void resetPassword(String userId, String temporaryPassword) {
        find(userId); // 404 for customers: this screen is only for staff
        users.resetPassword(userId, temporaryPassword);
    }

    /** Hides the person from lists and closes the login. Their job cards and history stay. */
    @Transactional
    public void archive(String userId, String currentUserId) {
        if (userId.equals(currentUserId)) {
            throw new BusinessRuleException("You can't archive your own account.");
        }
        find(userId).markDeleted();
        users.archiveAccount(userId);
    }

    private static void requireBirthBeforeJoining(StaffRequest request) {
        if (request.dateOfBirth() != null
                && !request.dateOfBirth().isBefore(request.joiningDate())) {
            throw new BusinessRuleException("Date of birth must be before the date of joining.");
        }
    }

    /** "077 111", "+94 77 111" and "77111" all find +9477111...; empty for other text. */
    private static String phonePattern(String search) {
        if (search == null || !search.trim().matches("[+\\d\\s()-]+")) {
            return "";
        }
        String digits = search.replaceAll("\\D", "").replaceFirst("^0", "");
        return digits.isEmpty() ? "" : "%" + digits + "%";
    }

    private Staff find(String userId) {
        return staff.findById(userId).orElseThrow(() -> notFound(userId));
    }

    private static NotFoundException notFound(String userId) {
        return new NotFoundException("Staff member " + userId + " was not found.");
    }
}
