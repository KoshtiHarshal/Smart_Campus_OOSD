package campus;

import java.time.LocalDate;
import java.util.Map;

/** Priced by room type. Rates are illustrative. */
public class HostelFee extends Fee {
    private static final Map<String, Double> RATES =
            Map.of("Single", 38_000.0, "Double", 28_000.0, "Triple", 21_000.0);
    private final String roomType;

    public HostelFee(String feeId, LocalDate dueDate, String studentId, String roomType) {
        super(feeId, dueDate, studentId);
        this.roomType = roomType;
    }

    @Override
    public double calculateAmount() {
        Double rate = RATES.get(roomType);
        if (rate == null) throw new IllegalArgumentException("Unknown room type: " + roomType);
        return rate;
    }
}
