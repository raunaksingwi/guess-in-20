# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Build & Development
- `npm start` or `npm run dev` - Start development server with hot reload
- `npm run build` - Production build with optimizations
- `npm run build:analyze` - Build with bundle size analysis
- `npm run serve` - Serve production build locally for testing

### Code Quality
- `npm run type-check` - Run TypeScript type checking (required before builds)
- `npm run lint` - Run ESLint on TypeScript/TSX files
- `npm run lint:fix` - Auto-fix ESLint issues

### Testing
- `npm test` - Run Jest unit tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Generate test coverage report

### Manual Testing Scripts
- `src/test-api-connectivity.ts` - Test LLM service API connection
- `src/test-game-logic.ts` - Test game logic flow
- `src/test-speech-recognition.ts` - Test Web Speech API functionality
- `src/test-responsive-design.ts` - Test responsive design behavior

## Architecture Overview

### Core Structure
This is a React Native Web application that provides cross-platform compatibility. The game is a 20 Questions implementation with LLM integration.

**Main App Flow:** `App.tsx` → Screen Components → Game Logic Hook → LLM Service

### Key Components
- **App.tsx**: Main application with screen transitions and error boundaries
- **useGameLogic**: Central game state management hook
- **LLMGameService**: API service for communicating with Supabase Edge Function
- **Screen Components**: GameIntroScreen, GamePlayScreen, GameEndScreen

### Game State Management
Game phases: `intro` → `waiting` → `playing` → (`won` | `lost` | `gave_up`)

The game uses a finite state machine pattern with clear transitions between phases. All game logic is centralized in `useGameLogic` hook.

### API Integration
- Backend: Supabase Edge Function at `/functions/v1/game-llm`
- Service: `LLMGameService` handles API calls with retry logic
- Error handling: Structured error system with user-friendly messages

### React Native Web Specifics
- Uses React Native components compiled to web-compatible code
- TypeScript path mapping: `"react-native": ["./node_modules/react-native-web"]`
- Webpack handles the compilation and bundling process

### Design System
- Centralized theming in `src/styles/theme.ts`
- Responsive utilities in `src/utils/responsive.ts`
- Cross-platform styling using StyleSheet API

### Advanced Features
- **Voice Input**: Web Speech API integration with hold-to-talk functionality
- **Audio Effects**: Sound system for game events and text-to-speech
- **Responsive Design**: Adaptive layouts for mobile, tablet, and desktop
- **Error Handling**: Comprehensive error boundaries and user feedback

## Testing Strategy

### Unit Tests
- Jest configuration with jsdom environment
- React Native Web module mapping configured
- Test files: `**/__tests__/**/*` or `*.test.ts/tsx`

### Manual Testing
Use the test scripts in `src/` for specific functionality:
- API connectivity issues
- Game logic flow verification  
- Speech recognition browser compatibility
- Responsive design across breakpoints

### E2E Testing
- Playwright configured for end-to-end testing
- Test utilities in `tests/e2e/utils/`

## Development Patterns

### Error Handling
The codebase uses a structured error system:
- `ErrorCreators` for creating typed errors
- `RetryHandler` for API call retries  
- Error boundaries for React component errors
- User-friendly error messages in UI

### Responsive Development
- Use `useResponsive` hook for screen size detection
- Breakpoints: xs(0px), sm(576px), md(768px), lg(992px), xl(1200px)
- Touch-optimized interactions with proper target sizes

### State Management
- Custom hooks for logic (no external state management library)
- `useGameLogic` centralizes all game state
- Local component state for UI-specific data

## Browser Compatibility

### Voice Features
Voice input requires Web Speech API support:
- ✅ Chrome, Edge, Safari (iOS 14.5+)
- ❌ Firefox (fallback to text input)

### Core Game
Works on all modern browsers with React Native Web support.