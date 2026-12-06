/* Smart Campus Management System: domain model.
 * Mirrors the Java classes in src/main/java/campus. No dependencies.
 * Loaded as a plain script in the browser (window.Campus) and via require() in Node for tests.
 */
(function (root) {
  'use strict';

  /* ---------- Users: inheritance ---------- */

  class CampusUser {
    constructor(userId, name, email) {
      if (new.target === CampusUser) throw new TypeError('CampusUser is abstract');
      this._userId = userId;
      this._name = name;
      this._email = email;
    }
    get userId() { return this._userId; }
    get name() { return this._name; }
    get email() { return this._email; }
    login() { return `${this._name} (${this._userId}) logged in as ${this.constructor.name}`; }
    getDashboard() { throw new Error(`${this.constructor.name} must override getDashboard()`); }
  }

  class Student extends CampusUser {
    constructor(userId, name, email, rollNo) { super(userId, name, email); this._rollNo = rollNo; }
    get rollNo() { return this._rollNo; }
    getDashboard() {
      return { title: `Student dashboard for roll no. ${this._rollNo}`,
               items: ['Timetable', 'Enrolled courses', 'Attendance and results', 'Pending fees'] };
    }
  }

  class Faculty extends CampusUser {
    constructor(userId, name, email, employeeId) { super(userId, name, email); this._employeeId = employeeId; }
    get employeeId() { return this._employeeId; }
    getDashboard() {
      return { title: `Faculty dashboard for employee ${this._employeeId}`,
               items: ['Courses taught', 'Mark attendance', 'Upload marks', 'Timetable'] };
    }
  }

  class Admin extends CampusUser {
    constructor(userId, name, email, adminLevel) { super(userId, name, email); this._adminLevel = adminLevel; }
    get adminLevel() { return this._adminLevel; }
    getDashboard() {
      return { title: `Admin dashboard, level ${this._adminLevel}`,
               items: ['Manage users', 'Manage courses and fees', 'Send notifications', 'Generate reports'] };
    }
  }

  /* ---------- Fees: polymorphism through calculateAmount() ---------- */

  // Illustrative rates for the demo, not real university fees.
  const RATES = {
    tuitionBase: 42500,
    tuitionLabSurcharge: 4000,   // semester 5 and above
    hostel: { Single: 38000, Double: 28000, Triple: 21000 },
    finePerDay: 5,
    fineCap: 1000
  };

  class Fee {
    constructor(feeId, dueDate, studentId) {
      if (new.target === Fee) throw new TypeError('Fee is abstract');
      this._feeId = feeId;
      this._dueDate = dueDate;
      this._studentId = studentId;
      this._status = 'Pending';
    }
    get feeId() { return this._feeId; }
    get dueDate() { return this._dueDate; }
    get studentId() { return this._studentId; }
    get status() { return this._status; }
    calculateAmount() { throw new Error(`${this.constructor.name} must override calculateAmount()`); }
    pay() {
      if (this._status === 'Paid') throw new Error(`Fee ${this._feeId} is already paid`);
      this._status = 'Paid';
      return this._status;
    }
  }

  class TuitionFee extends Fee {
    constructor(feeId, dueDate, studentId, semester) { super(feeId, dueDate, studentId); this._semester = semester; }
    get semester() { return this._semester; }
    calculateAmount() {
      return RATES.tuitionBase + (this._semester >= 5 ? RATES.tuitionLabSurcharge : 0);
    }
  }

  class HostelFee extends Fee {
    constructor(feeId, dueDate, studentId, roomType) { super(feeId, dueDate, studentId); this._roomType = roomType; }
    get roomType() { return this._roomType; }
    calculateAmount() {
      const rate = RATES.hostel[this._roomType];
      if (rate === undefined) throw new Error(`Unknown room type: ${this._roomType}`);
      return rate;
    }
  }

  class LibraryFine extends Fee {
    constructor(feeId, dueDate, studentId, daysLate) { super(feeId, dueDate, studentId); this._daysLate = daysLate; }
    get daysLate() { return this._daysLate; }
    calculateAmount() {
      return Math.min(this._daysLate * RATES.finePerDay, RATES.fineCap);
    }
  }

  /* ---------- Notifications: polymorphism through send() ---------- */

  class Notification {
    constructor(recipient, message) {
      if (new.target === Notification) throw new TypeError('Notification is abstract');
      this._recipient = recipient;
      this._message = message;
      this._status = 'Created';
    }
    get recipient() { return this._recipient; }
    get message() { return this._message; }
    getStatus() { return this._status; }
    send() { throw new Error(`${this.constructor.name} must override send()`); }
  }

  class EmailNotification extends Notification {
    send() { this._status = 'Sent'; return `Email to ${this._recipient}: ${this._message}`; }
  }
  class SMSNotification extends Notification {
    send() { this._status = 'Sent'; return `SMS to ${this._recipient}: ${this._message}`; }
  }
  class AppNotification extends Notification {
    send() { this._status = 'Sent'; return `Push to ${this._recipient}: ${this._message}`; }
  }

  /* ---------- Factory: new subclasses register themselves, nothing else changes ---------- */

  function makeFactory(label) {
    const registry = new Map();
    return {
      register(type, builder, sample) { registry.set(type, { builder, sample }); },
      unregister(type) { registry.delete(type); },
      has(type) { return registry.has(type); },
      types() { return [...registry.keys()]; },
      sample(type) { return registry.get(type).sample; },
      create(type, opts) {
        const entry = registry.get(type);
        if (!entry) throw new Error(`Unknown ${label} type: ${type}`);
        return entry.builder(opts);
      }
    };
  }

  const FeeFactory = makeFactory('fee');
  FeeFactory.register('TuitionFee',
    o => new TuitionFee(o.feeId, o.dueDate, o.studentId, Number(o.detail)),
    { feeId: 'F-101', dueDate: '2026-12-20', studentId: 'S-2301', detail: 7 });
  FeeFactory.register('HostelFee',
    o => new HostelFee(o.feeId, o.dueDate, o.studentId, String(o.detail)),
    { feeId: 'F-102', dueDate: '2026-12-20', studentId: 'S-2301', detail: 'Double' });
  FeeFactory.register('LibraryFine',
    o => new LibraryFine(o.feeId, o.dueDate, o.studentId, Number(o.detail)),
    { feeId: 'F-103', dueDate: '2026-12-05', studentId: 'S-2301', detail: 12 });

  const NotificationFactory = makeFactory('notification');
  NotificationFactory.register('Email', o => new EmailNotification(o.recipient, o.message), { recipient: 'a@b.test', message: 'hi' });
  NotificationFactory.register('SMS', o => new SMSNotification(o.recipient, o.message), { recipient: '+910000000000', message: 'hi' });
  NotificationFactory.register('App', o => new AppNotification(o.recipient, o.message), { recipient: 'app://S-2301', message: 'hi' });

  /* ---------- Strategy: the channel can be swapped at runtime ---------- */

  class Notifier {
    constructor(channel) { this._channel = channel; }
    get channel() { return this._channel; }
    setChannel(channel) { this._channel = channel; }
    prepare(recipient, message) { return NotificationFactory.create(this._channel, { recipient, message }); }
    notify(recipient, message) { return this.prepare(recipient, message).send(); }
  }

  /* ---------- Observer: payment events trigger notifications ---------- */

  class PaymentService {
    constructor() { this._observers = []; this._counter = 1000; }
    subscribe(fn) { this._observers.push(fn); }
    // Confirms a payment: asks the fee for its amount (polymorphic call), issues a receipt, tells observers.
    confirm(fee) {
      const amount = fee.calculateAmount();
      const receipt = { id: `RCPT-${++this._counter}`, feeId: fee.feeId, type: fee.constructor.name, amount };
      this._observers.forEach(fn => fn({ type: 'payment', fee, receipt }));
      return receipt;
    }
  }

  /* ---------- Validation and role-based access ---------- */

  const PERMISSIONS = {
    Student: ['login', 'viewTimetable', 'enroll', 'viewAttendance', 'payFees'],
    Faculty: ['login', 'viewTimetable', 'markAttendance', 'uploadMarks'],
    Admin:   ['login', 'manageUsers', 'manageCourses', 'manageFees', 'sendNotifications', 'generateReports']
  };
  const canAccess = (role, action) => (PERMISSIONS[role] || []).includes(action);
  const validateCourseCode = code => /^[A-Z]{2,4}\d{3}$/.test(code);
  const validateAmount = n => typeof n === 'number' && Number.isFinite(n) && n > 0;
  const validateEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

  const api = {
    CampusUser, Student, Faculty, Admin,
    Fee, TuitionFee, HostelFee, LibraryFine, RATES,
    Notification, EmailNotification, SMSNotification, AppNotification,
    FeeFactory, NotificationFactory, Notifier, PaymentService,
    PERMISSIONS, canAccess, validateCourseCode, validateAmount, validateEmail
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Campus = api;
})(typeof window !== 'undefined' ? window : globalThis);
