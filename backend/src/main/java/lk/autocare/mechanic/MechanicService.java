package lk.autocare.mechanic;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import lk.autocare.common.error.BusinessRuleException;
import lk.autocare.common.error.ConflictException;
import lk.autocare.common.error.NotFoundException;
import lk.autocare.common.id.CodeGenerator;
import lk.autocare.common.id.CodeType;
import lk.autocare.common.paging.PageRequests;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.mechanic.dto.MechanicRequest;
import lk.autocare.mechanic.dto.MechanicResponse;
import lk.autocare.mechanic.dto.MechanicSummary;
import lk.autocare.mechanic.dto.MechanicWork;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Mechanics (AC-80). */
@Service
@RequiredArgsConstructor
public class MechanicService {

    private static final ZoneId CENTRE_ZONE = ZoneId.of("Asia/Colombo");

    private final MechanicRepository mechanics;
    private final MechanicOverviewRepository overviews;
    private final MechanicWorkReader work;
    private final CodeGenerator codes;

    @Transactional(readOnly = true)
    public PageResponse<MechanicResponse> list(
            String search, Availability availability, String specialization, int page, int size) {
        return PageResponse.of(
                overviews.search(
                        search == null || search.isBlank()
                                ? ""
                                : "%" + search.trim().toLowerCase(Locale.ROOT) + "%",
                        phonePattern(search),
                        availability == null
                                ? EnumSet.allOf(Availability.class)
                                : Set.of(availability),
                        specialization == null ? "" : specialization.trim(),
                        PageRequests.of(page, size, Sort.by("mechanicId"))),
                MechanicResponse::from);
    }

    @Transactional(readOnly = true)
    public MechanicResponse get(String mechanicId) {
        return overviews.findById(mechanicId)
                .map(MechanicResponse::from)
                .orElseThrow(() -> notFound(mechanicId));
    }

    @Transactional(readOnly = true)
    public MechanicSummary summary() {
        LocalDate today = LocalDate.now(CENTRE_ZONE);
        LocalDate quarterStart =
                today.withDayOfMonth(1).withMonth((today.getMonthValue() - 1) / 3 * 3 + 1);
        List<MechanicOverview> all = overviews.findAll(); // a centre has tens of mechanics
        return new MechanicSummary(
                all.size(),
                all.stream()
                        .map(MechanicOverview::getJoiningDate)
                        .filter(d -> !d.isBefore(quarterStart) && !d.isAfter(today))
                        .count(),
                all.stream().filter(m -> m.getAvailability() == Availability.AVAILABLE).count(),
                all.stream().filter(m -> m.getAvailability() == Availability.ON_JOB).count(),
                all.stream().mapToLong(MechanicOverview::getJobsThisMonth).sum(),
                all.stream().mapToLong(MechanicOverview::getJobsLastMonth).sum());
    }

    @Transactional(readOnly = true)
    public List<MechanicWork> assignments(String mechanicId) {
        find(mechanicId);
        return work.current(mechanicId);
    }

    @Transactional(readOnly = true)
    public PageResponse<MechanicWork> history(String mechanicId, int page, int size) {
        find(mechanicId);
        return work.history(mechanicId, PageRequests.of(page, size, Sort.unsorted()));
    }

    @Transactional
    public MechanicResponse create(MechanicRequest request) {
        requireFreePhone(request.phone(), "");
        Mechanic mechanic = Mechanic.create(codes.next(CodeType.MECHANIC));
        copy(request, mechanic);
        mechanic.changeStatus(request.status());
        mechanics.saveAndFlush(mechanic);
        return get(mechanic.getMechanicId());
    }

    @Transactional
    public MechanicResponse update(String mechanicId, MechanicRequest request) {
        Mechanic mechanic = find(mechanicId);
        requireFreePhone(request.phone(), mechanicId);
        changeStatus(mechanic, request.status());
        copy(request, mechanic);
        mechanics.flush();
        return get(mechanicId);
    }

    @Transactional
    public MechanicResponse changeStatus(String mechanicId, MechanicStatus status) {
        changeStatus(find(mechanicId), status);
        mechanics.flush();
        return get(mechanicId);
    }

    @Transactional
    public void archive(String mechanicId) {
        Mechanic mechanic = find(mechanicId);
        requireNoOpenWork(mechanic, "archived");
        mechanic.markDeleted();
    }

    private void changeStatus(Mechanic mechanic, MechanicStatus status) {
        if (status == MechanicStatus.INACTIVE && mechanic.getStatus() != status) {
            requireNoOpenWork(mechanic, "marked inactive");
        }
        mechanic.changeStatus(status);
    }

    private void requireNoOpenWork(Mechanic mechanic, String action) {
        List<String> open =
                work.current(mechanic.getMechanicId()).stream()
                        .map(MechanicWork::reference)
                        .distinct()
                        .toList();
        if (!open.isEmpty()) {
            throw new BusinessRuleException(
                    mechanic.getName() + " can't be " + action + " while working on "
                            + String.join(", ", open) + ". Finish or reassign it first.");
        }
    }

    private void requireFreePhone(String phone, String ownId) {
        mechanics.findFirstByPhoneNoAndMechanicIdNot(phone, ownId)
                .ifPresent(
                        other -> {
                            throw new ConflictException(
                                    other.getName() + " (" + other.getMechanicId()
                                            + ") already uses this phone number.");
                        });
    }

    private static void copy(MechanicRequest request, Mechanic mechanic) {
        Specialization specialization =
                Specialization.fromLabel(request.specialization())
                        .orElseThrow(
                                () -> new BusinessRuleException(
                                        "Select a specialization from the list."));
        String qualification = request.qualification();
        mechanic.changeDetails(
                request.name().trim(),
                request.phone(),
                specialization,
                qualification == null || qualification.isBlank() ? null : qualification.trim(),
                request.level(),
                request.joiningDate());
    }

    /** "071 234", "+94 71 234" and "71234" all find +9471234...; empty for other text. */
    private static String phonePattern(String search) {
        if (search == null || !search.trim().matches("[+\\d\\s()-]+")) {
            return "";
        }
        String digits = search.replaceAll("\\D", "").replaceFirst("^0", "");
        return digits.isEmpty() ? "" : "%" + digits + "%";
    }

    private Mechanic find(String mechanicId) {
        return mechanics.findById(mechanicId).orElseThrow(() -> notFound(mechanicId));
    }

    private static NotFoundException notFound(String mechanicId) {
        return new NotFoundException("Mechanic " + mechanicId + " was not found.");
    }
}
