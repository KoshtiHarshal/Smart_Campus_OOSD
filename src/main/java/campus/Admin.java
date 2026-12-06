package campus;

/** Manages users, courses, fees and reports. */
public class Admin extends CampusUser {
    private final int adminLevel;

    public Admin(String userId, String name, String email, int adminLevel) {
        super(userId, name, email);
        this.adminLevel = adminLevel;
    }

    public int getAdminLevel() { return adminLevel; }

    @Override
    public String getDashboard() {
        return "Admin dashboard, level " + adminLevel
                + ": manage users, manage courses and fees, send notifications, generate reports";
    }
}
