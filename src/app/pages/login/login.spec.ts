import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Login } from './login';
import { AudioService } from '../../services/audio.service';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let router: Router;
  let audioService: jasmine.SpyObj<AudioService>;

  beforeEach(async () => {
    const audioSpy = jasmine.createSpyObj('AudioService', ['playSuccess', 'playError']);

    await TestBed.configureTestingModule({
      imports: [Login, RouterTestingModule.withRoutes([{ path: 'login', component: Login }])],
      providers: [
        { provide: AudioService, useValue: audioSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    audioService = TestBed.inject(AudioService) as jasmine.SpyObj<AudioService>;
    
    // Clear localStorage
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show error when no users exist', () => {
    localStorage.setItem('uas_users', '[]');
    component.username = 'test';
    component.password = 'test';
    
    component.login();
    
    expect(component.errorMessage).toBe('No users found. Please sign up first.');
    expect(audioService.playError).toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should show error when username or password is empty', () => {
    localStorage.setItem('uas_users', JSON.stringify([{ username: 'test', password: 'pass' }]));
    component.username = '';
    component.password = '';
    
    component.login();
    
    expect(component.errorMessage).toBe('Please enter username and password.');
    expect(audioService.playError).toHaveBeenCalled();
  });

  it('should show error for invalid credentials', () => {
    localStorage.setItem('uas_users', JSON.stringify([
      { username: 'test', password: 'pass', role: 'student' }
    ]));
    component.username = 'test';
    component.password = 'wrong';
    
    component.login();
    
    expect(component.errorMessage).toBe('Invalid username or password.');
    expect(audioService.playError).toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should successfully login with valid credentials', () => {
    const user = { username: 'test', password: 'pass', role: 'student' };
    localStorage.setItem('uas_users', JSON.stringify([user]));
    component.username = 'test';
    component.password = 'pass';
    
    component.login();
    
    expect(component.errorMessage).toBe('');
    expect(localStorage.getItem('uas_session')).toBe('test');
    expect(sessionStorage.getItem('uas_session')).toBe('test');
    expect(audioService.playSuccess).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/profile']);
  });

  it('should set cookie with user role on successful login', () => {
    const user = { username: 'test', password: 'pass', role: 'admin' };
    localStorage.setItem('uas_users', JSON.stringify([user]));
    component.username = 'test';
    component.password = 'pass';
    
    component.login();
    
    expect(document.cookie).toContain('uas_role=admin');
  });
});
