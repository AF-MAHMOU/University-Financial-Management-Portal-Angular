import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';

interface FeeInvoice {
  id: string;
  description: string;
  amount: number;
  status: 'paid' | 'pending';
  date: string;
  paymentMethod?: string; // Store which payment method was used
  paidDate?: string; // Date when payment was made
  studentUsername?: string; // For student-specific invoices: which student this invoice belongs to
  isGeneral?: boolean; // true if this is a general invoice for all students
}

interface GeneralInvoice {
  id: string;
  description: string;
  amount: number;
  date: string;
  paidStudents: string[]; // Array of usernames who have paid
  totalStudents: number; // Total number of students
}

@Component({
  selector: 'app-student-fees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-fees.html',
  styleUrl: './student-fees.css'
})
export class StudentFees implements OnInit {

  // Simple auto-increment counter for invoice IDs
  private counter = 3;
  private authService = new AuthService();

  // General invoices (for all students)
  generalInvoices: GeneralInvoice[] = [];

  // Student-specific invoices (default data)
  studentInvoices: FeeInvoice[] = [];

  // Simple payment history (everything that was *marked paid* through the UI)
  history: FeeInvoice[] = [];

  // Model for "Create Invoice" form
  newInvoice = {
    description: '',
    amount: null as number | null,
    studentUsername: '', // For student-specific invoices
    isGeneral: false // true to create general invoice
  };

  // For admin/accounting: list of all students
  allStudents: any[] = [];
  
  // Selected general invoice for marking students as paid
  selectedGeneralInvoice: GeneralInvoice | null = null;
  showStudentPaymentModal = false;

  showHistory = false;
  showPaymentModal = false;
  selectedInvoice: FeeInvoice | null = null;
  selectedPaymentMethod: number | null = null;
  paymentMethods: any[] = [];
  userRole: string = '';

  ngOnInit() {
    this.loadUserRole();
    this.loadAllStudents(); // Always load students (needed for general invoice counts)
    if (this.userRole === 'student') {
      this.loadPaymentMethods();
    }
    this.loadInvoices();
  }

  loadAllStudents() {
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    this.allStudents = users.filter((u: any) => u.role === 'student');
  }

  loadUserRole() {
    const user = this.authService.getUser();
    this.userRole = user?.role || '';
    // Fallback: try to get from cookie or localStorage
    if (!this.userRole) {
      const roleCookie = this.getCookie('uas_role');
      if (roleCookie) {
        this.userRole = roleCookie;
      } else {
        const username = this.authService.getCurrentUsername();
        if (username) {
          const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
          const foundUser = users.find((u: any) => u.username === username);
          if (foundUser) {
            this.userRole = foundUser.role || '';
          }
        }
      }
    }
  }

  private getCookie(name: string): string {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || '';
    return '';
  }

  loadPaymentMethods() {
    // Try to get from AuthService first
    let user = this.authService.getUser();
    
    // If not found, get from users list using username
    if (!user || !user.paymentMethods) {
      const username = this.authService.getCurrentUsername();
      if (username) {
        const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
        user = users.find((u: any) => u.username === username);
      }
    }
    
    // Load saved payment methods (credit cards)
    if (user && user.paymentMethods && Array.isArray(user.paymentMethods)) {
      this.paymentMethods = [...user.paymentMethods];
    }
    
    // Always add "Bank Transfer" and "Cash/Other" as options (if not already added)
    const hasBank = this.paymentMethods.some(m => m.type === 'bank');
    const hasCash = this.paymentMethods.some(m => m.type === 'cash');
    
    if (!hasBank) {
      this.paymentMethods.push({ cardNumber: 'BANK_TRANSFER', address: 'Bank Transfer', type: 'bank' });
    }
    if (!hasCash) {
      this.paymentMethods.push({ cardNumber: 'CASH', address: 'Cash/Other Payment', type: 'cash' });
    }
  }

