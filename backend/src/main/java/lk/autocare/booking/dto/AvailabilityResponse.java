package lk.autocare.booking.dto;

import java.time.LocalDate;
import java.util.List;

/** The free slots on one date, earliest first. Empty when nothing is left. */
public record AvailabilityResponse(LocalDate date, List<SlotResponse> slots) {}
