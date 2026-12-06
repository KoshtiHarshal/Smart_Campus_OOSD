package campus;

import java.time.LocalDate;

/** A per-day fine for late returns, capped. Rates are illustrative. */
public class LibraryFine extends Fee {
    private static final double PER_DAY = 5;
    private static final double CAP = 1_000;
    private final int daysLate;

    public LibraryFine(String feeId, LocalDate dueDate, String studentId, int daysLate) {
        super(feeId, dueDate, studentId);
        this.daysLate = daysLate;
    }

    @Override
    public double calculateAmount() {
        return Math.min(daysLate * PER_DAY, CAP);
    }
}