  loadInvoices() {
    // Load general invoices
    const savedGeneral = localStorage.getItem('general_invoices');
    if (savedGeneral) {
      try {
        const parsed = JSON.parse(savedGeneral);
        if (Array.isArray(parsed)) {
          this.generalInvoices = parsed;
        }
      } catch (e) {
        console.warn('Error parsing general invoices:', e);
        this.generalInvoices = [];
      }
    }
    // Always save to ensure structure is correct
    this.saveGeneralInvoices();

    // Load student-specific invoices
    const savedInvoices = localStorage.getItem('student_invoices');
    if (savedInvoices) {
      try {
        const parsed = JSON.parse(savedInvoices);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.studentInvoices = parsed.map((inv: any) => ({
            ...inv,
            isGeneral: inv.isGeneral !== undefined ? inv.isGeneral : false
          }));
          // Update counter based on existing invoices
          const maxId = Math.max(...this.studentInvoices.map(inv => {
            const num = parseInt(inv.id.replace(/INV-|GEN-/g, ''));
            return isNaN(num) ? 0 : num;
          }));
          if (!isNaN(maxId) && maxId > 0) {
            this.counter = maxId;
          }
        }
      } catch (e) {
        console.warn('Error parsing student invoices:', e);
        // Keep default invoices if parsing fails
      }
    }
    
    // If no saved invoices or empty array, initialize with default data
    if (!savedInvoices || this.studentInvoices.length === 0) {
      // Initialize with default invoices if none exist
      this.studentInvoices = [
        { id: 'INV-001', description: 'Fall 2025 Tuition', amount: 15000, status: 'paid',    date: '2025-09-01', isGeneral: false },
        { id: 'INV-002', description: 'Library Fees',      amount:  500,  status: 'pending', date: '2025-09-10', isGeneral: false },
        { id: 'INV-003', description: 'Lab Fees',          amount: 1200,  status: 'pending', date: '2025-10-01', isGeneral: false }
      ];
      this.counter = 3;
      this.saveStudentInvoices();
    }

