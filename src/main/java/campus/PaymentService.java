package campus;

import java.util.ArrayList;
import java.util.List;

/** Announces payments to listeners without knowing who they are. */
public class PaymentService {
    private final List<PaymentListener> listeners = new ArrayList<>();
    private int counter = 1000;

    public void subscribe(PaymentListener listener) { listeners.add(listener); }

    /** Asks the Fee for its amount (polymorphic call), issues a receipt and notifies observers. */
    public String confirm(Fee fee) {
        double amount = fee.calculateAmount();
        String receiptId = "RCPT-" + (++counter);
        listeners.forEach(l -> l.onPayment(fee, amount, receiptId));
        return receiptId;
    }
}
