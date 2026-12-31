package lk.autocare.mechanic;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.mechanic.dto.MechanicRequest;
import lk.autocare.mechanic.dto.MechanicResponse;
import lk.autocare.mechanic.dto.MechanicStatusRequest;
import lk.autocare.mechanic.dto.MechanicSummary;
import lk.autocare.mechanic.dto.MechanicWork;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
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

/** All staff can read mechanics to assign them; only administrators change them. */
@Tag(name = "Mechanics", description = "Mechanics, their current work and history")
@RestController
@RequestMapping("/api/inventory/mechanics")
@RequiredArgsConstructor
public class MechanicController {

    private static final String CAN_MANAGE = "hasAuthority('STAFF_MANAGE')";

    private final MechanicService service;

    @GetMapping
    @Operation(summary = "List mechanics. Search by name or phone number.")
    public PageResponse<MechanicResponse> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Availability availability,
            @RequestParam(required = false) String specialization,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return service.list(search, availability, specialization, page, size);
    }

    @GetMapping("/summary")
    @Operation(summary = "Totals for the cards on the mechanics page")
    public MechanicSummary summary() {
        return service.summary();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get one mechanic")
    public MechanicResponse get(@PathVariable String id) {
        return service.get(id);
    }

    @GetMapping("/{id}/assignments")
    @Operation(summary = "Unfinished job card tasks and live assists")
    public List<MechanicWork> assignments(@PathVariable String id) {
        return service.assignments(id);
    }

    @GetMapping("/{id}/history")
    @Operation(summary = "Finished work, newest first")
    public PageResponse<MechanicWork> history(
            @PathVariable String id,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return service.history(id, page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize(CAN_MANAGE)
    @Operation(summary = "Add a mechanic (no login account)")
    public MechanicResponse create(@Valid @RequestBody MechanicRequest body) {
        return service.create(body);
    }

    @PutMapping("/{id}")
    @PreAuthorize(CAN_MANAGE)
    @Operation(summary = "Edit a mechanic")
    public MechanicResponse update(
            @PathVariable String id, @Valid @RequestBody MechanicRequest body) {
        return service.update(id, body);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize(CAN_MANAGE)
    @Operation(summary = "Mark active, on leave or inactive")
    public MechanicResponse changeStatus(
            @PathVariable String id, @Valid @RequestBody MechanicStatusRequest body) {
        return service.changeStatus(id, body.status());
    }

    @PatchMapping("/{id}/archive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize(CAN_MANAGE)
    @Operation(summary = "Archive a mechanic who has no unfinished work")
    public void archive(@PathVariable String id) {
        service.archive(id);
    }
}
