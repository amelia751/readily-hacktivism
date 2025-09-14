---
inclusion: always
---

# Readily Development Standards and Guidelines

## Code Quality Standards

### TypeScript Best Practices
- Use strict TypeScript configuration with `strict: true`
- Define explicit interfaces for all data structures
- Avoid `any` type - use proper typing or `unknown` with type guards
- Use discriminated unions for complex state management
- Implement proper error handling with typed error objects

### React Native & Expo Guidelines
- Use functional components with hooks exclusively
- Implement proper error boundaries for crash prevention
- Use React.memo() for performance optimization where appropriate
- Follow Expo best practices for cross-platform compatibility
- Ensure proper cleanup in useEffect hooks

### State Management Patterns
- Use Zustand for global state with proper store separation
- Implement React Query for server state management
- Use local state (useState) for component-specific data only
- Implement proper loading and error states for all async operations
- Use optimistic updates where appropriate for better UX

## Architecture Principles

### Component Structure
```typescript
// Preferred component structure
interface ComponentProps {
  // Explicit prop types
}

export const Component: React.FC<ComponentProps> = ({ prop1, prop2 }) => {
  // Hooks at the top
  // Event handlers
  // Render logic
  
  return (
    // JSX with proper accessibility
  );
};
```

### File Organization
- Group related components in feature-based folders
- Use index.ts files for clean imports
- Separate business logic into custom hooks
- Keep components focused on presentation
- Use proper naming conventions (PascalCase for components, camelCase for functions)

### Performance Considerations
- Implement lazy loading for non-critical components
- Use FlatList for large data sets
- Optimize images with proper sizing and formats
- Implement proper caching strategies
- Monitor bundle size and performance metrics

## Security Requirements

### Data Protection
- Never store sensitive data in AsyncStorage without encryption
- Use secure token storage (Keychain/Keystore)
- Implement proper input validation and sanitization
- Use HTTPS for all API communications
- Implement certificate pinning for critical APIs

### Privacy Compliance
- Implement proper consent management for data collection
- Provide clear data deletion mechanisms
- Use data minimization principles
- Implement proper anonymization for analytics
- Follow GDPR and CCPA requirements

## Testing Standards

### Unit Testing
- Achieve minimum 80% code coverage
- Test all business logic and utility functions
- Use React Native Testing Library for component tests
- Mock external dependencies properly
- Write descriptive test names and organize with describe blocks

### Integration Testing
- Test complete user flows end-to-end
- Validate API integrations with proper mocking
- Test cross-platform differences
- Validate accessibility features
- Test offline functionality

## Accessibility Requirements

### Implementation Standards
- Use semantic HTML elements and proper ARIA labels
- Implement proper focus management
- Support screen readers (VoiceOver, TalkBack)
- Ensure minimum color contrast ratios (WCAG AA)
- Support dynamic font sizing
- Provide alternative text for images
- Implement keyboard navigation support

### Testing Requirements
- Test with actual screen readers
- Validate keyboard navigation
- Check color contrast compliance
- Test with different font sizes
- Validate focus indicators

## Internationalization Guidelines

### Implementation
- Use i18next for all user-facing text
- Support RTL languages properly
- Implement proper date/time formatting
- Use ICU message format for complex translations
- Support dynamic language switching
- Implement proper pluralization rules

### Content Management
- Separate all text content into translation files
- Use meaningful translation keys
- Provide context for translators
- Implement fallback languages
- Support region-specific variations

## Error Handling Patterns

### Client-Side Errors
```typescript
// Preferred error handling pattern
try {
  const result = await apiCall();
  return { success: true, data: result };
} catch (error) {
  console.error('Operation failed:', error);
  return { 
    success: false, 
    error: error instanceof Error ? error.message : 'Unknown error' 
  };
}
```

### User Experience
- Provide meaningful error messages
- Implement retry mechanisms where appropriate
- Show loading states during operations
- Provide offline fallbacks
- Log errors for debugging without exposing sensitive data

## Performance Optimization

### Bundle Optimization
- Use dynamic imports for code splitting
- Implement tree shaking for unused code
- Optimize asset sizes and formats
- Use proper caching strategies
- Monitor and optimize startup time

### Runtime Performance
- Implement proper list virtualization
- Use React.memo and useMemo appropriately
- Optimize re-renders with proper dependency arrays
- Implement proper image loading and caching
- Monitor memory usage and prevent leaks

## API Integration Standards

### Request Handling
- Implement proper timeout handling
- Use exponential backoff for retries
- Implement request deduplication
- Use proper HTTP status code handling
- Implement request/response logging for debugging

### Data Validation
- Validate all API responses with schemas
- Implement proper error parsing
- Use type-safe API clients
- Implement proper data transformation
- Handle partial failures gracefully

## Development Workflow

### Code Review Requirements
- All code must be reviewed before merging
- Check for security vulnerabilities
- Validate accessibility compliance
- Ensure proper testing coverage
- Verify performance implications

### Deployment Standards
- Use staged deployments (dev → staging → production)
- Implement proper environment configuration
- Use feature flags for gradual rollouts
- Implement proper monitoring and alerting
- Maintain rollback capabilities

## Documentation Requirements

### Code Documentation
- Document all public APIs with JSDoc
- Provide usage examples for complex components
- Document architectural decisions
- Maintain up-to-date README files
- Document deployment and setup procedures

### User Documentation
- Provide clear setup instructions
- Document all features and workflows
- Maintain troubleshooting guides
- Provide API documentation for integrations
- Keep changelog updated with all changes