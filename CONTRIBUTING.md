# Contributing to Secure Chat Platform

Thank you for your interest in contributing to the Secure Chat Platform! We welcome contributions from the community.

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment. We pledge to make participation in our project harassment-free for everyone, regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards

**Positive behavior includes:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Unacceptable behavior includes:**
- Harassment, trolling, or discriminatory comments
- Publishing others' private information without permission
- Any conduct that could reasonably be considered inappropriate

### Legal Use Only

This project is for **legitimate privacy and security purposes only**. Contributors must:
- Not contribute features that facilitate illegal activities
- Not contribute code that bypasses security measures for malicious purposes
- Ensure all contributions comply with applicable laws

## How to Contribute

### Reporting Bugs

If you find a bug:

1. **Check existing issues** to avoid duplicates
2. **Create a new issue** with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, Node version, etc.)
   - Screenshots if applicable

### Suggesting Features

For feature requests:

1. **Search existing issues** first
2. **Create a feature request** with:
   - Clear use case
   - Proposed solution
   - Alternative solutions considered
   - Impact on security/privacy

### Security Vulnerabilities

**DO NOT** create public issues for security vulnerabilities.

See [SECURITY.md](SECURITY.md) for reporting process.

## Development Process

### 1. Fork and Clone

```bash
# Fork the repository on GitHub
# Then clone your fork
git clone https://github.com/YOUR-USERNAME/secure-chat-platform.git
cd secure-chat-platform
```

### 2. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

Branch naming conventions:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test additions/updates
- `security/` - Security improvements

### 3. Set Up Development Environment

```bash
npm install
cp .env.example .env
```

### 4. Make Your Changes

Follow these guidelines:
- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Update documentation if needed
- Add tests for new features

### 5. Test Your Changes

```bash
# Run tests
npm test

# Run linter
npm run lint

# Fix linting issues
npx eslint . --fix

# Start the app
npm start
```

### 6. Commit Your Changes

Use clear, descriptive commit messages:

```bash
git commit -m "Add: brief description of change"
```

Commit message prefixes:
- `Add:` - New features
- `Fix:` - Bug fixes
- `Update:` - Updates to existing features
- `Remove:` - Removing code/features
- `Refactor:` - Code refactoring
- `Docs:` - Documentation changes
- `Test:` - Test changes
- `Security:` - Security improvements

### 7. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub with:
- Clear title and description
- Reference related issues
- List of changes made
- Screenshots (if UI changes)
- Test results

## Coding Standards

### JavaScript Style

- Use ES6+ features
- Use `const` and `let` (not `var`)
- Use arrow functions where appropriate
- Use template literals for strings
- Follow ESLint rules

Example:
```javascript
// Good
const getUserData = async (userId) => {
  const user = await fetchUser(userId);
  return user;
};

// Avoid
var getUserData = function(userId) {
  return fetchUser(userId).then(function(user) {
    return user;
  });
};
```

### Security Practices

When contributing security-related code:

1. **Use established libraries** - Don't roll your own crypto
2. **Validate all inputs** - Sanitize and validate
3. **Handle errors properly** - Don't expose sensitive data
4. **Use parameterized queries** - Prevent SQL injection
5. **Follow principle of least privilege**
6. **Document security implications**

### Testing Requirements

- Write unit tests for new functions
- Write integration tests for new endpoints
- Ensure all tests pass before submitting PR
- Aim for >80% code coverage

Example test:
```javascript
describe('FeatureName', () => {
  test('should do something', () => {
    const result = doSomething();
    expect(result).toBe(expectedValue);
  });
});
```

### Documentation

Update documentation when:
- Adding new features
- Changing API endpoints
- Modifying configuration options
- Changing security behavior

Files to update:
- `README.md` - Main documentation
- `ARCHITECTURE.md` - System design changes
- `SECURITY.md` - Security-related changes
- Code comments - Complex logic

## Pull Request Process

1. **Update documentation** relevant to changes
2. **Add/update tests** for your changes
3. **Ensure all tests pass** (`npm test`)
4. **Pass linting** (`npm run lint`)
5. **Update README** if adding features
6. **Request review** from maintainers
7. **Address review comments**
8. **Squash commits** if requested

### Review Criteria

Pull requests will be reviewed for:
- Code quality and style
- Test coverage
- Documentation completeness
- Security implications
- Performance impact
- Backward compatibility

## Project Structure

```
secure-chat-platform/
├── server/              # Backend code
│   ├── index.js        # Main server
│   ├── middleware/     # Express middleware
│   ├── routes/         # API routes
│   └── utils/          # Utility functions
├── public/             # Frontend code
│   ├── index.html      # Main HTML
│   ├── css/            # Stylesheets
│   └── js/             # JavaScript
├── __tests__/          # Test files
├── docs/               # Additional documentation
└── package.json        # Dependencies
```

## Getting Help

- **Questions**: Open a discussion on GitHub
- **Bugs**: Create an issue
- **Security**: See SECURITY.md
- **General**: Check existing documentation

## Recognition

Contributors will be:
- Listed in project contributors
- Credited in release notes
- Acknowledged in documentation

Thank you for contributing to make the internet more secure and private! 🔒

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
