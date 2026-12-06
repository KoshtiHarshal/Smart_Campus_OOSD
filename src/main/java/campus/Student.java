package campus;

/** Enrols in courses, views attendance and results. */
public class Student extends CampusUser {
    private final String rollNo;

    public Student(String userId, String name, String email, String rollNo) {
        super(userId, name, email);
        this.rollNo = rollNo;
    }

    public String getRollNo() { return rollNo; }

    @Override
    public String getDashboard() {
        return "Student dashboard for roll no. " + rollNo
                + ": timetable, enrolled courses, attendance and results, pending fees";
    }
}
