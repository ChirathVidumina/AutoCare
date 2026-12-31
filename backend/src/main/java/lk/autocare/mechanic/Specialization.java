package lk.autocare.mechanic;

import java.util.Arrays;
import java.util.Optional;

/**
 * The agreed specializations. The database and the API use the label, for example "Hybrid & EV
 * Technician"; each one matches a service category, so "Assign mechanic" can suggest a person.
 */
public enum Specialization {
    GENERAL("General Mechanic"),
    ENGINE("Engine & Diagnostics Technician"),
    HYBRID("Hybrid & EV Technician"),
    ELECTRICAL("Auto Electrician"),
    AIR_CONDITIONING("A/C Technician"),
    TYRES("Tyre & Alignment Technician"),
    BODY("Body & Paint Technician"),
    DETAILING("Detailer / Wash Bay Attendant");

    private final String label;

    Specialization(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public static Optional<Specialization> fromLabel(String label) {
        return Arrays.stream(values()).filter(s -> s.label.equals(label)).findFirst();
    }
}
