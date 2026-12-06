package campus;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.function.BiFunction;

/** Factory pattern for notification channels. */
public final class NotificationFactory {
    private static final Map<String, BiFunction<String, String, Notification>> REGISTRY = new LinkedHashMap<>();

    static {
        register("Email", EmailNotification::new);
        register("SMS",   SMSNotification::new);
        register("App",   AppNotification::new);
    }

    private NotificationFactory() { }

    public static void register(String channel, BiFunction<String, String, Notification> builder) {
        REGISTRY.put(channel, builder);
    }

    public static Set<String> channels() { return REGISTRY.keySet(); }

    public static Notification create(String channel, String recipient, String message) {
        BiFunction<String, String, Notification> builder = REGISTRY.get(channel);
        if (builder == null) throw new IllegalArgumentException("Unknown channel: " + channel);
        return builder.apply(recipient, message);
    }
}
