import { TestBed } from '@angular/core/testing';
import { AudioService } from './audio.service';

describe('AudioService', () => {
  let service: AudioService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AudioService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have playBeep method', () => {
    expect(service.playBeep).toBeDefined();
    expect(typeof service.playBeep).toBe('function');
  });

  it('should have playClick method', () => {
    expect(service.playClick).toBeDefined();
    expect(typeof service.playClick).toBe('function');
  });

  it('should have playSuccess method', () => {
    expect(service.playSuccess).toBeDefined();
    expect(typeof service.playSuccess).toBe('function');
  });

  it('should have playError method', () => {
    expect(service.playError).toBeDefined();
    expect(typeof service.playError).toBe('function');
  });

  it('should have playNotification method', () => {
    expect(service.playNotification).toBeDefined();
    expect(typeof service.playNotification).toBe('function');
  });

  it('should not throw when audio context is not available', () => {
    // Mock AudioContext not being available
    const originalAudioContext = (window as any).AudioContext;
    (window as any).AudioContext = undefined;
    
    expect(() => {
      const testService = new AudioService();
      testService.playClick();
    }).not.toThrow();
    
    (window as any).AudioContext = originalAudioContext;
  });
});

