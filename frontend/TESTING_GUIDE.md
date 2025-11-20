# Testing Guide - Milestone 1

This guide explains how to run and use unit tests for the University Portal project.

## Overview

The project uses **Jasmine** (testing framework) and **Karma** (test runner) for unit testing. All tests are located in files ending with `.spec.ts` alongside their corresponding components/services.

## Test Coverage

The following components and services have comprehensive unit tests:

### Services
- ✅ **StorageService** - Tests for localStorage operations (set, get, remove, clear)
- ✅ **AudioService** - Tests for audio feedback functionality
- ✅ **AuthGuard** - Tests for authentication guard logic
- ✅ **AdminGuard** - Tests for admin authorization guard

### Components
- ✅ **Login** - Tests for login validation, error handling, and successful login
- ✅ **Signup** - Tests for form validation, email rules, password strength, file upload
- ✅ **Budget** - Tests for income/expense management, calculations, and data persistence
- ✅ **Payroll** - Tests for filtering, calculations, and monthly reports
- ✅ **StudentFees** - Tests for invoice creation, payment marking, and history

## Running Tests

### Prerequisites

Make sure you have installed all dependencies:
```bash
npm install
```

### Run Tests in Watch Mode (Recommended)

This will run tests and automatically re-run them when files change:

```bash
npm test
```

or

```bash
ng test
```

This will:
- Open a browser window (usually Chrome)
- Run all tests
- Watch for file changes and re-run tests automatically
- Show test results in both the browser and terminal

### Run Tests Once (CI Mode)

To run tests once without watch mode:

```bash
ng test --watch=false
```

### Run Tests with Coverage Report

To generate a code coverage report:

```bash
ng test --code-coverage
```

After running, you'll find the coverage report in:
```
coverage/project-2/index.html
```

Open this file in a browser to see detailed coverage information.

### Run Specific Test File

To run tests for a specific file:

```bash
ng test --include='**/login.spec.ts'
```

## Understanding Test Results

### In Browser (Karma)

When you run `npm test`, a browser window opens showing:
- **Green checkmarks** ✅ = Passing tests
- **Red X marks** ❌ = Failing tests
- **Test execution time**
- **Error messages** for failed tests

### In Terminal

The terminal shows:
- Total number of tests
- Number of passing/failing tests
- Execution time
- Error details for failures

### Example Output

```
Chrome Headless 120.0.6099.109 (Windows 10): Executed 45 of 45 SUCCESS (0.234 secs / 0.156 secs)
TOTAL: 45 SUCCESS
```

## Test Structure

Each test file follows this structure:

```typescript
describe('ComponentName', () => {
  let component: ComponentName;
  let fixture: ComponentFixture<ComponentName>;

  beforeEach(() => {
    // Setup before each test
  });

  afterEach(() => {
    // Cleanup after each test
  });

  it('should do something specific', () => {
    // Test implementation
    expect(component.someMethod()).toBe(expectedValue);
  });
});
```

## Common Test Scenarios

### Testing Component Creation
```typescript
it('should create', () => {
  expect(component).toBeTruthy();
});
```

### Testing Methods
```typescript
it('should calculate total', () => {
  component.items = [1, 2, 3];
  expect(component.getTotal()).toBe(6);
});
```

### Testing User Interactions
```typescript
it('should handle button click', () => {
  spyOn(component, 'onClick');
  const button = fixture.nativeElement.querySelector('button');
  button.click();
  expect(component.onClick).toHaveBeenCalled();
});
```

### Testing localStorage
```typescript
it('should save to localStorage', () => {
  component.saveData('key', 'value');
  expect(localStorage.getItem('key')).toBe('value');
});
```

## Debugging Tests

### View Test Details in Browser

1. Run `npm test`
2. Click on a test name in the browser to see detailed error messages
3. Check the browser console for additional logs

### Add Debugging Statements

You can add `console.log()` statements in your tests:

```typescript
it('should debug test', () => {
  console.log('Component state:', component);
  expect(component).toBeTruthy();
});
```

### Use Browser DevTools

- Open DevTools in the Karma test browser
- Set breakpoints in your test files
- Inspect component state during test execution

## Best Practices

1. **Isolate Tests**: Each test should be independent
2. **Clean Up**: Use `afterEach` to clean localStorage/sessionStorage
3. **Mock Dependencies**: Use spies for services and routers
4. **Test Edge Cases**: Test both success and error scenarios
5. **Descriptive Names**: Use clear test descriptions

## Troubleshooting

### Tests Not Running

**Problem**: `npm test` doesn't start

**Solution**: 
- Make sure you're in the `project-2` directory
- Run `npm install` to ensure dependencies are installed
- Check that Node.js and npm are properly installed

### Browser Not Opening

**Problem**: Karma doesn't open browser automatically

**Solution**:
- Manually open `http://localhost:9876` in your browser
- Or run: `ng test --browsers=ChromeHeadless` for headless mode

### Tests Failing Due to localStorage

**Problem**: Tests fail because of leftover localStorage data

**Solution**:
- Make sure tests use `localStorage.clear()` in `beforeEach` or `afterEach`
- Check that tests are properly isolated

### Import Errors

**Problem**: Tests fail with module import errors

**Solution**:
- Make sure all components are properly imported in test files
- Check that Angular testing modules are correctly configured

## Continuous Integration

For CI/CD pipelines, use:

```bash
ng test --watch=false --browsers=ChromeHeadless --code-coverage
```

This runs tests once in headless mode and generates coverage reports.

## Next Steps (Milestone 2)

When you start working on the backend:
- Add integration tests for API calls
- Test HTTP interceptors
- Test authentication flows with real backend
- Add end-to-end (E2E) tests with Cypress or Protractor

## Additional Resources

- [Angular Testing Guide](https://angular.dev/guide/testing)
- [Jasmine Documentation](https://jasmine.github.io/)
- [Karma Documentation](https://karma-runner.github.io/)

---

**Note**: All tests are currently focused on frontend functionality. Backend integration tests will be added in Milestone 2.

