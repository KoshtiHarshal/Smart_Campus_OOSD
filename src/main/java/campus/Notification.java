package campus;

/** Abstract base for every alert. send() is overridden per channel. */
public abstract class Notification {
    private final String recipient;
    private final String message;
    private String status = "Created";

    protected Notification(String recipient, String message) {
        this.recipient = recipient;
        this.message = message;
    }

    public String getRecipient() { return recipient; }
    public String getMessage()   { return message; }
    public String getStatus()    { return status; }

    protected void markSent() { status = "Sent"; }

    /** Polymorphic: the runtime subclass decides how the message is delivered. */
    public abstract String send();
}