    // Update total students count for general invoices
    this.updateGeneralInvoiceCounts();
  }

  updateGeneralInvoiceCounts() {
    const totalStudents = this.allStudents.length;
    this.generalInvoices.forEach(inv => {
      inv.totalStudents = totalStudents;
    });
    this.saveGeneralInvoices();
  }

  saveGeneralInvoices() {
    localStorage.setItem('general_invoices', JSON.stringify(this.generalInvoices));
  }

  saveStudentInvoices() {
    localStorage.setItem('student_invoices', JSON.stringify(this.studentInvoices));
  }

  /** Create a new invoice (Admin/Accounting only) */
  createInvoice() {
    // Only allow admin or accounting personnel to create invoices
    if (this.userRole !== 'admin' && this.userRole !== 'accounting') {
      return;
    }

    const desc = this.newInvoice.description.trim();
    const amount = Number(this.newInvoice.amount);

    if (!desc || !amount || amount <= 0) {
      return;
    }

    // If creating general invoice
    if (this.newInvoice.isGeneral) {
      // Use separate counter for general invoices
      const genCounter = this.generalInvoices.length > 0 
        ? Math.max(...this.generalInvoices.map(gi => {
            const num = parseInt(gi.id.replace('GEN-', ''));
            return isNaN(num) ? 0 : num;
          })) + 1
        : 1;
      const id = `GEN-${String(genCounter).padStart(3, '0')}`;
      
      const generalInvoice: GeneralInvoice = {
        id,
        description: desc,
        amount,
        date: new Date().toISOString().substring(0, 10),
        paidStudents: [],
        totalStudents: this.allStudents.length
      };

      this.generalInvoices.push(generalInvoice);
      this.saveGeneralInvoices();
    } else {
      // Creating student-specific invoice
      if (!this.newInvoice.studentUsername.trim()) {
        return;
      }

      this.counter++;
      const id = `INV-${String(this.counter).padStart(3, '0')}`;

      const invoice: FeeInvoice = {
        id,
        description: desc,
        amount,
        status: 'pending',
        date: new Date().toISOString().substring(0, 10),
        studentUsername: this.newInvoice.studentUsername,
        isGeneral: false
      };

      this.studentInvoices.push(invoice);
      this.saveStudentInvoices();
    }

    // reset form
    this.newInvoice.description = '';
    this.newInvoice.amount = null;
    this.newInvoice.studentUsername = '';
    this.newInvoice.isGeneral = false;
  }

  /** Mark student-specific invoice as complete (Admin only) */
  markComplete(inv: FeeInvoice) {
    if (this.userRole !== 'admin') return;
    inv.status = 'paid';
    inv.paidDate = new Date().toISOString().substring(0, 10);
    inv.paymentMethod = 'Marked as paid by Administrator';
    
    // Add to history
    this.history.push({ ...inv });
    this.saveStudentInvoices();
  }

  /** Toggle invoice status (Accounting can change status) */
  toggleInvoiceStatus(inv: FeeInvoice) {
    if (this.userRole !== 'accounting' && this.userRole !== 'admin') return;
    inv.status = inv.status === 'paid' ? 'pending' : 'paid';
    if (inv.status === 'paid') {
      inv.paidDate = new Date().toISOString().substring(0, 10);
      inv.paymentMethod = 'Status changed by ' + (this.userRole === 'admin' ? 'Administrator' : 'Accounting Personnel');
    } else {
      inv.paidDate = undefined;
      inv.paymentMethod = undefined;
    }
    this.saveStudentInvoices();
  }

  /** Mark student as paid for a general invoice (Admin and Accounting) - Toggle */
  markStudentPaidForGeneral(generalInv: GeneralInvoice, studentUsername: string) {
    if (this.userRole !== 'admin' && this.userRole !== 'accounting') return;
    
    const index = generalInv.paidStudents.indexOf(studentUsername);
    if (index === -1) {
      // Mark as paid
      generalInv.paidStudents.push(studentUsername);
    } else {
      // Unmark (remove from paid list)
      generalInv.paidStudents.splice(index, 1);
    }
    this.saveGeneralInvoices();
  }

  /** Open modal to mark students as paid for general invoice */
  openMarkStudentPaidModal(generalInv: GeneralInvoice) {
    this.selectedGeneralInvoice = generalInv;
    this.showStudentPaymentModal = true;
  }

  closeStudentPaymentModal() {
    this.showStudentPaymentModal = false;
    this.selectedGeneralInvoice = null;
  }

  /** Remove student-specific invoice (Admin and Accounting) */
  removeInvoice(inv: FeeInvoice) {
    if (this.userRole !== 'admin' && this.userRole !== 'accounting') return;
    if (confirm(`Are you sure you want to remove invoice ${inv.id}?`)) {
      this.studentInvoices = this.studentInvoices.filter(i => i.id !== inv.id);
      this.saveStudentInvoices();
    }
  }

  /** Get invoices grouped by student */
  getInvoicesByStudent(): { student: string; invoices: FeeInvoice[] }[] {
    const grouped: { [key: string]: FeeInvoice[] } = {};
    
    // Only include invoices that have a valid studentUsername
    this.studentInvoices
      .filter(inv => inv.studentUsername && inv.studentUsername.trim() !== '')
      .forEach(inv => {
        const student = inv.studentUsername!;
        if (!grouped[student]) {
          grouped[student] = [];
        }
        grouped[student].push(inv);
      });
    
    return Object.keys(grouped).map(student => ({
      student,
      invoices: grouped[student]
    })).sort((a, b) => a.student.localeCompare(b.student));
  }

  /** Track expanded students */
  expandedStudents: Set<string> = new Set();

  toggleStudentExpansion(student: string) {
    if (this.expandedStudents.has(student)) {
      this.expandedStudents.delete(student);
    } else {
      this.expandedStudents.add(student);
    }
  }

  isStudentExpanded(student: string): boolean {
    return this.expandedStudents.has(student);
  }

  /** Get count of paid invoices for a student group */
  getPaidCount(invoices: FeeInvoice[]): number {
    return invoices.filter(i => i.status === 'paid').length;
  }

  /** Get count of pending invoices for a student group */
  getPendingCount(invoices: FeeInvoice[]): number {
    return invoices.filter(i => i.status === 'pending').length;
  }

  /** Remove general invoice (Admin only) */
  removeGeneralInvoice(generalInv: GeneralInvoice) {
    if (this.userRole !== 'admin') return;
    if (confirm(`Are you sure you want to remove general invoice ${generalInv.id}?`)) {
      this.generalInvoices = this.generalInvoices.filter(i => i.id !== generalInv.id);
      this.saveGeneralInvoices();
    }
  }

  /** Get student's invoices (general + specific) */
  getStudentInvoices(): FeeInvoice[] {
    if (this.userRole === 'student') {
      const username = this.authService.getCurrentUsername();
      if (!username) {
        // Fallback: try to get from user data
        const user = this.authService.getUser();
        if (!user || !user.username) return [];
        return this.getStudentInvoicesForUser(user.username);
      }
      return this.getStudentInvoicesForUser(username);
    }
    return [];
  }

  private getStudentInvoicesForUser(username: string): FeeInvoice[] {
    // Get general invoices as pending for this student
    const generalInvs: FeeInvoice[] = this.generalInvoices
      .filter(gi => !gi.paidStudents.includes(username))
      .map(gi => ({
        id: gi.id,
        description: gi.description,
        amount: gi.amount,
        status: 'pending' as 'paid' | 'pending',
        date: gi.date,
        isGeneral: true
      }));

    // Get student-specific invoices
    const specificInvs = this.studentInvoices.filter(inv => inv.studentUsername === username);

    return [...generalInvs, ...specificInvs];
  }

  /** Check if student has paid a general invoice */
  hasStudentPaidGeneral(generalInv: GeneralInvoice, username: string): boolean {
    return generalInv.paidStudents.includes(username);
  }

  /** Mark an invoice as paid & push a copy into history */
  markPaid(inv: FeeInvoice) {
    if (inv.status === 'paid') return;

    // If it's a general invoice, mark student as paid
    if (inv.isGeneral) {
      const username = this.authService.getCurrentUsername();
      if (username) {
        const generalInv = this.generalInvoices.find(gi => gi.id === inv.id);
        if (generalInv && !generalInv.paidStudents.includes(username)) {
          generalInv.paidStudents.push(username);
          this.saveGeneralInvoices();
          // Add to history
          this.history.push({
            ...inv,
            status: 'paid',
            paidDate: new Date().toISOString().substring(0, 10),
            paymentMethod: 'Student Payment'
          });
        }
      }
      return;
    }

    // For student-specific invoices, show payment method selection modal
    this.selectedInvoice = inv;
    this.showPaymentModal = true;
    this.selectedPaymentMethod = null;
  }

  processPayment(inv: FeeInvoice, paymentMethodIndex: number | null) {
    if (inv.status === 'paid') return;

    // Get payment method info if one was selected
    let paymentMethodInfo = 'Not specified';
    if (paymentMethodIndex !== null && this.paymentMethods[paymentMethodIndex]) {
      const method = this.paymentMethods[paymentMethodIndex];
      
      // Handle different payment method types
      if (method.type === 'bank') {
        paymentMethodInfo = 'Bank Transfer';
      } else if (method.type === 'cash') {
        paymentMethodInfo = 'Cash/Other';
      } else if (method.cardNumber && method.cardNumber.length > 4) {
        // It's a credit card
        paymentMethodInfo = `Card ending in ${this.getLastFour(method.cardNumber)}`;
      } else {
        paymentMethodInfo = method.address || 'Unknown';
      }
    }

    inv.status = 'paid';
    inv.paymentMethod = paymentMethodInfo;
    inv.paidDate = new Date().toISOString().substring(0, 10);
    
    // Add to history with payment details
    this.history.push({ 
      ...inv,
      paymentMethod: paymentMethodInfo,
      paidDate: inv.paidDate
    });
    
    this.saveStudentInvoices();
    
    // Close modal
    this.showPaymentModal = false;
    this.selectedInvoice = null;
    this.selectedPaymentMethod = null;
  }

  confirmPayment() {
    if (this.selectedInvoice && this.selectedPaymentMethod !== null) {
      this.processPayment(this.selectedInvoice, this.selectedPaymentMethod);
    }
  }

  cancelPayment() {
    this.showPaymentModal = false;
    this.selectedInvoice = null;
    this.selectedPaymentMethod = null;
  }

  getLastFour(cardNumber: string): string {
    if (!cardNumber) return '';
    const digits = cardNumber.replace(/\D/g, '');
    return digits.slice(-4);
  }

  /** Toggle the payment history section */
  toggleHistory() {
    this.showHistory = !this.showHistory;
  }

  getUserInfo(): string {
    const user = this.authService.getUser();
    const username = this.authService.getCurrentUsername();
    if (user && username) {
      return `${username}`;
    }
    return 'Student';
  }

  printInvoice(invoice: FeeInvoice) {
    // Create a printable version of the invoice
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Payment Order - ${invoice.id}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .invoice-details { margin: 20px 0; }
              .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
              .amount { font-size: 24px; font-weight: bold; color: #3b82f6; }
              .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>GIU AS - Payment Order</h1>
            </div>
            <div class="invoice-details">
              <div class="detail-row">
                <strong>Invoice Number:</strong> ${invoice.id}
              </div>
              <div class="detail-row">
                <strong>Description:</strong> ${invoice.description}
              </div>
              <div class="detail-row">
                <strong>Amount:</strong> <span class="amount">${invoice.amount} EGP</span>
              </div>
              <div class="detail-row">
                <strong>Date:</strong> ${invoice.date}
              </div>
              <div class="detail-row">
                <strong>Status:</strong> ${invoice.status.toUpperCase()}
              </div>
            </div>
            <div class="footer">
              <p>Please present this payment order at the bank</p>
              <p>GIU AS - German International University</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  }
}
