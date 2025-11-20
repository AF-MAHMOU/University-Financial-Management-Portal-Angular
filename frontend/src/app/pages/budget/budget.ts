import { Component, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './budget.html',
  styleUrl: './budget.css'
})
export class Budget implements AfterViewInit {

  private incomeCounter = 1;
  private expenseCounter = 1;
  private deptChart: Chart | null = null;
  private categoryChart: Chart | null = null;

  incomes: Income[] = [];
  expenses: Expense[] = [];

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

  constructor(private cdr: ChangeDetectorRef) {
    // Load from localStorage
    const savedIncomes = localStorage.getItem('budget_incomes');
    const savedExpenses = localStorage.getItem('budget_expenses');
    
    if (savedIncomes) {
      this.incomes = JSON.parse(savedIncomes);
      if (this.incomes.length > 0) {
        this.incomeCounter = Math.max(...this.incomes.map(i => i.id)) + 1;
      }
    }
    
    if (savedExpenses) {
      this.expenses = JSON.parse(savedExpenses);
      if (this.expenses.length > 0) {
        this.expenseCounter = Math.max(...this.expenses.map(e => e.id)) + 1;
      }
    }
  }

  ngAfterViewInit() {
    this.updateCharts();
  }

  addIncome() {
    if (!this.newIncome.description || !this.newIncome.amount || !this.newIncome.date) {
      return;
    }

    const income: Income = {
      id: this.incomeCounter++,
      description: this.newIncome.description.trim(),
      amount: Number(this.newIncome.amount),
      date: this.newIncome.date
    };

    this.incomes.push(income);
    this.saveIncomes();
    
    this.newIncome = {
      description: '',
      amount: null,
      date: new Date().toISOString().substring(0, 10)
    };

    this.updateCharts();
  }

  deleteIncome(id: number) {
    this.incomes = this.incomes.filter(i => i.id !== id);
    this.saveIncomes();
    this.updateCharts();
  }

  addExpense() {
    if (!this.newExpense.description || !this.newExpense.amount || 
        !this.newExpense.category || !this.newExpense.department || !this.newExpense.date) {
      return;
    }

    const expense: Expense = {
      id: this.expenseCounter++,
      description: this.newExpense.description.trim(),
      amount: Number(this.newExpense.amount),
      category: this.newExpense.category,
      department: this.newExpense.department,
      date: this.newExpense.date
    };

    this.expenses.push(expense);
    this.saveExpenses();
    
    this.newExpense = {
      description: '',
      amount: null,
      category: '',
      department: '',
      date: new Date().toISOString().substring(0, 10)
    };

    this.updateCharts();
  }

  deleteExpense(id: number) {
    this.expenses = this.expenses.filter(e => e.id !== id);
    this.saveExpenses();
    this.updateCharts();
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

  saveIncomes() {
    localStorage.setItem('budget_incomes', JSON.stringify(this.incomes));
  }

  saveExpenses() {
    localStorage.setItem('budget_expenses', JSON.stringify(this.expenses));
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

    // Default data if empty
    const defaultDepts = ['HR', 'IT', 'Admin', 'Engineering'];
    const defaultCategories = ['Salaries', 'Equipment', 'Training', 'Utilities'];
    const defaultDeptAmounts = [1500, 2300, 1800, 3100];
    const defaultCategoryAmounts = [5000, 2000, 1200, 800];

    // Department Chart
    this.deptChart = new Chart('deptChart', {
      type: 'bar',
      data: {
        labels: departments.length > 0 ? departments : defaultDepts,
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