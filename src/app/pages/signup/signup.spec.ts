import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Signup } from './signup';
import { AudioService } from '../../services/audio.service';

describe('Signup', () => {
  let component: Signup;
  let fixture: ComponentFixture<Signup>;
  let router: Router;
  let audioService: jasmine.SpyObj<AudioService>;

  beforeEach(async () => {
    const audioSpy = jasmine.createSpyObj('AudioService', ['playSuccess', 'playError']);

    await TestBed.configureTestingModule({
      imports: [Signup, RouterTestingModule.withRoutes([{ path: 'signup', component: Signup }])],
      providers: [
        { provide: AudioService, useValue: audioSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Signup);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    audioService = TestBed.inject(AudioService) as jasmine.SpyObj<AudioService>;
    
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

  it('should show error when required fields are missing', () => {
    component.user.username = '';
    component.user.name = '';
    component.user.email = '';
    component.user.password = '';
    component.user.preferences = '';
    
    component.submit();
    
    expect(component.toastMessage).toBe('Please fill all required fields marked with *');
    expect(audioService.playError).toHaveBeenCalled();
  });

  it('should validate email format', () => {
    component.user.username = 'test';
    component.user.name = 'Test User';
    component.user.email = 'invalid-email'; // Invalid format
    component.user.password = 'Test123!';
    component.user.preferences = 'male';
    component.user.role = 'student';
    
    component.submit();
    
    expect(component.emailError).toBe('Please enter a valid email address');
    expect(audioService.playError).toHaveBeenCalled();
  });

  it('should reject email from non-allowed domains', () => {
    component.user.username = 'test';
    component.user.name = 'Test User';
    component.user.email = 'test@example.com'; // Not allowed domain
    component.user.password = 'Test123!';
    component.user.preferences = 'male';
    component.user.role = 'student';
    
    component.submit();
    
    expect(component.emailError).toBe('Email must be from Gmail, Outlook, or @student.giu.edu.eg');
    expect(audioService.playError).toHaveBeenCalled();
  });

  it('should accept Gmail email', () => {
    component.user.username = 'test';
    component.user.name = 'Test User';
    component.user.email = 'test@gmail.com';
    component.user.password = 'Test123!';
    component.user.preferences = 'male';
    component.user.role = 'student';
    
    component.submit();
    
    expect(component.emailError).toBe('');
    expect(audioService.playSuccess).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/profile']);
  });

  it('should accept Outlook email', () => {
    component.user.username = 'test';
    component.user.name = 'Test User';
    component.user.email = 'test@outlook.com';
    component.user.password = 'Test123!';
    component.user.preferences = 'male';
    component.user.role = 'student';
    
    component.submit();
    
    expect(component.emailError).toBe('');
    expect(audioService.playSuccess).toHaveBeenCalled();
  });

  it('should accept Hotmail email', () => {
    component.user.username = 'test';
    component.user.name = 'Test User';
    component.user.email = 'test@hotmail.com';
    component.user.password = 'Test123!';
    component.user.preferences = 'male';
    component.user.role = 'student';
    
    component.submit();
    
    expect(component.emailError).toBe('');
    expect(audioService.playSuccess).toHaveBeenCalled();
  });

  it('should accept student.giu.edu.eg email', () => {
    component.user.username = 'test';
    component.user.name = 'Test User';
    component.user.email = 'test@student.giu.edu.eg';
    component.user.password = 'Test123!';
    component.user.preferences = 'male';
    component.user.role = 'student';
    
    component.submit();
    
    expect(component.emailError).toBe('');
    expect(audioService.playSuccess).toHaveBeenCalled();
  });

  it('should check for duplicate username', () => {
    localStorage.setItem('uas_users', JSON.stringify([
      { username: 'existing', password: 'pass', role: 'student' }
    ]));
    
    component.user.username = 'existing';
    component.user.name = 'Test User';
    component.user.email = 'test@gmail.com';
    component.user.password = 'Test123!';
    component.user.preferences = 'male';
    component.user.role = 'student';
    
    component.submit();
    
    expect(component.toastMessage).toBe('Username already taken. Choose another one.');
    expect(audioService.playError).toHaveBeenCalled();
  });

  it('should successfully create new user', () => {
    component.user.username = 'newuser';
    component.user.name = 'New User';
    component.user.email = 'newuser@gmail.com';
    component.user.password = 'Test123!';
    component.user.preferences = 'female';
    component.user.role = 'student';
    
    component.submit();
    
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    expect(users.length).toBe(1);
    expect(users[0].username).toBe('newuser');
    expect(audioService.playSuccess).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/profile']);
  });

  it('should check password strength', () => {
    component.user.password = 'weak';
    component.checkPassword();
    expect(component.passwordStrength).toBe('weak');
    expect(component.strengthLabel).toBe('Weak');
    
    component.user.password = 'Medium123';
    component.checkPassword();
    expect(component.passwordStrength).toBe('medium');
    expect(component.strengthLabel).toBe('Medium');
    
    component.user.password = 'Strong123!';
    component.checkPassword();
    expect(component.passwordStrength).toBe('strong');
    expect(component.strengthLabel).toBe('Strong');
  });

  it('should handle file selection for picture', () => {
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    const event = {
      target: {
        files: [file]
      }
    };
    
    const reader = new FileReader();
    spyOn(window, 'FileReader').and.returnValue(reader);
    spyOn(reader, 'readAsDataURL');
    
    component.onFileSelected(event as any);
    
    expect(component.user.picture).toBe('test.jpg');
    
    // Simulate FileReader onload
    (reader.onload as any)({ target: { result: 'data:image/jpeg;base64,test' } });
    expect(component.imagePreview).toBeTruthy();
  });

  it('should reject files larger than 5MB', () => {
    const largeFile = new File(['x'.repeat(6 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });
    const event = {
      target: {
        files: [largeFile]
      }
    };
    
    component.onFileSelected(event as any);
    
    expect(component.toastMessage).toBe('Image size must be less than 5MB');
    expect(component.user.picture).toBe('');
  });
});
