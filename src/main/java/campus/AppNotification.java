package campus;

public class AppNotification extends Notification {
    public AppNotification(String recipient, String message) { super(recipient, message); }

    @Override
    public String send() {
        markSent();
        return "Push to " + getRecipient() + ": " + getMessage();
    }
}
