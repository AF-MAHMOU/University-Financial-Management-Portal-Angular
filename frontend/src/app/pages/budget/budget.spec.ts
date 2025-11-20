import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Budget } from './budget';

describe('Budget', () => {
  let component: Budget;
  let fixture: ComponentFixture<Budget>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Budget]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Budget);
    component = fixture.componentInstance;
    
    localStorage.clear();
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add income', () => {
    component.newIncome.description = 'Test Income';
    component.newIncome.amount = 1000;
    component.newIncome.date = '2025-01-01';
    
    component.addIncome();
    
    expect(component.incomes.length).toBe(1);
    expect(component.incomes[0].description).toBe('Test Income');
    expect(component.incomes[0].amount).toBe(1000);
    expect(component.newIncome.description).toBe('');
  });

  it('should not add income with missing fields', () => {
    const initialCount = component.incomes.length;
    component.newIncome.description = '';
    component.newIncome.amount = null;
    
    component.addIncome();
    
    expect(component.incomes.length).toBe(initialCount);
  });

  it('should delete income', () => {
    component.incomes = [
      { id: 1, description: 'Test', amount: 1000, date: '2025-01-01' }
    ];
    
    component.deleteIncome(1);
    
    expect(component.incomes.length).toBe(0);
  });

  it('should add expense', () => {
    component.newExpense.description = 'Test Expense';
    component.newExpense.amount = 500;
    component.newExpense.category = 'Equipment';
    component.newExpense.department = 'IT';
    component.newExpense.date = '2025-01-01';
    
    component.addExpense();
    
    expect(component.expenses.length).toBe(1);
    expect(component.expenses[0].description).toBe('Test Expense');
    expect(component.expenses[0].amount).toBe(500);
  });

  it('should not add expense with missing fields', () => {
    const initialCount = component.expenses.length;
    component.newExpense.description = '';
    component.newExpense.amount = null;
    
    component.addExpense();
    
    expect(component.expenses.length).toBe(initialCount);
  });

  it('should delete expense', () => {
    component.expenses = [
      { id: 1, description: 'Test', amount: 500, category: 'Equipment', department: 'IT', date: '2025-01-01' }
    ];
    
    component.deleteExpense(1);
    
    expect(component.expenses.length).toBe(0);
  });

  it('should calculate total income', () => {
    component.incomes = [
      { id: 1, description: 'Income 1', amount: 1000, date: '2025-01-01' },
      { id: 2, description: 'Income 2', amount: 2000, date: '2025-01-02' }
    ];
    
    expect(component.getTotalIncome()).toBe(3000);
  });

  it('should calculate total expenses', () => {
    component.expenses = [
      { id: 1, description: 'Expense 1', amount: 500, category: 'Equipment', department: 'IT', date: '2025-01-01' },
      { id: 2, description: 'Expense 2', amount: 300, category: 'Training', department: 'HR', date: '2025-01-02' }
    ];
    
    expect(component.getTotalExpenses()).toBe(800);
  });

  it('should calculate balance', () => {
    component.incomes = [
      { id: 1, description: 'Income', amount: 1000, date: '2025-01-01' }
    ];
    component.expenses = [
      { id: 1, description: 'Expense', amount: 300, category: 'Equipment', department: 'IT', date: '2025-01-01' }
    ];
    
    expect(component.getBalance()).toBe(700);
  });

  it('should load data from localStorage', () => {
    const testIncomes = [{ id: 1, description: 'Test', amount: 1000, date: '2025-01-01' }];
    const testExpenses = [{ id: 1, description: 'Test', amount: 500, category: 'Equipment', department: 'IT', date: '2025-01-01' }];
    
    localStorage.setItem('budget_incomes', JSON.stringify(testIncomes));
    localStorage.setItem('budget_expenses', JSON.stringify(testExpenses));
    
    // Recreate component to test initialization
    fixture = TestBed.createComponent(Budget);
    component = fixture.componentInstance;
    fixture.detectChanges();
    
    expect(component.incomes.length).toBe(1);
    expect(component.expenses.length).toBe(1);
  });
});
