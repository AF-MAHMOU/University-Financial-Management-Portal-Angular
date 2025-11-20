import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Payroll } from './payroll';

describe('Payroll', () => {
  let component: Payroll;
  let fixture: ComponentFixture<Payroll>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Payroll]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Payroll);
    component = fixture.componentInstance;
    
    localStorage.clear();
    sessionStorage.clear();
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter staff by search term', () => {
    component.staff = [
      { name: 'Ahmed Fathy', position: 'Accountant', salary: 15000, allowance: 3000, deduction: 500, month: '2025-01' },
      { name: 'Sara Ali', position: 'HR Specialist', salary: 18000, allowance: 2500, deduction: 700, month: '2025-01' }
    ];
    component.selectedMonth = '2025-01';
    component.search = 'Ahmed';
    
    const filtered = component.filteredStaff();
    
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe('Ahmed Fathy');
  });

  it('should filter staff by month', () => {
    component.staff = [
      { name: 'Ahmed', position: 'Accountant', salary: 15000, allowance: 3000, deduction: 500, month: '2025-01' },
      { name: 'Sara', position: 'HR', salary: 18000, allowance: 2500, deduction: 700, month: '2025-02' }
    ];
    component.selectedMonth = '2025-01';
    
    const filtered = component.filteredStaff();
    
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe('Ahmed');
  });

  it('should calculate total salary', () => {
    component.staff = [
      { name: 'Staff 1', position: 'Position', salary: 10000, allowance: 2000, deduction: 500, month: '2025-01' },
      { name: 'Staff 2', position: 'Position', salary: 15000, allowance: 3000, deduction: 700, month: '2025-01' }
    ];
    component.selectedMonth = '2025-01';
    
    expect(component.getTotalSalary()).toBe(25000);
  });

  it('should calculate total allowances', () => {
    component.staff = [
      { name: 'Staff 1', position: 'Position', salary: 10000, allowance: 2000, deduction: 500, month: '2025-01' },
      { name: 'Staff 2', position: 'Position', salary: 15000, allowance: 3000, deduction: 700, month: '2025-01' }
    ];
    component.selectedMonth = '2025-01';
    
    expect(component.getTotalAllowances()).toBe(5000);
  });

  it('should calculate total deductions', () => {
    component.staff = [
      { name: 'Staff 1', position: 'Position', salary: 10000, allowance: 2000, deduction: 500, month: '2025-01' },
      { name: 'Staff 2', position: 'Position', salary: 15000, allowance: 3000, deduction: 700, month: '2025-01' }
    ];
    component.selectedMonth = '2025-01';
    
    expect(component.getTotalDeductions()).toBe(1200);
  });

  it('should calculate net total', () => {
    component.staff = [
      { name: 'Staff 1', position: 'Position', salary: 10000, allowance: 2000, deduction: 500, month: '2025-01' },
      { name: 'Staff 2', position: 'Position', salary: 15000, allowance: 3000, deduction: 700, month: '2025-01' }
    ];
    component.selectedMonth = '2025-01';
    
    // Net = (10000 + 2000 - 500) + (15000 + 3000 - 700) = 11500 + 17300 = 28800
    expect(component.getNetTotal()).toBe(28800);
  });

  it('should format month name correctly', () => {
    component.selectedMonth = '2025-01';
    const monthName = component.getMonthName();
    
    expect(monthName).toContain('January');
    expect(monthName).toContain('2025');
  });

  it('should export JSON with monthly report structure', () => {
    component.staff = [
      { name: 'Test Staff', position: 'Test', salary: 10000, allowance: 2000, deduction: 500, month: '2025-01' }
    ];
    component.selectedMonth = '2025-01';
    
    spyOn(document, 'createElement').and.callThrough();
    
    component.exportJSON();
    
    expect(document.createElement).toHaveBeenCalledWith('a');
  });
});
