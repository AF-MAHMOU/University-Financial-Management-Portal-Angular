import { Component, AfterViewInit, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth';
import { firstValueFrom } from 'rxjs';
import Chart from 'chart.js/auto';

interface Income {
  id: number;
  description: string;
  amount: number;
  date: string;
}

interface Expense {
  id: number;
  description: string;
  amount: number;
  category: string;
  department: string;
  date: string;
}

interface Department {
  id: number;
  name: string;
  description?: string;
  budget?: number;
  users_count?: number;
}

interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  department_id?: number;
}

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './budget.html',
  styleUrl: './budget.css'
})
export class Budget implements OnInit, AfterViewInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  private deptChart: Chart | null = null;
  private categoryChart: Chart | null = null;

  incomes: Income[] = [];
  expenses: Expense[] = [];
  departments: Department[] = [];
  allUsers: User[] = [];
  
  userRole: string = '';
  isAdmin: boolean = false;
  userDepartmentId: number | null = null;
  userDepartmentName: string | null = null;
  isDepartmentView: boolean = false;
  loading = false;
  error: string | null = null;

  // Department management
  showDepartmentModal = false;
  newDepartment = {
    name: '',
    description: '',
    budget: 0
  };

  // User assignment
  showUserAssignmentModal = false;
  selectedDepartmentId: number | null = null;
  unassignedUsers: User[] = [];

  newIncome = {
    description: '',
    amount: null as number | null,
    date: new Date().toISOString().substring(0, 10)
  };

  newExpense = {
    description: '',
    amount: null as number | null,
    category: '',
    department: '',
    date: new Date().toISOString().substring(0, 10)
  };

  async ngOnInit() {
    // Get user role and department
    const user = this.authService.getUser();
    this.userRole = user?.role || '';
    this.isAdmin = this.userRole === 'admin';
    this.userDepartmentId = user?.department_id || null;
    
    // Exclude students - they shouldn't access budget page
    if (this.userRole === 'student') {
      this.error = 'Students cannot access the budget page';
      return;
    }

    // Load departments from API
    await this.loadDepartments();
    
    // Find user's department name
    if (this.userDepartmentId) {
      const userDept = this.departments.find(d => d.id === this.userDepartmentId);
      this.userDepartmentName = userDept?.name || null;
      this.isDepartmentView = this.userRole !== 'admin'; // Non-admin users with department see department view
    }
    
    // Load users if admin
    if (this.isAdmin) {
      await this.loadUsers();
    }

    // Load incomes and expenses from API (will be filtered by backend if user has department)
    await this.loadIncomes();
    await this.loadExpenses();
  }

  async loadDepartments() {
    this.loading = true;
    this.error = null;
    
    try {
      const response = await firstValueFrom(this.apiService.getDepartments());
      
      if (response.success) {
        this.departments = response.departments || [];
      } else {
        this.error = response.message || 'Failed to load departments';
        this.departments = [];
      }
    } catch (error: any) {
      console.error('Error loading departments:', error);
      this.error = error.error?.message || 'Failed to load departments';
      this.departments = [];
    } finally {
      this.loading = false;
    }
  }

  async loadUsers() {
    try {
      const response = await firstValueFrom(this.apiService.getUsers());
      
      if (response.success) {
        this.allUsers = response.users || [];
        this.updateUnassignedUsers();
      }
    } catch (error: any) {
      console.error('Error loading users:', error);
    }
  }

  updateUnassignedUsers() {
    // Get users without departments or with null department_id
    this.unassignedUsers = this.allUsers.filter(u => !u.department_id);
  }

  async loadIncomes() {
    this.loading = true;
    this.error = null;
    
    try {
      const response = await firstValueFrom(this.apiService.getBudgetIncomes());
      
      if (response.success) {
        this.incomes = (response.incomes || []).map((inc: any) => ({
          id: inc.id,
          description: inc.description,
          amount: parseFloat(inc.amount),
          date: inc.date
        }));
      } else {
        this.error = response.message || 'Failed to load incomes';
        this.incomes = [];
      }
    } catch (error: any) {
      console.error('Error loading incomes:', error);
      this.error = error.error?.message || 'Failed to load incomes';
      this.incomes = [];
    } finally {
      this.loading = false;
    }
  }

  async loadExpenses() {
    this.loading = true;
    this.error = null;
    
    try {
      const response = await firstValueFrom(this.apiService.getBudgetExpenses());
      
      if (response.success) {
        this.expenses = (response.expenses || []).map((exp: any) => ({
          id: exp.id,
          description: exp.description,
          amount: parseFloat(exp.amount),
          category: exp.category,
          department: exp.department || '',
          date: exp.date
        }));
        
        // Update department view status from backend response
        if (response.is_department_view !== undefined) {
          this.isDepartmentView = response.is_department_view;
        }
        if (response.user_department) {
          this.userDepartmentName = response.user_department;
        }
      } else {
        this.error = response.message || 'Failed to load expenses';
        this.expenses = [];
      }
    } catch (error: any) {
      console.error('Error loading expenses:', error);
      this.error = error.error?.message || 'Failed to load expenses';
      this.expenses = [];
    } finally {
      this.loading = false;
      this.updateCharts();
    }
  }

  ngAfterViewInit() {
    this.updateCharts();
  }

  async addIncome() {
    if (!this.newIncome.description || !this.newIncome.amount || !this.newIncome.date) {
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      const response = await firstValueFrom(
        this.apiService.createBudgetIncome({
          description: this.newIncome.description.trim(),
          amount: Number(this.newIncome.amount),
          date: this.newIncome.date
        })
      );

      if (response.success) {
        this.newIncome = {
          description: '',
          amount: null,
          date: new Date().toISOString().substring(0, 10)
        };
        await this.loadIncomes();
        this.updateCharts();
      } else {
        this.error = response.message || 'Failed to create income record';
      }
    } catch (error: any) {
      console.error('Error creating income:', error);
      this.error = error.error?.message || 'Failed to create income record';
    } finally {
      this.loading = false;
    }
  }

  async deleteIncome(id: number) {
    if (!confirm('Are you sure you want to delete this income record?')) {
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      const response = await firstValueFrom(
        this.apiService.deleteBudgetIncome(id)
      );

      if (response.success) {
        await this.loadIncomes();
        this.updateCharts();
      } else {
        this.error = response.message || 'Failed to delete income record';
      }
    } catch (error: any) {
      console.error('Error deleting income:', error);
      this.error = error.error?.message || 'Failed to delete income record';
    } finally {
      this.loading = false;
    }
  }

  async addExpense() {
    if (!this.newExpense.description || !this.newExpense.amount || 
        !this.newExpense.category || !this.newExpense.date) {
      return;
    }

    // If user has a department and is not admin, automatically use their department
    // Admin can select any department
    let departmentId: number | null = null;
    
    if (this.userDepartmentId && !this.isAdmin) {
      // Non-admin user with department - use their department automatically
      departmentId = this.userDepartmentId;
    } else if (this.isAdmin) {
      // Admin can select department
      if (!this.newExpense.department) {
        this.error = 'Please select a department';
        return;
      }
      const department = this.departments.find(d => d.name === this.newExpense.department);
      if (!department) {
        this.error = 'Please select a valid department';
        return;
      }
      departmentId = department.id;
    } else {
      this.error = 'Unable to determine department';
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      const response = await firstValueFrom(
        this.apiService.createBudgetExpense({
          description: this.newExpense.description.trim(),
          amount: Number(this.newExpense.amount),
          category: this.newExpense.category,
          department_id: departmentId,
          date: this.newExpense.date
        })
      );

      if (response.success) {
        this.newExpense = {
          description: '',
          amount: null,
          category: '',
          department: '',
          date: new Date().toISOString().substring(0, 10)
        };
        await this.loadExpenses();
        this.updateCharts();
      } else {
        this.error = response.message || 'Failed to create expense record';
      }
    } catch (error: any) {
      console.error('Error creating expense:', error);
      this.error = error.error?.message || 'Failed to create expense record';
    } finally {
      this.loading = false;
    }
  }

  async deleteExpense(id: number) {
    if (!confirm('Are you sure you want to delete this expense record?')) {
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      const response = await firstValueFrom(
        this.apiService.deleteBudgetExpense(id)
      );

      if (response.success) {
        await this.loadExpenses();
        this.updateCharts();
      } else {
        this.error = response.message || 'Failed to delete expense record';
      }
    } catch (error: any) {
      console.error('Error deleting expense:', error);
      this.error = error.error?.message || 'Failed to delete expense record';
    } finally {
      this.loading = false;
    }
  }

  getTotalIncome(): number {
    return this.incomes.reduce((sum, i) => sum + i.amount, 0);
  }

  getTotalExpenses(): number {
    return this.expenses.reduce((sum, e) => sum + e.amount, 0);
  }

  getBalance(): number {
    return this.getTotalIncome() - this.getTotalExpenses();
  }

  // Department Management (Admin only)
  openDepartmentModal() {
    this.newDepartment = {
      name: '',
      description: '',
      budget: 0
    };
    this.showDepartmentModal = true;
  }

  closeDepartmentModal() {
    this.showDepartmentModal = false;
    this.newDepartment = {
      name: '',
      description: '',
      budget: 0
    };
  }

  async createDepartment() {
    if (!this.newDepartment.name.trim()) {
      alert('Department name is required');
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      const response = await firstValueFrom(
        this.apiService.createDepartment({
          name: this.newDepartment.name.trim(),
          description: this.newDepartment.description.trim() || null,
          budget: this.newDepartment.budget || 0
        })
      );

      if (response.success) {
        this.closeDepartmentModal();
        await this.loadDepartments();
        // Update expense dropdown to include new department
        if (this.newExpense.department === '') {
          // Optionally set the new department as selected
        }
      } else {
        this.error = response.message || 'Failed to create department';
      }
    } catch (error: any) {
      console.error('Error creating department:', error);
      this.error = error.error?.message || 'Failed to create department';
    } finally {
      this.loading = false;
    }
  }

  // User Assignment (Admin only)
  openUserAssignmentModal(departmentId: number) {
    this.selectedDepartmentId = departmentId;
    this.updateUnassignedUsers();
    this.showUserAssignmentModal = true;
  }

  closeUserAssignmentModal() {
    this.showUserAssignmentModal = false;
    this.selectedDepartmentId = null;
  }

  async assignUserToDepartment(userId: number) {
    if (!this.selectedDepartmentId) {
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      const response = await firstValueFrom(
        this.apiService.assignUserToDepartment(this.selectedDepartmentId, userId)
      );

      if (response.success) {
        await this.loadUsers();
        await this.loadDepartments();
        this.updateUnassignedUsers();
      } else {
        this.error = response.message || 'Failed to assign user';
      }
    } catch (error: any) {
      console.error('Error assigning user:', error);
      this.error = error.error?.message || 'Failed to assign user';
    } finally {
      this.loading = false;
    }
  }

  getUsersInDepartment(departmentId: number): User[] {
    return this.allUsers.filter(u => u.department_id === departmentId);
  }

  getDepartmentName(departmentId: number | null): string {
    if (!departmentId) return '';
    const dept = this.departments.find(d => d.id === departmentId);
    return dept?.name || '';
  }

  updateCharts() {
    this.cdr.detectChanges();
    
    // Destroy existing charts
    if (this.deptChart) {
      this.deptChart.destroy();
    }
    if (this.categoryChart) {
      this.categoryChart.destroy();
    }

    // Calculate department expenses
    const deptData: { [key: string]: number } = {};
    this.expenses.forEach(e => {
      deptData[e.department] = (deptData[e.department] || 0) + e.amount;
    });

    const departments = Object.keys(deptData);
    const deptAmounts = departments.map(d => deptData[d]);

    // Calculate category expenses
    const categoryData: { [key: string]: number } = {};
    this.expenses.forEach(e => {
      categoryData[e.category] = (categoryData[e.category] || 0) + e.amount;
    });

    const categories = Object.keys(categoryData);
    const categoryAmounts = categories.map(c => categoryData[c]);

    // Use actual departments from API if available, otherwise use default
    const departmentNames = this.departments.length > 0 
      ? this.departments.map(d => d.name)
      : departments.length > 0 
        ? departments 
        : ['HR', 'IT', 'Admin', 'Engineering'];
    
    const defaultCategories = ['Salaries', 'Equipment', 'Training', 'Utilities'];
    const defaultDeptAmounts = [1500, 2300, 1800, 3100];
    const defaultCategoryAmounts = [5000, 2000, 1200, 800];

    // Department Chart
    this.deptChart = new Chart('deptChart', {
      type: 'bar',
      data: {
        labels: departments.length > 0 ? departments : departmentNames.slice(0, 4),
        datasets: [{
          label: 'Expenses (EGP)',
          data: deptAmounts.length > 0 ? deptAmounts : defaultDeptAmounts,
          backgroundColor: '#4f46e5',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true }
        }
      }
    });

    // Category Chart
    this.categoryChart = new Chart('categoryChart', {
      type: 'pie',
      data: {
        labels: categories.length > 0 ? categories : defaultCategories,
        datasets: [{
          label: 'Expense Breakdown',
          data: categoryAmounts.length > 0 ? categoryAmounts : defaultCategoryAmounts,
          backgroundColor: [
            '#6366f1',
            '#f59e0b',
            '#10b981',
            '#ef4444',
            '#8b5cf6'
          ]
        }]
      },
      options: {
        responsive: true
      }
    });
  }
}
