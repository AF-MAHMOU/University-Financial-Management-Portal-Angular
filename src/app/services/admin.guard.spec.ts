import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AdminGuard } from './admin.guard';

describe('AdminGuard', () => {
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerSpy }
      ]
    });
    
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should allow access for admin users', () => {
    localStorage.setItem('uas_user_data', JSON.stringify({
      username: 'admin',
      role: 'admin'
    }));
    
    const result = TestBed.runInInjectionContext(AdminGuard);
    
    expect(result).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should redirect to login when no user data exists', () => {
    const result = TestBed.runInInjectionContext(AdminGuard);
    
    expect(result).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should redirect to home for non-admin users', () => {
    localStorage.setItem('uas_user_data', JSON.stringify({
      username: 'student',
      role: 'student'
    }));
    
    const result = TestBed.runInInjectionContext(AdminGuard);
    
    expect(result).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/home']);
  });

  it('should redirect to login when user data is invalid JSON', () => {
    localStorage.setItem('uas_user_data', 'invalid json{');
    
    const result = TestBed.runInInjectionContext(AdminGuard);
    
    expect(result).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});

