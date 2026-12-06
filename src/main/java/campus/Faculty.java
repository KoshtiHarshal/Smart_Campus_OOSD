package campus;

/** Teaches courses, marks attendance, uploads marks. */
public class Faculty extends CampusUser {
    private final String employeeId;

    public Faculty(String userId, String name, String email, String employeeId) {
        super(userId, name, email);
        this.employeeId = employeeId;
    }

    public String getEmployeeId() { return employeeId; }

    @Override
    public String getDashboard() {
        return "Faculty dashboard for employee " + employeeId
                + ": courses taught, mark attendance, upload marks, timetable";
    }
}
