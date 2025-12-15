import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { ApiService } from '../../services/api.service';
import { firstValueFrom } from 'rxjs';

interface FeeInvoice {
  id: number; // Database ID
  code: string; // Invoice code (INV-001, GEN-001, etc.)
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
  id: number; // Database ID
  code: string; // Invoice code (GEN-001, etc.)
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

  private authService = inject(AuthService);
  private apiService = inject(ApiService);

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

  async ngOnInit() {
    await this.loadUserRole();
    // Only load all students if user is admin or accounting (needed for creating invoices and counts)
    if (this.userRole === 'admin' || this.userRole === 'accounting') {
      await this.loadAllStudents();
    }
    if (this.userRole === 'student') {
      await this.loadPaymentMethods();
    }
    await this.loadInvoices();
  }

  async loadAllStudents() {
    try {
      const response = await firstValueFrom(this.apiService.getUsers({ role: 'student' }));
      if (response.success) {
        this.allStudents = response.users || [];
      }
    } catch (error) {
      console.error('Error loading students:', error);
      this.allStudents = [];
    }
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

  async loadPaymentMethods() {
    try {
      const response = await firstValueFrom(this.apiService.getPaymentMethods());
      if (response.success) {
        this.paymentMethods = response.payment_methods || [];
      }
    } catch (error) {
      console.error('Error loading payment methods:', error);
      this.paymentMethods = [];
    }
  }

  async loadInvoices() {
    try {
      const response = await firstValueFrom(this.apiService.getInvoices());
      if (response.success && response.invoices) {
        // Separate general and student-specific invoices
        this.generalInvoices = response.invoices
          .filter((inv: any) => inv.is_general)
          .map((inv: any) => ({
            id: inv.id,
            code: inv.code,
            description: inv.description,
            amount: parseFloat(inv.amount),
            date: inv.date,
            paidStudents: inv.paid_students?.map((s: any) => s.username || s.pivot?.student_id) || [],
            totalStudents: inv.total_students_count || (this.userRole === 'admin' || this.userRole === 'accounting' ? this.allStudents.length : 0)
          }));

        this.studentInvoices = response.invoices
          .filter((inv: any) => !inv.is_general)
          .map((inv: any) => ({
            id: inv.id,
            code: inv.code,
            description: inv.description,
            amount: parseFloat(inv.amount),
            status: inv.status,
            date: inv.date,
            paidDate: inv.paid_date,
            paymentMethod: inv.payment_method?.address || inv.payment_method?.card_number || (inv.payment_method_id ? 'Payment Method ID: ' + inv.payment_method_id : undefined),
            studentUsername: inv.student?.username || (inv.student_id ? String(inv.student_id) : undefined),
            isGeneral: false
          }));

        // Update general invoice counts
        this.updateGeneralInvoiceCounts();
      }
    } catch (error) {
      console.error('Error loading invoices:', error);
      this.generalInvoices = [];
      this.studentInvoices = [];
    }
  }

  updateGeneralInvoiceCounts() {
    // Only update counts if we have the student list (admin/accounting)
    if (this.userRole === 'admin' || this.userRole === 'accounting') {
      const totalStudents = this.allStudents.length;
      this.generalInvoices.forEach(inv => {
        // Only update if not already set from backend
        if (!inv.totalStudents || inv.totalStudents === 0) {
          inv.totalStudents = totalStudents;
        }
      });
    }
  }

  /** Create a new invoice (Admin/Accounting only) */
  async createInvoice() {
    // Only allow admin or accounting personnel to create invoices
    if (this.userRole !== 'admin' && this.userRole !== 'accounting') {
      return;
    }

    const desc = this.newInvoice.description.trim();
    const amount = Number(this.newInvoice.amount);

    if (!desc || !amount || amount <= 0) {
      return;
    }

    // Find student ID if creating student-specific invoice
    let studentId = null;
    if (!this.newInvoice.isGeneral) {
      if (!this.newInvoice.studentUsername.trim()) {
        return;
      }
      const student = this.allStudents.find((s: any) => s.username === this.newInvoice.studentUsername);
      if (!student) {
        alert('Student not found');
        return;
      }
      studentId = student.id;
    }

    try {
      const response = await firstValueFrom(this.apiService.createInvoice({
        description: desc,
        amount: amount,
        is_general: this.newInvoice.isGeneral,
        student_id: studentId
      }));

      if (response.success) {
        // Reload invoices to get the new one
        await this.loadInvoices();
        
        // Reset form
        this.newInvoice.description = '';
        this.newInvoice.amount = null;
        this.newInvoice.studentUsername = '';
        this.newInvoice.isGeneral = false;
      }
    } catch (error: any) {
      console.error('Error creating invoice:', error);
      alert(error.error?.message || 'Failed to create invoice');
    }
  }

  /** Mark student-specific invoice as complete (Admin only) */
  async markComplete(inv: FeeInvoice) {
    if (this.userRole !== 'admin') return;
    
    try {
      const response = await firstValueFrom(this.apiService.updateInvoice(inv.id, {
        status: 'paid'
      }));
      
      if (response.success) {
        await this.loadInvoices();
        this.history.push({ ...inv, status: 'paid', paidDate: new Date().toISOString().substring(0, 10), paymentMethod: 'Marked as paid by Administrator' });
      }
    } catch (error: any) {
      console.error('Error marking invoice complete:', error);
      alert(error.error?.message || 'Failed to mark invoice as paid');
    }
  }

  /** Toggle invoice status (Accounting can change status) */
  async toggleInvoiceStatus(inv: FeeInvoice) {
    if (this.userRole !== 'accounting' && this.userRole !== 'admin') return;
    
    const newStatus = inv.status === 'paid' ? 'pending' : 'paid';
    
    try {
      const response = await firstValueFrom(this.apiService.updateInvoice(inv.id, {
        status: newStatus
      }));
      
      if (response.success) {
        await this.loadInvoices();
      }
    } catch (error: any) {
      console.error('Error toggling invoice status:', error);
      alert(error.error?.message || 'Failed to update invoice status');
    }
  }

  /** Mark student as paid for a general invoice (Admin and Accounting) - Toggle */
  async markStudentPaidForGeneral(generalInv: GeneralInvoice, studentUsername: string) {
    if (this.userRole !== 'admin' && this.userRole !== 'accounting') return;
    
    const student = this.allStudents.find((s: any) => s.username === studentUsername);
    if (!student) {
      alert('Student not found');
      return;
    }

    try {
      // Use the invoice ID directly (it's already the database ID)
      const response = await firstValueFrom(
        this.apiService.toggleStudentPaid(generalInv.id, student.id)
      );
      
      if (response.success) {
        await this.loadInvoices();
      }
    } catch (error: any) {
      console.error('Error toggling student paid status:', error);
      alert(error.error?.message || 'Failed to update payment status');
    }
  }

  /** Helper to get invoice ID from code */
  private getInvoiceIdFromCode(code: string): number {
    const allInvoices = [...this.generalInvoices, ...this.studentInvoices];
    const invoice = allInvoices.find(inv => inv.code === code);
    return invoice?.id || 0;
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
  async removeInvoice(inv: FeeInvoice) {
    if (this.userRole !== 'admin' && this.userRole !== 'accounting') return;
    if (confirm(`Are you sure you want to remove invoice ${inv.code}?`)) {
      try {
        const response = await firstValueFrom(this.apiService.deleteInvoice(inv.id));
        if (response.success) {
          await this.loadInvoices();
        }
      } catch (error: any) {
        console.error('Error deleting invoice:', error);
        alert(error.error?.message || 'Failed to delete invoice');
      }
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
  async removeGeneralInvoice(generalInv: GeneralInvoice) {
    if (this.userRole !== 'admin') return;
    if (confirm(`Are you sure you want to remove general invoice ${generalInv.code}?`)) {
      try {
        const response = await firstValueFrom(this.apiService.deleteInvoice(generalInv.id));
        if (response.success) {
          await this.loadInvoices();
        }
      } catch (error: any) {
        console.error('Error deleting invoice:', error);
        alert(error.error?.message || 'Failed to delete invoice');
      }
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
        code: gi.code,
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

  /** Get invoice code for display (backward compatibility) */
  getInvoiceCode(inv: FeeInvoice | GeneralInvoice): string {
    return inv.code || String(inv.id);
  }

  /** Mark an invoice as paid & push a copy into history */
  async markPaid(inv: FeeInvoice) {
    if (inv.status === 'paid') return;

    // If it's a general invoice, mark student as paid
    if (inv.isGeneral) {
      const username = this.authService.getCurrentUsername();
      if (username) {
        try {
          const response = await firstValueFrom(
            this.apiService.markInvoicePaid(inv.id)
          );
          if (response.success) {
            await this.loadInvoices();
            this.history.push({
              ...inv,
              status: 'paid',
              paidDate: new Date().toISOString().substring(0, 10),
              paymentMethod: 'Student Payment'
            });
          }
        } catch (error: any) {
          console.error('Error marking invoice paid:', error);
          alert(error.error?.message || 'Failed to mark invoice as paid');
        }
      }
      return;
    }

    // For student-specific invoices, show payment method selection modal
    this.selectedInvoice = inv;
    this.showPaymentModal = true;
    this.selectedPaymentMethod = null;
  }

  async processPayment(inv: FeeInvoice, paymentMethodIndex: number | null) {
    if (inv.status === 'paid') return;

    // Get payment method ID if one was selected
    let paymentMethodId: number | null = null;
    if (paymentMethodIndex !== null && this.paymentMethods[paymentMethodIndex]) {
      const method = this.paymentMethods[paymentMethodIndex];
      // Only use actual payment method IDs (not bank/cash which have null IDs)
      if (method.id) {
        paymentMethodId = method.id;
      }
    }

    try {
      const response = await firstValueFrom(
        this.apiService.markInvoicePaid(inv.id, {
          payment_method_id: paymentMethodId
        })
      );

      if (response.success) {
        await this.loadInvoices();
        
        // Get payment method info for history
        let paymentMethodInfo = 'Not specified';
        if (paymentMethodIndex !== null && this.paymentMethods[paymentMethodIndex]) {
          const method = this.paymentMethods[paymentMethodIndex];
          if (method.type === 'bank') {
            paymentMethodInfo = 'Bank Transfer';
          } else if (method.type === 'cash') {
            paymentMethodInfo = 'Cash/Other';
          } else if (method.cardNumber && method.cardNumber.length > 4) {
            paymentMethodInfo = `Card ending in ${this.getLastFour(method.cardNumber)}`;
          } else {
            paymentMethodInfo = method.address || 'Unknown';
          }
        }
        
        // Add to history
        this.history.push({ 
          ...inv,
          status: 'paid',
          paymentMethod: paymentMethodInfo,
          paidDate: new Date().toISOString().substring(0, 10)
        });
        
        // Close modal
        this.showPaymentModal = false;
        this.selectedInvoice = null;
        this.selectedPaymentMethod = null;
      }
    } catch (error: any) {
      console.error('Error processing payment:', error);
      alert(error.error?.message || 'Failed to process payment');
    }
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
