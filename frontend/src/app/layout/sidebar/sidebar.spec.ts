import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SidebarComponent } from './sidebar';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent, RouterTestingModule.withRoutes([{ path: '', component: SidebarComponent }])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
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

  it('should check if user is admin', () => {
    localStorage.setItem('uas_user_data', JSON.stringify({ role: 'admin' }));
    expect(component.isAdmin()).toBe(true);
    
    localStorage.setItem('uas_user_data', JSON.stringify({ role: 'student' }));
    expect(component.isAdmin()).toBe(false);
  });

  it('should return false when no user data', () => {
    expect(component.isAdmin()).toBe(false);
  });

  it('should have open and close methods', () => {
    expect(component.openSidebar).toBeDefined();
    expect(component.closeSidebar).toBeDefined();
    expect(typeof component.openSidebar).toBe('function');
    expect(typeof component.closeSidebar).toBe('function');
  });
});
