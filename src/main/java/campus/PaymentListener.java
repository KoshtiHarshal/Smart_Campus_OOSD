package campus;

/** Observer pattern: anything that wants to react to a payment implements this. */
@FunctionalInterface
public interface PaymentListener {
    void onPayment(Fee fee, double amount, String receiptId);
}
