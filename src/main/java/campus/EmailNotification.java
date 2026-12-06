package campus;

public class EmailNotification extends Notification {
    public EmailNotification(String recipient, String message) { super(recipient, message); }

    @Override
    public String send() {
        markSent();
        return "Email to " + getRecipient() + ": " + getMessage();
    }
}
