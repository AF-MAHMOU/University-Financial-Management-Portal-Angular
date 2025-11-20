import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = new StorageService();
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set and get a string value', () => {
    service.set('test-key', 'test-value');
    expect(service.get('test-key')).toBe('test-value');
  });

  it('should set and get an object value', () => {
    const testObj = { name: 'John', age: 30 };
    service.set('test-obj', testObj);
    expect(service.get('test-obj')).toEqual(testObj);
  });

  it('should set and get an array value', () => {
    const testArray = [1, 2, 3];
    service.set('test-array', testArray);
    expect(service.get('test-array')).toEqual(testArray);
  });

  it('should return null for non-existent key', () => {
    expect(service.get('non-existent')).toBeNull();
  });

  it('should remove a key', () => {
    service.set('test-key', 'test-value');
    service.remove('test-key');
    expect(service.get('test-key')).toBeNull();
  });

  it('should clear all storage', () => {
    service.set('key1', 'value1');
    service.set('key2', 'value2');
    service.clear();
    expect(service.get('key1')).toBeNull();
    expect(service.get('key2')).toBeNull();
  });

  it('should handle invalid JSON gracefully', () => {
    localStorage.setItem('invalid-json', 'not valid json{');
    // Should return the raw string if JSON parsing fails
    const result = service.get('invalid-json');
    expect(result).toBe('not valid json{');
  });
});