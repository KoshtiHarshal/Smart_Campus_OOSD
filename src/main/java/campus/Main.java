package campus;

import java.time.LocalDate;
import java.util.List;

/** Console walkthrough of the same flow the website shows (poster section 9). */
public class Main {
    public static void main(String[] args) {
        // Inheritance + polymorphism with users
        List<CampusUser> users = List.of(
                new Student("S-2301", "Demo Student", "student@utu.example", "CE-2301"),
                new Faculty("F-017", "Demo Faculty", "faculty@utu.example", "EMP-017"),
                new Admin("A-001", "Demo Admin", "admin@utu.example", 2));
        for (CampusUser u : users) {
            System.out.println(u.login());          // inherited
            System.out.println("  " + u.getDashboard()); // overridden
        }

        // Polymorphism with fees: the same call, a different method each time
        System.out.println();
        LocalDate due = LocalDate.of(2026, 12, 20);
        Fee[] fees = {
                FeeFactory.create("TuitionFee",  new FeeFactory.Spec("F-101", due, "S-2301", "7")),
                FeeFactory.create("HostelFee",   new FeeFactory.Spec("F-102", due, "S-2301", "Double")),
                FeeFactory.create("LibraryFine", new FeeFactory.Spec("F-103", due, "S-2301", "12"))
        };
        for (Fee f : fees) {
            System.out.printf("%-12s %s -> %.0f%n", f.getClass().getSimpleName(), f.getFeeId(), f.calculateAmount());
        }

        // Fee payment: Factory + Strategy + Observer together
        System.out.println();
        Student student = (Student) users.get(0);
        Notifier notifier = new Notifier("Email");
        PaymentService payments = new PaymentService();
        Notification[] pending = new Notification[1];

        payments.subscribe((fee, amount, receiptId) -> pending[0] = notifier.prepare(
                student.getEmail(), "Payment of " + (long) amount + " received for " + fee.getFeeId()
                        + ". Receipt " + receiptId + "."));

        Fee chosen = fees[1];                                        // 1. student selects a pending fee
        System.out.println("Selected " + chosen.getFeeId() + " (" + chosen.getStatus() + ")");
        System.out.println("Amount: " + (long) chosen.calculateAmount()); // 2-3. runtime type decides
        String receipt = payments.confirm(chosen);                   // 4-5. confirm, receipt, observers fire
        System.out.println("Receipt: " + receipt);
        System.out.println(pending[0].send());                       // 6. send() by the current channel
        chosen.pay();                                                // 7. status updated
        System.out.println(chosen.getFeeId() + " is now " + chosen.getStatus());

        notifier.setChannel("SMS");                                  // Strategy: swap the channel at runtime
        System.out.println(notifier.notify("+91 90000 00000", "Channel swapped without changing the caller."));
    }
}
