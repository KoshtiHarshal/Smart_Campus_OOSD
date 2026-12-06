package campus;

import java.time.LocalDate;

/** A fixed semester charge; semester 5 and above adds a lab surcharge. Rates are illustrative. */
public class TuitionFee extends Fee {
    private static final double BASE = 42_500;
    private static final double LAB_SURCHARGE = 4_000;
    private final int semester;

    public TuitionFee(String feeId, LocalDate dueDate, String studentId, int semester) {
        super(feeId, dueDate, studentId);
        this.semester = semester;
    }

    @Override
    public double calculateAmount() {
        return BASE + (semester >= 5 ? LAB_SURCHARGE : 0);
    }
}
