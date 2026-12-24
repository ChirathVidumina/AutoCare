package lk.autocare.user;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lk.autocare.auth.AppUserDetails;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.user.dto.UpdateStatusRequest;
import lk.autocare.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Admin-only account list. Adding staff is M5's screen; customer sign-up is M1's. */
@Tag(name = "Users", description = "Login accounts (admin only)")
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserService service;

    @GetMapping
    @Operation(summary = "List accounts. Pages start at 1. Filter by name/email and role.")
    public PageResponse<UserResponse> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return service.list(search, role, page, size);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get one account")
    public UserResponse get(@PathVariable String id) {
        return service.get(id);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Lock, disable or re-activate an account")
    public UserResponse changeStatus(
            @PathVariable String id,
            @Valid @RequestBody UpdateStatusRequest body,
            @AuthenticationPrincipal AppUserDetails me) {
        return service.changeStatus(id, body.status(), me.getUserId());
    }
}
