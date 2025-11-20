import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudentFees } from './student-fees';

describe('StudentFees', () => {
  let component: StudentFees;
  let fixture: ComponentFixture<StudentFees>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentFees]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentFees);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create a new invoice', () => {
    const initialCount = component.invoices.length;
    component.newInvoice.description = 'Test Invoice';
    component.newInvoice.amount = 1000;
    
    component.createInvoice();
    
    expect(component.invoices.length).toBe(initialCount + 1);
    expect(component.invoices[component.invoices.length - 1].description).toBe('Test Invoice');
    expect(component.invoices[component.invoices.length - 1].amount).toBe(1000);
    expect(component.invoices[component.invoices.length - 1].status).toBe('pending');
  });

  it('should not create invoice with missing description', () => {
    const initialCount = component.invoices.length;
    component.newInvoice.description = '';
    component.newInvoice.amount = 1000;
    
    component.createInvoice();
    
    expect(component.invoices.length).toBe(initialCount);
  });

  it('should not create invoice with invalid amount', () => {
    const initialCount = component.invoices.length;
    component.newInvoice.description = 'Test';
    component.newInvoice.amount = null;
    
    component.createInvoice();
    
    expect(component.invoices.length).toBe(initialCount);
  });

  it('should not create invoice with zero or negative amount', () => {
    const initialCount = component.invoices.length;
    component.newInvoice.description = 'Test';
    component.newInvoice.amount = 0;
    
    component.createInvoice();
    
    expect(component.invoices.length).toBe(initialCount);
  });

  it('should mark invoice as paid', () => {
    // Ensure we have at least one pending invoice
    if (component.invoices.length === 0 || component.invoices[0].status === 'paid') {
      component.invoices = [
        { id: 'INV-TEST', description: 'Test Invoice', amount: 1000, status: 'pending', date: '2025-01-01' }
      ];
    }
    
    let invoice = component.invoices.find(inv => inv.status === 'pending');
    if (!invoice) {
      // Create a pending invoice if none exists
      component.invoices.push({ id: 'INV-TEST', description: 'Test', amount: 1000, status: 'pending', date: '2025-01-01' });
      invoice = component.invoices[component.invoices.length - 1];
    }
    
    const initialHistoryCount = component.history.length;
    
    component.markPaid(invoice);
    
    expect(invoice.status).toBe('paid');
    expect(component.history.length).toBe(initialHistoryCount + 1);
    expect(component.history[component.history.length - 1].id).toBe(invoice.id);
  });

  it('should not mark already paid invoice again', () => {
    const invoice = component.invoices.find(inv => inv.status === 'paid');
    if (invoice) {
      const initialHistoryCount = component.history.length;
      component.markPaid(invoice);
      expect(component.history.length).toBe(initialHistoryCount);
    }
  });

  it('should toggle history visibility', () => {
    expect(component.showHistory).toBe(false);
    
    component.toggleHistory();
    expect(component.showHistory).toBe(true);
    
    component.toggleHistory();
    expect(component.showHistory).toBe(false);
  });

  it('should reset form after creating invoice', () => {
    component.newInvoice.description = 'Test Invoice';
    component.newInvoice.amount = 1000;
    
    component.createInvoice();
    
    expect(component.newInvoice.description).toBe('');
    expect(component.newInvoice.amount).toBeNull();
  });

  it('should generate unique invoice IDs', () => {
    const initialCounter = (component as any).counter;
    component.newInvoice.description = 'Invoice 1';
    component.newInvoice.amount = 1000;
    component.createInvoice();
    
    component.newInvoice.description = 'Invoice 2';
    component.newInvoice.amount = 2000;
    component.createInvoice();
    
    const invoices = component.invoices.filter(inv => 
      inv.description === 'Invoice 1' || inv.description === 'Invoice 2'
    );
    
    expect(invoices.length).toBe(2);
    expect(invoices[0].id).not.toBe(invoices[1].id);
  });
});
