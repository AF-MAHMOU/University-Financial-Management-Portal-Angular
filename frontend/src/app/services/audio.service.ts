import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AudioService {
  
  private audioContext: AudioContext | null = null;

  constructor() {
    // Initialize audio context (browser may require user interaction first)
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn('AudioContext not supported');
    }
  }

  // Play a beep sound
  playBeep(frequency: number = 800, duration: number = 100, type: 'success' | 'error' | 'info' = 'info') {
    if (!this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // Different frequencies for different types
      switch (type) {
        case 'success':
          oscillator.frequency.value = 600;
          break;
        case 'error':
          oscillator.frequency.value = 300;
          break;
        case 'info':
        default:
          oscillator.frequency.value = frequency;
      }

      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration / 1000);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration / 1000);
    } catch (e) {
      // Silently fail if audio cannot be played
    }
  }

  // Play click sound
  playClick() {
    this.playBeep(600, 50, 'info');
  }

  // Play success sound
  playSuccess() {
    this.playBeep(600, 150, 'success');
  }

  // Play error sound
  playError() {
    this.playBeep(300, 200, 'error');
  }

  // Play notification sound
  playNotification() {
    this.playBeep(800, 100, 'info');
  }
}

