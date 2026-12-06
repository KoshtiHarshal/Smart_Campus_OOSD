package campus;

import java.time.LocalDate;

/** Abstract base for every charge. Callers hold a Fee and never need to know which kind. */
public abstract class Fee {
    private final String feeId;
    private final LocalDate dueDate;
    private final String studentId;
    private String status = "Pending";

    protected Fee(String feeId, LocalDate dueDate, String studentId) {
        this.feeId = feeId;
        this.dueDate = dueDate;
        this.studentId = studentId;
    }

    public String getFeeId()      { return feeId; }
    public LocalDate getDueDate() { return dueDate; }
    public String getStudentId()  { return studentId; }
    public String getStatus()     { return status; }

    /** Polymorphic: the runtime subclass decides the amount. */
    public abstract double calculateAmount();

    /** Encapsulated: status can only change through here, and only once. */
    public void pay() {
        if ("Paid".equals(status)) {
            throw new IllegalStateException("Fee " + feeId + " is already paid");
        }
        status = "Paid";
    }
}
