import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth';
import { firstValueFrom } from 'rxjs';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface StaffMember {
  id?: number;
  name: string;
  position: string;
  salary: number;
  allowance: number;
  deduction: number;
  net_salary?: number;
  month?: string; // YYYY-MM format
  email?: string;
  phone?: string;
  department?: string;
}

@Component({
  selector: 'app-payroll',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payroll.html',
  styleUrl: './payroll.css'
})
export class Payroll implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);

  search = '';
  selectedMonth: string = '';
  staff: StaffMember[] = [];
  loading = false;
  error: string | null = null;
  private searchTimeout: any = null;
  editingStaff: StaffMember | null = null;
  editForm = {
    salary: 0,
    allowance: 0,
    deduction: 0,
    notes: ''
  };

  async ngOnInit() {
    // Set default to current month
    const now = new Date();
    this.selectedMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    // Load saved search from sessionStorage
    const savedSearch = sessionStorage.getItem("payroll_search");
    if (savedSearch) this.search = savedSearch;
    
    // Load saved month from sessionStorage
    const savedMonth = sessionStorage.getItem("payroll_month");
    if (savedMonth) this.selectedMonth = savedMonth;

    await this.loadStaff();
  }

  async loadStaff() {
    this.loading = true;
    this.error = null;
    
    try {
      const params: any = {};
      if (this.selectedMonth) {
        params.month = this.selectedMonth;
      }
      if (this.search.trim()) {
        params.search = this.search.trim();
      }

      const response = await firstValueFrom(this.apiService.getPayroll(params));
      
      if (response.success) {
        this.staff = response.staff || [];
      } else {
        this.error = response.message || 'Failed to load payroll data';
        this.staff = [];
      }
    } catch (error: any) {
      console.error('Error loading payroll:', error);
      this.error = error.error?.message || 'Failed to load payroll data';
      this.staff = [];
    } finally {
      this.loading = false;
    }
  }

  async onMonthChange() {
    sessionStorage.setItem("payroll_month", this.selectedMonth);
    await this.loadStaff();
  }

  async onSearchChange() {
    sessionStorage.setItem("payroll_search", this.search);
    
    // Debounce search - wait 500ms after user stops typing
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    
    this.searchTimeout = setTimeout(async () => {
      await this.loadStaff();
    }, 500);
  }

  filteredStaff(): StaffMember[] {
    // Backend already filters by month and search, but we can do client-side filtering too
    let filtered = this.staff;

    // Filter by month if selected (backend should handle this, but keep for safety)
    if (this.selectedMonth) {
      filtered = filtered.filter(s => !s.month || s.month === this.selectedMonth);
    }

    // Filter by search term (backend should handle this, but keep for safety)
    if (this.search.trim()) {
      const searchLower = this.search.toLowerCase();
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(searchLower) ||
        s.position.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }

  getMonthName(): string {
    if (!this.selectedMonth) return '';
    const [year, month] = this.selectedMonth.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  getTotalSalary(): number {
    return this.filteredStaff().reduce((sum, s) => sum + (s.salary || 0), 0);
  }

  getTotalAllowances(): number {
    return this.filteredStaff().reduce((sum, s) => sum + (s.allowance || 0), 0);
  }

  getTotalDeductions(): number {
    return this.filteredStaff().reduce((sum, s) => sum + (s.deduction || 0), 0);
  }

  getNetTotal(): number {
    return this.filteredStaff().reduce((sum, s) => {
      const net = s.net_salary || ((s.salary || 0) + (s.allowance || 0) - (s.deduction || 0));
      return sum + net;
    }, 0);
  }

  exportPDF() {
    const doc = new jsPDF();
    const monthName = this.selectedMonth ? ` - ${this.getMonthName()}` : '';

    doc.setFontSize(16);
    doc.text(`Monthly Payroll Report${monthName}`, 14, 20);

    const filtered = this.filteredStaff();
    
    autoTable(doc, {
      startY: 30,
      head: [['Name', 'Position', 'Salary', 'Allowance', 'Deduction', 'Net']],
      body: filtered.map(s => [
        s.name,
        s.position,
        (s.salary || 0).toString(),
        (s.allowance || 0).toString(),
        (s.deduction || 0).toString(),
        (s.net_salary || ((s.salary || 0) + (s.allowance || 0) - (s.deduction || 0))).toString()
      ]),
      foot: [[
        'Total',
        '',
        this.getTotalSalary().toString(),
        this.getTotalAllowances().toString(),
        this.getTotalDeductions().toString(),
        this.getNetTotal().toString()
      ]]
    });

    const fileName = this.selectedMonth 
      ? `payroll-${this.selectedMonth}.pdf` 
      : 'payroll.pdf';
    doc.save(fileName);
  }

  exportExcel() {
    const monthName = this.selectedMonth ? ` - ${this.getMonthName()}` : '';
    const filtered = this.filteredStaff();
    
    // Prepare data for export
    const exportData = filtered.map(s => ({
      Name: s.name,
      Position: s.position,
      Salary: s.salary || 0,
      Allowance: s.allowance || 0,
      Deduction: s.deduction || 0,
      'Net Salary': s.net_salary || ((s.salary || 0) + (s.allowance || 0) - (s.deduction || 0))
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Payroll');
    
    const fileName = this.selectedMonth 
      ? `payroll-${this.selectedMonth}.xlsx` 
      : 'payroll.xlsx';
    XLSX.writeFile(wb, fileName);
  }

  trackByStaffId(index: number, staff: StaffMember): any {
    return staff.id || index;
  }

  startEdit(staff: StaffMember) {
    this.editingStaff = staff;
    this.editForm = {
      salary: staff.salary || 0,
      allowance: staff.allowance || 0,
      deduction: staff.deduction || 0,
      notes: ''
    };
  }

  cancelEdit() {
    this.editingStaff = null;
    this.editForm = {
      salary: 0,
      allowance: 0,
      deduction: 0,
      notes: ''
    };
  }

  async savePayroll() {
    if (!this.editingStaff || !this.editingStaff.id) {
      return;
    }

    if (!this.selectedMonth) {
      alert('Please select a month first');
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      const response = await firstValueFrom(
        this.apiService.savePayrollRecord({
          user_id: this.editingStaff.id,
          month: this.selectedMonth,
          salary: this.editForm.salary,
          allowance: this.editForm.allowance,
          deduction: this.editForm.deduction,
          notes: this.editForm.notes
        })
      );

      if (response.success) {
        this.cancelEdit();
        await this.loadStaff(); // Reload to show updated data
      } else {
        this.error = response.message || 'Failed to save payroll record';
      }
    } catch (error: any) {
      console.error('Error saving payroll:', error);
      this.error = error.error?.message || 'Failed to save payroll record';
    } finally {
      this.loading = false;
    }
  }

  exportJSON() {
    const monthName = this.getMonthName();
    const filtered = this.filteredStaff();
    
    const reportData = {
      month: this.selectedMonth,
      monthName: monthName,
      reportDate: new Date().toISOString(),
      summary: {
        totalStaff: filtered.length,
        totalSalary: this.getTotalSalary(),
        totalAllowances: this.getTotalAllowances(),
        totalDeductions: this.getTotalDeductions(),
        netTotal: this.getNetTotal()
      },
      staff: filtered.map(s => ({
        name: s.name,
        position: s.position,
        salary: s.salary || 0,
        allowance: s.allowance || 0,
        deduction: s.deduction || 0,
        netSalary: s.net_salary || ((s.salary || 0) + (s.allowance || 0) - (s.deduction || 0))
      }))
    };

    const jsonString = JSON.stringify(reportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = this.selectedMonth 
      ? `payroll-monthly-report-${this.selectedMonth}.json` 
      : 'payroll-monthly-report.json';
    a.click();

    URL.revokeObjectURL(url);
  }
}
