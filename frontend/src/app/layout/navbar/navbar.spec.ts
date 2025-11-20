import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NavbarComponent } from './navbar';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent, RouterTestingModule.withRoutes([{ path: '', component: NavbarComponent }])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    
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

  it('should check if user is logged in', () => {
    localStorage.setItem('uas_session', 'true');
    expect(component.isLoggedIn()).toBe(true);
    
    localStorage.removeItem('uas_session');
    sessionStorage.setItem('uas_session', 'true');
    expect(component.isLoggedIn()).toBe(true);
  });

  it('should return false when not logged in', () => {
    expect(component.isLoggedIn()).toBe(false);
  });

  it('should get user initials', () => {
    localStorage.setItem('uas_user_data', JSON.stringify({ name: 'John Doe' }));
    expect(component.getInitials()).toBe('JD');
    
    localStorage.setItem('uas_user_data', JSON.stringify({ name: 'John' }));
    expect(component.getInitials()).toBe('J');
  });

  it('should return ? when no user data', () => {
    expect(component.getInitials()).toBe('?');
  });

  it('should toggle menu', () => {
    expect(component.menuOpen).toBe(false);
    component.toggleMenu();
    expect(component.menuOpen).toBe(true);
    component.toggleMenu();
    expect(component.menuOpen).toBe(false);
  });

  it('should logout and navigate to login', () => {
    localStorage.setItem('uas_session', 'test');
    sessionStorage.setItem('uas_session', 'test');
    
    component.logout();
    
    expect(localStorage.getItem('uas_session')).toBeNull();
    expect(sessionStorage.getItem('uas_session')).toBeNull();
    expect(component.menuOpen).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
