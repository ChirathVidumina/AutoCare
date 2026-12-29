package lk.autocare.booking.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalTime;

/** One time slot that still has at least one free bay. */
public record SlotResponse(
        @JsonFormat(pattern = "HH:mm") LocalTime startTime,
        @JsonFormat(pattern = "HH:mm") LocalTime endTime,
        int availableBays) {}
