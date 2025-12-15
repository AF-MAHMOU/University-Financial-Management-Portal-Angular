import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // Auth endpoints
  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data, {
      withCredentials: true
    });
  }

  login(data: { username: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, data, {
      withCredentials: true
    });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {});
  }

  getMe(): Observable<any> {
    return this.http.get(`${this.apiUrl}/me`);
  }

  updateProfile(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/me`, data);
  }

  changePassword(data: { current_password: string; new_password: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/me/password`, data);
  }

  // Invoice endpoints
  getInvoices(params?: any): Observable<any> {
    return this.http.get(`${this.apiUrl}/invoices`, { params });
  }

  createInvoice(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/invoices`, data);
  }

  updateInvoice(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/invoices/${id}`, data);
  }

  deleteInvoice(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/invoices/${id}`);
  }

  markInvoicePaid(id: number, data?: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/invoices/${id}/pay`, data || {});
  }

  toggleStudentPaid(invoiceId: number, studentId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/invoices/${invoiceId}/students/${studentId}/toggle-paid`, {});
  }

  // Payment method endpoints
  getPaymentMethods(): Observable<any> {
    return this.http.get(`${this.apiUrl}/payment-methods`);
  }

  createPaymentMethod(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/payment-methods`, data);
  }

  deletePaymentMethod(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/payment-methods/${id}`);
  }

  // User management endpoints (Admin)
  getUsers(params?: any): Observable<any> {
    return this.http.get(`${this.apiUrl}/users`, { params });
  }

  updateUser(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}`, data);
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${id}`);
  }

  // Payroll endpoints (Admin/Accounting)
  getPayroll(params?: any): Observable<any> {
    return this.http.get(`${this.apiUrl}/payroll`, { params });
  }

  getPayrollSummary(params?: any): Observable<any> {
    return this.http.get(`${this.apiUrl}/payroll/summary`, { params });
  }

  createStaffMember(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/payroll/staff`, data);
  }

  updateStaffMember(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/payroll/staff/${id}`, data);
  }

  deleteStaffMember(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/payroll/staff/${id}`);
  }

  savePayrollRecord(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/payroll/record`, data);
  }

  // Dashboard preferences endpoints (Server-side sessions - BONUS)
  getDashboardPreferences(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dashboard/preferences`);
  }

  saveDashboardPreferences(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/dashboard/preferences`, data);
  }

  clearDashboardPreferences(): Observable<any> {
    return this.http.delete(`${this.apiUrl}/dashboard/preferences`);
  }

  // Department endpoints
  getDepartments(): Observable<any> {
    return this.http.get(`${this.apiUrl}/departments`);
  }

  createDepartment(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/departments`, data);
  }

  updateDepartment(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/departments/${id}`, data);
  }

  deleteDepartment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/departments/${id}`);
  }

  getDepartmentUsers(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/departments/${id}/users`);
  }

  assignUserToDepartment(departmentId: number, userId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/departments/${departmentId}/assign-user`, { user_id: userId });
  }

  // Budget endpoints (Income & Expenses)
  getBudgetIncomes(): Observable<any> {
    return this.http.get(`${this.apiUrl}/budget/incomes`);
  }

  createBudgetIncome(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/budget/incomes`, data);
  }

  deleteBudgetIncome(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/budget/incomes/${id}`);
  }

  getBudgetExpenses(): Observable<any> {
    return this.http.get(`${this.apiUrl}/budget/expenses`);
  }

  createBudgetExpense(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/budget/expenses`, data);
  }

  deleteBudgetExpense(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/budget/expenses/${id}`);
  }
}

