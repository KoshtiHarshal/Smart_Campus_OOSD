package campus;

/** Strategy pattern: the channel is swappable at runtime and callers never change. */
public class Notifier {
    private String channel;

    public Notifier(String channel) { this.channel = channel; }

    public void setChannel(String channel) { this.channel = channel; }

    public Notification prepare(String recipient, String message) {
        return NotificationFactory.create(channel, recipient, message);
    }

    public String notify(String recipient, String message) {
        return prepare(recipient, message).send();
    }
}
