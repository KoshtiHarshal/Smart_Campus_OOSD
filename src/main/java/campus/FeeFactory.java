package campus;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;

/** Factory pattern. New fee types register themselves, so this class never needs a switch to grow. */
public final class FeeFactory {
    /** Everything a builder needs. {@code detail} is the semester, room type or days late. */
    public record Spec(String feeId, LocalDate dueDate, String studentId, String detail) { }

    private static final Map<String, Function<Spec, Fee>> REGISTRY = new LinkedHashMap<>();

    static {
        register("TuitionFee",  s -> new TuitionFee(s.feeId(), s.dueDate(), s.studentId(), Integer.parseInt(s.detail())));
        register("HostelFee",   s -> new HostelFee(s.feeId(), s.dueDate(), s.studentId(), s.detail()));
        register("LibraryFine", s -> new LibraryFine(s.feeId(), s.dueDate(), s.studentId(), Integer.parseInt(s.detail())));
    }

    private FeeFactory() { }

    public static void register(String type, Function<Spec, Fee> builder) { REGISTRY.put(type, builder); }

    public static Set<String> types() { return REGISTRY.keySet(); }

    public static Fee create(String type, Spec spec) {
        Function<Spec, Fee> builder = REGISTRY.get(type);
        if (builder == null) throw new IllegalArgumentException("Unknown fee type: " + type);
        return builder.apply(spec);
    }
}
