import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface StaffMember {
  name: string;
  position: string;
  salary: number;
  allowance: number;
  deduction: number;
  month?: string; // YYYY-MM format
}

@Component({
  selector: 'app-payroll',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payroll.html',
  styleUrl: './payroll.css'
})
export class Payroll {

  search = '';
  selectedMonth: string = '';

  constructor() {
    const saved = sessionStorage.getItem("payroll_search");
    if (saved) this.search = saved;
    
    // Set default to current month
    const now = new Date();
    this.selectedMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    this.initializeStaff();
  }

  staff: StaffMember[] = [];

  initializeStaff() {
    // Load from localStorage or use defaults
    const saved = localStorage.getItem('payroll_staff');
    if (saved) {
      this.staff = JSON.parse(saved);
    } else {
      // Initialize with default data for current month
      const currentMonth = this.selectedMonth;
      this.staff = [
        { name: 'Ahmed Fathy', position: 'Accountant', salary: 15000, allowance: 3000, deduction: 500, month: currentMonth },
        { name: 'Sara Ali', position: 'HR Specialist', salary: 18000, allowance: 2500, deduction: 700, month: currentMonth },
        { name: 'Mostafa Hassan', position: 'IT Support', salary: 12000, allowance: 1500, deduction: 300, month: currentMonth }
      ];
      this.saveStaff();
    }
  }

  saveStaff() {
    localStorage.setItem('payroll_staff', JSON.stringify(this.staff));
  }

  onMonthChange() {
    sessionStorage.setItem("payroll_month", this.selectedMonth);
  }

  filteredStaff() {
    sessionStorage.setItem("payroll_search", this.search);

    let filtered = this.staff;

    // Filter by month if selected
    if (this.selectedMonth) {
      filtered = filtered.filter(s => s.month === this.selectedMonth);
    }

    // Filter by search term
    if (this.search.trim()) {
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(this.search.toLowerCase()) ||
        s.position.toLowerCase().includes(this.search.toLowerCase())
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
    return this.filteredStaff().reduce((sum, s) => sum + s.salary, 0);
  }

  getTotalAllowances(): number {
    return this.filteredStaff().reduce((sum, s) => sum + s.allowance, 0);
  }

  getTotalDeductions(): number {
    return this.filteredStaff().reduce((sum, s) => sum + s.deduction, 0);
  }

  getNetTotal(): number {
    return this.filteredStaff().reduce((sum, s) => sum + s.salary + s.allowance - s.deduction, 0);
  }

  exportPDF() {
    const doc = new jsPDF();
    const monthName = this.selectedMonth ? ` - ${this.getMonthName()}` : '';

    doc.setFontSize(16);
    doc.text(`Monthly Payroll Report${monthName}`, 14, 20);

    autoTable(doc, {
      startY: 30,
      head: [['Name', 'Position', 'Salary', 'Allowance', 'Deduction', 'Net']],
      body: this.filteredStaff().map(s => [
        s.name,
        s.position,
        s.salary.toString(),
        s.allowance.toString(),
        s.deduction.toString(),
        (s.salary + s.allowance - s.deduction).toString()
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
    const ws = XLSX.utils.json_to_sheet(this.filteredStaff());
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Payroll');
    
    const fileName = this.selectedMonth 
      ? `payroll-${this.selectedMonth}.xlsx` 
      : 'payroll.xlsx';
    XLSX.writeFile(wb, fileName);
  }

  exportJSON() {
    const monthName = this.getMonthName();
    const reportData = {
      month: this.selectedMonth,
      monthName: monthName,
      reportDate: new Date().toISOString(),
      summary: {
        totalStaff: this.filteredStaff().length,
        totalSalary: this.getTotalSalary(),
        totalAllowances: this.getTotalAllowances(),
        totalDeductions: this.getTotalDeductions(),
        netTotal: this.getNetTotal()
      },
      staff: this.filteredStaff().map(s => ({
        name: s.name,
        position: s.position,
        salary: s.salary,
        allowance: s.allowance,
        deduction: s.deduction,
        netSalary: s.salary + s.allowance - s.deduction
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