package campus;

public class SMSNotification extends Notification {
    public SMSNotification(String recipient, String message) { super(recipient, message); }

    @Override
    public String send() {
        markSent();
        return "SMS to " + getRecipient() + ": " + getMessage();
    }
}
