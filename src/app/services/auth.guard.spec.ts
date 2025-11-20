import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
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
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should allow access when user is logged in', () => {
    localStorage.setItem('uas_session', 'testuser');
    localStorage.setItem('uas_users', JSON.stringify([
      { username: 'testuser', password: 'pass', role: 'student' }
    ]));
    
    const result = TestBed.runInInjectionContext(AuthGuard);
    
    expect(result).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should redirect to login when no session exists', () => {
    const result = TestBed.runInInjectionContext(AuthGuard);
    
    expect(result).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should redirect to login when user does not exist in users list', () => {
    localStorage.setItem('uas_session', 'nonexistent');
    localStorage.setItem('uas_users', JSON.stringify([
      { username: 'otheruser', password: 'pass', role: 'student' }
    ]));
    
    const result = TestBed.runInInjectionContext(AuthGuard);
    
    expect(result).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
    expect(localStorage.getItem('uas_session')).toBeNull();
  });

  it('should clear session when user is not found', () => {
    localStorage.setItem('uas_session', 'testuser');
    localStorage.setItem('uas_users', JSON.stringify([]));
    
    TestBed.runInInjectionContext(AuthGuard);
    
    expect(localStorage.getItem('uas_session')).toBeNull();
    expect(sessionStorage.getItem('uas_session')).toBeNull();
  });
});

