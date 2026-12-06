package campus;

/** Abstract base for every person who uses the system. Common data and behaviour live here once. */
public abstract class CampusUser {
    private final String userId;
    private final String name;
    private final String email;

    protected CampusUser(String userId, String name, String email) {
        this.userId = userId;
        this.name = name;
        this.email = email;
    }

    public String getUserId() { return userId; }
    public String getName()   { return name; }
    public String getEmail()  { return email; }

    /** Inherited unchanged by every subclass. */
    public String login() {
        return name + " (" + userId + ") logged in as " + getClass().getSimpleName();
    }

    /** Each subclass decides what its dashboard shows. */
    public abstract String getDashboard();
}
