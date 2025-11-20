import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Profile } from './profile';

describe('Profile', () => {
  let component: Profile;
  let fixture: ComponentFixture<Profile>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profile, RouterTestingModule.withRoutes([{ path: 'profile', component: Profile }])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Profile);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    
    localStorage.clear();
    sessionStorage.clear();
    
    // Set up user data before detectChanges() triggers ngOnInit
    const testUser = {
      username: 'testuser',
      name: 'Test User',
      email: 'test@example.com',
      role: 'student',
      preferences: 'male'
    };
    localStorage.setItem('uas_session', 'testuser');
    localStorage.setItem('uas_users', JSON.stringify([testUser]));
    
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
