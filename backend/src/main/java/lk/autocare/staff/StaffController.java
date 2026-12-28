package lk.autocare.staff;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lk.autocare.auth.AppUserDetails;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.staff.dto.CreateStaffRequest;
import lk.autocare.staff.dto.PasswordRequest;
import lk.autocare.staff.dto.StaffRequest;
import lk.autocare.staff.dto.StaffResponse;
import lk.autocare.staff.dto.StaffSummary;
import lk.autocare.user.AccountStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Staff", description = "Staff members and their accounts (admin only)")
@RestController
@RequestMapping("/api/inventory/staff")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('STAFF_MANAGE')")
public class StaffController {

    private final StaffService service;

    @GetMapping
    @Operation(summary = "List staff. Search by name, email or phone number.")
    public PageResponse<StaffResponse> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) SystemRole role,
            @RequestParam(required = false) AccountStatus status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return service.list(search, role, status, page, size);
    }

    @GetMapping("/summary")
    @Operation(summary = "Totals for the cards on the staff page")
    public StaffSummary summary() {
        return service.summary();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get one staff member")
    public StaffResponse get(@PathVariable String id) {
        return service.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Add a staff member with a login account")
    public StaffResponse create(@Valid @RequestBody CreateStaffRequest body) {
        return service.create(body.details(), body.temporaryPassword());
    }

    @PutMapping("/{id}")
    @Operation(summary = "Edit details, system role and account status")
    public StaffResponse update(
            @PathVariable String id,
            @Valid @RequestBody StaffRequest body,
            @AuthenticationPrincipal AppUserDetails me) {
        return service.update(id, body, me.getUserId());
    }

    @PostMapping("/{id}/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Set a new temporary password")
    public void resetPassword(@PathVariable String id, @Valid @RequestBody PasswordRequest body) {
        service.resetPassword(id, body.temporaryPassword());
    }

    @PatchMapping("/{id}/archive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Archive a staff member and close the account")
    public void archive(@PathVariable String id, @AuthenticationPrincipal AppUserDetails me) {
        service.archive(id, me.getUserId());
    }
}
